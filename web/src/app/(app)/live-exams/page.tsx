'use client';

// Canlı YDS / YÖKDİL sınavları (15 Aralık 2026): yılda 4 sınav, tarih anketi, sabit saatte ortak sınav,
// başlangıçtan sonraki ilk 15 dakika içinde bağlanma zorunluluğu, sınav sonrası sıralama.
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarClock, CheckCircle2, Loader2, Radio, Trophy, Vote } from 'lucide-react';
import { liveApi, type LiveExam } from '@/lib/api';
import { useLocale } from '@/lib/i18n';

const S = {
  tr: {
    title: 'Canlı Sınavlar',
    sub: 'Herkes aynı anda girer. Yılda 4 kez, YDS ve her YÖKDİL alanı için. Giriş yalnızca duyurulan saatte; başladıktan sonra ilk 15 dakika içinde bağlanmazsan giremezsin.',
    live: 'Şu an canlı', upcoming: 'Yaklaşan', polling: 'Tarih anketi', past: 'Geçmiş',
    vote: 'Oy ver', voted: 'Oyun kayıtlı', votes: 'oy', pollEnds: 'Anket bitişi', startsAt: 'Başlangıç', countdown: 'Başlamasına',
    join: 'Sınava gir', joinUntil: 'Giriş son saat', closed: 'Giriş süresi geçti', notReady: 'Sorular hazırlanıyor', done: 'Tamamladın', score: 'Puan',
    board: 'Sıralama', rank: 'Sıran', participants: 'katılımcı', avg: 'Ortalama', empty: 'Şu an planlanmış canlı sınav yok.',
    rules: 'Kurallar: 80 soru, 180 dakika; herkesin bitişi aynıdır. Yanlış doğruyu götürmez. Cevap anahtarı sınav bitince açılır.',
    fields: { fen: 'Fen', saglik: 'Sağlık', sosyal: 'Sosyal' } as Record<string, string>,
    d: 'g', h: 'sa', m: 'dk', s: 'sn', err: 'İşlem yapılamadı.',
  },
  en: {
    title: 'Live Exams',
    sub: 'Everyone sits the exam at the same time: 4 times a year for YDS and each YÖKDİL field. Entry only at the announced time; if you do not connect within 15 minutes of the start, you cannot enter.',
    live: 'Live now', upcoming: 'Upcoming', polling: 'Date poll', past: 'Past',
    vote: 'Vote', voted: 'Vote recorded', votes: 'votes', pollEnds: 'Poll ends', startsAt: 'Starts', countdown: 'Starts in',
    join: 'Enter exam', joinUntil: 'Entry until', closed: 'Entry window closed', notReady: 'Questions being prepared', done: 'Completed', score: 'Score',
    board: 'Leaderboard', rank: 'Your rank', participants: 'participants', avg: 'Average', empty: 'No live exam is scheduled right now.',
    rules: 'Rules: 80 questions, 180 minutes; everyone finishes at the same moment. No penalty for wrong answers. Answers open after the exam.',
    fields: { fen: 'Natural', saglik: 'Health', sosyal: 'Social' } as Record<string, string>,
    d: 'd', h: 'h', m: 'm', s: 's', err: 'Action failed.',
  },
};

const nowMs = () => Date.now();

function useTick() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, []);
}

export default function LiveExamsPage() {
  const { locale } = useLocale();
  const t = locale === 'tr' ? S.tr : S.en;
  const router = useRouter();
  const qc = useQueryClient();
  const { data, isLoading, dataUpdatedAt } = useQuery({ queryKey: ['live-exams'], queryFn: liveApi.list, refetchInterval: 15000 });
  useTick();
  // sunucu saati: yanıttaki server_now + yanıtın geldiği andan bu yana geçen süre
  const now = data ? new Date(data.server_now).getTime() + (nowMs() - dataUpdatedAt) : nowMs();
  const [err, setErr] = useState<string | null>(null);
  const [board, setBoard] = useState<Record<string, Awaited<ReturnType<typeof liveApi.leaderboard>>>>({});

  const fmtDate = (iso: string) => new Date(iso).toLocaleString(locale === 'tr' ? 'tr-TR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const cd = (iso: string) => {
    let s = Math.max(0, Math.round((new Date(iso).getTime() - now) / 1000));
    const d = Math.floor(s / 86400); s -= d * 86400;
    const h = Math.floor(s / 3600); s -= h * 3600;
    const m = Math.floor(s / 60); s -= m * 60;
    return `${d ? `${d}${t.d} ` : ''}${d || h ? `${h}${t.h} ` : ''}${m}${t.m} ${s}${t.s}`;
  };

  async function vote(ex: LiveExam, optionId: string) {
    setErr(null);
    try { await liveApi.vote(ex.id, optionId); await qc.invalidateQueries({ queryKey: ['live-exams'] }); } catch { setErr(t.err); }
  }
  async function loadBoard(id: string) {
    try { const b = await liveApi.leaderboard(id); setBoard((x) => ({ ...x, [id]: b })); } catch { setErr(t.err); }
  }

  if (isLoading) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>;
  const exams = data?.exams ?? [];
  const label = (e: LiveExam) => `${e.exam_type === 'yds' ? 'YDS' : `YÖKDİL ${t.fields[e.field ?? ''] ?? ''}`} ${e.year}/${e.season}`;
  const groups: [string, LiveExam[]][] = [
    [t.live, exams.filter((e) => e.status === 'live')],
    [t.upcoming, exams.filter((e) => e.status === 'scheduled')],
    [t.polling, exams.filter((e) => e.status === 'polling')],
    [t.past, exams.filter((e) => e.status === 'finished').reverse()],
  ];

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6">
      <h1 className="flex items-center gap-2 text-xl font-extrabold text-gray-900 dark:text-white"><Radio className="h-5 w-5 text-red-500" />{t.title}</h1>
      <p className="mt-1 text-sm text-gray-500">{t.sub}</p>
      <p className="mt-2 rounded-xl bg-blue-50 p-3 text-xs text-blue-800 dark:bg-slate-800 dark:text-blue-200">{t.rules}</p>
      {err && <p className="mt-3 text-sm font-semibold text-red-600">{err}</p>}
      {exams.length === 0 && <p className="mt-8 text-center text-sm text-gray-500">{t.empty}</p>}

      {groups.map(([name, list]) => list.length > 0 && (
        <section key={name} className="mt-6">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-400">{name}</h2>
          <div className="flex flex-col gap-3">
            {list.map((e) => (
              <article key={e.id} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-gray-900 dark:text-white">{label(e)}</h3>
                  {e.status === 'live' && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-600">LIVE</span>}
                </div>

                {e.status === 'polling' && (
                  <div className="mt-3">
                    <p className="mb-2 flex items-center gap-1 text-xs text-gray-500"><Vote className="h-3.5 w-3.5" />{t.pollEnds}: {e.poll_closes_at ? fmtDate(e.poll_closes_at) : '-'} · {e.total_votes} {t.votes}</p>
                    <div className="flex flex-col gap-2">
                      {e.options.map((o) => {
                        const pct = e.total_votes ? Math.round((100 * o.votes) / e.total_votes) : 0;
                        const mine = e.my_vote === o.id;
                        return (
                          <button key={o.id} onClick={() => vote(e, o.id)} className={`relative overflow-hidden rounded-xl border px-3 py-2 text-left text-sm ${mine ? 'border-[#378ADD]' : 'border-gray-200 dark:border-slate-700'}`}>
                            <span className="absolute inset-y-0 left-0 bg-blue-100/70 dark:bg-blue-900/30" style={{ width: `${pct}%` }} />
                            <span className="relative flex items-center justify-between gap-2">
                              <span className="flex items-center gap-1.5">{mine && <CheckCircle2 className="h-4 w-4 text-[#378ADD]" />}{fmtDate(o.starts_at)}</span>
                              <span className="text-xs text-gray-500">{o.votes} · {pct}%</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {e.my_vote && <p className="mt-2 text-xs text-emerald-600">{t.voted}</p>}
                  </div>
                )}

                {(e.status === 'scheduled' || e.status === 'live') && e.starts_at && (
                  <div className="mt-3 text-sm">
                    <p className="flex items-center gap-1 text-gray-600 dark:text-gray-300"><CalendarClock className="h-4 w-4" />{t.startsAt}: {fmtDate(e.starts_at)}</p>
                    {e.status === 'scheduled' && <p className="mt-1 font-mono text-lg font-bold text-[#378ADD]">{t.countdown}: {cd(e.starts_at)}</p>}
                    {e.join_deadline && e.status === 'live' && !e.my_session && <p className="mt-1 text-xs text-gray-500">{t.joinUntil}: {fmtDate(e.join_deadline)}</p>}
                    <div className="mt-3">
                      {e.my_session?.status === 'finished' ? (
                        <p className="text-sm font-semibold text-emerald-600">{t.done} · {t.score}: {e.my_session.score}</p>
                      ) : e.can_join ? (
                        <button
                          disabled={!e.ready}
                          onClick={() => router.push(`/mock/${e.exam_type}?live=${e.id}`)}
                          className="rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
                        >{e.ready ? t.join : t.notReady}</button>
                      ) : e.status === 'live' ? (
                        <p className="text-sm font-semibold text-gray-500">{t.closed}</p>
                      ) : null}
                    </div>
                  </div>
                )}

                {e.status === 'finished' && (
                  <div className="mt-3 text-sm">
                    {e.my_session?.status === 'finished' && <p className="font-semibold text-emerald-600">{t.score}: {e.my_session.score}</p>}
                    {!board[e.id] ? (
                      <button onClick={() => loadBoard(e.id)} className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#378ADD]"><Trophy className="h-3.5 w-3.5" />{t.board}</button>
                    ) : (
                      <div className="mt-2">
                        <p className="text-xs text-gray-500">{board[e.id].participants} {t.participants} · {t.avg}: {board[e.id].avg_score ?? '-'}{board[e.id].my_rank ? ` · ${t.rank}: ${board[e.id].my_rank}` : ''}</p>
                        <ol className="mt-1 text-xs">
                          {board[e.id].top.slice(0, 10).map((r) => (
                            <li key={r.rank} className={`flex justify-between py-0.5 ${r.me ? 'font-bold text-[#378ADD]' : ''}`}><span>#{r.rank}</span><span>{r.score}</span></li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
