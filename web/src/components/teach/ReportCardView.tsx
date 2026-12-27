'use client';

// Karnenin ortak gövdesi: öğretmen sayfası ve öğrencinin "Karnem" bölümü.
import type { TeachReportCard } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachClassT } from '@/lib/teachClassStrings';
import { fmtDate, useTeachT } from '@/components/teach/ui';

export function ReportCardView({ card }: { card: TeachReportCard }) {
  const { t, locale } = useTeachT();
  const c = teachClassT(useLocale().locale);
  const stats = [
    { label: t.completion, value: `${card.completed}/${card.assigned}` },
    { label: t.avgScore, value: card.avg_score ?? '—' },
    { label: t.late, value: card.late },
  ];
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl bg-slate-100 p-3 text-center dark:bg-slate-800">
            <p className="text-xl font-bold text-slate-800 dark:text-slate-100">{s.value}</p>
            <p className="text-xs text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        <span className="font-bold">{t.attendance}: </span>
        {(['present', 'late', 'excused', 'absent'] as const).map((k) => `${c[k]} ${card.attendance[k]}`).join(' · ')}
      </p>
      {card.items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-slate-400"><th className="py-2">{t.title}</th><th>{t.due}</th><th>{t.status}</th><th>{t.score}</th></tr></thead>
            <tbody>
              {card.items.map((a) => (
                <tr key={a.id} className="border-t border-slate-100 text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  <td className="py-2">{a.title}</td>
                  <td>{fmtDate(a.due_at, locale)}</td>
                  <td>{a.done ? t.done : t.pending}{a.late ? ` · ${t.late}` : ''}</td>
                  <td>{a.score ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
