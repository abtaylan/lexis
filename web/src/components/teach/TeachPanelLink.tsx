'use client';

// Ana menüde "Teach Paneli" düğmesi: yalnız bir kurumda yönetici ya da öğretmen olanlara görünür.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { GraduationCap } from 'lucide-react';
import { teachApi } from '@/lib/teachApi';
import { useAuth } from '@/store/auth';
import { useKidMode } from '@/store/kidMode';
import { useLocale, type Locale } from '@/lib/i18n';

const LABEL: Record<Locale, string> = {
  tr: 'Teach Paneli', en: 'Teach Panel', ar: 'لوحة Teach', ru: 'Панель Teach', de: 'Teach-Bereich', fr: 'Espace Teach',
  es: 'Panel Teach', it: 'Pannello Teach', ja: 'Teachパネル', pt: 'Painel Teach', zh: 'Teach 面板', ko: 'Teach 패널', nl: 'Teach-paneel',
};

export function TeachPanelLink() {
  const { user } = useAuth();
  const userId = user?.id;
  const { kidMode } = useKidMode();
  const { locale } = useLocale();
  // Hangi kullanıcı için yetki bulunduğu tutulur: hesap değişince eski düğme kalmaz.
  const [staffId, setStaffId] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    teachApi.me()
      .then((me) => {
        if (active && me.organizations.some((o) => ['owner', 'admin', 'teacher'].includes(o.role))) setStaffId(String(userId));
      })
      .catch(() => { /* düğme gizli kalır */ });
    return () => { active = false; };
  }, [userId]);

  if (kidMode || !userId || staffId !== String(userId)) return null;
  return (
    <Link href="/teach" className="mb-1 flex items-center gap-3 rounded-lg bg-teal-50 px-3 py-2 text-sm font-medium text-teal-700 transition-colors hover:bg-teal-100 dark:bg-teal-500/10 dark:text-teal-300 dark:hover:bg-teal-500/20">
      <GraduationCap className="h-4 w-4 shrink-0" />
      {LABEL[locale] ?? LABEL.en}
    </Link>
  );
}
