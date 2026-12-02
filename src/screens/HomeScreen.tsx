import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import Round from '../components/Round';
import FoodImage from '../components/FoodImage';
import type { Food } from '../data';
import { useMenu } from '../db/menu';
import { categoryCover, foodSrc, HERO_PHOTO, photoSrc, restaurantCover } from '../foodImages';
import { C, TOP, common } from '../theme';

type Props = {
  go: (screen: string) => void;
  cartCount: number;
  onFood: (f: Food) => void;
  onAdd: (f: Food) => void;
  favs: number[];
  onFav: (id: number) => void;
};

export default function HomeScreen({ go, cartCount, onFood, onAdd, favs, onFav }: Props) {
  const { categories, foods, restaurants } = useMenu();
  const [cat, setCat] = useState(0);
  const [offer, setOffer] = useState(true);

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <ScrollView contentContainerStyle={{ paddingTop: TOP, paddingBottom: 36 }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: 24 }}>
          <View style={common.rowBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Round onPress={() => go('profile')}>≡</Round>
              <View style={{ marginLeft: 12 }}>
                <Text style={s.eyebrow}>DELIVER TO</Text>
                <Text style={{ color: C.text, fontWeight: '600' }}>Halal Lab office ▾</Text>
              </View>
            </View>
            <View>
              <Round dark onPress={() => go('cart')}>🛍</Round>
              <View style={s.badge} pointerEvents="none">
                <Text style={{ color: C.white, fontSize: 10, fontWeight: '700' }}>{cartCount}</Text>
              </View>
            </View>
          </View>

          <Text style={{ marginTop: 22, fontSize: 15, color: '#6B7080' }}>
            Hey Halal, <Text style={{ fontWeight: '800', color: C.text }}>Good Afternoon!</Text>
          </Text>

          <TouchableOpacity style={s.search} onPress={() => go('search')} activeOpacity={0.85}>
            <Text style={{ color: C.grey, marginRight: 8 }}>🔍</Text>
            <Text style={{ color: C.grey, flex: 1 }}>Search dishes, restaurants</Text>
            <View style={s.filterDot}>
              <Text style={{ color: C.white, fontSize: 11 }}>⚙</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* промо-баннер с реальным фото */}
        <TouchableOpacity
          activeOpacity={0.92}
          onPress={() => go('coupons')}
          style={{ marginHorizontal: 24, marginTop: 20 }}
        >
          <FoodImage source={photoSrc(HERO_PHOTO)} radius={24} scrim={0.62} style={{ height: 172 }}>
            <View style={s.promoTop}>
              <View style={s.promoPill}>
                <Text style={s.promoPillText}>TODAY ONLY</Text>
              </View>
            </View>
            <View style={s.promoBottom}>
              <Text style={s.promoTitle}>50% OFF{'\n'}first order</Text>
              <View style={s.promoRow}>
                <Text style={s.promoCode}>CODE · FIRST50</Text>
                <View style={s.promoArrow}>
                  <Text style={{ color: C.navy, fontWeight: '900' }}>→</Text>
                </View>
              </View>
            </View>
          </FoodImage>
        </TouchableOpacity>

        <View style={{ paddingHorizontal: 24, marginTop: 26 }}>
          <View style={common.rowBetween}>
            <Text style={s.sectionTitle}>All Categories</Text>
            <TouchableOpacity onPress={() => go('foods')}>
              <Text style={common.small}>See All ›</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 14 }}
        >
          {categories.map((c, k) => (
            <TouchableOpacity
              key={c.n}
              activeOpacity={0.9}
              onPress={() => { setCat(k); go('foods'); }}
              style={[s.catCard, k === cat && { borderColor: C.orange }]}
            >
              <FoodImage source={categoryCover(c.n)} emoji={c.e} emojiSize={28} radius={32} style={s.catImg} />
              <Text style={s.catName} numberOfLines={1}>{c.n}</Text>
              <Text style={common.small}>
                from <Text style={{ color: C.text, fontWeight: '800' }}>${c.p}</Text>
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={{ paddingHorizontal: 24 }}>
          <View style={common.rowBetween}>
            <Text style={s.sectionTitle}>Popular Foods</Text>
            <TouchableOpacity onPress={() => go('foods')}>
              <Text style={common.small}>See All ›</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 14 }}
        >
          {foods.slice(0, 8).map((f) => (
            <TouchableOpacity key={f.id} style={s.foodCard} onPress={() => onFood(f)} activeOpacity={0.9}>
              <FoodImage source={foodSrc(f.id)} emoji={f.e} emojiSize={40} radius={16} style={s.foodImg}>
                <View style={s.rate}>
                  <Text style={s.rateText}>⭐ 4.7</Text>
                </View>
                <TouchableOpacity
                  style={s.favBtn}
                  onPress={() => onFav(f.id)}
                  hitSlop={{ top: 8, left: 8, right: 8, bottom: 8 }}
                >
                  <Text style={{ fontSize: 13 }}>{favs.includes(f.id) ? '❤️' : '🤍'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.addBtn} onPress={() => onAdd(f)} hitSlop={{ top: 8, left: 8, right: 8, bottom: 8 }}>
                  <Text style={{ color: C.orange, fontWeight: '900', fontSize: 18, lineHeight: 20 }}>+</Text>
                </TouchableOpacity>
              </FoodImage>
              <Text style={s.foodName} numberOfLines={1}>{f.name}</Text>
              <Text style={common.small} numberOfLines={1}>{f.place}</Text>
              <View style={[common.rowBetween, { marginTop: 8 }]}>
                <Text style={s.price}>${f.price}</Text>
                <Text style={{ color: C.orange, fontSize: 11, fontWeight: '800' }}>20 min</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={{ paddingHorizontal: 24 }}>
          <View style={[common.rowBetween, { marginTop: 6 }]}>
            <Text style={s.sectionTitle}>Open Restaurants</Text>
            <TouchableOpacity onPress={() => go('foods')}>
              <Text style={common.small}>See All ›</Text>
            </TouchableOpacity>
          </View>

          {restaurants.map((r) => (
            <TouchableOpacity key={r.n} onPress={() => go('foods')} style={s.restCard} activeOpacity={0.92}>
              <FoodImage source={restaurantCover(r.n)} emoji={r.e} emojiSize={56} radius={18} scrim={0.55} style={{ height: 152 }}>
                <View style={s.restOverlay}>
                  <View style={s.restPill}>
                    <Text style={s.restPillText}>OPEN</Text>
                  </View>
                  <Text style={s.restName}>{r.n}</Text>
                  <Text style={s.restTags}>Burger · Chicken · Wings</Text>
                </View>
              </FoodImage>
              <View style={[common.rowBetween, { marginTop: 10 }]}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <View style={s.metaPill}><Text style={s.metaText}>⭐ 4.7</Text></View>
                  <View style={s.metaPill}><Text style={s.metaText}>🚚 Free</Text></View>
                </View>
                <Text style={{ color: C.orange, fontSize: 12, fontWeight: '800' }}>🕒 20 min</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <Modal transparent visible={offer} animationType="fade">
        <View style={s.overlay}>
          <View style={s.offer}>
            <TouchableOpacity style={s.close} onPress={() => setOffer(false)}>
              <Text style={{ color: C.orange, fontWeight: '800' }}>✕</Text>
            </TouchableOpacity>
            <Text style={s.offerTitle}>Hurry Offers!</Text>
            <Text style={s.offerCode}>#1243CD2</Text>
            <Text style={{ color: C.white, textAlign: 'center' }}>Use the cupon get 25% discount</Text>
            <TouchableOpacity style={s.gotIt} onPress={() => setOffer(false)}>
              <Text style={{ color: C.white, fontWeight: '800' }}>GOT IT</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  eyebrow: { color: C.orange, fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  badge: { position: 'absolute', right: -4, top: -4, backgroundColor: C.orange, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  search: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.input, height: 54, borderRadius: 14, paddingHorizontal: 16, marginTop: 18 },
  filterDot: { width: 28, height: 28, borderRadius: 10, backgroundColor: C.orange, alignItems: 'center', justifyContent: 'center' },
  promoTop: { position: 'absolute', top: 14, left: 16 },
  promoPill: { backgroundColor: 'rgba(255,255,255,0.92)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  promoPillText: { fontSize: 10, fontWeight: '900', color: C.navy, letterSpacing: 0.6 },
  promoBottom: { position: 'absolute', left: 18, right: 18, bottom: 16 },
  promoTitle: { color: C.white, fontSize: 26, fontWeight: '900', lineHeight: 29 },
  promoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  promoCode: { color: C.white, fontSize: 11, fontWeight: '800', letterSpacing: 1.4, opacity: 0.9 },
  promoArrow: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: C.text },
  catCard: { width: 104, backgroundColor: C.white, borderRadius: 22, paddingVertical: 12, paddingHorizontal: 8, marginRight: 12, alignItems: 'center', borderWidth: 1.5, borderColor: 'transparent', elevation: 3, shadowColor: '#20140C', shadowOpacity: 0.07, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
  catImg: { width: 62, height: 62, borderRadius: 31 },
  catName: { fontWeight: '800', marginTop: 8, marginBottom: 2, color: C.text, fontSize: 13 },
  foodCard: { width: 168, backgroundColor: C.white, borderRadius: 22, padding: 10, marginRight: 13, elevation: 4, shadowColor: '#20140C', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 7 } },
  foodImg: { height: 114, borderRadius: 16 },
  rate: { position: 'absolute', top: 8, left: 8, backgroundColor: 'rgba(18,18,35,0.55)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  rateText: { color: C.white, fontSize: 10, fontWeight: '800' },
  addBtn: { position: 'absolute', right: 8, bottom: 8, width: 32, height: 32, borderRadius: 16, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', elevation: 3 },
  favBtn: { position: 'absolute', top: 8, right: 8, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center' },
  foodName: { fontWeight: '800', color: C.text, marginTop: 9, fontSize: 14 },
  price: { fontSize: 17, fontWeight: '900', color: C.text },
  restCard: { backgroundColor: C.white, borderRadius: 20, padding: 8, marginTop: 14, elevation: 4, shadowColor: '#20140C', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 7 } },
  restOverlay: { position: 'absolute', left: 14, right: 14, bottom: 12 },
  restPill: { alignSelf: 'flex-start', backgroundColor: '#39C26D', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, marginBottom: 6 },
  restPillText: { color: C.white, fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  restName: { color: C.white, fontSize: 17, fontWeight: '900' },
  restTags: { color: 'rgba(255,255,255,0.8)', fontSize: 11, marginTop: 2 },
  metaPill: { backgroundColor: '#FFF3E8', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  metaText: { color: C.text, fontSize: 11, fontWeight: '700' },
  overlay: { flex: 1, backgroundColor: 'rgba(24,28,46,0.65)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  offer: { width: '100%', borderRadius: 24, backgroundColor: '#F2A500', padding: 28, alignItems: 'center' },
  close: { position: 'absolute', right: -6, top: -6, width: 34, height: 34, borderRadius: 17, backgroundColor: C.yellow, alignItems: 'center', justifyContent: 'center' },
  offerTitle: { color: C.white, fontSize: 28, fontWeight: '900', marginTop: 8 },
  offerCode: { color: C.white, fontSize: 24, fontWeight: '800', marginVertical: 24 },
  gotIt: { marginTop: 28, width: '100%', height: 52, borderRadius: 8, borderWidth: 1.5, borderColor: C.white, alignItems: 'center', justifyContent: 'center' },
});
