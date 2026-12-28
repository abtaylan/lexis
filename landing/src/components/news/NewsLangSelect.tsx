'use client';

import { useRouter } from 'next/navigation';
import { useLocale, type Locale } from '@/lib/i18n';
import { NEWS_LANGS, NEWS_STRINGS } from '@/lib/news';

/** Haberin okunacağı dil (arayüz dilinden bağımsız). */
export function NewsLangSelect({ value, href }: { value: Locale; href: (lang: Locale) => string }) {
  const router = useRouter();
  const { locale } = useLocale();
  return (
    <label className="flex items-center gap-2 text-sm text-white/70">
      {NEWS_STRINGS[locale].newsLang}
      <select
        value={value}
        onChange={(e) => router.push(href(e.target.value as Locale), { scroll: false })}
        className="rounded-xl border border-white/15 bg-[#121b3d] px-3 py-2 text-sm font-semibold text-white"
      >
        {NEWS_LANGS.map((l) => (
          <option key={l.code} value={l.code}>{l.flag} {l.label}</option>
        ))}
      </select>
    </label>
  );
}
