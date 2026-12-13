'use client';

// components/kids/KidBackBar.tsx — çocuk modu Geri çubuğu: sayfanın ALTINDA, tam genişlik, turuncu; menü hiyerarşisinde BİR ÜST sayfaya gider
// (geçmişe değil). Sayfa üstüne ayrı "← Geri" bağlantısı konmaz (standart). KidShell, çocuk menüsü dışındaki sayfalara da bunu ekler.
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useLocale } from '@/lib/i18n';

const BACK: Record<string, string> = {
  tr: 'Geri', en: 'Back', es: 'Atrás', fr: 'Retour', de: 'Zurück', it: 'Indietro', pt: 'Voltar',
  nl: 'Terug', ru: 'Назад', ja: '戻る', ko: '뒤로', zh: '返回', ar: 'رجوع',
};
export const kidBackLabel = (locale: string) => BACK[locale] ?? BACK.en;

const CLS = 'mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-[#C85F1F] bg-[#FF8A3D] py-4 text-base font-extrabold text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D] active:translate-y-0.5';

export function KidBackBar({ href, label, onClick }: { href: string; label?: string; onClick?: (e: React.MouseEvent) => void }) {
  const { locale } = useLocale();
  const text = label ?? kidBackLabel(locale);
  return (
    <Link href={href} onClick={onClick} aria-label={text} className={CLS}>
      <ArrowLeft size={20} aria-hidden="true" className="rtl:rotate-180" />
      {text}
    </Link>
  );
}
