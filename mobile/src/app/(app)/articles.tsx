// src/app/(app)/articles.tsx — Haftalık Makale (Aralık 2026); web karşılığı: web/src/app/(app)/articles/page.tsx.
// Dashboard "Hızlı İşlemler"den açılır; ?slug= ile geçmiş makale. Geri butonu standardı: BackBar (altta, mavi, önceki ekrana).
// TR dışı dillerde "Çok yakında". Veri: GET /articles/current (backend articles.py).
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Share, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Share2 } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { DownloadQr } from '@/components/DownloadQr';
import { articlesApi } from '@/api/articles';
import { ARTICLE_LEVELS, ARTICLE_LINE_COUNT, ARTICLES_SITE, formatArticleDate, type ArticleData, type ArticleLevel, type ArticleListItem } from '@/constants/weeklyArticle';

export default function ArticlesScreen() {
  const router = useRouter();
  const { slug: slugParam } = useLocalSearchParams<{ slug?: string }>();
  const { locale } = useLocale();
  const c = useThemeColors();
  const [a, setA] = useState<ArticleData | null>(null);
  const [past, setPast] = useState<ArticleListItem[]>([]);
  const [level, setLevel] = useState<ArticleLevel | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [done, setDone] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(async (lv?: ArticleLevel) => {
    setLoading(true);
    try {
      const d = slugParam ? await articlesApi.get(slugParam, lv) : await articlesApi.current(lv);
      setA(d);
      if (d.available) { setLevel(d.level ?? null); setDone(!!d.completed); }
    } catch { setA({ available: false, slug: '' }); }
    setLoading(false);
  }, [slugParam]);

  useEffect(() => {
    if (locale !== 'tr') return;
    load();
    articlesApi.archive({}).then((r) => setPast(r.items.slice(1, 4))).catch(() => {});
  }, [locale, load]);

  const card = { borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, padding: spacing.md } as const;
  const label = { color: c.primary, fontSize: 12, fontWeight: '800', letterSpacing: 1 } as const;

  if (locale !== 'tr' || (!loading && !a?.available)) {
    return (
      <ScreenContainer>
        <View style={{ alignItems: 'center', marginTop: spacing.xl, gap: spacing.sm }}>
          <LexoLexaMascot who="lexo" pose="merhaba" size={90} />
          <Text style={{ color: c.text, fontSize: 20, fontWeight: '800' }}>{locale === 'tr' ? 'Makaleler' : 'Articles'}</Text>
          <Text style={{ color: c.textMuted, textAlign: 'center' }}>{locale === 'tr' ? 'Bu haftanın makalesi yakında burada olacak. Her Pazartesi yeni makale!' : 'Coming soon!'}</Text>
          {locale === 'tr' ? <Pressable onPress={() => router.push('/(app)/articles-archive' as never)}><Text style={{ color: c.primary, fontWeight: '800' }}>Geçmiş makaleler ›</Text></Pressable> : null}
        </View>
        <BackBar fallback="/(app)/dashboard" />
      </ScreenContainer>
    );
  }
  if (loading || !a) return (<ScreenContainer><ActivityIndicator style={{ marginTop: spacing.xl }} color={c.primary} /></ScreenContainer>);

  const myLevel = (a.my_level ?? 'A1') as ArticleLevel;
  const lv = (level ?? myLevel) as ArticleLevel;
  const lines = a.lines ?? [];
  const keywords = a.keywords ?? [];
  const quiz = a.quiz ?? [];

  const addAll = async () => {
    try { const r = await articlesApi.addWords(a.slug); setMsg(r.added.length ? `${r.added.length} kelime Kelimelerim'e eklendi` : 'Kelimeler zaten ekli'); } catch { setMsg('Kelimeler eklenemedi'); }
  };
  const finish = async () => {
    const score = quiz.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0);
    try { const r = await articlesApi.complete(a.slug, lv, score); setDone(true); setMsg(r.already ? 'Bu makaleyi zaten tamamlamıştın' : `+${r.xp_gained} XP kazandın!`); } catch { setMsg('Kaydedilemedi'); }
  };

  return (
    <ScreenContainer>
      <View style={{ gap: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ color: c.text, fontSize: 22, fontWeight: '800' }}>Makaleler</Text>
          <Pressable onPress={() => Share.share({ message: `${a.title}\nhttps://${ARTICLES_SITE}/a/${a.slug}` })} accessibilityLabel="Paylaş"
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderColor: c.border, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14 }}>
            <Share2 size={16} color={c.text} /><Text style={{ color: c.text, fontWeight: '800' }}>Paylaş</Text>
          </Pressable>
        </View>
        {msg ? <View style={{ ...card, backgroundColor: c.primarySoft }}><Text style={{ color: c.text, fontWeight: '700' }}>{msg}</Text></View> : null}

        <View style={{ ...card, backgroundColor: c.primarySoft, gap: spacing.sm }}>
          <Text style={label}>HAFTALIK MAKALE · HAFTA {a.week_no} · {formatArticleDate(a.publish_date).toUpperCase()}</Text>
          <Text style={{ color: c.text, fontSize: 24, fontWeight: '800' }}>{a.title}</Text>
          <Text style={{ color: c.textMuted, fontSize: 13 }}>{lv} · {lines.length} satır</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' }}>
            <LexoLexaMascot who="lexo" pose="merhaba" size={72} />
            <LexoLexaMascot who="lexa" pose="mutlu" size={72} />
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 6 }}>
          {ARTICLE_LEVELS.map((l) => (
            <Pressable key={l} onPress={() => { setLevel(l); load(l); }} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: radius.md, borderWidth: 1.5, borderColor: l === lv ? c.primary : c.border, backgroundColor: l === lv ? c.primary : c.surface }}>
              <Text style={{ color: l === lv ? '#fff' : c.text, fontWeight: '800', fontSize: 13 }}>{l}{l === myLevel ? ' ★' : ''}</Text>
              <Text style={{ color: l === lv ? '#fff' : c.textMuted, fontSize: 10 }}>{ARTICLE_LINE_COUNT[l]} satır</Text>
            </Pressable>
          ))}
        </View>

        <View style={card}>
          <Text style={label}>METİN · SEVİYE {lv}</Text>
          {lines.map((l, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.border }}>
              <Text style={{ width: 24, color: c.textMuted, fontWeight: '800', fontSize: 12, paddingTop: 3 }}>{String(i + 1).padStart(2, '0')}</Text>
              <Text style={{ flex: 1, color: c.text, fontSize: 17, lineHeight: 26 }}>{l}</Text>
            </View>
          ))}
        </View>

        {keywords.length > 0 && (
          <View style={card}>
            <Text style={label}>BU HAFTANIN {keywords.length} KELİMESİ</Text>
            {keywords.map((k) => (
              <View key={k.word} style={{ paddingVertical: 8 }}><Text style={{ color: c.text, fontWeight: '800' }}>{k.word}</Text><Text style={{ color: c.textMuted, fontSize: 13 }}>{k.meaning}</Text></View>
            ))}
            <Pressable onPress={addAll} style={{ marginTop: spacing.sm, backgroundColor: c.primary, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '800' }}>+ Hepsini Kelimelerime ekle</Text>
            </Pressable>
          </View>
        )}

        {quiz.length > 0 && (
          <View style={card}>
            <Text style={label}>MİNİ QUIZ · {quiz.length} SORU</Text>
            {quiz.map((q, qi) => (
              <View key={qi} style={{ paddingVertical: 8, gap: 6 }}>
                <Text style={{ color: c.text, fontWeight: '800' }}>{qi + 1}. {q.q}</Text>
                {q.options.map((o, oi) => {
                  const dn = answers[qi] !== undefined;
                  const good = dn && oi === q.answer;
                  const bad = dn && answers[qi] === oi && oi !== q.answer;
                  return (
                    <Pressable key={oi} disabled={dn} onPress={() => setAnswers((p) => ({ ...p, [qi]: oi }))}
                      style={{ borderWidth: 1.5, borderRadius: radius.md, padding: 10, borderColor: good ? '#16A34A' : bad ? '#DC2626' : c.border, backgroundColor: good ? '#DCFCE7' : c.surface }}>
                      <Text style={{ color: good ? '#166534' : c.text, fontWeight: '600' }}>{o}</Text>
                    </Pressable>
                  );
                })}
                {answers[qi] !== undefined ? <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '700' }}>{answers[qi] === q.answer ? '✓ Doğru! ' : '✗ Yanlış. '}{q.why}</Text> : null}
              </View>
            ))}
          </View>
        )}

        <View style={{ ...card, alignItems: 'center', gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}><LexoLexaMascot who="lexo" pose="mutlu" size={60} /><LexoLexaMascot who="lexa" pose="mutlu" size={60} /></View>
          <Text style={{ color: c.text, fontWeight: '800', fontSize: 17 }}>{done ? 'Tamamladın, tebrikler!' : 'Okumayı bitirdin!'}</Text>
          {a.closing ? <Text style={{ color: c.textMuted, textAlign: 'center' }}>{a.closing}</Text> : null}
          <Pressable disabled={done} onPress={finish} style={{ backgroundColor: c.primary, opacity: done ? 0.5 : 1, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 28 }}><Text style={{ color: '#fff', fontWeight: '800' }}>{done ? '✓ Tamamlandı' : '✓ Tamamla'}</Text></Pressable>
        </View>

        <View style={card}>
          <Text style={label}>GEÇMİŞ MAKALELER</Text>
          {past.length === 0 ? <Text style={{ color: c.textMuted, paddingVertical: 8 }}>Henüz geçmiş makale yok.</Text> : null}
          {past.map((p) => (
            <Pressable key={p.slug} onPress={() => router.push({ pathname: '/(app)/articles', params: { slug: p.slug } } as never)} style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.border }}>
              <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '800' }}>Hafta {p.week_no}</Text><Text style={{ color: c.text, fontWeight: '600' }}>{p.title}</Text>
            </Pressable>
          ))}
          <Pressable onPress={() => router.push('/(app)/articles-archive' as never)} style={{ paddingTop: spacing.sm }}><Text style={{ color: c.primary, fontWeight: '800' }}>Tümünü gör ›</Text></Pressable>
        </View>

        <DownloadQr />
        {a.sources ? <Text style={{ color: c.textMuted, fontSize: 12 }}>Kaynaklar: {a.sources}. Metin sade, çocuk dostu ve kaynaklara dayalıdır.</Text> : null}
      </View>
      <BackBar fallback="/(app)/dashboard" />
    </ScreenContainer>
  );
}
