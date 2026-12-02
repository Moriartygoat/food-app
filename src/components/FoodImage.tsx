import React, { useCallback, useRef, useState } from 'react';
import { Animated, Image, Platform, StyleSheet, Text, View } from 'react-native';
import type { ImageSourcePropType, StyleProp, ViewStyle } from 'react-native';

type Props = {
  source?: ImageSourcePropType;
  /** эмодзи-заглушка, пока фото грузится / если фото нет */
  emoji?: string;
  /** размер эмодзи-заглушки */
  emojiSize?: number;
  /** радиус скругления (по умолчанию 18) */
  radius?: number;
  /** тёмная градиентная подложка снизу — для текста поверх фото */
  scrim?: number; // 0..1, по умолчанию 0
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
};

const SCRIM_STEPS = 24;

/**
 * Фото блюда с плавным появлением и эмодзи-заглушкой.
 * Размер задаётся через style (height / width / flex).
 */
export default function FoodImage({
  source,
  emoji = '🍽',
  emojiSize = 34,
  radius = 18,
  scrim = 0,
  style,
  children,
}: Props) {
  const [failed, setFailed] = useState(false);
  const opacity = useRef(new Animated.Value(Platform.OS === 'web' ? 1 : 0)).current;

  const onLoad = useCallback(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 260,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [opacity]);

  const showPhoto = !!source && !failed;

  return (
    <View style={[{ borderRadius: radius, backgroundColor: '#FFEBDD', overflow: 'hidden' }, style]}>
      {/* заглушка */}
      <View style={[StyleSheet.absoluteFill, s.center]}>
        <Text style={{ fontSize: emojiSize, opacity: showPhoto ? 0 : 0.45 }}>{emoji}</Text>
      </View>

      {showPhoto && (
        <Animated.Image
          source={source}
          resizeMode="cover"
          onLoad={onLoad}
          onError={() => setFailed(true)}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            opacity,
          }}
        />
      )}

      {scrim > 0 && (
        <View style={s.scrimWrap} pointerEvents="none">
          {Array.from({ length: SCRIM_STEPS }, (_, i) => (
            <View
              key={i}
              style={{
                flex: 1,
                backgroundColor: `rgba(9,11,18,${(((i + 1) / SCRIM_STEPS) * scrim).toFixed(3)})`,
              }}
            />
          ))}
        </View>
      )}

      {children}
    </View>
  );
}

const s = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  scrimWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '65%' },
});
