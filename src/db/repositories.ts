import type { SQLiteDatabase } from 'expo-sqlite';
import type { Food } from '../data';
import type { Address, Item } from '../types';

// ─── Типы представлений ─────────────────────────────────────────
export type MenuCategory = { n: string; e: string; p: number };
export type MenuRestaurant = { n: string; e: string };

export type OrderView = {
  id: number; // id строки в БД (ключ, отмена)
  code: string; // отображаемый номер заказа
  kind: string;
  name: string;
  price: string;
  items: number;
  e: string;
  date?: string;
  status?: 'Completed' | 'Canceled'; // нет статуса = заказ в процессе
  isDemo?: boolean; // демо-заказ из сида, не считается заказом пользователя
};

// ─── Меню ────────────────────────────────────────────────────────
type FoodRow = {
  id: number;
  name: string;
  place: string;
  price: number;
  emoji: string;
  category: string;
  kinds: string | null;
};

export async function getFoods(db: SQLiteDatabase): Promise<Food[]> {
  const rows = await db.getAllAsync<FoodRow>(
    `SELECT f.id, f.name, f.place, f.price, f.emoji, f.category,
            GROUP_CONCAT(k.kind, '|') AS kinds
       FROM foods f
       LEFT JOIN food_kinds k ON k.food_id = f.id
      GROUP BY f.id
      ORDER BY f.id`
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    place: r.place,
    price: r.price,
    e: r.emoji,
    cat: r.category,
    kinds: r.kinds ? r.kinds.split('|') : [],
  }));
}

export async function getCategories(db: SQLiteDatabase): Promise<MenuCategory[]> {
  const rows = await db.getAllAsync<{ name: string; emoji: string; min_price: number | null }>(
    `SELECT c.name, c.emoji, MIN(f.price) AS min_price
       FROM categories c
       LEFT JOIN foods f ON f.category = c.name
      GROUP BY c.id
      ORDER BY c.id`
  );
  return rows.map((r) => ({ n: r.name, e: r.emoji, p: r.min_price ?? 0 }));
}

export async function getRestaurants(db: SQLiteDatabase): Promise<MenuRestaurant[]> {
  const rows = await db.getAllAsync<{ name: string; emoji: string }>(
    'SELECT name, emoji FROM restaurants ORDER BY id'
  );
  return rows.map((r) => ({ n: r.name, e: r.emoji }));
}

// ─── Избранное ───────────────────────────────────────────────────
export async function getFavoriteIds(db: SQLiteDatabase): Promise<number[]> {
  const rows = await db.getAllAsync<{ food_id: number }>(
    'SELECT food_id FROM favorites ORDER BY created_at DESC'
  );
  return rows.map((r) => r.food_id);
}

export async function addFavorite(db: SQLiteDatabase, foodId: number): Promise<void> {
  await db.runAsync('INSERT OR IGNORE INTO favorites (food_id) VALUES (?)', foodId);
}

export async function removeFavorite(db: SQLiteDatabase, foodId: number): Promise<void> {
  await db.runAsync('DELETE FROM favorites WHERE food_id = ?', foodId);
}

// ─── Адреса ──────────────────────────────────────────────────────
type AddressRow = {
  id: number;
  label: Address['label'];
  text: string;
  street: string;
  post: string;
  apt: string;
  lat: number | null;
  lng: number | null;
  is_selected: number;
};

export async function getAddresses(db: SQLiteDatabase): Promise<Address[]> {
  const rows = await db.getAllAsync<AddressRow>(
    'SELECT id, label, text, street, post, apt, lat, lng, is_selected FROM addresses ORDER BY id'
  );
  return rows.map((r) => ({
    id: r.id,
    label: r.label,
    text: r.text,
    street: r.street,
    post: r.post,
    apt: r.apt,
    lat: r.lat ?? undefined,
    lng: r.lng ?? undefined,
    selected: !!r.is_selected,
  }));
}

export async function upsertAddress(db: SQLiteDatabase, a: Address): Promise<void> {
  const existing = await db.getFirstAsync<{ id: number }>('SELECT id FROM addresses WHERE id = ?', a.id);
  if (existing) {
    await db.runAsync(
      `UPDATE addresses
          SET label = ?, text = ?, street = ?, post = ?, apt = ?, lat = ?, lng = ?
        WHERE id = ?`,
      a.label,
      a.text,
      a.street,
      a.post,
      a.apt,
      a.lat ?? null,
      a.lng ?? null,
      a.id
    );
  } else {
    await db.runAsync(
      `INSERT INTO addresses (id, label, text, street, post, apt, lat, lng, is_selected)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      a.id,
      a.label,
      a.text,
      a.street,
      a.post,
      a.apt,
      a.lat ?? null,
      a.lng ?? null
    );
  }
}

export async function setSelectedAddress(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('UPDATE addresses SET is_selected = CASE WHEN id = ? THEN 1 ELSE 0 END', id);
}

export async function deleteAddress(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM addresses WHERE id = ?', id);
  const selected = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM addresses WHERE is_selected = 1 LIMIT 1'
  );
  if (!selected) {
    await db.runAsync(
      'UPDATE addresses SET is_selected = 1 WHERE id = (SELECT id FROM addresses ORDER BY id LIMIT 1)'
    );
  }
}

// ─── Корзина ─────────────────────────────────────────────────────
type CartRow = { name: string; price: number; qty: number; emoji: string; photo: string | null };

export async function getCartItems(db: SQLiteDatabase): Promise<Item[]> {
  const rows = await db.getAllAsync<CartRow>(
    'SELECT name, price, qty, emoji, photo FROM cart_items ORDER BY id'
  );
  return rows.map((r) => ({
    name: r.name,
    price: r.price,
    qty: r.qty,
    e: r.emoji,
    photo: r.photo ?? undefined,
  }));
}

/** Полностью синхронизирует корзину в БД с переданным массивом. */
export async function replaceCart(db: SQLiteDatabase, items: Item[]): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM cart_items');
    for (const it of items) {
      await db.runAsync(
        'INSERT INTO cart_items (name, price, qty, emoji, photo) VALUES (?, ?, ?, ?, ?)',
        it.name,
        it.price,
        it.qty,
        it.e,
        it.photo ?? null
      );
    }
  });
}

// ─── Заказы ──────────────────────────────────────────────────────
type OrderRow = {
  id: number;
  code: string;
  kind: string;
  title: string;
  emoji: string;
  total: number;
  item_count: number;
  status: 'ongoing' | 'completed' | 'canceled';
  created_at: string;
  is_demo: number;
};

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function formatDate(sqlDate: string): string {
  // SQLite datetime: '2026-12-02 10:30:00'
  const [datePart = '', timePart = '00:00:00'] = sqlDate.split(' ');
  const [, month, day] = datePart.split('-').map(Number);
  return `${day} ${MONTHS[(month ?? 1) - 1]}, ${timePart.slice(0, 5)}`;
}

export async function getOrders(db: SQLiteDatabase): Promise<OrderView[]> {
  const rows = await db.getAllAsync<OrderRow>(
    'SELECT * FROM orders ORDER BY created_at DESC, id DESC'
  );
  return rows.map((r) => ({
    id: r.id,
    code: r.code,
    kind: r.kind,
    name: r.title,
    price: `$${r.total.toFixed(2)}`,
    items: r.item_count,
    e: r.emoji,
    date: formatDate(r.created_at),
    status: r.status === 'ongoing' ? undefined : r.status === 'completed' ? 'Completed' : 'Canceled',
    isDemo: !!r.is_demo,
  }));
}

async function generateOrderCode(db: SQLiteDatabase): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const code = `#${Math.floor(100000 + Math.random() * 900000)}`;
    const hit = await db.getFirstAsync<{ id: number }>('SELECT id FROM orders WHERE code = ? LIMIT 1', code);
    if (!hit) return code;
  }
  return `#${Date.now().toString().slice(-6)}`;
}

/**
 * Создаёт заказ из позиций корзины и сохраняет его позиции. Возвращает id заказа.
 * `discountAmount` уменьшает итоговую сумму заказа (скидка купона).
 */
export async function createOrder(
  db: SQLiteDatabase,
  items: Item[],
  addressText: string,
  discountAmount = 0
): Promise<number> {
  const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const total = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);
  const count = items.reduce((sum, it) => sum + it.qty, 0);
  const first = items[0];
  const code = await generateOrderCode(db);

  const result = await db.runAsync(
    `INSERT INTO orders (code, kind, title, emoji, total, item_count, status, address_text)
     VALUES (?, 'Food', ?, ?, ?, ?, 'ongoing', ?)`,
    code,
    first?.name ?? 'Food order',
    first?.e ?? '🍔',
    total,
    count,
    addressText
  );

  const orderId = result.lastInsertRowId;
  for (const it of items) {
    await db.runAsync(
      'INSERT INTO order_items (order_id, name, price, qty, emoji) VALUES (?, ?, ?, ?, ?)',
      orderId,
      it.name,
      it.price,
      it.qty,
      it.e
    );
  }
  return orderId;
}

export async function cancelOrder(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync("UPDATE orders SET status = 'canceled' WHERE id = ?", id);
}

// ─── Купоны ──────────────────────────────────────────────────────
export type Coupon = {
  id: number;
  code: string;
  title: string;
  description: string;
  discount: number;
  discountType: 'percent' | 'fixed';
  minTotal: number;
  firstOrder: boolean;
  maxUses: number | null;
  usedCount: number;
  active: boolean;
  expiresAt: string | null;
};

export type CouponCheck =
  | { ok: true; coupon: Coupon; discountAmount: number; totalAfter: number }
  | { ok: false; reason: string };

type CouponRow = {
  id: number;
  code: string;
  title: string;
  description: string;
  discount: number;
  discount_type: 'percent' | 'fixed';
  min_total: number;
  first_order: number;
  max_uses: number | null;
  used_count: number;
  active: number;
  expires_at: string | null;
};

const mapCoupon = (r: CouponRow): Coupon => ({
  id: r.id,
  code: r.code,
  title: r.title,
  description: r.description,
  discount: r.discount,
  discountType: r.discount_type,
  minTotal: r.min_total,
  firstOrder: !!r.first_order,
  maxUses: r.max_uses,
  usedCount: r.used_count,
  active: !!r.active,
  expiresAt: r.expires_at,
});

export async function getCoupons(db: SQLiteDatabase): Promise<Coupon[]> {
  const rows = await db.getAllAsync<CouponRow>(
    'SELECT * FROM coupons ORDER BY active DESC, created_at DESC'
  );
  return rows.map(mapCoupon);
}

export async function getCouponByCode(db: SQLiteDatabase, code: string): Promise<Coupon | null> {
  const row = await db.getFirstAsync<CouponRow>(
    'SELECT * FROM coupons WHERE UPPER(code) = UPPER(?) LIMIT 1',
    code.trim()
  );
  return row ? mapCoupon(row) : null;
}

/** Размер скидки купона для указанной суммы (без проверки условий). */
export function calculateDiscount(coupon: Coupon, total: number): number {
  const raw =
    coupon.discountType === 'percent' ? (total * coupon.discount) / 100 : coupon.discount;
  return Math.round(Math.min(total, Math.max(0, raw)) * 100) / 100;
}

/** Текст условий купона для экрана (например, «50% OFF · first order»). */
export function describeCoupon(coupon: Coupon): string {
  const amount =
    coupon.discountType === 'percent'
      ? `${coupon.discount}% OFF`
      : `$${coupon.discount.toFixed(2)} OFF`;
  const parts = [amount];
  if (coupon.firstOrder) parts.push('first order');
  if (coupon.minTotal > 0) parts.push(`min $${coupon.minTotal}`);
  return parts.join(' · ');
}

/**
 * Проверяет купон для текущей суммы и статуса пользователя.
 * `isFirstOrder` — есть ли у пользователя оформленные заказы.
 */
export async function validateCoupon(
  db: SQLiteDatabase,
  code: string,
  total: number,
  isFirstOrder: boolean
): Promise<CouponCheck> {
  const coupon = await getCouponByCode(db, code);
  if (!coupon) return { ok: false, reason: 'Coupon not found' };
  if (!coupon.active) return { ok: false, reason: 'Coupon is not active' };

  if (coupon.expiresAt) {
    const expires = new Date(coupon.expiresAt.replace(' ', 'T') + 'Z').getTime();
    if (expires < Date.now()) return { ok: false, reason: 'Coupon has expired' };
  }

  if (coupon.maxUses != null && coupon.usedCount >= coupon.maxUses) {
    return { ok: false, reason: 'Coupon has already been used' };
  }
  if (coupon.firstOrder && !isFirstOrder) {
    return { ok: false, reason: 'Coupon is only valid for the first order' };
  }
  if (total < coupon.minTotal) {
    return { ok: false, reason: `Minimum order amount is $${coupon.minTotal}` };
  }

  const discountAmount = calculateDiscount(coupon, total);

  return {
    ok: true,
    coupon,
    discountAmount,
    totalAfter: Math.round((total - discountAmount) * 100) / 100,
  };
}

/** Отмечает купон использованным (вызывать после успешного оформления заказа). */
export async function redeemCoupon(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?', id);
}
