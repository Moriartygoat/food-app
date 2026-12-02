import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { photoSrc } from '../foodImages';

export type Theme = {
  /** вертикальный градиент: верх / середина / низ */
  colors: [string, string, string];
  accent: string;
  /** ключ фото из foodImages.PHOTO */
  photo: string;
  title: string;
  sub: string;
};

export const themes: Record<string, Theme> = {
  default: {
    colors: ['rgba(255,190,120,0.20)', 'rgba(255,255,255,0)', 'rgba(255,118,34,0.12)'],
    accent: '#FF7622', photo: 'burger-7', title: 'All Foods', sub: 'Everything you love, delivered hot',
  },
  Burger: {
    colors: ['rgba(255,176,90,0.22)', 'rgba(255,255,255,0)', 'rgba(150,78,30,0.12)'],
    accent: '#F08A24', photo: 'burger-5', title: 'Juicy Burgers', sub: 'Up to 30% off today',
  },
  Pizza: {
    colors: ['rgba(255,110,80,0.20)', 'rgba(255,255,255,0)', 'rgba(255,190,70,0.14)'],
    accent: '#E5452F', photo: 'pizza-2', title: 'Hot Pizzas', sub: 'Fresh from the oven in 20 min',
  },
  'Hot Dog': {
    colors: ['rgba(255,210,80,0.22)', 'rgba(255,255,255,0)', 'rgba(220,90,50,0.12)'],
    accent: '#E8A80C', photo: 'hotdog-6', title: 'Street Hot Dogs', sub: 'Classic taste, big size',
  },
  Fries: {
    colors: ['rgba(255,225,110,0.22)', 'rgba(255,255,255,0)', 'rgba(255,150,60,0.12)'],
    accent: '#F2B705', photo: 'fries-7', title: 'Crispy Fries', sub: 'Golden and super crunchy',
  },
  Chicken: {
    colors: ['rgba(255,170,90,0.22)', 'rgba(255,255,255,0)', 'rgba(200,70,40,0.12)'],
    accent: '#D9701C', photo: 'chicken-1', title: 'Fried Chicken', sub: 'Spicy wings and crispy buckets',
  },
  Shawarma: {
    colors: ['rgba(240,200,140,0.24)', 'rgba(255,255,255,0)', 'rgba(130,170,80,0.12)'],
    accent: '#C9822B', photo: 'shawarma-4', title: 'Shawarma', sub: 'Juicy meat, fresh vegetables',
  },
  Tacos: {
    colors: ['rgba(130,200,100,0.20)', 'rgba(255,255,255,0)', 'rgba(255,200,70,0.13)'],
    accent: '#3FA34D', photo: 'tacos-4', title: 'Mexican Tacos', sub: 'Spicy, fresh and colorful',
  },
  Sandwich: {
    colors: ['rgba(160,210,110,0.20)', 'rgba(255,255,255,0)', 'rgba(255,180,90,0.12)'],
    accent: '#6BA83A', photo: 'sandwich-2', title: 'Sandwiches', sub: 'Fresh bread, tasty filling',
  },
  Donut: {
    colors: ['rgba(255,160,200,0.24)', 'rgba(255,255,255,0)', 'rgba(180,130,255,0.12)'],
    accent: '#E0559C', photo: 'donut-7', title: 'Sweet Donuts', sub: 'Buy 5, get 1 free',
  },
  Drinks: {
    colors: ['rgba(120,200,255,0.22)', 'rgba(255,255,255,0)', 'rgba(130,230,200,0.13)'],
    accent: '#2E8BE6', photo: 'drinks-3', title: 'Cold Drinks', sub: 'Refresh yourself',
  },
  Dessert: {
    colors: ['rgba(210,150,255,0.22)', 'rgba(255,255,255,0)', 'rgba(255,160,190,0.13)'],
    accent: '#A24BC9', photo: 'dessert-1', title: 'Desserts', sub: 'Something sweet after dinner',
  },
  Pasta: {
    colors: ['rgba(255,130,90,0.20)', 'rgba(255,255,255,0)', 'rgba(255,210,100,0.13)'],
    accent: '#D6452D', photo: 'pasta-2', title: 'Italian Pasta', sub: 'Made fresh every day',
  },
};

export const getTheme = (k?: string): Theme => themes[k ?? 'default'] ?? themes.default;

// "rgba(r,g,b,a)" -> тот же цвет, но прозрачность умножена на k
const withAlpha = (rgba: string, k: number) => {
  const m = rgba.match(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/);
  if (!m) return rgba;
  return `rgba(${m[1]},${m[2]},${m[3]},${(parseFloat(m[4]) * k).toFixed(3)})`;
};

const STRIPS = 30;

/**
 * Лёгкий «премиальный» фон: мягкий цветовой градиент + размытые фото блюд,
 * которые медленно «дышат». Рисуется поверх экрана (pointerEvents none),
 * поэтому прозрачности намеренно низкие.
 */
export default function FoodBackground({ theme = 'default' }: { theme?: string }) {
  const t = getTheme(theme);
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 7000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 7000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const strips = Array.from({ length: STRIPS }, (_, i) => {
    const p = i / (STRIPS - 1);
    return p < 0.5 ? withAlpha(t.colors[0], 1 - p * 2) : withAlpha(t.colors[2], (p - 0.5) * 2);
  });

  const scaleA = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });
  const scaleB = pulse.interpolate({ inputRange: [0, 1], outputRange: [1.07, 1] });
  const shiftY = pulse.interpolate({ inputRange: [0, 1], outputRange: [0, -16] });
  const shiftX = pulse.interpolate({ inputRange: [0, 1], outputRange: [0, 14] });

  const photo = photoSrc(t.photo);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={StyleSheet.absoluteFill}>
        {strips.map((c, i) => (
          <View key={i} style={{ flex: 1, backgroundColor: c }} />
        ))}
      </View>

      {/* световое пятно акцента */}
      <View
        style={{
          position: 'absolute',
          top: -120,
          left: -80,
          width: 300,
          height: 300,
          borderRadius: 150,
          backgroundColor: t.accent,
          opacity: 0.045,
        }}
      />

      {/* размытые фото блюд по углам */}
      {photo && (
        <Animated.Image
          source={photo}
          blurRadius={28}
          style={{
            position: 'absolute',
            top: -60,
            right: -90,
            width: 320,
            height: 320,
            borderRadius: 160,
            opacity: 0.15,
            transform: [{ scale: scaleA }, { translateY: shiftY }],
          }}
        />
      )}
      {photo && (
        <Animated.Image
          source={photo}
          blurRadius={36}
          style={{
            position: 'absolute',
            bottom: -130,
            left: -110,
            width: 300,
            height: 300,
            borderRadius: 150,
            opacity: 0.11,
            transform: [{ scale: scaleB }, { translateX: shiftX }],
          }}
        />
      )}
    </View>
  );
}
