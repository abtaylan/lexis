'use client';

// Lexo & Lexa — yer tutucu sayfa (hazır olunca bu dosya gerçek sayfayla değiştirilecek).
import { ComingSoon } from '@/components/ComingSoon';
import type { Locale } from '@/lib/i18n';

const TITLE: Record<Locale, string> = {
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

export default function Page() {
  return <ComingSoon title={TITLE} who="lexo" pose="mutlu" />;
}
