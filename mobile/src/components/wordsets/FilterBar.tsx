// src/components/wordsets/FilterBar.tsx — liste ekranları için ortak arama + filtre çipleri + sayaç + "Daha fazla göster" (1 Ocak 2027).
// Web karşılığı: web/src/components/wordsets/FilterBar.tsx. Kelime Setlerim, Kalıplar ve Makale Çalışması "Önceki çalışmalarım" kullanır.
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { spacing } from '@/constants/theme';
import { Btn, Chip, Input, useWS } from './ws';

export type FOption = { key: string; label: string; count?: number };
export type FGroup = { title: string; value: string; onChange: (v: string) => void; options: FOption[] };

export function FilterBar({ q, onQ, placeholder, groups, shown, total, unit, onReset }: {
  q: string; onQ: (v: string) => void; placeholder: string; groups: FGroup[]; shown: number; total: number; unit: string; onReset: () => void;
}) {
  const th = useWS();
  const active = !!q.trim() || groups.some((g) => g.value !== g.options[0]?.key);
  return (
    <View style={{ gap: spacing.sm }}>
      <Input value={q} onChangeText={onQ} placeholder={placeholder} autoCap="sentences" />
      {groups.map((g) => (
        <View key={g.title}>
          <Text style={{ color: th.muted, fontSize: 11, fontWeight: '800', marginBottom: 4 }}>{g.title}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {g.options.map((o) => <Chip key={o.key} label={o.count !== undefined ? `${o.label} · ${o.count}` : o.label} on={g.value === o.key} onPress={() => g.onChange(o.key)} />)}
          </ScrollView>
        </View>
      ))}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ color: th.muted, fontSize: 12 }}><Text style={{ color: th.text, fontWeight: '800' }}>{shown}</Text> / {total} {unit}</Text>
        {active ? <Pressable onPress={onReset} accessibilityRole="button"><Text style={{ color: th.primary, fontWeight: '800', fontSize: 12 }}>✕</Text></Pressable> : null}
      </View>
    </View>
  );
}

export function MoreButton({ shown, total, step, onMore, unit }: { shown: number; total: number; step: number; onMore: () => void; unit: string }) {
  if (shown >= total) return null;
  return <Btn ghost label={`+${Math.min(step, total - shown)} ${unit}`} onPress={onMore} />;
}
