import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import Round from '../components/Round';
import Btn from '../components/Btn';
import MapView from '../components/MapView';
import FoodImage from '../components/FoodImage';
import { C, TOP, common } from '../theme';
import { Item } from '../types';
import { photoSrc } from '../foodImages';

type Props = {
  back: () => void;
  items: Item[];
  setItems: (items: Item[]) => void;
  onPlace: () => void;
  address: string;
  coords: { lat: number; lng: number } | null;
  onEditAddress: () => void;
  couponCode?: string;
  discount?: number;
  totalAfter?: number;
  onPromo: () => void;
};

export default function CartScreen({
  back,
  items,
  setItems,
  onPlace,
  address,
  coords,
  onEditAddress,
  couponCode,
  discount = 0,
  totalAfter,
  onPromo,
}: Props) {
  const total = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const change = (k: number, d: number) =>
    setItems(items.map((it, j) => (j === k ? { ...it, qty: Math.max(1, it.qty + d) } : it)));
  const remove = (k: number) => setItems(items.filter((_, j) => j !== k));

  return (
    <View style={{ flex: 1, backgroundColor: C.navy }}>
      <View style={[common.rowBetween, { paddingTop: TOP, paddingHorizontal: 24 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Round onPress={back}>‹</Round>
          <Text style={{ color: C.white, marginLeft: 14 }}>Cart</Text>
        </View>
        <Text style={{ color: C.orange, fontSize: 12, textDecorationLine: 'underline' }}>EDIT ITEMS</Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 24 }} showsVerticalScrollIndicator={false}>
        {items.length === 0 && (
          <View style={{ alignItems: 'center', marginTop: 50 }}>
            <Text style={{ fontSize: 48 }}>🛍</Text>
            <Text style={{ color: C.grey, textAlign: 'center', marginTop: 12 }}>Your cart is empty</Text>
          </View>
        )}
        {items.map((it, k) => (
          <View key={k} style={s.row}>
            <FoodImage source={photoSrc(it.photo)} emoji={it.e} emojiSize={40} radius={18} style={s.img} />
            <View style={{ marginLeft: 16, flex: 1 }}>
              <View style={common.rowBetween}>
                <Text style={{ color: C.white, flex: 1, paddingRight: 8 }} numberOfLines={2}>{it.name}</Text>
                <TouchableOpacity onPress={() => remove(k)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  <Text style={{ color: '#6E7491', fontSize: 16 }}>✕</Text>
                </TouchableOpacity>
              </View>
              <Text style={{ color: C.orange, fontSize: 12, marginTop: 2 }}>${it.price} each</Text>
              <Text style={{ color: C.white, fontSize: 20, fontWeight: '800', marginVertical: 6 }}>${it.price * it.qty}</Text>
              <View style={common.rowBetween}>
                <View style={s.qtyWrap}>
                  <TouchableOpacity onPress={() => change(k, -1)} style={s.mini}>
                    <Text style={{ color: C.white }}>−</Text>
                  </TouchableOpacity>
                  <Text style={{ color: C.white, marginHorizontal: 14, fontWeight: '700' }}>{it.qty}</Text>
                  <TouchableOpacity onPress={() => change(k, 1)} style={s.mini}>
                    <Text style={{ color: C.white }}>+</Text>
                  </TouchableOpacity>
                </View>
                <Text style={{ color: C.grey, fontSize: 12 }}>🍴 Fresh</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={s.sheet}>
        <View style={common.rowBetween}>
          <Text style={common.label}>DELIVERY ADDRESS</Text>
          <TouchableOpacity onPress={onEditAddress}>
            <Text style={{ color: C.orange, fontSize: 12 }}>EDIT</Text>
          </TouchableOpacity>
        </View>

        {coords && (
          <View style={{ marginBottom: 10 }}>
            <MapView
              key={`${coords.lat},${coords.lng}`}
              lat={coords.lat}
              lng={coords.lng}
              interactive={false}
              height={130}
            />
          </View>
        )}

        <TouchableOpacity onPress={onEditAddress} style={[common.input, { justifyContent: 'center', marginBottom: 16 }]}>
          <Text numberOfLines={1} style={{ color: address ? C.text : C.grey }}>{address || 'Add delivery address'}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={onPromo} style={[common.rowBetween, { marginBottom: 16 }]}>
          <Text style={{ color: C.orange, fontWeight: '700', fontSize: 13 }}>
            🎟️ {couponCode ? `${couponCode} applied` : 'Add promo code'}
          </Text>
          {couponCode && discount > 0 ? (
            <Text style={{ color: '#059C6A', fontWeight: '800', fontSize: 13 }}>−${discount.toFixed(2)}</Text>
          ) : (
            <Text style={{ color: C.orange, fontSize: 18 }}>›</Text>
          )}
        </TouchableOpacity>

        <View style={[common.rowBetween, { marginBottom: 16 }]}>
          <View>
            <Text style={common.label}>TOTAL</Text>
            {discount > 0 && (
              <Text style={{ color: C.grey, fontSize: 13, textDecorationLine: 'line-through' }}>
                ${total.toFixed(2)}
              </Text>
            )}
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ color: C.text, fontSize: 28, fontWeight: '800' }}>
              ${(totalAfter ?? total).toFixed(2)}
            </Text>
            {discount > 0 && (
              <Text style={{ color: '#059C6A', fontSize: 12, fontWeight: '700' }}>
                You save ${discount.toFixed(2)}
              </Text>
            )}
          </View>
        </View>
        <Btn title="PLACE ORDER" onPress={items.length ? onPlace : () => {}} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: 22 },
  img: { width: 104, height: 104, borderRadius: 18 },
  mini: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#3A3F5C', alignItems: 'center', justifyContent: 'center' },
  qtyWrap: { flexDirection: 'row', alignItems: 'center' },
  sheet: { backgroundColor: C.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
});
