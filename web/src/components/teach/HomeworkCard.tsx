'use client';

// Sınıfa kayıtlı öğrenciye Dashboard'da ödev kısayolu (menüde ayrı öğe yok).
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, ClipboardList } from 'lucide-react';
import { teachApi } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachT } from '@/lib/teachStrings';
import { teachShell } from '@/lib/teachShellStrings';

export function HomeworkCard() {
  const { locale } = useLocale();
  const [student, setStudent] = useState(false);
  useEffect(() => {
    teachApi.me().then((me) => setStudent(me.is_student)).catch(() => {});
  }, []);
  if (!student) return null;
  return (
    <Link href="/homework" className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <ClipboardList className="h-5 w-5 text-[#3B5BDB]" />
      <span className="flex-1">
        <span className="block text-sm font-bold text-slate-800 dark:text-slate-100">{teachT(locale).homework}</span>
        <span className="block text-xs text-slate-400">{teachShell(locale).homeworkHint}</span>
      </span>
      <ChevronRight className="h-4 w-4 text-slate-400" />
    </Link>
  );
}
