// src/app/(app)/articles.tsx — Haftalık Makale (Aralık 2026) TASLAK; web karşılığı: web/src/app/(app)/articles/page.tsx.
// Dashboard "Hızlı İşlemler"den açılır. Geri butonu standardı: BackBar (altta, mavi, önceki ekrana). TR dışı dillerde "Çok yakında".
import React, { useState } from 'react';
import { Pressable, Share, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Share2 } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { ARTICLE_LEVELS, ARTICLE_LINE_COUNT, ARTICLES_SITE, SAMPLE_ARCHIVE, SAMPLE_ARTICLE, articleLines, type ArticleLevel } from '@/constants/weeklyArticle';

export default function ArticlesScreen() {
  const router = useRouter();
  const { locale } = useLocale();
  const c = useThemeColors();
  const myLevel: ArticleLevel = 'B1'; // TODO: kullanıcının güncel seviyesi
  const [level, setLevel] = useState<ArticleLevel>(myLevel);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const a = SAMPLE_ARTICLE;

  if (locale !== 'tr') {
    return (
      <ScreenContainer>
        <View style={{ alignItems: 'center', marginTop: spacing.xl, gap: spacing.sm }}>
          <LexoLexaMascot who="lexo" pose="merhaba" size={90} />
          <Text style={{ color: c.text, fontSize: 20, fontWeight: '800' }}>Articles</Text>
          <Text style={{ color: c.textMuted }}>Coming soon!</Text>
        </View>
        <BackBar fallback="/(app)/dashboard" />
      </ScreenContainer>
    );
  }

  const card = { borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, padding: spacing.md } as const;
  const label = { color: c.primary, fontSize: 12, fontWeight: '800', letterSpacing: 1 } as const;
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

        <View style={{ ...card, backgroundColor: c.primarySoft, gap: spacing.sm }}>
          <Text style={label}>HAFTALIK MAKALE · HAFTA {a.week}</Text>
          <Text style={{ color: c.text, fontSize: 24, fontWeight: '800' }}>{a.title}</Text>
          <Text style={{ color: c.textMuted, fontSize: 13 }}>{level} · {ARTICLE_LINE_COUNT[level]} satır</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' }}>
            <LexoLexaMascot who="lexo" pose="merhaba" size={72} />
            <LexoLexaMascot who="lexa" pose="mutlu" size={72} />
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 6 }}>
          {ARTICLE_LEVELS.map((l) => (
            <Pressable key={l} onPress={() => setLevel(l)} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: radius.md, borderWidth: 1.5, borderColor: l === level ? c.primary : c.border, backgroundColor: l === level ? c.primary : c.surface }}>
              <Text style={{ color: l === level ? '#fff' : c.text, fontWeight: '800', fontSize: 13 }}>{l}{l === myLevel ? ' ★' : ''}</Text>
              <Text style={{ color: l === level ? '#fff' : c.textMuted, fontSize: 10 }}>{ARTICLE_LINE_COUNT[l]} satır</Text>
            </Pressable>
          ))}
        </View>

        <View style={card}>
          <Text style={label}>METİN · SEVİYE {level}</Text>
          {articleLines(level).map((l, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.border }}>
              <Text style={{ width: 24, color: c.textMuted, fontWeight: '800', fontSize: 12, paddingTop: 3 }}>{String(i + 1).padStart(2, '0')}</Text>
              <Text style={{ flex: 1, color: c.text, fontSize: 17, lineHeight: 26 }}>{l}</Text>
            </View>
          ))}
        </View>

        <View style={card}>
          <Text style={label}>BU HAFTANIN 5 KELİMESİ</Text>
          {a.keywords.map((k) => (
            <View key={k.word} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 10 }}>
              <View style={{ flex: 1 }}><Text style={{ color: c.text, fontWeight: '800' }}>{k.word}</Text><Text style={{ color: c.textMuted, fontSize: 13 }}>{k.meaning}</Text></View>
              <View style={{ borderWidth: 1.5, borderColor: c.primary, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 12 }}><Text style={{ color: c.primary, fontWeight: '800', fontSize: 12 }}>+ Ekle</Text></View>
            </View>
          ))}
          <Pressable style={{ marginTop: spacing.sm, backgroundColor: c.primary, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: '800' }}>+ Hepsini Kelimelerime ekle</Text>
          </Pressable>
        </View>

        <View style={card}>
          <Text style={label}>MİNİ QUIZ · 3 SORU</Text>
          {a.quiz.map((q, qi) => (
            <View key={qi} style={{ paddingVertical: 8, gap: 6 }}>
              <Text style={{ color: c.text, fontWeight: '800' }}>{qi + 1}. {q.q}</Text>
              {q.options.map((o, oi) => {
                const done = answers[qi] !== undefined;
                const good = done && oi === q.answer;
                const bad = done && answers[qi] === oi && oi !== q.answer;
                return (
                  <Pressable key={oi} disabled={done} onPress={() => setAnswers((p) => ({ ...p, [qi]: oi }))}
                    style={{ borderWidth: 1.5, borderRadius: radius.md, padding: 10, borderColor: good ? '#16A34A' : bad ? '#DC2626' : c.border, backgroundColor: good ? '#DCFCE7' : c.surface }}>
                    <Text style={{ color: good ? '#166534' : c.text, fontWeight: '600' }}>{o}</Text>
                  </Pressable>
                );
              })}
              {answers[qi] !== undefined ? <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '700' }}>{answers[qi] === q.answer ? '✓ Doğru! ' : '✗ Yanlış. '}{q.why}</Text> : null}
            </View>
          ))}
        </View>

        <View style={{ ...card, alignItems: 'center', gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}><LexoLexaMascot who="lexo" pose="mutlu" size={60} /><LexoLexaMascot who="lexa" pose="mutlu" size={60} /></View>
          <Text style={{ color: c.text, fontWeight: '800', fontSize: 17 }}>Okumayı bitirdin!</Text>
          <Pressable style={{ backgroundColor: c.primary, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 28 }}><Text style={{ color: '#fff', fontWeight: '800' }}>✓ Tamamla</Text></Pressable>
        </View>

        <View style={card}>
          <Text style={label}>GEÇMİŞ MAKALELER</Text>
          {SAMPLE_ARCHIVE.slice(1, 4).map((p) => (
            <View key={p.slug} style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.border }}>
              <Text style={{ color: c.textMuted, fontSize: 12, fontWeight: '800' }}>Hafta {p.week}</Text><Text style={{ color: c.text, fontWeight: '600' }}>{p.title}</Text>
            </View>
          ))}
          <Pressable onPress={() => router.push('/(app)/articles-archive' as never)} style={{ paddingTop: spacing.sm }}><Text style={{ color: c.primary, fontWeight: '800' }}>Tümünü gör ›</Text></Pressable>
        </View>

        <View style={{ borderRadius: radius.lg, backgroundColor: '#0F1F4D', padding: spacing.md }}>
          <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>Lexis</Text>
          <Text style={{ color: '#C7D2FE', fontSize: 13, marginTop: 2 }}>Her hafta seviyene göre yeni makale.</Text>
          <Text style={{ color: '#FCD34D', fontWeight: '800', marginTop: 4 }}>{ARTICLES_SITE}</Text>
        </View>
        <Text style={{ color: c.textMuted, fontSize: 12 }}>Kaynaklar: {a.sources}. Metin sade, çocuk dostu ve kaynaklara dayalıdır.</Text>
      </View>
      <BackBar fallback="/(app)/dashboard" />
    </ScreenContainer>
  );
}
