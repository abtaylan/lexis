'use client';

// AuthTabs.tsx — giriş/kayıt sayfalarının üstündeki iki sekme (13 Aralık 2026). Metinler mevcut çeviri anahtarlarından.
import Link from 'next/link';
import { useLocale } from '@/lib/i18n';

export function AuthTabs({ active, teacher = false }: { active: 'login' | 'register'; teacher?: boolean }) {
  const base = teacher ? '/teach' : '';
  const { t } = useLocale();
  const tab = (on: boolean) =>
    `rounded-[11px] py-2.5 text-center text-sm font-semibold transition-colors ${on ? 'bg-white text-[#0d1638]' : 'text-white/60 hover:text-white'}`;
  return (
    <div className="mb-7 grid grid-cols-2 rounded-2xl bg-white/[0.06] p-1">
      <Link href={`${base}/login`} aria-current={active === 'login' ? 'page' : undefined} className={tab(active === 'login')}>{t('loginLinkText')}</Link>
      <Link href={`${base}/register`} aria-current={active === 'register' ? 'page' : undefined} className={tab(active === 'register')}>{t('registerLinkText')}</Link>
    </div>
  );
}
