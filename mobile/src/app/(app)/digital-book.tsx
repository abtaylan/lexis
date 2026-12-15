// src/app/(app)/digital-book.tsx — Dijital Kitap ana ekranı (4 Aralık 2026).
// Web karşılığı: web/src/app/(app)/digital-book/** (seri -> sezonlar -> bölümler -> okuyucu).
// Mobilde seri/sezon/bölüm adımları bu ekranın içinde durum olarak tutulur; bölüm seçilince
// okuyucu ekranına (digital-book-reader) gidilir. Geri dönünce kaldığın adım korunur.
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { SERIES, bookT, booksApi, getReadSet, lang2, levelColors, readKey, type Book } from '@/api/books';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { LexoLexaMascot as Mascot } from '@/components/LexoLexaMascot';

export default function DigitalBookScreen() {
  const { locale } = useLocale();
  const s = bookT(locale);
  const lg = lang2(locale);
  const c = useThemeColors();
  // Okuyucudan geri dönüşte (series, season) parametresiyle ilgili sezon sayfası açılır.
  const params = useLocalSearchParams<{ series?: string; season?: string }>();
  const [series, setSeries] = useState<string | null>(typeof params.series === 'string' && params.series ? params.series : null);
  const [season, setSeason] = useState<number | null>(params.season && Number.isFinite(Number(params.season)) ? Number(params.season) : null);
  useEffect(() => {
    if (typeof params.series === 'string' && params.series) {
      setSeries(params.series);
      setSeason(params.season && Number.isFinite(Number(params.season)) ? Number(params.season) : null);
    }
  }, [params.series, params.season]);
  const [read, setRead] = useState<Set<string>>(new Set());

  const books = useQuery({ queryKey: ['books-all'], queryFn: booksApi.list });
  useFocusEffect(useCallback(() => { void getReadSet().then(setRead); }, []));

  const all = books.data?.books ?? [];
  const index = books.data?.chapters ?? [];
  const meta = SERIES.find((x) => x.slug === series) ?? null;
  const seriesBooks = all.filter((b) => b.series === series).sort((a, b) => a.season - b.season);
  const book: Book | null = seriesBooks.find((b) => b.season === season) ?? null;

  const chapterCount = (slug: string) => {
    const ids = new Set(all.filter((b) => b.series === slug).map((b) => b.id));
    return index.filter((x) => ids.has(x.book_id)).length;
  };
  const readCount = (slug: string) => [...read].filter((k) => k.startsWith(`${slug}:`)).length;

  const chapters = useQuery({
    queryKey: ['book-chapters', book?.id],
    queryFn: () => booksApi.chapters(book!.id),
    enabled: !!book,
  });

  const back = () => { if (season !== null) setSeason(null); else setSeries(null); };

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        {series ? (
          <Pressable onPress={back} hitSlop={10} style={{ paddingRight: spacing.xs }}>
            <Text style={{ color: c.primary, fontSize: 22, fontWeight: '800' }}>‹</Text>
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 20, fontWeight: '800', color: c.text }}>
            {meta ? meta.title[lg] : s.title}
          </Text>
          <Text style={{ fontSize: 12, color: c.textMuted }}>
            {book ? `${s.season} ${book.season} · ${book.level}` : meta ? meta.tagline[lg] : s.subtitle}
          </Text>
        </View>
      </View>

      {books.isLoading ? (
        <ActivityIndicator color={c.primary} style={{ marginTop: spacing.xxl }} />
      ) : books.isError ? (
        <Text style={{ color: c.danger, marginTop: spacing.lg }}>{s.error}</Text>
      ) : !series ? (
        // ── Seri vitrini ──
        <View style={{ marginTop: spacing.lg, gap: spacing.md, flexDirection: 'row', flexWrap: 'wrap' }}>
          {SERIES.map((sr) => {
            const available = all.some((b) => b.series === sr.slug);
            const total = chapterCount(sr.slug);
            const done = Math.min(readCount(sr.slug), total);
            const pct = total ? Math.round((done / total) * 100) : 0;
            return (
              <Pressable
                key={sr.slug}
                disabled={!available}
                onPress={() => { setSeries(sr.slug); setSeason(null); }}
                style={{ width: '48%', flexGrow: 1, borderRadius: radius.lg, overflow: 'hidden', opacity: available ? 1 : 0.8 }}
              >
                <View style={{ backgroundColor: sr.colors[0], padding: spacing.md, minHeight: 170, justifyContent: 'space-between' }}>
                  <View style={{ position: 'absolute', right: -30, top: -30, width: 130, height: 130, borderRadius: 65, backgroundColor: '#FFFFFF22' }} />
                  <View style={{ position: 'absolute', left: -40, bottom: -50, width: 150, height: 150, borderRadius: 75, backgroundColor: sr.colors[1] + '66' }} />
                  {sr.mascot ? (
                    <View style={{ position: 'absolute', right: 6, bottom: 6, flexDirection: 'row' }}>
                      <Mascot who="lexo" pose="merhaba" size={44} />
                      <Mascot who="lexa" pose="mutlu" size={44} style={{ marginLeft: -14 }} />
                    </View>
                  ) : null}
                  <View>
                    {!available ? (
                      <Text style={{ alignSelf: 'flex-start', color: '#fff', fontSize: 11, fontWeight: '700', backgroundColor: '#FFFFFF40', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 99, marginBottom: 6 }}>{s.soon}</Text>
                    ) : null}
                    <Text numberOfLines={3} style={{ color: '#fff', fontSize: 15, fontWeight: '800' }}>{sr.title[lg]}</Text>
                    <Text numberOfLines={2} style={{ color: '#FFFFFFE6', fontSize: 11, marginTop: 4 }}>{sr.tagline[lg]}</Text>
                  </View>
                  {available ? (
                    <View style={{ marginTop: spacing.sm }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                        <Text style={{ color: '#FFFFFFE6', fontSize: 11, fontWeight: '600' }}>{total} {s.chapters}</Text>
                        <Text style={{ color: '#FFFFFFE6', fontSize: 11, fontWeight: '600' }}>{done}/{total} {s.read}</Text>
                      </View>
                      <View style={{ height: 6, borderRadius: 3, backgroundColor: '#FFFFFF40', overflow: 'hidden' }}>
                        <View style={{ width: `${pct}%`, height: 6, backgroundColor: '#fff' }} />
                      </View>
                    </View>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      ) : season === null ? (
        // ── Sezonlar ──
        <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
          <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '700' }}>{s.seasonsTitle}</Text>
          {seriesBooks.map((b) => {
            const eps = index.filter((x) => x.book_id === b.id);
            const done = eps.filter((x) => read.has(readKey(b.series, b.season, x.episode))).length;
            const lv = levelColors(b.level);
            return (
              <Pressable
                key={b.id}
                onPress={() => setSeason(b.season)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface }}
              >
                <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: meta?.colors[0] ?? c.primary, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800' }}>{b.season}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.text, fontSize: 15, fontWeight: '700' }} numberOfLines={1}>
                    {lg === 'tr' && b.title_tr ? b.title_tr : b.title}
                  </Text>
                  <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2 }}>
                    {eps.length} {s.chapters} · {done}/{eps.length} {s.read}
                  </Text>
                </View>
                <Text style={{ backgroundColor: lv.bg, color: lv.fg, fontSize: 11, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, overflow: 'hidden' }}>{b.level}</Text>
                <Text style={{ color: c.textMuted, fontSize: 20 }}>›</Text>
              </Pressable>
            );
          })}
        </View>
      ) : (
        // ── Bölümler ──
        <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
          {chapters.isLoading ? (
            <ActivityIndicator color={c.primary} style={{ marginTop: spacing.xl }} />
          ) : chapters.isError ? (
            <Text style={{ color: c.danger }}>{s.error}</Text>
          ) : (chapters.data?.chapters ?? []).length === 0 ? (
            <Text style={{ color: c.textMuted, textAlign: 'center', marginTop: spacing.xl }}>{s.noChapters}</Text>
          ) : (
            chapters.data!.chapters.map((ch) => {
              const isRead = read.has(readKey(book!.series, book!.season, ch.episode));
              const lv = levelColors(ch.level ?? book!.level);
              const ms = ch.audio_duration_ms ?? 0;
              return (
                <Pressable
                  key={ch.id}
                  onPress={() => router.push({ pathname: '/(app)/digital-book-reader', params: { series: book!.series, season: String(book!.season), episode: String(ch.episode), bookId: book!.id } } as never)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg, borderWidth: 1, borderColor: isRead ? c.success : c.border, backgroundColor: c.surface }}
                >
                  <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: isRead ? c.successSoft : c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: isRead ? c.success : c.primary, fontSize: 15, fontWeight: '800' }}>{isRead ? '✓' : ch.episode}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.text, fontSize: 15, fontWeight: '700' }} numberOfLines={2}>
                      {lg === 'tr' && ch.title_tr ? ch.title_tr : ch.title}
                    </Text>
                    {ms > 0 ? (
                      <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2 }}>🎧 {Math.max(1, Math.round(ms / 60000))} {s.min}</Text>
                    ) : null}
                  </View>
                  <Text style={{ backgroundColor: lv.bg, color: lv.fg, fontSize: 11, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, overflow: 'hidden' }}>{ch.level ?? book!.level}</Text>
                </Pressable>
              );
            })
          )}
        </View>
      )}
      <BackBar fallback="/(app)/lexo-lexa-hub" />
    </ScreenContainer>
  );
}
