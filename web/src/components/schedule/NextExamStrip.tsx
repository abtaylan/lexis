'use client';

// web/src/components/schedule/NextExamStrip.tsx
// Sınav Hazırlık Alanı üstünde: kullanıcının planı olan en yakın sınav (yoksa ÖSYM takvimindeki
// en yakın sınav) için kalan süre + Program sayfasına bağlantı. (27 Aralık 2026)

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarClock, ChevronRight } from 'lucide-react';
import { examCalendarApi } from '@/lib/api';
import { useLocale } from '@/lib/i18n';

interface Next { name: string; at: string; planned: boolean }

export function NextExamStrip() {
  const router = useRouter();
  const { locale } = useLocale();
  const tr = locale === 'tr';
  const [next, setNext] = useState<Next | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    Promise.all([examCalendarApi.list(), examCalendarApi.plans()])
      .then(([exams, plans]) => {
        const upcomingPlans = plans.filter((p) => new Date(p.exam_at).getTime() > Date.now()).sort((a, b) => a.exam_at.localeCompare(b.exam_at));
        if (upcomingPlans.length > 0) setNext({ name: upcomingPlans[0].exam_name, at: upcomingPlans[0].exam_at, planned: true });
        else if (exams.length > 0) setNext({ name: exams[0].name, at: exams[0].exam_at, planned: false });
      })
      .catch(() => setNext(null));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- canlı geri sayım saati
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  if (!next || !now) return null;
  const ms = Math.max(0, new Date(next.at).getTime() - now);
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor((ms % 86400000) / 3600000);
  const mins = Math.floor((ms % 3600000) / 60000);

  return (
    <button
      onClick={() => router.push('/schedule')}
      className="w-full flex items-center gap-3 rounded-2xl bg-gradient-to-r from-[#0B1330] to-[#1E2A6B] p-4 text-left shadow-sm transition-all hover:shadow-md"
    >
      <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0"><CalendarClock className="w-5 h-5 text-white" /></div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] uppercase tracking-wide text-white/60">{next.planned ? (tr ? 'Sınav planım' : 'My exam plan') : (tr ? 'Sıradaki ÖSYM sınavı' : 'Next ÖSYM exam')}</p>
        <p className="text-sm font-bold text-white truncate">{next.name}</p>
      </div>
      <p className="text-sm font-extrabold text-white tabular-nums shrink-0">
        {days} {tr ? 'gün' : 'd'} {hours} {tr ? 'sa' : 'h'} {mins} {tr ? 'dk' : 'm'}
      </p>
      <ChevronRight className="w-4 h-4 text-white/60 shrink-0" />
    </button>
  );
}
