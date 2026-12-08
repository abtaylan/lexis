// src/app/(app)/articles-archive.tsx — Geçmiş Makaleler: arama (başlık/kelime/hafta/tarih), tarih aralığı (YYYY-AA-GG), konu filtresi.
// Web: web/src/app/(app)/articles/archive/page.tsx. Veri: GET /articles?q=&date_from=&date_to=&topic=
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { articlesApi } from '@/api/articles';
import { ARTICLE_TOPICS, formatArticleDate, type ArticleListItem } from '@/constants/weeklyArticle';

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

export default function ArticlesArchiveScreen() {
  const router = useRouter();
  const { locale } = useLocale();
  const c = useThemeColors();
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('Hepsi');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [rows, setRows] = useState<ArticleListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (locale !== 'tr') return;
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const r = await articlesApi.archive({ q: q || undefined, date_from: isDate(from) ? from : undefined, date_to: isDate(to) ? to : undefined, topic: topic === 'Hepsi' ? undefined : topic });
        setRows(r.items);
      } catch { setRows([]); }
      setLoading(false);
    }, 300);
    return () => clearTimeout(t);
  }, [q, topic, from, to, locale]);

  const input = { borderWidth: 1.5, borderColor: c.border, borderRadius: radius.md, padding: 12, color: c.text, backgroundColor: c.surface } as const;
  const chip = (on: boolean) => ({ paddingVertical: 5, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1.5, borderColor: on ? c.primary : c.border, backgroundColor: on ? c.primary : c.surface });
  if (locale !== 'tr') {
    return (<ScreenContainer><Text style={{ color: c.textMuted, textAlign: 'center', marginTop: spacing.xl }}>Coming soon!</Text><BackBar fallback="/(app)/articles" /></ScreenContainer>);
  }
  return (
    <ScreenContainer>
      <View style={{ gap: spacing.md }}>
        <Text style={{ color: c.text, fontSize: 22, fontWeight: '800' }}>Geçmiş Makaleler</Text>
        <TextInput value={q} onChangeText={setQ} placeholder="Başlık, kelime, hafta no veya tarih ara…" placeholderTextColor={c.textMuted} style={input} />
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <TextInput value={from} onChangeText={setFrom} placeholder="Başlangıç 2026-12-01" placeholderTextColor={c.textMuted} style={{ ...input, flex: 1 }} autoCapitalize="none" />
          <TextInput value={to} onChangeText={setTo} placeholder="Bitiş 2026-12-31" placeholderTextColor={c.textMuted} style={{ ...input, flex: 1 }} autoCapitalize="none" />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {ARTICLE_TOPICS.map((t) => (<Pressable key={t} onPress={() => setTopic(t)} style={chip(topic === t)}><Text style={{ color: topic === t ? '#fff' : c.text, fontWeight: '700', fontSize: 12 }}>{t}</Text></Pressable>))}
        </ScrollView>
        {loading ? <ActivityIndicator color={c.primary} /> : <Text style={{ color: c.textMuted, fontSize: 13 }}>{rows.length} makale</Text>}
        {rows.map((r) => (
          <Pressable key={r.slug} onPress={() => router.push({ pathname: '/(app)/articles', params: { slug: r.slug } } as never)}
            style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, padding: spacing.md, gap: 4 }}>
            <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '800' }}>Hafta {r.week_no} · {formatArticleDate(r.publish_date)}</Text>
            <Text style={{ color: c.text, fontWeight: '800', fontSize: 16 }}>{r.title}</Text>
            <Text style={{ color: c.textMuted, fontSize: 12 }}>{r.title_tr} · {r.topic}</Text>
            <Text style={{ color: r.read ? '#16A34A' : c.textMuted, fontSize: 12, fontWeight: '800' }}>{r.read ? '✓ Okudun' : 'Okunmadı'}</Text>
          </Pressable>
        ))}
      </View>
      <BackBar fallback="/(app)/articles" />
    </ScreenContainer>
  );
}
