'use client';

// Alttaki Geri / Ana Menü çubuğu — web uygulamasında TEK geri mekanizması.
// Sayfaların üstünde ayrıca küçük "←" Geri butonu/linki KONMAZ (kullanıcı kuralı).
//
// GERİ KURALI (12 Aralık 2026): Geri = o sayfanın bir ÜST sayfası (menü
// hiyerarşisi: lib/navParent.ts). Tarayıcı geçmişine bakılmaz; Dashboard →
// Kelime Oyunu → Adam Asmaca iken Geri, Dashboard'a değil Kelime Oyunu'na döner.
// Sayfa içi aşamalar (örn. /game mod listesi → havuz) için lib/navBack.ts →
// useBackHandler(). Ana Menü her zaman Dashboard'a gider.
//
// (app)/layout.tsx içinde TEK noktadan, children'dan SONRA render edilir.
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft, Home } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { runBackHandler } from '@/lib/navBack';
import { getHomeRoute, getParentRoute } from '@/lib/navParent';

// 13 dil — bir özellik tüm dillerde olmalı (kullanıcı kuralı).
const BACK_LABEL: Record<string, string> = {
  tr: 'Geri', en: 'Back', es: 'Atrás', fr: 'Retour', de: 'Zurück', it: 'Indietro', pt: 'Voltar',
  nl: 'Terug', ru: 'Назад', ja: '戻る', ko: '뒤로', zh: '返回', ar: 'رجوع',
};
const HOME_LABEL: Record<string, string> = {
  tr: 'Ana Menü', en: 'Home', es: 'Inicio', fr: 'Accueil', de: 'Startseite', it: 'Home', pt: 'Início',
  nl: 'Start', ru: 'Главная', ja: 'ホーム', ko: '홈', zh: '主页', ar: 'الرئيسية',
};

export function BackHomeBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { locale } = useLocale();

  const backLabel = BACK_LABEL[locale] ?? BACK_LABEL.en;
  const homeLabel = HOME_LABEL[locale] ?? HOME_LABEL.en;

  const onBack = () => {
    // Sayfa içi bir üst aşama varsa önce o (rota değişmez).
    if (runBackHandler()) return;
    router.push(getParentRoute(pathname));
  };

  return (
    <div className="flex items-center justify-center gap-3 px-6 py-5 mt-6 border-t border-slate-200 dark:border-slate-800">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
      >
        <ArrowLeft size={16} />
        {backLabel}
      </button>
      <Link
        href={getHomeRoute(pathname)}
        className="flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
      >
        <Home size={16} />
        {homeLabel}
      </Link>
    </div>
  );
}
