'use client';

import { AlertTriangle, Clock, Lightbulb, ListChecks, Target, TrendingUp } from 'lucide-react';
import type { ExamResultAnalysis } from '@/lib/api';

const tone = (s: string) => (s === 'strong' ? 'bg-emerald-500' : s === 'weak' ? 'bg-red-500' : 'bg-amber-500');
const fmtMin = (sec: number) => `${Math.floor(sec / 60)} dk ${sec % 60} sn`;

export default function ExamAnalysisPanel({ a }: { a: ExamResultAnalysis }) {
  return (
    <div className="mt-4 flex flex-col gap-4">
      <div className="rounded-2xl border border-[#378ADD]/30 bg-blue-50 p-5 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#378ADD]"><TrendingUp className="h-4 w-4" />Sınav analizin</div>
        <p className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">{a.headline}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="rounded-xl bg-white px-3 py-1.5 text-sm font-extrabold text-[#378ADD] shadow-sm dark:bg-slate-900">{a.level.scale}: {a.level.label}</span>
          <span className="text-xs text-gray-500">{a.level.detail}</span>
        </div>
        {a.strengths.length > 0 && <p className="mt-3 text-xs text-emerald-700 dark:text-emerald-400"><b>Güçlü yönlerin:</b> {a.strengths.join(', ')}</p>}
        {a.weaknesses.length > 0 && <p className="mt-1 text-xs text-red-700 dark:text-red-400"><b>Geliştirmen gerekenler:</b> {a.weaknesses.join(', ')}</p>}
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold"><Target className="h-4 w-4" />Bölüm bölüm durumun</h2>
        <div className="flex flex-col gap-3">
          {a.sections.map((s) => (
            <div key={s.category}>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium">{s.label}</span>
                <span className="font-semibold">{s.correct}/{s.total} · %{Math.round(s.pct)}{s.unanswered > 0 ? ` · ${s.unanswered} boş` : ''}</span>
              </div>
              <div className="h-2 rounded-full bg-gray-100 dark:bg-slate-800"><div className={`h-2 rounded-full ${tone(s.status)}`} style={{ width: `${s.pct}%` }} /></div>
            </div>
          ))}
        </div>
      </div>

      {a.skills.length > 0 && (
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-sm font-bold">Alt beceri analizi</h2>
          <div className="flex flex-col gap-2">
            {a.skills.map((k) => (
              <div key={k.tag} className="rounded-lg bg-gray-50 p-2.5 text-xs dark:bg-slate-800">
                <div className="flex justify-between"><b>{k.tag.replace(/_/g, ' ')}</b><span>{k.correct}/{k.total} · %{Math.round(k.pct)}</span></div>
                {k.pct < 60 && k.tip && <p className="mt-1 text-gray-600 dark:text-slate-400">{k.tip}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {a.priorities.length > 0 && (
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold"><Lightbulb className="h-4 w-4 text-amber-500" />Önce nereye çalışmalısın?</h2>
          <div className="flex flex-col gap-4">
            {a.priorities.map((p, i) => (
              <div key={p.category}>
                <p className="text-sm font-semibold">{i + 1}. {p.label} <span className="text-xs font-normal text-gray-400">(%{Math.round(p.pct)})</span></p>
                <p className="mt-0.5 text-xs text-gray-500">{p.why}</p>
                <ul className="mt-1.5 list-disc pl-5 text-xs text-gray-700 dark:text-slate-300">{p.tips.map((t) => <li key={t} className="mb-0.5">{t}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {(a.time.notes.length > 0 || a.behavior.length > 0) && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-bold"><Clock className="h-4 w-4" />Süre ve sınav tutumu</h2>
          <p className="mb-1">Toplam süre: {fmtMin(a.time.elapsed_sec)}{a.time.pace_sec ? ` · soru başına ~${Math.round(a.time.pace_sec)} sn` : ''}</p>
          {[...a.time.notes, ...a.behavior].map((n) => <p key={n} className="mt-1 flex gap-1.5"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />{n}</p>)}
        </div>
      )}

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-2 flex items-center gap-2 text-sm font-bold"><ListChecks className="h-4 w-4" />Çalışma planın</h2>
        <ol className="list-decimal pl-5 text-xs text-gray-700 dark:text-slate-300">{a.plan.map((x) => <li key={x} className="mb-1">{x}</li>)}</ol>
      </div>
    </div>
  );
}
