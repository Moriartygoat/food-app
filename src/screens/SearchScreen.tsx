import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import Round from '../components/Round';
import FoodImage from '../components/FoodImage';
import type { Food } from '../data';
import { useMenu } from '../db/menu';
import { foodSrc, restaurantCover } from '../foodImages';
import { C, TOP, common } from '../theme';

type Props = { back: () => void; go: (screen: string) => void; onFood: (f: Food) => void };

export default function SearchScreen({ back, go, onFood }: Props) {
  const { foods, restaurants } = useMenu();
  const [q, setQ] = useState('');
  const found = restaurants.filter((r) => r.n.toLowerCase().includes(q.toLowerCase()));
  const foodFound = q ? foods.filter((f) => f.name.toLowerCase().includes(q.toLowerCase())) : [];
  const popular = foods.filter((f) => f.cat === 'Pizza').slice(0, 2);

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <ScrollView contentContainerStyle={{ paddingTop: TOP, paddingHorizontal: 24, paddingBottom: 32 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={common.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Round onPress={back}>‹</Round>
            <Text style={{ color: C.text, marginLeft: 14, fontWeight: '600' }}>Search</Text>
          </View>
          <Round dark onPress={() => go('cart')}>🛍</Round>
        </View>

        <View style={s.search}>
          <Text style={{ color: C.grey }}>🔍  </Text>
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search dishes, restaurants"
            placeholderTextColor={C.grey}
            style={{ flex: 1, color: C.text }}
          />
          {q.length > 0 && (
            <TouchableOpacity onPress={() => setQ('')}>
              <Text style={{ color: C.grey }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={[s.h2, { marginTop: 22 }]}>Recent Keywords</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
          {['Burger', 'Sandwich', 'Pizza', 'Pasta'].map((k) => (
            <TouchableOpacity key={k} onPress={() => setQ(k)} style={s.chip}>
              <Text style={{ color: C.text }}>{k}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {foodFound.length > 0 && (
          <>
            <Text style={[s.h2, { marginTop: 22, marginBottom: 6 }]}>Dishes</Text>
            {foodFound.map((f) => (
              <TouchableOpacity key={f.id} style={s.row} onPress={() => onFood(f)} activeOpacity={0.85}>
                <FoodImage source={foodSrc(f.id)} emoji={f.e} emojiSize={20} radius={12} style={s.thumb} />
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={{ color: C.text, fontWeight: '600' }} numberOfLines={1}>{f.name}</Text>
                  <Text style={common.small}>{f.place} · ${f.price}</Text>
                </View>
                <Text style={{ color: C.grey }}>›</Text>
              </TouchableOpacity>
            ))}
          </>
        )}

        {q.length > 0 && foodFound.length === 0 && found.length === 0 && (
          <View style={{ alignItems: 'center', marginTop: 30 }}>
            <Text style={{ fontSize: 40 }}>🍽</Text>
            <Text style={common.small}>Nothing found for “{q}”</Text>
          </View>
        )}

        <Text style={[s.h2, { marginTop: 22, marginBottom: 6 }]}>Suggested Restaurants</Text>
        {found.map((r) => (
          <View key={r.n} style={s.row}>
            <FoodImage source={restaurantCover(r.n)} emoji={r.e} emojiSize={20} radius={12} style={s.thumb} />
            <View style={{ marginLeft: 12 }}>
              <Text style={{ color: C.text }}>{r.n}</Text>
              <Text style={common.small}>⭐ 4.7 · 🚚 Free</Text>
            </View>
          </View>
        ))}

        <Text style={[s.h2, { marginTop: 22, marginBottom: 12 }]}>Popular Fast Food</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {popular.map((f) => (
            <TouchableOpacity key={f.id} style={s.card} onPress={() => onFood(f)} activeOpacity={0.9}>
              <FoodImage source={foodSrc(f.id)} emoji={f.e} emojiSize={40} radius={14} style={s.cardImg} />
              <Text style={{ fontWeight: '800', color: C.text, marginTop: 8 }} numberOfLines={1}>{f.name}</Text>
              <Text style={common.small} numberOfLines={1}>{f.place}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.input, height: 52, borderRadius: 10, paddingHorizontal: 16, marginTop: 18 },
  chip: { borderWidth: 1, borderColor: '#EDEDED', borderRadius: 30, paddingHorizontal: 18, paddingVertical: 10, marginRight: 10 },
  h2: { fontSize: 16, color: C.text, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F2F2F2' },
  thumb: { width: 48, height: 48, borderRadius: 12 },
  card: { width: '48%', backgroundColor: C.white, borderRadius: 20, padding: 12, elevation: 4, shadowColor: '#20140C', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  cardImg: { height: 92, borderRadius: 14 },
});
