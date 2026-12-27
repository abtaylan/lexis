'use client';

// Lexis Teach iskeleti: renkli ana menü + alt menü. Geri / Ana Menü çubuğu (app)/layout.tsx'ten gelir.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { teachApi, type TeachMe } from '@/lib/teachApi';
import { TEACH_MENU, activeTeach, subHref } from '@/lib/teachMenu';
import { Note, ErrorNote, useTeachT } from '@/components/teach/ui';

export default function TeachLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useTeachT();
  const [me, setMe] = useState<TeachMe | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    teachApi.me().then(setMe).catch(() => setFailed(true));
  }, []);

  if (failed) return <div className="p-4"><ErrorNote>{t.error}</ErrorNote></div>;
  if (!me) return <Note>{t.loading}</Note>;

  const teaching = me.organizations.filter((o) => ['owner', 'admin', 'teacher'].includes(o.role));
  if (teaching.length === 0) return <div className="p-6"><Note>{t.noOrg}</Note></div>;
  const manager = teaching.some((o) => o.role === 'owner' || o.role === 'admin');
  const { section, sub } = activeTeach(pathname);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 p-4 md:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-lg font-extrabold text-slate-800 dark:text-slate-100">
          Lexis <span style={{ color: '#3B5BDB' }}>Teach</span>
        </p>
        <p className="truncate text-xs font-semibold text-slate-400">{teaching.map((o) => o.name).join(' · ')}</p>
      </div>
      <nav className="flex flex-wrap gap-2">
        {TEACH_MENU.filter((s) => !s.managersOnly || manager).map((s) => {
          const on = s.key === section.key;
          return (
            <Link key={s.key} href={subHref(s.subs[0])}
              className="rounded-xl border-2 px-3 py-1.5 text-sm font-bold"
              style={on ? { background: s.color, borderColor: s.color, color: '#fff' } : { borderColor: `${s.color}55`, color: s.color }}>
              {t[s.key]}
            </Link>
          );
        })}
      </nav>
      <nav className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-3 dark:border-slate-800">
        {section.subs.map((s) => (
          <Link key={s.key} href={subHref(s)}
            className="rounded-full px-3 py-1 text-xs font-semibold"
            style={s.key === sub.key ? { background: `${section.color}22`, color: section.color } : { color: '#64748b' }}>
            {t[s.key]}
          </Link>
        ))}
      </nav>
      <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">{t[section.key]} · {t[sub.key]}</h1>
      {children}
    </div>
  );
}
