import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Btn from '../components/Btn';
import FoodImage from '../components/FoodImage';
import { slides } from '../data';
import { slideCover } from '../foodImages';
import { C, TOP } from '../theme';

type Props = { onDone: () => void };

export default function OnboardingScreen({ onDone }: Props) {
  const [i, setI] = useState(0);
  const sl = slides[i];
  const last = i === slides.length - 1;

  return (
    <View style={s.container}>
      <View style={s.body}>
        <FoodImage
          source={slideCover(i)}
          emoji={sl.e}
          emojiSize={110}
          radius={140}
          style={s.illus}
        />
        <Text style={s.title}>{sl.t}</Text>
        <Text style={s.desc}>{sl.d}</Text>
        <View style={{ flexDirection: 'row', marginTop: 24 }}>
          {slides.map((_, k) => (
            <View key={k} style={[s.dot, k === i && { backgroundColor: C.orange, width: 22 }]} />
          ))}
        </View>
      </View>
      <View style={{ paddingBottom: 32, alignItems: 'center' }}>
        <View style={{ width: '100%' }}>
          <Btn title={last ? 'GET STARTED' : 'NEXT'} onPress={() => (last ? onDone() : setI(i + 1))} />
        </View>
        {!last && (
          <TouchableOpacity onPress={onDone} style={{ marginTop: 16 }}>
            <Text style={{ color: C.text }}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.white, paddingTop: TOP, paddingHorizontal: 24 },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  illus: {
    width: 280,
    height: 280,
    borderRadius: 140,
    elevation: 12,
    shadowColor: '#20140C',
    shadowOpacity: 0.22,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 16 },
  },
  title: { fontSize: 26, fontWeight: '900', color: C.navy, marginTop: 40, textAlign: 'center' },
  desc: { textAlign: 'center', color: '#646982', marginTop: 14, lineHeight: 22 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.peach, marginHorizontal: 5 },
});
