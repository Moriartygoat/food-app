# База данных (expo-sqlite)

Локальная SQLite-база приложения. Файл `food-app.db` создаётся на устройстве при первом запуске и сохраняется между перезапусками.

## Файлы

- `database.ts` — схема, миграции (`PRAGMA user_version`) и первичное заполнение (меню, адреса, демо-заказы).
- `repositories.ts` — типизированные функции чтения/записи для всех таблиц.
- `menu.tsx` — `MenuProvider` / `useMenu()`, отдаёт экранам меню из БД (с fallback на `src/data.ts` до загрузки).

Подключение уже сделано в `App.tsx`: `SQLiteProvider` → `MenuProvider` → `Root`.

## Таблицы

| Таблица | Назначение |
| --- | --- |
| `categories` | категории меню (id, name, emoji) |
| `restaurants` | рестораны (id, name, emoji) |
| `foods` | блюда (id, name, place, price, emoji, category, photo) |
| `food_kinds` | варианты блюда (food_id, kind) |
| `favorites` | избранные блюда пользователя |
| `addresses` | адреса доставки + флаг `is_selected` |
| `cart_items` | корзина |
| `orders` / `order_items` | заказы и их позиции |
| `reviews` | отзывы (таблица готова к использованию) |
| `coupons` | промокоды: скидка, срок, лимит использований |

## Как пользоваться

```ts
import { useSQLiteContext } from 'expo-sqlite';
import * as store from '../db/repositories';

const db = useSQLiteContext();

const foods = await store.getFoods(db);
const favs = await store.getFavoriteIds(db);
await store.addFavorite(db, 1);
const orders = await store.getOrders(db);
```

## Купоны

При первом запуске создаётся купон `FIRST50` (50% на первый заказ, 1 использование).
Экран подтверждения купона — `src/screens/CouponScreen.tsx` (открывается из корзины,
профиля и с промо-баннера на главной). Купон проверяется через `validateCoupon`,
применяется к сумме корзины и списывается (`redeemCoupon`) при оформлении заказа.

```ts
const check = await store.validateCoupon(db, 'FIRST50', total, isFirstOrder);
if (check.ok) {
  const toPay = check.totalAfter; // сумма со скидкой
  // после успешного заказа:
  await store.redeemCoupon(db, check.coupon.id);
} else {
  console.log(check.reason); // 'Coupon not found' / 'Coupon has expired' / ...
}
```

Поля купона: `code`, `title`, `description`, `discount`, `discount_type` (`percent` | `fixed`),
`min_total`, `first_order`, `max_uses` (`NULL` = без лимита), `used_count`, `active`, `expires_at`.

Экраны `Home`, `Foods`, `Search`, `Favourites` берут меню через `useMenu()`.

## Просмотр базы

В режиме разработки нажмите **Shift + M** в терминале Expo и выберите **Open expo-sqlite** — откроется инспектор таблиц и SQL-запросов.

## Сброс базы

Удалите приложение/данные приложения или выполните в инспекторе:

```sql
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS cart_items;
DROP TABLE IF EXISTS favorites;
DROP TABLE IF EXISTS food_kinds;
DROP TABLE IF EXISTS foods;
DROP TABLE IF EXISTS restaurants;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS addresses;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS coupons;
PRAGMA user_version = 0;
```

После перезапуска схема и меню создадутся заново.

## Добавление миграции

1. Увеличьте `DATABASE_VERSION` в `database.ts`.
2. Добавьте блок `if (current === N)` с нужным `ALTER TABLE` / `CREATE TABLE`.
3. В конце функция сама выставит новую `user_version`.
