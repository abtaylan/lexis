'use client';

// Öğrenci: sınıf hedefi, sınıf ligi (öğretmen açtıysa) ve rozetlerim.
import { teachApi } from '@/lib/teachApi';
import { useLocale } from '@/lib/i18n';
import { teachMotivationT } from '@/lib/teachMotivationStrings';
import { BADGE_ICON, printCertificate } from '@/lib/teachCertificate';
import { GoalBar } from '@/components/teach/GoalBar';
import { Panel, fmtDate, ghostBtn, useLoad, useTeachT } from '@/components/teach/ui';

export function MyMotivation() {
  const { t, locale } = useTeachT();
  const m = teachMotivationT(useLocale().locale);
  const { data } = useLoad(teachApi.myMotivation, t.error);
  const items = (data ?? []).filter((x) => x.goal || x.league || x.badges.length > 0);
  return (
    <>
      {items.map((x) => (
        <Panel key={x.class_id} title={x.class_name}>
          <div className="space-y-4">
            {x.goal && <GoalBar goal={x.goal} />}
            {x.league && (
              <div>
                <p className="mb-1 text-xs font-bold text-slate-400">{m.classLeague} · {m.period}</p>
                <ol className="space-y-1">
                  {x.league.map((r) => (
                    <li key={r.rank + (r.username ?? '')} className={`flex justify-between rounded-lg px-2 py-1 text-sm ${r.me ? 'bg-fuchsia-50 font-bold dark:bg-fuchsia-500/10' : ''} text-slate-700 dark:text-slate-200`}>
                      <span>{r.rank}. {r.me ? m.you : (r.username ?? '—')}</span>
                      <span>{r.points} {m.points}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {x.badges.length > 0 && (
              <div>
                <p className="mb-1 text-xs font-bold text-slate-400">{m.badges}</p>
                <div className="flex flex-wrap gap-2">
                  {x.badges.map((b) => (
                    <button key={b.id} type="button" className={ghostBtn} title={b.note ?? m.certificate}
                      onClick={() => printCertificate({ badge: b.badge, name: b.username ?? '—', className: x.class_name, note: b.note, date: fmtDate(b.created_at, locale) }, m)}>
                      {BADGE_ICON[b.badge]} {m[`b_${b.badge}`]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Panel>
      ))}
    </>
  );
}
