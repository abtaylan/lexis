'use client';

// Lexis Teach sol menüsü: ana Lexis menüsüyle aynı açılır grup mantığı.
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, BarChart3, BookOpen, Building2, CalendarDays, ChevronDown, ClipboardList, Clock, LayoutDashboard, LogOut, Menu, MessagesSquare, Radio, Settings, Trophy, Users, X } from 'lucide-react';
import { useAuth } from '@/store/auth';
import { LOCALE_META, useLocale } from '@/lib/i18n';
import { ThemeSwitch } from '@/components/ui';
import { TEACH_MENU, activeTeach, subHref } from '@/lib/teachMenu';
import { useTeachT } from '@/components/teach/ui';

const ICONS: Record<string, typeof Users> = {
  classes: Users, assignments: ClipboardList, library: BookOpen, live: Radio, calendar: CalendarDays,
  analytics: BarChart3, messages: MessagesSquare, motivation: Trophy, org: Building2, settings: Settings,
};
const link = 'flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors';
const idle = 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100';

export function TeachSidebar({ manager, orgNames, onLogout }: { manager: boolean; orgNames: string; onLogout: () => void }) {
  const pathname = usePathname();
  const { t } = useTeachT();
  const { t: tx, uiLocale, setLocale } = useLocale();
  const { user } = useAuth();
  const current = activeTeach(pathname);
  const [open, setOpen] = useState<string | null>(current.section.key);
  const [drawer, setDrawer] = useState(false);
  const [prev, setPrev] = useState(pathname);
  if (pathname !== prev) {
    setPrev(pathname);
    setDrawer(false);
    setOpen(current.section.key);
  }

  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setDrawer(false); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);

  const logo = (
    <Link href="/teach" className="flex items-center gap-2">
      <Image src="/logo-icon.png" alt="Lexis" width={28} height={28} />
      <span className="text-xl font-extrabold tracking-tight text-blue-600 dark:text-blue-400">Lexis <span className="text-slate-800 dark:text-slate-100">Teach</span></span>
    </Link>
  );

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-3 border-b border-gray-100 bg-white px-4 md:hidden print:hidden dark:border-slate-800 dark:bg-slate-900">
        <button type="button" onClick={() => setDrawer(true)} aria-label="Menu" className="-ml-2 rounded-lg p-2 text-gray-600 dark:text-slate-300"><Menu className="h-5 w-5" /></button>
        {logo}
      </div>
      {drawer && <div className="fixed inset-0 z-40 bg-black/30 md:hidden" onClick={() => setDrawer(false)} aria-hidden="true" />}

      <aside className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col overflow-y-auto border-r border-gray-100 bg-white px-4 py-6 transition-transform dark:border-slate-800 dark:bg-slate-900 ${drawer ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 print:hidden`}>
        <div className="mb-2 flex items-center justify-between px-2">
          {logo}
          <button type="button" onClick={() => setDrawer(false)} aria-label="Close" className="rounded-lg p-1.5 text-gray-400 md:hidden"><X className="h-4 w-4" /></button>
        </div>
        <p className="mb-5 truncate px-2 text-xs font-semibold text-gray-400 dark:text-slate-500">{orgNames}</p>

        <nav className="flex-1 space-y-1">
          <Link href="/teach" className={`${link} py-2 ${pathname === '/teach' ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' : idle}`}>
            <LayoutDashboard className="h-4 w-4 shrink-0" />{t.overview}
          </Link>
          {TEACH_MENU.filter((s) => s.key !== 'today' && (!s.managersOnly || manager)).map((section) => {
            const Icon = ICONS[section.key] ?? BookOpen;
            const expanded = open === section.key;
            const active = current.section.key === section.key;
            return (
              <div key={section.key}>
                <button type="button" onClick={() => setOpen(expanded ? null : section.key)} aria-expanded={expanded}
                  className={`${link} w-full gap-3 py-2 ${idle}`} style={active ? { color: section.color } : undefined}>
                  <Icon className="h-4 w-4 shrink-0" style={{ color: section.color }} />
                  <span className="flex-1 text-left">{t[section.key]}</span>
                  <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                </button>
                {expanded && (
                  <div className="ml-4 mt-1 space-y-0.5 border-l border-gray-100 pl-3 dark:border-slate-800">
                    {section.subs.map((sub) => {
                      const on = current.sub.key === sub.key && active;
                      return (
                        <Link key={sub.key} href={subHref(sub)} target={sub.external ? '_blank' : undefined}
                          title={sub.href ? undefined : t.soon}
                          className={`${link} ${on ? '' : idle} ${sub.href ? '' : 'opacity-60'}`}
                          style={on ? { background: `${section.color}1f`, color: section.color } : undefined}>
                          <span className="flex-1">{t[sub.key]}</span>
                          {sub.external && <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />}
                          {!sub.href && <Clock className="h-3 w-3 shrink-0" aria-label={t.soon} />}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="mt-4 space-y-3 border-t border-gray-100 pt-4 dark:border-slate-800">
          <Link href="/dashboard" className={`${link} py-2 ${idle}`}><ArrowUpRight className="h-4 w-4" />{t.toLexis}</Link>
          <div className="flex items-center justify-between gap-2 px-2">
            <select aria-label={tx('interfaceLanguageLabel')} value={uiLocale} onChange={(e) => setLocale(e.target.value as typeof uiLocale)}
              className="rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              {LOCALE_META.map((l) => <option key={l.code} value={l.code}>{l.flag} {l.label}</option>)}
            </select>
            <ThemeSwitch />
          </div>
          <p className="truncate px-2 text-xs text-gray-400 dark:text-slate-500">{user?.email}</p>
          <button type="button" onClick={onLogout} className={`${link} w-full py-2 ${idle}`}><LogOut className="h-4 w-4" />{tx('logout')}</button>
        </div>
      </aside>
    </>
  );
}
