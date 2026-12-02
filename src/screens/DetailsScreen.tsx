import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import Round from '../components/Round';
import Btn from '../components/Btn';
import FoodImage from '../components/FoodImage';
import { C, TOP, common } from '../theme';
import { Item } from '../types';
import type { Food } from '../data';
import { foodPhotoKey, foodSrc } from '../foodImages';

type Props = {
  back: () => void;
  onAdd: (item: Item) => void;
  food: Food;
  fav: boolean;
  onFav: () => void;
};

export default function DetailsScreen({ back, onAdd, food, fav, onFav }: Props) {
  const kinds = food.kinds ?? [];
  const [size, setSize] = useState(14);
  const [qty, setQty] = useState(1);
  const [kind, setKind] = useState(kinds[0] ?? '');
  const unit = size === 10 ? Math.round(food.price * 0.75) : size === 14 ? food.price : Math.round(food.price * 1.25);
  const itemName = kind ? `${food.name} (${kind})` : food.name;

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <ScrollView contentContainerStyle={{ paddingTop: TOP, paddingBottom: 190 }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: 24 }}>
          <View style={common.rowBetween}>
            <Round onPress={back}>‹</Round>
            <Text style={{ color: C.text, fontWeight: '600' }}>Details</Text>
            <Round onPress={onFav}>{fav ? '❤️' : '🤍'}</Round>
          </View>

          <View style={{ marginTop: 16 }}>
            <FoodImage
              source={foodSrc(food.id)}
              emoji={food.e}
              emojiSize={92}
              radius={28}
              scrim={0.42}
              style={{ height: 300 }}
            >
              <View style={s.heroBadges}>
                <View style={s.heroPill}><Text style={s.heroPillText}>⭐ 4.7</Text></View>
                <View style={s.heroPill}><Text style={s.heroPillText}>🚚 Free</Text></View>
                <View style={s.heroPill}><Text style={s.heroPillText}>🕒 20 min</Text></View>
              </View>
            </FoodImage>
          </View>

          <View style={s.chip}>
            <Text style={common.small}>🔴 {food.place}</Text>
          </View>
          <Text style={s.title}>{food.name}</Text>
          <Text style={s.desc}>
            Fresh and tasty, prepared by our chef and delivered hot to your door.
          </Text>

          {kinds.length > 0 && (
            <>
              <Text style={[common.label, { marginTop: 18 }]}>TYPE:</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {kinds.map((k) => (
                  <TouchableOpacity
                    key={k}
                    onPress={() => setKind(k)}
                    style={[s.kind, kind === k && { backgroundColor: C.orange, borderColor: C.orange }]}
                  >
                    <Text style={{ color: kind === k ? C.white : C.text }}>{k}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 18 }}>
            <Text style={[common.label, { marginBottom: 0, marginRight: 14 }]}>SIZE:</Text>
            {[10, 14, 16].map((z) => (
              <TouchableOpacity key={z} onPress={() => setSize(z)} style={[s.size, size === z && { backgroundColor: C.orange }]}>
                <Text style={{ color: size === z ? C.white : C.text }}>{z}"</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[common.label, { marginTop: 20 }]}>INGREDIENTS</Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {['🧂', '🍗', '🧅', '🧄', '🌶'].map((e) => (
              <View key={e} style={s.ingr}>
                <Text style={{ fontSize: 18 }}>{e}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={s.bottomBar}>
        <View style={common.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <FoodImage source={foodSrc(food.id)} emoji={food.e} emojiSize={20} radius={12} style={{ width: 46, height: 46 }} />
            <View style={{ marginLeft: 12 }}>
              <Text style={common.small}>Total price</Text>
              <Text style={{ fontSize: 26, fontWeight: '900', color: C.text }}>${unit * qty}</Text>
            </View>
          </View>
          <View style={s.qty}>
            <TouchableOpacity onPress={() => setQty(Math.max(1, qty - 1))} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Text style={s.qtyBtn}>−</Text>
            </TouchableOpacity>
            <Text style={{ color: C.white, marginHorizontal: 14, fontWeight: '700' }}>{qty}</Text>
            <TouchableOpacity onPress={() => setQty(qty + 1)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Text style={s.qtyBtn}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={{ height: 14 }} />
        <Btn
          title="ADD TO CART"
          onPress={() => onAdd({ name: itemName, price: unit, qty, e: food.e, photo: foodPhotoKey(food.id) })}
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  heroBadges: { position: 'absolute', left: 14, bottom: 14, flexDirection: 'row', gap: 8 },
  heroPill: { backgroundColor: 'rgba(255,255,255,0.92)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  heroPillText: { color: C.navy, fontSize: 11, fontWeight: '800' },
  chip: { alignSelf: 'flex-start', borderWidth: 1, borderColor: '#EDEDED', borderRadius: 30, paddingHorizontal: 14, paddingVertical: 8, marginTop: 16 },
  title: { fontSize: 24, fontWeight: '900', marginTop: 14, color: C.text, letterSpacing: -0.2 },
  desc: { color: '#6B7080', marginTop: 8, lineHeight: 20 },
  kind: { borderWidth: 1, borderColor: '#EDEDED', borderRadius: 30, paddingHorizontal: 16, paddingVertical: 9 },
  size: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#F0F5FA', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  ingr: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#FFF1E8', alignItems: 'center', justifyContent: 'center' },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: C.white, padding: 20, borderTopLeftRadius: 26, borderTopRightRadius: 26, elevation: 12, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 20, shadowOffset: { width: 0, height: -6 } },
  qty: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.navy, borderRadius: 30, paddingHorizontal: 14, height: 48 },
  qtyBtn: { color: C.white, fontSize: 20, paddingHorizontal: 6 },
});
