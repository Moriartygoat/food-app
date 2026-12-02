import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import Round from '../components/Round';
import FoodImage from '../components/FoodImage';
import type { Food } from '../data';
import { useMenu } from '../db/menu';
import { foodSrc, restaurantCover } from '../foodImages';
import { C, TOP, common } from '../theme';

type Props = {
  back: () => void;
  go: (screen: string) => void;
  onFood: (f: Food) => void;
  onAdd: (f: Food) => void;
  favs: number[];
  onFav: (id: number) => void;
};

export default function FoodsScreen({ back, go, onFood, onAdd, favs, onFav }: Props) {
  const { categories, foods, restaurants } = useMenu();
  const [cat, setCat] = useState('All');
  const list = cat === 'All' ? foods : foods.filter((f) => f.cat === cat);

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <ScrollView contentContainerStyle={{ paddingTop: TOP, paddingHorizontal: 24, paddingBottom: 36 }} showsVerticalScrollIndicator={false}>
        <View style={common.rowBetween}>
          <Round onPress={back}>‹</Round>
          <View style={s.pill}>
            <Text style={s.pillText}>{cat.toUpperCase()} ▾</Text>
          </View>
          <Round dark onPress={() => go('search')}>🔍</Round>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 18 }}>
          {['All', ...categories.map((c) => c.n)].map((n) => (
            <TouchableOpacity
              key={n}
              onPress={() => setCat(n)}
              activeOpacity={0.85}
              style={[s.chip, cat === n && { backgroundColor: C.orange, borderColor: C.orange }]}
            >
              <Text style={{ color: cat === n ? C.white : C.text, fontWeight: '600' }}>{n}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={[common.rowBetween, { marginTop: 22, marginBottom: 14 }]}>
          <Text style={s.sectionTitle}>
            {cat === 'All' ? 'Popular Foods' : cat}
          </Text>
          <Text style={common.small}>{list.length} dishes</Text>
        </View>

        <View style={s.grid}>
          {list.map((f) => (
            <TouchableOpacity key={f.id} style={s.card} onPress={() => onFood(f)} activeOpacity={0.9}>
              <FoodImage source={foodSrc(f.id)} emoji={f.e} emojiSize={46} radius={16} style={s.cardImg}>
                <View style={s.rate}>
                  <Text style={s.rateText}>⭐ 4.7</Text>
                </View>
                <TouchableOpacity
                  style={s.favBtn}
                  onPress={() => onFav(f.id)}
                  hitSlop={{ top: 8, left: 8, right: 8, bottom: 8 }}
                >
                  <Text style={{ fontSize: 12 }}>{favs.includes(f.id) ? '❤️' : '🤍'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.addBtn} onPress={() => onAdd(f)} hitSlop={{ top: 8, left: 8, right: 8, bottom: 8 }}>
                  <Text style={{ color: C.orange, fontWeight: '900', fontSize: 18, lineHeight: 20 }}>+</Text>
                </TouchableOpacity>
              </FoodImage>
              <Text style={s.name} numberOfLines={1}>{f.name}</Text>
              <Text style={common.small} numberOfLines={1}>{f.place}</Text>
              <View style={[common.rowBetween, { marginTop: 8 }]}>
                <Text style={s.price}>${f.price}</Text>
                <Text style={s.time}>20 min</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[s.sectionTitle, { marginTop: 14, marginBottom: 4 }]}>Open Restaurants</Text>
        {restaurants.map((r) => (
          <TouchableOpacity key={r.n} style={s.restCard} onPress={() => go('foods')} activeOpacity={0.92}>
            <FoodImage source={restaurantCover(r.n)} emoji={r.e} emojiSize={50} radius={16} scrim={0.5} style={{ height: 132 }}>
              <View style={s.restOverlay}>
                <Text style={s.restName}>{r.n}</Text>
                <Text style={s.restTags}>⭐ 4.7 · 🚚 Free · 🕒 20 min</Text>
              </View>
            </FoodImage>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  pill: { borderWidth: 1, borderColor: '#EDEDED', borderRadius: 30, paddingHorizontal: 16, paddingVertical: 8 },
  pillText: { color: C.orange, fontSize: 12, fontWeight: '800' },
  chip: { borderWidth: 1, borderColor: '#EDEDED', borderRadius: 30, paddingHorizontal: 18, paddingVertical: 10, marginRight: 10 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: C.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { width: '48%', backgroundColor: C.white, borderRadius: 20, padding: 10, marginBottom: 16, elevation: 4, shadowColor: '#20140C', shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
  cardImg: { height: 118, borderRadius: 16 },
  rate: { position: 'absolute', top: 8, left: 8, backgroundColor: 'rgba(18,18,35,0.55)', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 20 },
  rateText: { color: C.white, fontSize: 9, fontWeight: '800' },
  addBtn: { position: 'absolute', right: 8, bottom: 8, width: 30, height: 30, borderRadius: 15, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', elevation: 3 },
  favBtn: { position: 'absolute', top: 8, right: 8, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center' },
  name: { fontWeight: '800', color: C.text, marginTop: 8, fontSize: 13 },
  price: { fontSize: 16, fontWeight: '900', color: C.text },
  time: { color: C.orange, fontSize: 11, fontWeight: '800' },
  restCard: { backgroundColor: C.white, borderRadius: 18, padding: 8, marginTop: 12, elevation: 3, shadowColor: '#20140C', shadowOpacity: 0.07, shadowRadius: 12, shadowOffset: { width: 0, height: 5 } },
  restOverlay: { position: 'absolute', left: 14, right: 14, bottom: 12 },
  restName: { color: C.white, fontSize: 16, fontWeight: '900' },
  restTags: { color: 'rgba(255,255,255,0.85)', fontSize: 11, marginTop: 3 },
});
