// src/app/(app)/lexo-lexa-hub.tsx — "Lexo & Lexa" ana ekranı (3 Aralık 2026):
// Dashboard'daki Lexo & Lexa kutucuğu buraya açılır; çizgi film, dijital kitap
// ve oyun bölümlerine giden seçenekler. Dijital kitap ve oyunlar hazır olunca
// ilgili kartın `route` alanı doldurulur (şimdilik "Çok yakında").
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { LexoLexaSplash } from '@/components/LexoLexaSplash';
import { stickerT } from '@/constants/stickerPacks';

const CARTOON: Record<string, string> = {
  tr: "Çizgi Film",
  en: "Cartoon",
  ko: "만화",
  zh: "动画",
  nl: "Tekenfilm",
  ar: "الكرتون",
  ru: "Мультфильм",
  de: "Zeichentrick",
  fr: "Dessin animé",
  es: "Dibujos animados",
  it: "Cartone animato",
  ja: "アニメ",
  pt: "Desenho animado",
};
const BOOK: Record<string, string> = {
  tr: "Dijital Kitap",
  en: "Digital Book",
  ko: "디지털 북",
  zh: "电子书",
  nl: "Digitaal boek",
  ar: "الكتاب الرقمي",
  ru: "Цифровая книга",
  de: "Digitales Buch",
  fr: "Livre numérique",
  es: "Libro digital",
  it: "Libro digitale",
  ja: "デジタルブック",
  pt: "Livro digital",
};
const GAMES: Record<string, string> = {
  tr: "Oyunlar",
  en: "Games",
  ko: "게임",
  zh: "游戏",
  nl: "Spellen",
  ar: "الألعاب",
  ru: "Игры",
  de: "Spiele",
  fr: "Jeux",
  es: "Juegos",
  it: "Giochi",
  ja: "ゲーム",
  pt: "Jogos",
};
const SOON: Record<string, string> = {
  tr: "Çok yakında!",
  en: "Coming soon!",
  ko: "곧 공개됩니다!",
  zh: "敬请期待！",
  nl: "Binnenkort beschikbaar!",
  ar: "قريبًا!",
  ru: "Скоро!",
  de: "Demnächst verfügbar!",
  fr: "Bientôt disponible !",
  es: "¡Muy pronto!",
  it: "Prossimamente!",
  ja: "近日公開！",
  pt: "Em breve!",
};
const SUB_CARTOON: Record<string, string> = {
  tr: "Bölümleri izle, kelimeleri öğren",
  en: "Watch episodes, learn the words",
  ko: "에피소드를 보고 단어를 배워요",
  zh: "观看剧集，学习单词",
  nl: "Kijk afleveringen, leer de woorden",
  ar: "شاهد الحلقات وتعلّم الكلمات",
  ru: "Смотри серии и учи слова",
  de: "Folgen ansehen, Wörter lernen",
  fr: "Regarde les épisodes, apprends les mots",
  es: "Mira episodios, aprende palabras",
  it: "Guarda gli episodi, impara le parole",
  ja: "エピソードを見て単語を覚えよう",
  pt: "Assista aos episódios e aprenda palavras",
};
const SUB_BOOK: Record<string, string> = {
  tr: "Lexo & Lexa ile okuyarak öğren",
  en: "Learn by reading with Lexo & Lexa",
  ko: "Lexo & Lexa와 읽으며 배워요",
  zh: "和 Lexo & Lexa 一起阅读学习",
  nl: "Leer al lezen met Lexo & Lexa",
  ar: "تعلّم بالقراءة مع Lexo & Lexa",
  ru: "Учись, читая с Lexo & Lexa",
  de: "Lesend lernen mit Lexo & Lexa",
  fr: "Apprends en lisant avec Lexo & Lexa",
  es: "Aprende leyendo con Lexo & Lexa",
  it: "Impara leggendo con Lexo & Lexa",
  ja: "Lexo & Lexaと読んで学ぼう",
  pt: "Aprenda lendo com Lexo & Lexa",
};
const SUB_GAMES: Record<string, string> = {
  tr: "Lexo & Lexa ile eğlenceli kelime oyunları",
  en: "Fun word games with Lexo & Lexa",
  ko: "Lexo & Lexa와 함께하는 재미있는 단어 게임",
  zh: "和 Lexo & Lexa 玩有趣的单词游戏",
  nl: "Leuke woordspellen met Lexo & Lexa",
  ar: "ألعاب كلمات ممتعة مع Lexo & Lexa",
  ru: "Весёлые игры со словами с Lexo & Lexa",
  de: "Lustige Wortspiele mit Lexo & Lexa",
  fr: "Jeux de mots amusants avec Lexo & Lexa",
  es: "Divertidos juegos de palabras con Lexo & Lexa",
  it: "Giochi di parole divertenti con Lexo & Lexa",
  ja: "Lexo & Lexaと楽しい単語ゲーム",
  pt: "Jogos de palavras divertidos com Lexo & Lexa",
};

const ROADMAP: Record<string, string> = { tr: 'Macera Yol Haritası', en: 'Adventure Roadmap' };
const SUB_ROADMAP: Record<string, string> = { tr: 'Sezonları ilerle, çıkartma ve rozet topla', en: 'Progress through seasons, collect stickers and badges' };

export default function LexoLexaHubScreen() {
  const router = useRouter();
  const { locale } = useLocale();
  const c = useThemeColors();
  const pick = (m: Record<string, string>) => m[locale] ?? m.en;
  const [showSplash, setShowSplash] = useState(true);

  const cards = [
    { key: 'cartoon', title: pick(CARTOON), sub: pick(SUB_CARTOON), who: 'lexo' as const, pose: 'merhaba' as const, route: '/(app)/lexo-lexa' as string | null, bg: c.primarySoft },
    { key: 'book', title: pick(BOOK), sub: pick(SUB_BOOK), who: 'lexa' as const, pose: 'dusunuyor' as const, route: '/(app)/digital-book' as string | null, bg: c.accentSoft },
    { key: 'games', title: pick(GAMES), sub: pick(SUB_GAMES), who: 'lexo' as const, pose: 'mutlu' as const, route: '/(app)/lexo-games' as string | null, bg: c.successSoft },
    { key: 'stickers', title: stickerT(locale).title, sub: stickerT(locale).sub, who: 'lexo' as const, pose: 'mutlu' as const, route: '/(app)/lexo-stickers' as string | null, bg: c.primarySoft },
    { key: 'roadmap', title: pick(ROADMAP), sub: pick(SUB_ROADMAP), who: 'lexa' as const, pose: 'merhaba' as const, route: '/(app)/lexo-roadmap' as string | null, bg: c.warningSoft },
  ];

  return (
    <ScreenContainer>
      {showSplash ? <LexoLexaSplash onFinish={() => setShowSplash(false)} /> : null}
      <View style={{ alignItems: 'center', marginBottom: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm }}>
          <LexoLexaMascot who="lexo" pose="merhaba" size={72} />
          <LexoLexaMascot who="lexa" pose="mutlu" size={72} />
        </View>
        <Text style={{ color: c.text, fontSize: 22, fontWeight: '800', marginTop: spacing.sm }}>Lexo & Lexa</Text>
      </View>
      <View style={{ gap: spacing.md }}>
        {cards.map((card) => {
          const ready = !!card.route;
          return (
            <Pressable
              key={card.key}
              disabled={!ready}
              onPress={() => card.route && router.push(card.route as never)}
              style={{
                flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md,
                borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface,
                opacity: ready ? 1 : 0.7,
              }}
            >
              <View style={{ width: 64, height: 64, borderRadius: radius.lg, backgroundColor: card.bg, alignItems: 'center', justifyContent: 'center' }}>
                <LexoLexaMascot who={card.who} pose={card.pose} size={52} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.text, fontSize: 16, fontWeight: '700' }}>{card.title}</Text>
                <Text style={{ color: c.textMuted, fontSize: 12, marginTop: 2 }}>{card.sub}</Text>
                {!ready ? <Text style={{ color: c.accent, fontSize: 12, fontWeight: '700', marginTop: 4 }}>{pick(SOON)}</Text> : null}
              </View>
              {ready ? <Text style={{ color: c.textMuted, fontSize: 20 }}>›</Text> : null}
            </Pressable>
          );
        })}
      </View>
      <BackBar fallback="/(app)/dashboard" />
    </ScreenContainer>
  );
}
