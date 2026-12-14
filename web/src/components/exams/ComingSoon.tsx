'use client';
import { Hourglass } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { examSoon } from '@/lib/examSoon';

export function ComingSoon({ name }: { name: string }) {
  const { locale } = useLocale();
  const s = examSoon(locale);
  return (
    <div className="mx-auto max-w-xl p-6">
      <div className="rounded-3xl bg-gradient-to-br from-[#0B1330] via-[#16214d] to-[#2a2370] p-8 text-center text-white shadow-lg">
        <Hourglass className="mx-auto h-10 w-10 text-amber-300" />
        <p className="mt-3 text-xs font-bold uppercase tracking-widest text-white/50">{name}</p>
        <h1 className="mt-1 text-2xl font-extrabold">{s.title}</h1>
        <p className="mt-2 text-sm text-white/70">{s.text}</p>
      </div>
    </div>
  );
}
