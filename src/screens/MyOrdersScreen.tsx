import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import Header from '../components/Header';
import { C, common } from '../theme';
import { NavProps } from '../types';
import type { OrderView } from '../db/repositories';

type Props = NavProps & {
  orders?: OrderView[];
  onCancel?: (id: number) => void;
};

const OutBtn = ({ title, filled, onPress }: { title: string; filled?: boolean; onPress: () => void }) => (
  <TouchableOpacity onPress={onPress} style={[s.btn, filled && { backgroundColor: C.orange }]}>
    <Text style={{ color: filled ? C.white : C.orange, fontWeight: '800', fontSize: 12 }}>{title}</Text>
  </TouchableOpacity>
);

export default function MyOrdersScreen({ go, back, orders = [], onCancel }: Props) {
  const [tab, setTab] = useState<'Ongoing' | 'History'>('Ongoing');
  const ongoing = orders.filter((o) => !o.status);
  const history = orders.filter((o) => o.status);
  const list = tab === 'Ongoing' ? ongoing : history;

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <Header title="My Orders" onBack={back} />
      <View style={s.tabs}>
        {(['Ongoing', 'History'] as const).map((t) => (
          <TouchableOpacity key={t} style={[s.tab, tab === t && s.tabActive]} onPress={() => setTab(t)}>
            <Text style={{ color: tab === t ? C.orange : C.grey }}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 24 }}>
        {list.length === 0 && <Text style={[common.small, { textAlign: 'center', marginTop: 40 }]}>No orders</Text>}
        {list.map((o) => (
          <View key={o.id} style={{ marginBottom: 22 }}>
            <View style={common.rowBetween}>
              <Text style={{ color: C.text }}>{o.kind}</Text>
              {o.status && (
                <Text style={{ color: o.status === 'Completed' ? '#059C6A' : '#FF0000', fontWeight: '700' }}>{o.status}</Text>
              )}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 10 }}>
              <View style={s.thumb}>
                <Text style={{ fontSize: 30 }}>{o.e}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <View style={common.rowBetween}>
                  <Text style={{ fontWeight: '800', color: C.text }}>{o.name}</Text>
                  <Text style={[common.small, { textDecorationLine: 'underline' }]}>{o.code}</Text>
                </View>
                <Text style={{ color: C.text, marginTop: 4 }}>
                  {o.price}  <Text style={common.small}>• {o.date ? o.date + ' • ' : ''}{String(o.items).padStart(2, '0')} Items</Text>
                </Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 14 }}>
              {tab === 'Ongoing' ? (
                <>
                  <OutBtn filled title="Track Order" onPress={() => go('track')} />
                  <OutBtn title="Cancel" onPress={() => onCancel?.(o.id)} />
                </>
              ) : (
                <>
                  <OutBtn title="Rate" onPress={() => go('reviews')} />
                  <OutBtn filled title="Re-Order" onPress={() => go('foods')} />
                </>
              )}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#EEF0F4', marginHorizontal: 24 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: C.orange },
  thumb: { width: 64, height: 64, borderRadius: 12, backgroundColor: '#FFF3E8', alignItems: 'center', justifyContent: 'center' },
  btn: { flex: 1, height: 40, borderRadius: 8, borderWidth: 1, borderColor: C.orange, alignItems: 'center', justifyContent: 'center' },
});
