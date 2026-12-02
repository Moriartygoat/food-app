import type { SQLiteDatabase } from 'expo-sqlite';
import { categories, foods, restaurants } from '../data';

/** Имя файла базы. Он создаётся в документaх приложения и сохраняется между запусками. */
export const DATABASE_NAME = 'food-app.db';

const DATABASE_VERSION = 3;

const SCHEMA = `
PRAGMA journal_mode = 'wal';
PRAGMA foreign_keys = ON;

-- ─── Каталог (меню) ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
  id    INTEGER PRIMARY KEY,
  name  TEXT NOT NULL UNIQUE,
  emoji TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS restaurants (
  id    INTEGER PRIMARY KEY,
  name  TEXT NOT NULL UNIQUE,
  emoji TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS foods (
  id       INTEGER PRIMARY KEY,
  name     TEXT NOT NULL,
  place    TEXT NOT NULL,
  price    REAL NOT NULL,
  emoji    TEXT NOT NULL,
  category TEXT NOT NULL REFERENCES categories(name) ON DELETE CASCADE,
  photo    TEXT
);

CREATE TABLE IF NOT EXISTS food_kinds (
  food_id INTEGER NOT NULL REFERENCES foods(id) ON DELETE CASCADE,
  kind    TEXT NOT NULL,
  PRIMARY KEY (food_id, kind)
);

-- ─── Пользовательские данные ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS favorites (
  food_id    INTEGER PRIMARY KEY REFERENCES foods(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS addresses (
  id          INTEGER PRIMARY KEY,
  label       TEXT NOT NULL CHECK (label IN ('Home', 'Work', 'Other')),
  text        TEXT NOT NULL,
  street      TEXT NOT NULL DEFAULT '',
  post        TEXT NOT NULL DEFAULT '',
  apt         TEXT NOT NULL DEFAULT '',
  lat         REAL,
  lng         REAL,
  is_selected INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS cart_items (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  food_id INTEGER REFERENCES foods(id) ON DELETE SET NULL,
  name    TEXT NOT NULL,
  price   REAL NOT NULL,
  qty     INTEGER NOT NULL DEFAULT 1,
  emoji   TEXT NOT NULL,
  photo   TEXT
);

-- ─── Заказы ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  code         TEXT NOT NULL,
  kind         TEXT NOT NULL DEFAULT 'Food',
  title        TEXT NOT NULL,
  emoji        TEXT NOT NULL DEFAULT '🍔',
  total        REAL NOT NULL,
  item_count   INTEGER NOT NULL DEFAULT 0,
  status       TEXT NOT NULL DEFAULT 'ongoing'
               CHECK (status IN ('ongoing', 'completed', 'canceled')),
  address_text TEXT,
  is_demo      INTEGER NOT NULL DEFAULT 0,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS order_items (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  food_id  INTEGER REFERENCES foods(id) ON DELETE SET NULL,
  name     TEXT NOT NULL,
  price    REAL NOT NULL,
  qty      INTEGER NOT NULL,
  emoji    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reviews (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id   INTEGER REFERENCES orders(id) ON DELETE SET NULL,
  who        TEXT NOT NULL,
  stars      INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  text       TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─── Купоны ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coupons (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  code          TEXT NOT NULL UNIQUE,
  title         TEXT NOT NULL,
  description   TEXT NOT NULL DEFAULT '',
  discount      REAL NOT NULL,                -- размер скидки
  discount_type TEXT NOT NULL DEFAULT 'percent'
                CHECK (discount_type IN ('percent', 'fixed')),
  min_total     REAL NOT NULL DEFAULT 0,      -- минимальная сумма заказа
  first_order   INTEGER NOT NULL DEFAULT 0,   -- только для первого заказа
  max_uses      INTEGER,                      -- NULL = без ограничения
  used_count    INTEGER NOT NULL DEFAULT 0,
  active        INTEGER NOT NULL DEFAULT 1,
  expires_at    TEXT,                         -- NULL = бессрочный
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_foods_category ON foods(category);
CREATE INDEX IF NOT EXISTS idx_orders_status   ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items     ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_coupons_active  ON coupons(active);
`;

// Схема для миграции уже существующей базы версии 1 → 2.
const COUPONS_SCHEMA = `
CREATE TABLE IF NOT EXISTS coupons (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  code          TEXT NOT NULL UNIQUE,
  title         TEXT NOT NULL,
  description   TEXT NOT NULL DEFAULT '',
  discount      REAL NOT NULL,
  discount_type TEXT NOT NULL DEFAULT 'percent'
                CHECK (discount_type IN ('percent', 'fixed')),
  min_total     REAL NOT NULL DEFAULT 0,
  first_order   INTEGER NOT NULL DEFAULT 0,
  max_uses      INTEGER,
  used_count    INTEGER NOT NULL DEFAULT 0,
  active        INTEGER NOT NULL DEFAULT 1,
  expires_at    TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_coupons_active ON coupons(active);
`;

// Миграция 1/2 → 3: демо-заказы помечаются, чтобы не мешать купону на первый заказ.
const DEMO_ORDERS_SCHEMA = `
ALTER TABLE orders ADD COLUMN is_demo INTEGER NOT NULL DEFAULT 0;
UPDATE orders SET is_demo = 1;
`;

/** Миграция + первичное заполнение. Вызывается один раз при открытии базы. */
export async function migrateDb(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`PRAGMA journal_mode = 'wal'; PRAGMA foreign_keys = ON;`);

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;

  if (current >= DATABASE_VERSION) return;

  if (current === 0) {
    await db.execAsync(SCHEMA);
    await seedMenu(db);
    await seedAddresses(db);
    await seedDemoOrders(db);
    await seedCoupons(db);
  }

  if (current === 1) {
    await db.execAsync(COUPONS_SCHEMA);
    await seedCoupons(db);
    await db.execAsync(DEMO_ORDERS_SCHEMA);
  }

  if (current === 2) {
    await db.execAsync(DEMO_ORDERS_SCHEMA);
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}

async function seedMenu(db: SQLiteDatabase): Promise<void> {
  const existing = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM foods');
  if ((existing?.count ?? 0) > 0) return;

  await db.withTransactionAsync(async () => {
    for (const [i, c] of categories.entries()) {
      await db.runAsync(
        'INSERT OR IGNORE INTO categories (id, name, emoji) VALUES (?, ?, ?)',
        i + 1,
        c.n,
        c.e
      );
    }

    for (const [i, r] of restaurants.entries()) {
      await db.runAsync(
        'INSERT OR IGNORE INTO restaurants (id, name, emoji) VALUES (?, ?, ?)',
        i + 1,
        r.n,
        r.e
      );
    }

    for (const f of foods) {
      await db.runAsync(
        'INSERT OR REPLACE INTO foods (id, name, place, price, emoji, category) VALUES (?, ?, ?, ?, ?, ?)',
        f.id,
        f.name,
        f.place,
        f.price,
        f.e,
        f.cat
      );
      for (const kind of f.kinds ?? []) {
        await db.runAsync(
          'INSERT OR IGNORE INTO food_kinds (food_id, kind) VALUES (?, ?)',
          f.id,
          kind
        );
      }
    }
  });
}

async function seedAddresses(db: SQLiteDatabase): Promise<void> {
  const existing = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM addresses');
  if ((existing?.count ?? 0) > 0) return;

  await db.runAsync(
    `INSERT INTO addresses (id, label, text, street, post, apt, lat, lng, is_selected)
     VALUES (1, 'Home', ?, ?, ?, '', ?, ?, 1)`,
    'Абай даңғылы 10, Алматы',
    'Абай даңғылы 10',
    '050000',
    43.2389,
    76.8897
  );
  await db.runAsync(
    `INSERT INTO addresses (id, label, text, street, post, apt, lat, lng, is_selected)
     VALUES (2, 'Work', ?, ?, ?, '', ?, ?, 0)`,
    'Достық даңғылы 100, Алматы',
    'Достық даңғылы 100',
    '050010',
    43.2381,
    76.9566
  );
}

async function seedDemoOrders(db: SQLiteDatabase): Promise<void> {
  const existing = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM orders');
  if ((existing?.count ?? 0) > 0) return;

  const demo: [string, string, string, string, number, number, string, number][] = [
    ['#162432', 'Food', 'Pizza Hut', '🍕', 35.25, 3, 'ongoing', 0],
    ['#242432', 'Drink', 'McDonald', '🍔', 40.15, 2, 'ongoing', 0],
    ['#240112', 'Drink', 'Starbucks', '☕', 10.2, 1, 'ongoing', 0],
    ['#162432', 'Food', 'Pizza Hut', '🍕', 35.25, 3, 'completed', 5],
    ['#242432', 'Drink', 'McDonald', '🍔', 40.15, 2, 'completed', 4],
    ['#240112', 'Drink', 'Starbucks', '☕', 10.2, 1, 'canceled', 3],
  ];

  await db.withTransactionAsync(async () => {
    for (const [code, kind, title, emoji, total, count, status, daysAgo] of demo) {
      await db.runAsync(
        `INSERT INTO orders (code, kind, title, emoji, total, item_count, status, is_demo, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, datetime('now', ?))`,
        code,
        kind,
        title,
        emoji,
        total,
        count,
        status,
        `-${daysAgo} days`
      );
    }
  });
}

async function seedCoupons(db: SQLiteDatabase): Promise<void> {
  const existing = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM coupons');
  if ((existing?.count ?? 0) > 0) return;

  // Купон для первого заказа (совпадает с баннером на главной).
  await db.runAsync(
    `INSERT OR IGNORE INTO coupons
       (code, title, description, discount, discount_type, min_total, first_order, max_uses, used_count, active)
     VALUES (?, ?, ?, ?, 'percent', 0, 1, 1, 0, 1)`,
    'FIRST50',
    '50% OFF first order',
    'Use FIRST50 on your first order and get 50% off.',
    50
  );
}
