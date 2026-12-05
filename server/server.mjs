import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import pg from 'pg';

const { Pool } = pg;

const app = express();
const port = process.env.PORT || 10000;

app.set('trust proxy', true);

app.use(cors());
app.use(express.json());

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not configured');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

await pool.query(`
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    registration_ip TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )
`);

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/register', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required',
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        message: 'Invalid email',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must contain at least 6 characters',
      });
    }

    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1 LIMIT 1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        message: 'An account with this email already exists',
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Express получает реальный IP через Render proxy.
    const registrationIp = req.ip;

    const result = await pool.query(
      `
        INSERT INTO users
          (name, email, password_hash, registration_ip)
        VALUES
          ($1, $2, $3, $4)
        RETURNING id, name, email, registration_ip, created_at
      `,
      [name, email, passwordHash, registrationIp]
    );

    return res.status(201).json({
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Registration error:', error);

    return res.status(500).json({
      message: 'Registration failed',
    });
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`API server started on port ${port}`);
});
