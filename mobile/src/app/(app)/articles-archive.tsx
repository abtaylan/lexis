// src/app/(app)/articles-archive.tsx — Geçmiş Makaleler (TASLAK): arama + seviye + konu filtresi. Web: articles/archive/page.tsx.
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { ARTICLE_LEVELS, SAMPLE_ARCHIVE } from '@/constants/weeklyArticle';

const TOPICS = ['Hepsi', 'Gazze & Filistin', 'Afrika', 'Sömürgecilik', 'Dünyadan Hikâyeler'];

export default function ArticlesArchiveScreen() {
  const { locale } = useLocale();
  const c = useThemeColors();
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('Hepsi');
  const [level, setLevel] = useState('B1');
  const rows = useMemo(() => SAMPLE_ARCHIVE.filter((r) => {
    const s = q.trim().toLowerCase();
    return (!s || r.title.toLowerCase().includes(s) || String(r.week).includes(s) || r.date.toLowerCase().includes(s)) && (topic === 'Hepsi' || r.topic === topic);
  }), [q, topic]);
  const chip = (on: boolean) => ({ paddingVertical: 5, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1.5, borderColor: on ? c.primary : c.border, backgroundColor: on ? c.primary : c.surface });
  if (locale !== 'tr') {
    return (<ScreenContainer><Text style={{ color: c.textMuted, textAlign: 'center', marginTop: spacing.xl }}>Coming soon!</Text><BackBar fallback="/(app)/articles" /></ScreenContainer>);
  }
  return (
    <ScreenContainer>
      <View style={{ gap: spacing.md }}>
        <Text style={{ color: c.text, fontSize: 22, fontWeight: '800' }}>Geçmiş Makaleler</Text>
        <TextInput value={q} onChangeText={setQ} placeholder="Başlık, kelime veya numara ara… (örn. Gaza, hafta 49)" placeholderTextColor={c.textMuted}
          style={{ borderWidth: 1.5, borderColor: c.border, borderRadius: radius.md, padding: 12, color: c.text, backgroundColor: c.surface }} />
        {/* TODO: tarih aralığı seçici (başlangıç/bitiş) */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {['Tümü', ...ARTICLE_LEVELS].map((l) => (<Pressable key={l} onPress={() => setLevel(l)} style={chip(level === l)}><Text style={{ color: level === l ? '#fff' : c.text, fontWeight: '800', fontSize: 12 }}>{l}</Text></Pressable>))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {TOPICS.map((t) => (<Pressable key={t} onPress={() => setTopic(t)} style={chip(topic === t)}><Text style={{ color: topic === t ? '#fff' : c.text, fontWeight: '700', fontSize: 12 }}>{t}</Text></Pressable>))}
        </ScrollView>
        <Text style={{ color: c.textMuted, fontSize: 13 }}>{rows.length} makale</Text>
        {rows.map((r) => (
          <View key={r.slug} style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, padding: spacing.md, gap: 4 }}>
            <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '800' }}>Hafta {r.week} · {r.date}</Text>
            <Text style={{ color: c.text, fontWeight: '800', fontSize: 16 }}>{r.title}</Text>
            <Text style={{ color: r.read ? '#16A34A' : c.textMuted, fontSize: 12, fontWeight: '800' }}>{r.read ? '✓ Okudun' : 'Okunmadı'}</Text>
          </View>
        ))}
      </View>
      <BackBar fallback="/(app)/articles" />
    </ScreenContainer>
  );
}
