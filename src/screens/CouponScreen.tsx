import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import Header from '../components/Header';
import Btn from '../components/Btn';
import { C, common } from '../theme';
import {
  getCoupons,
  validateCoupon,
  describeCoupon,
  type Coupon,
  type CouponCheck,
} from '../db/repositories';

type Props = {
  back: () => void;
  total: number;
  isFirstOrder: boolean;
  appliedCode?: string;
  onConfirm: (coupon: Coupon) => void;
};

type ValidCoupon = Extract<CouponCheck, { ok: true }>;

export default function CouponScreen({ back, total, isFirstOrder, appliedCode, onConfirm }: Props) {
  const db = useSQLiteContext();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [code, setCode] = useState(appliedCode ?? '');
  const [check, setCheck] = useState<ValidCoupon | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const list = await getCoupons(db);
        if (alive) setCoupons(list);
      } catch (e) {
        console.warn('Failed to load coupons', e);
      }
    })();
    return () => {
      alive = false;
    };
  }, [db]);

  const pickCoupon = (coupon: Coupon) => {
    setCode(coupon.code);
    setCheck(null);
    setError('');
  };

  const apply = async () => {
    const value = code.trim();
    setCheck(null);
    if (!value) {
      setError('Enter a promo code');
      return;
    }

    setBusy(true);
    setError('');
    try {
      const result = await validateCoupon(db, value, total, isFirstOrder);
      if (result.ok) {
        setCode(result.coupon.code);
        setCheck(result);
      } else {
        setError(result.reason);
      }
    } catch (e) {
      console.warn('Failed to validate coupon', e);
      setError('Could not check this coupon. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const confirm = () => {
    if (!check) return;
    onConfirm(check.coupon);
    back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <Header title="Coupons" onBack={back} />
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 0 }} keyboardShouldPersistTaps="handled">
        <View style={s.hero}>
          <Text style={{ fontSize: 52 }}>🎟️</Text>
          <Text style={s.heroTitle}>Have a promo code?</Text>
          <Text style={s.heroText}>
            Enter it below, check the discount and confirm it for your current order.
          </Text>
        </View>

        {appliedCode && !check && (
          <View style={s.applied}>
            <Text style={{ fontSize: 18 }}>✅</Text>
            <Text style={s.appliedText}>
              <Text style={{ fontWeight: '800' }}>{appliedCode}</Text> is applied to this order
            </Text>
          </View>
        )}

        <Text style={[common.label, { marginTop: 4 }]}>PROMO CODE</Text>
        <View style={s.inputRow}>
          <TextInput
            value={code}
            onChangeText={(v) => {
              setCode(v.toUpperCase());
              setCheck(null);
              setError('');
            }}
            placeholder="FIRST50"
            placeholderTextColor={C.grey}
            autoCapitalize="characters"
            autoCorrect={false}
            style={[common.input, { flex: 1 }]}
          />
          <TouchableOpacity
            onPress={apply}
            disabled={busy}
            activeOpacity={0.85}
            style={[s.applyBtn, busy && { opacity: 0.6 }]}
          >
            <Text style={{ color: C.white, fontWeight: '800', fontSize: 13 }}>APPLY</Text>
          </TouchableOpacity>
        </View>

        {error !== '' && (
          <View style={s.error}>
            <Text style={{ color: '#D63031', fontSize: 13, flex: 1 }}>{error}</Text>
          </View>
        )}

        {check && (
          <View style={s.success}>
            <View style={common.rowBetween}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <View style={s.checkIcon}>
                  <Text style={{ color: C.white, fontSize: 16 }}>✓</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={s.successTitle}>{check.coupon.title}</Text>
                  <Text style={common.small}>Code {check.coupon.code} is valid</Text>
                </View>
              </View>
              <Text style={s.discount}>−${check.discountAmount.toFixed(2)}</Text>
            </View>

            <View style={[common.rowBetween, { marginTop: 16 }]}>
              <Text style={{ color: C.text }}>Order total</Text>
              <Text style={{ color: C.text }}>${total.toFixed(2)}</Text>
            </View>
            <View style={[common.rowBetween, { marginTop: 8 }]}>
              <Text style={{ color: C.text, fontWeight: '800' }}>To pay</Text>
              <Text style={{ color: C.orange, fontSize: 22, fontWeight: '900' }}>
                ${check.totalAfter.toFixed(2)}
              </Text>
            </View>

            <View style={{ marginTop: 18 }}>
              <Btn title="CONFIRM & APPLY" onPress={confirm} />
            </View>
          </View>
        )}

        <Text style={[s.sectionTitle, { marginTop: 28 }]}>Available coupons</Text>

        {coupons.length === 0 && (
          <Text style={[common.small, { textAlign: 'center', marginTop: 20 }]}>No coupons yet</Text>
        )}

        {coupons.map((coupon) => {
          const used = coupon.maxUses != null && coupon.usedCount >= coupon.maxUses;
          const disabled = used || !coupon.active;
          return (
            <TouchableOpacity
              key={coupon.id}
              onPress={() => pickCoupon(coupon)}
              disabled={disabled}
              activeOpacity={0.85}
              style={[s.card, disabled && { opacity: 0.5 }, code === coupon.code && s.cardActive]}
            >
              <View style={s.cardIcon}>
                <Text style={{ fontSize: 24 }}>🎟️</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={{ color: C.text, fontWeight: '800' }}>{coupon.title}</Text>
                <Text style={[common.small, { marginTop: 2 }]}>{describeCoupon(coupon)}</Text>
                {coupon.description !== '' && (
                  <Text style={[common.small, { marginTop: 4 }]} numberOfLines={2}>
                    {coupon.description}
                  </Text>
                )}
              </View>
              <View style={{ alignItems: 'flex-end', marginLeft: 8 }}>
                <Text style={s.codeChip}>{coupon.code}</Text>
                {used && <Text style={s.badge}>USED</Text>}
                {!coupon.active && !used && <Text style={s.badge}>OFF</Text>}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: '#FFF3E8', borderRadius: 20, padding: 20, alignItems: 'center', marginBottom: 20 },
  heroTitle: { fontSize: 20, fontWeight: '800', color: C.text, marginTop: 8 },
  heroText: { fontSize: 13, color: '#646982', textAlign: 'center', marginTop: 8, lineHeight: 19 },
  applied: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E9F9F1',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    gap: 10,
  },
  appliedText: { color: '#059C6A', fontSize: 13, flex: 1 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  applyBtn: {
    height: 62,
    borderRadius: 10,
    backgroundColor: C.orange,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: { backgroundColor: '#FDECEC', borderRadius: 10, padding: 12, marginTop: 12 },
  success: {
    backgroundColor: '#F6F8FA',
    borderRadius: 16,
    padding: 18,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E4E9F0',
  },
  checkIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#059C6A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: { color: C.text, fontWeight: '800', marginBottom: 2 },
  discount: { color: '#059C6A', fontWeight: '900', fontSize: 16, marginLeft: 8 },
  sectionTitle: { fontSize: 16, color: C.text, fontWeight: '800', marginBottom: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F6F8FA',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cardActive: { borderColor: C.orange, backgroundColor: '#FFF8F2' },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFE1CE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeChip: {
    color: C.orange,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
    backgroundColor: '#FFF3E8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  badge: { fontSize: 10, fontWeight: '800', color: C.grey, marginTop: 4 },
});
