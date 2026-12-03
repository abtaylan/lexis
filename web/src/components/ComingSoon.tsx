'use client';

// components/ComingSoon.tsx — "Çok yakında" yer tutucu sayfa gövdesi (Lexo & Lexa
// dijital kitap / oyunlar bölümleri hazır olana kadar). Gerçek sayfa hazır
// olunca ilgili page.tsx bu bileşeni kullanmayı bırakır.
import { useLocale, type Locale } from '@/lib/i18n';
import { Mascot, type MascotPose, type MascotWho } from '@/components/Mascot';

const SOON: Record<Locale, string> = {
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

export function ComingSoon({ title, who = 'lexo', pose = 'merhaba' }: { title: Record<Locale, string>; who?: MascotWho; pose?: MascotPose }) {
  const { locale } = useLocale();
  return (
    <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] text-center gap-3">
      <Mascot who={who} pose={pose} size={120} />
      <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">{title[locale]}</h1>
      <p className="text-sm text-gray-500 dark:text-slate-400">{SOON[locale]}</p>
    </div>
  );
}
