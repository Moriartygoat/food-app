import React, { createContext, useContext, useEffect, useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import {
  categories as staticCategories,
  foods as staticFoods,
  restaurants as staticRestaurants,
  type Food,
} from '../data';
import {
  getCategories,
  getFoods,
  getRestaurants,
  type MenuCategory,
  type MenuRestaurant,
} from './repositories';

type MenuValue = {
  foods: Food[];
  categories: MenuCategory[];
  restaurants: MenuRestaurant[];
  ready: boolean;
};

const initial: MenuValue = {
  foods: staticFoods,
  categories: staticCategories,
  restaurants: staticRestaurants,
  ready: false,
};

const MenuContext = createContext<MenuValue>(initial);

/**
 * Загружает меню из SQLite и отдаёт экранам. До окончания загрузки
 * используются данные из src/data.ts как мгновенный fallback.
 */
export function MenuProvider({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const [value, setValue] = useState<MenuValue>(initial);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [foods, categories, restaurants] = await Promise.all([
          getFoods(db),
          getCategories(db),
          getRestaurants(db),
        ]);
        if (!alive) return;
        setValue({
          foods: foods.length ? foods : staticFoods,
          categories: categories.length ? categories : staticCategories,
          restaurants: restaurants.length ? restaurants : staticRestaurants,
          ready: true,
        });
      } catch (e) {
        console.warn('Failed to load menu from SQLite', e);
        if (alive) setValue((v) => ({ ...v, ready: true }));
      }
    })();
    return () => {
      alive = false;
    };
  }, [db]);

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export function useMenu(): MenuValue {
  return useContext(MenuContext);
}
