import type { ImageSourcePropType } from 'react-native';

/**
 * Реальные фото блюд.
 * Файлы лежат в <project>/assets/foods/*.jpg (800x600, jpeg q82).
 * Требования Metro: require() — только статической строкой.
 */
export const PHOTO: Record<string, ImageSourcePropType> = {
  // burger
  'burger-1': require('../assets/foods/burger-1.jpg'),
  'burger-2': require('../assets/foods/burger-2.jpg'),
  'burger-3': require('../assets/foods/burger-3.jpg'),
  'burger-4': require('../assets/foods/burger-4.jpg'),
  'burger-5': require('../assets/foods/burger-5.jpg'),
  'burger-6': require('../assets/foods/burger-6.jpg'),
  'burger-7': require('../assets/foods/burger-7.jpg'),
  // pizza
  'pizza-1': require('../assets/foods/pizza-1.jpg'),
  'pizza-2': require('../assets/foods/pizza-2.jpg'),
  'pizza-3': require('../assets/foods/pizza-3.jpg'),
  'pizza-4': require('../assets/foods/pizza-4.jpg'),
  'pizza-5': require('../assets/foods/pizza-5.jpg'),
  'pizza-6': require('../assets/foods/pizza-6.jpg'),
  'pizza-7': require('../assets/foods/pizza-7.jpg'),
  // hot dog
  'hotdog-1': require('../assets/foods/hotdog-1.jpg'),
  'hotdog-2': require('../assets/foods/hotdog-2.jpg'),
  'hotdog-3': require('../assets/foods/hotdog-3.jpg'),
  'hotdog-4': require('../assets/foods/hotdog-4.jpg'),
  'hotdog-5': require('../assets/foods/hotdog-5.jpg'),
  'hotdog-6': require('../assets/foods/hotdog-6.jpg'),
  'hotdog-7': require('../assets/foods/hotdog-7.jpg'),
  // fries
  'fries-1': require('../assets/foods/fries-1.jpg'),
  'fries-2': require('../assets/foods/fries-2.jpg'),
  'fries-3': require('../assets/foods/fries-3.jpg'),
  'fries-4': require('../assets/foods/fries-4.jpg'),
  'fries-5': require('../assets/foods/fries-5.jpg'),
  'fries-6': require('../assets/foods/fries-6.jpg'),
  'fries-7': require('../assets/foods/fries-7.jpg'),
  // chicken
  'chicken-1': require('../assets/foods/chicken-1.jpg'),
  'chicken-2': require('../assets/foods/chicken-2.jpg'),
  'chicken-3': require('../assets/foods/chicken-3.jpg'),
  'chicken-4': require('../assets/foods/chicken-4.jpg'),
  'chicken-5': require('../assets/foods/chicken-5.jpg'),
  'chicken-6': require('../assets/foods/chicken-6.jpg'),
  'chicken-7': require('../assets/foods/chicken-7.jpg'),
  // shawarma
  'shawarma-1': require('../assets/foods/shawarma-1.jpg'),
  'shawarma-2': require('../assets/foods/shawarma-2.jpg'),
  'shawarma-3': require('../assets/foods/shawarma-3.jpg'),
  'shawarma-4': require('../assets/foods/shawarma-4.jpg'),
  'shawarma-5': require('../assets/foods/shawarma-5.jpg'),
  'shawarma-6': require('../assets/foods/shawarma-6.jpg'),
  'shawarma-7': require('../assets/foods/shawarma-7.jpg'),
  // tacos
  'tacos-1': require('../assets/foods/tacos-1.jpg'),
  'tacos-2': require('../assets/foods/tacos-2.jpg'),
  'tacos-3': require('../assets/foods/tacos-3.jpg'),
  'tacos-4': require('../assets/foods/tacos-4.jpg'),
  'tacos-5': require('../assets/foods/tacos-5.jpg'),
  'tacos-6': require('../assets/foods/tacos-6.jpg'),
  'tacos-7': require('../assets/foods/tacos-7.jpg'),
  // sandwich
  'sandwich-1': require('../assets/foods/sandwich-1.jpg'),
  'sandwich-2': require('../assets/foods/sandwich-2.jpg'),
  'sandwich-3': require('../assets/foods/sandwich-3.jpg'),
  'sandwich-4': require('../assets/foods/sandwich-4.jpg'),
  'sandwich-5': require('../assets/foods/sandwich-5.jpg'),
  'sandwich-6': require('../assets/foods/sandwich-6.jpg'),
  'sandwich-7': require('../assets/foods/sandwich-7.jpg'),
  // donut
  'donut-1': require('../assets/foods/donut-1.jpg'),
  'donut-2': require('../assets/foods/donut-2.jpg'),
  'donut-3': require('../assets/foods/donut-3.jpg'),
  'donut-4': require('../assets/foods/donut-4.jpg'),
  'donut-5': require('../assets/foods/donut-5.jpg'),
  'donut-6': require('../assets/foods/donut-6.jpg'),
  'donut-7': require('../assets/foods/donut-7.jpg'),
  // drinks
  'drinks-1': require('../assets/foods/drinks-1.jpg'),
  'drinks-2': require('../assets/foods/drinks-2.jpg'),
  'drinks-3': require('../assets/foods/drinks-3.jpg'),
  'drinks-4': require('../assets/foods/drinks-4.jpg'),
  'drinks-5': require('../assets/foods/drinks-5.jpg'),
  'drinks-6': require('../assets/foods/drinks-6.jpg'),
  'drinks-cola': require('../assets/foods/cola.jpg'),
  'drinks-iced-tea': require('../assets/foods/iced-tea.jpg'),
  // dessert
  'dessert-1': require('../assets/foods/dessert-1.jpg'),
  'dessert-2': require('../assets/foods/dessert-2.jpg'),
  'dessert-3': require('../assets/foods/dessert-3.jpg'),
  'dessert-4': require('../assets/foods/dessert-4.jpg'),
  'dessert-5': require('../assets/foods/dessert-5.jpg'),
  'dessert-6': require('../assets/foods/dessert-6.jpg'),
  'dessert-cheesecake': require('../assets/foods/cheesecake.jpg'),
  'dessert-brownie': require('../assets/foods/brownie.jpg'),
  'dessert-tiramisu': require('../assets/foods/tiramisu.jpg'),
  'dessert-waffles': require('../assets/foods/waffles.jpg'),
  'dessert-sundae': require('../assets/foods/sundae.jpg'),
  // pasta
  'pasta-1': require('../assets/foods/pasta-1.jpg'),
  'pasta-2': require('../assets/foods/pasta-2.jpg'),
  'pasta-3': require('../assets/foods/pasta-3.jpg'),
  'pasta-4': require('../assets/foods/pasta-4.jpg'),
  'pasta-5': require('../assets/foods/pasta-5.jpg'),
  'pasta-6': require('../assets/foods/pasta-6.jpg'),
  'pasta-7': require('../assets/foods/pasta-7.jpg'),
  // служебное
  glow: require('../assets/foods/glow.png'),
};

/**
 * Порядок соответствует порядку блюд в src/data.ts:
 * 12 категорий по 7 блюд, id идёт подряд с 1.
 * 1..7 burger, 8..14 pizza, 15..21 hot dog, 22..28 fries,
 * 29..35 chicken, 36..42 shawarma, 43..49 tacos, 50..56 sandwich,
 * 57..63 donut, 64..70 drinks, 71..77 dessert, 78..84 pasta.
 */
const BY_ID: string[] = [
  'burger-1', 'burger-2', 'burger-3', 'burger-4', 'burger-5', 'burger-6', 'burger-7',
  'pizza-1', 'pizza-2', 'pizza-3', 'pizza-4', 'pizza-5', 'pizza-6', 'pizza-7',
  'hotdog-1', 'hotdog-2', 'hotdog-3', 'hotdog-4', 'hotdog-5', 'hotdog-6', 'hotdog-7',
  'fries-1', 'fries-2', 'fries-3', 'fries-4', 'fries-5', 'fries-6', 'fries-7',
  'chicken-1', 'chicken-2', 'chicken-3', 'chicken-4', 'chicken-5', 'chicken-6', 'chicken-7',
  'shawarma-1', 'shawarma-2', 'shawarma-3', 'shawarma-4', 'shawarma-5', 'shawarma-6', 'shawarma-7',
  'tacos-1', 'tacos-2', 'tacos-3', 'tacos-4', 'tacos-5', 'tacos-6', 'tacos-7',
  'sandwich-1', 'sandwich-2', 'sandwich-3', 'sandwich-4', 'sandwich-5', 'sandwich-6', 'sandwich-7',
  'donut-1', 'donut-2', 'donut-3', 'donut-4', 'donut-5', 'donut-6', 'donut-7',
  'drinks-cola', 'drinks-3', 'drinks-2', 'drinks-iced-tea', 'drinks-4', 'drinks-5', 'drinks-1',
  'dessert-1', 'dessert-sundae', 'dessert-cheesecake', 'dessert-brownie', 'dessert-tiramisu', 'dessert-6', 'dessert-waffles',
  'pasta-1', 'pasta-2', 'pasta-3', 'pasta-4', 'pasta-5', 'pasta-6', 'pasta-7',
];

/** Ключ фото по id блюда (совпадает с Food.id). */
export const foodPhotoKey = (id: number): string => BY_ID[id - 1] ?? 'burger-1';

/** Готовый source для <Image source={...} />. */
export const foodSrc = (id: number): ImageSourcePropType => PHOTO[foodPhotoKey(id)];

/** source по ключу (для корзины, где хранится только ключ). */
export const photoSrc = (key?: string): ImageSourcePropType | undefined => (key ? PHOTO[key] : undefined);

/** Круглая обложка категории. */
export const CATEGORY_COVER: Record<string, string> = {
  Burger: 'burger-7',
  Pizza: 'pizza-2',
  'Hot Dog': 'hotdog-6',
  Fries: 'fries-7',
  Chicken: 'chicken-1',
  Shawarma: 'shawarma-4',
  Tacos: 'tacos-4',
  Sandwich: 'sandwich-2',
  Donut: 'donut-1',
  Drinks: 'drinks-3',
  Dessert: 'dessert-1',
  Pasta: 'pasta-2',
};

export const categoryCover = (cat: string): ImageSourcePropType =>
  PHOTO[CATEGORY_COVER[cat] ?? 'burger-1'];

/** Обложка ресторана: ищем по части названия (f.place / restaurants[].n). */
const RESTAURANT_COVER: Record<string, string> = {
  'Rose Garden': 'burger-2',
  'Street Food Hub': 'hotdog-7',
  'Spicy Restaurant': 'chicken-2',
  'Kabab Restaurant': 'shawarma-5',
  'Uttora': 'donut-3',
  'Pansi': 'pizza-1',
};

export const restaurantCover = (name: string): ImageSourcePropType => {
  const hit = Object.keys(RESTAURANT_COVER).find((k) => name.includes(k));
  return PHOTO[hit ? RESTAURANT_COVER[hit] : 'burger-1'];
};

/** Фото для онбординга (4 слайда). */
export const slideCover = (i: number): ImageSourcePropType =>
  PHOTO[['burger-7', 'pizza-1', 'fries-7', 'shawarma-7'][i % 4]];

/** Крупные фото для баннеров на главной. */
export const HERO_PHOTO = 'burger-5'; // 50% OFF banner
export const HERO_PHOTO_2 = 'pizza-3';
export const HERO_PHOTO_3 = 'dessert-waffles';
