'use client';

// app/(app)/social/page.tsx — Sosyal Medya (8 Aralık 2026): hesap ikonu + adı tek kutuda.
import { useLocale } from '@/lib/i18n';
import { Mascot } from '@/components/Mascot';
import { SOCIAL_ACCOUNTS, socialT } from '@/lib/socialLinks';

export default function SocialPage() {
  const { locale } = useLocale();
  const t = socialT(locale);
  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-10">
      <div className="flex items-center gap-3">
        <div className="flex -space-x-3">
          <Mascot who="lexo" pose="mutlu" size={64} />
          <Mascot who="lexa" pose="merhaba" size={64} />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{t.title}</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">{t.sub}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {SOCIAL_ACCOUNTS.map((a) => (
          <a
            key={a.id}
            href={a.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 hover:shadow-md hover:-translate-y-0.5 transition"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: a.color }}>
              <svg viewBox="0 0 24 24" width="26" height="26" fill="#fff" aria-hidden="true"><path d={a.path} /></svg>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-extrabold text-gray-900 dark:text-white">{a.name}</span>
              <span className="block truncate text-xs text-gray-500 dark:text-slate-400">{a.handle}</span>
            </span>
            <span className="shrink-0 rounded-lg bg-[#378ADD] px-3 py-1.5 text-xs font-bold text-white">{t.follow}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
