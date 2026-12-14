'use client';

// Canlı YDS / YÖKDİL sınavları (15 Aralık 2026): yılda 4 sınav, tarih anketi, sabit saatte ortak sınav,
// başlangıçtan sonraki ilk 15 dakika içinde bağlanma zorunluluğu, sınav sonrası sıralama.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarClock, CheckCircle2, Clock, Loader2, Medal, Radio, ShieldCheck, Trophy, Users, Vote } from 'lucide-react';
import { liveApi, type LiveExam, type LiveLeaderboard } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import { ComingSoon } from '@/components/exams/ComingSoon';
import { isExamLocale } from '@/lib/examSoon';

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

type Board = LiveLeaderboard;

function Countdown({ ms, t }: { ms: number; t: { d: string; h: string; m: string; s: string } }) {
  let s = Math.max(0, Math.round(ms / 1000));
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60); s -= m * 60;
  const box = (v: number, l: string) => (
    <div className="min-w-[58px] rounded-xl bg-white/10 px-2 py-2 text-center"><p className="font-mono text-2xl font-extrabold text-white">{String(v).padStart(2, '0')}</p><p className="text-[10px] uppercase text-white/60">{l}</p></div>
  );
  return <div className="flex gap-2">{box(d, t.d)}{box(h, t.h)}{box(m, t.m)}{box(s, t.s)}</div>;
}

function BoardView({ b, tr, t }: { b: Board; tr: boolean; t: { participants: string; avg: string; rank: string } }) {
  const top3 = b.top.slice(0, 3);
  const order = [top3[1], top3[0], top3[2]].filter(Boolean);
  const h = (r: number) => (r === 1 ? 'h-24' : r === 2 ? 'h-16' : 'h-12');
  const col = (r: number) => (r === 1 ? 'from-amber-400 to-amber-500' : r === 2 ? 'from-slate-300 to-slate-400' : 'from-orange-300 to-orange-500');
  return (
    <div className="mt-3">
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-blue-50 p-2 dark:bg-slate-800"><Users className="mx-auto h-4 w-4 text-[#378ADD]" /><p className="text-lg font-extrabold">{b.participants}</p><p className="text-[10px] text-gray-500">{t.participants}</p></div>
        <div className="rounded-xl bg-violet-50 p-2 dark:bg-slate-800"><p className="text-lg font-extrabold text-violet-600">{b.avg_score ?? '-'}</p><p className="text-[10px] text-gray-500">{t.avg}</p></div>
        <div className="rounded-xl bg-emerald-50 p-2 dark:bg-slate-800"><p className="text-lg font-extrabold text-emerald-600">{b.my_rank ? `#${b.my_rank}` : '-'}</p><p className="text-[10px] text-gray-500">{t.rank}</p></div>
      </div>
      <div className="mt-4 flex items-end justify-center gap-2">
        {order.map((r) => (
          <div key={r.rank} className="flex w-24 flex-col items-center">
            <Medal className={`h-5 w-5 ${r.rank === 1 ? 'text-amber-500' : r.rank === 2 ? 'text-slate-400' : 'text-orange-500'}`} />
            <p className="text-sm font-extrabold">{r.score}</p>
            <div className={`mt-1 flex w-full items-start justify-center rounded-t-lg bg-gradient-to-b pt-1 text-sm font-extrabold text-white ${col(r.rank)} ${h(r.rank)}`}>#{r.rank}</div>
          </div>
        ))}
      </div>
      <div className="mt-3 divide-y divide-gray-100 text-sm dark:divide-slate-800">
        {b.top.slice(0, 10).map((r) => (
          <div key={r.rank} className={`grid grid-cols-[40px_1fr_auto_auto] items-center gap-2 py-1.5 ${r.me ? 'rounded-lg bg-blue-50 px-2 font-bold text-[#378ADD] dark:bg-blue-500/10' : ''}`}>
            <span className="font-bold">#{r.rank}</span>
            <span className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-800"><span className="block h-2 rounded-full bg-gradient-to-r from-[#378ADD] to-[#7B5CFA]" style={{ width: `${r.score}%` }} /></span>
            <span className="text-xs text-gray-500">{r.correct}/80 · {Math.floor(r.elapsed_sec / 60)}{tr ? ' dk' : ' min'}</span>
            <span className="w-8 text-right font-extrabold">{r.score}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function LiveExamsPageInner() {
  const { locale } = useLocale();
  const tr = locale === 'tr';
  const t = tr ? S.tr : S.en;
  const router = useRouter();
  const qc = useQueryClient();
  const { data, isLoading, dataUpdatedAt } = useQuery({ queryKey: ['live-exams'], queryFn: liveApi.list, refetchInterval: 15000 });
  useTick();
  const now = data ? new Date(data.server_now).getTime() + (nowMs() - dataUpdatedAt) : nowMs();
  const [err, setErr] = useState<string | null>(null);
  const [board, setBoard] = useState<Record<string, Board>>({});
  const [demoVote, setDemoVote] = useState<string | null>(null);
  const L = (a: string, b: string) => (tr ? a : b);

  const fmtDate = (iso: string) => new Date(iso).toLocaleString(tr ? 'tr-TR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

  async function vote(ex: LiveExam, optionId: string) {
    setErr(null);
    if (ex.id.startsWith('demo')) { setDemoVote(optionId); return; }
    try { await liveApi.vote(ex.id, optionId); await qc.invalidateQueries({ queryKey: ['live-exams'] }); } catch { setErr(t.err); }
  }
  async function loadBoard(id: string) {
    try { const b = await liveApi.leaderboard(id); setBoard((x) => ({ ...x, [id]: b })); } catch { setErr(t.err); }
  }

  if (isLoading) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>;

  const real = data?.exams ?? [];
  const isDemo = real.length === 0;
  const iso = (ms: number) => new Date(ms).toISOString();
  const DAY = 86400000;
  const demo: LiveExam[] = [
    { id: 'demo-live', exam_type: 'yds', field: null, title: 'YDS', year: 2026, season: 4, status: 'live', starts_at: iso(now - 4 * 60000), duration_min: 180, join_window_min: 15, poll_closes_at: null, join_deadline: iso(now + 11 * 60000), options: [], my_vote: null, total_votes: 0, my_session: null, can_join: true, ready: true, server_now: iso(now), my_tier: null, my_question_count: null },
    { id: 'demo-sched', exam_type: 'yokdil', field: 'saglik', title: 'YÖKDİL', year: 2027, season: 1, status: 'scheduled', starts_at: iso(now + 3 * DAY + 5 * 3600000), duration_min: 180, join_window_min: 15, poll_closes_at: null, join_deadline: null, options: [], my_vote: null, total_votes: 0, my_session: null, can_join: false, ready: true, server_now: iso(now) },
    { id: 'demo-poll', exam_type: 'yds', field: null, title: 'YDS', year: 2027, season: 2, status: 'polling', starts_at: null, duration_min: 180, join_window_min: 15, poll_closes_at: iso(now + 4 * DAY), join_deadline: null,
      options: [{ id: 'o1', starts_at: iso(now + 20 * DAY), votes: 41 }, { id: 'o2', starts_at: iso(now + 27 * DAY), votes: 87 }, { id: 'o3', starts_at: iso(now + 34 * DAY), votes: 22 }], my_vote: demoVote, total_votes: 150 + (demoVote ? 1 : 0), my_session: null, can_join: false, ready: false, server_now: iso(now) },
    { id: 'demo-past', exam_type: 'yokdil', field: 'fen', title: 'YÖKDİL', year: 2026, season: 3, status: 'finished', starts_at: iso(now - 40 * DAY), duration_min: 180, join_window_min: 15, poll_closes_at: null, join_deadline: null, options: [], my_vote: null, total_votes: 0, my_session: { id: 'x', status: 'finished', score: 78 }, can_join: false, ready: true, server_now: iso(now) },
  ];
  const demoBoard: Board = { participants: 412, my_rank: 37, avg_score: 58, top: [96, 94, 93, 91, 90, 88, 87, 85, 84, 83].map((sc, i) => ({ rank: i + 1, score: sc, correct: Math.round(sc * 0.8), elapsed_sec: 9000 + i * 150, me: false })) };
  const exams = isDemo ? demo : real;
  const boardOf = (id: string) => (isDemo ? demoBoard : board[id]);

  const label = (e: LiveExam) => `${e.exam_type === 'yds' ? 'YDS' : `YÖKDİL ${t.fields[e.field ?? ''] ?? ''}`} ${e.year}/${e.season}`;
  const groups: [string, LiveExam[], string][] = [
    [t.live, exams.filter((e) => e.status === 'live'), '#EF4444'],
    [t.upcoming, exams.filter((e) => e.status === 'scheduled'), '#378ADD'],
    [t.polling, exams.filter((e) => e.status === 'polling'), '#7B5CFA'],
    [t.past, exams.filter((e) => e.status === 'finished').reverse(), '#10B981'],
  ];
  const steps = [
    [Vote, L('Tarihi seç', 'Pick the date'), L('Her sınav için 3 tarih arasında oylama yapılır; en çok oy alan tarih kesinleşir.', 'Vote among 3 dates; the most voted one is final.'), '#7B5CFA'],
    [CalendarClock, L('Geri sayım', 'Countdown'), L('Sınav günü ve saati kesinleşince geri sayım başlar.', 'Once fixed, the countdown starts.'), '#378ADD'],
    [Radio, L('Aynı anda gir', 'Join together'), L('Herkes aynı saatte başlar. Başlangıçtan sonra ilk 15 dakikada bağlanmalısın.', 'Everyone starts together. Connect within the first 15 minutes.'), '#EF4444'],
    [Trophy, L('Sıralamanı gör', 'See your rank'), L('Sınav bitince puanın, sıran ve cevap anahtarı açılır.', 'After the exam: score, rank and answer key.'), '#10B981'],
  ] as const;

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#2a0f1f] via-[#16214d] to-[#0B1330] p-6 text-white shadow-lg">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-red-300"><span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />{L('Ortak sınav', 'Shared exam')}</p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-extrabold sm:text-3xl"><Radio className="h-6 w-6 text-red-400" />{t.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-white/70">{t.sub}</p>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[['4', L('Yılda sınav', 'Per year')], ['80', L('Soru', 'Questions')], ['180 ' + t.m, L('Süre', 'Duration')], ['15 ' + t.m, L('Giriş süresi', 'Entry window')]].map(([v, l]) => (
            <div key={l} className="rounded-xl bg-white/10 px-3 py-2.5 text-center"><p className="text-xl font-extrabold">{v}</p><p className="text-[10px] uppercase tracking-wide text-white/60">{l}</p></div>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(([Icon, title, sub, color], i) => (
          <div key={title} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-xl text-white" style={{ background: color }}><Icon className="h-4 w-4" /></span><span className="text-xs font-bold text-gray-400">{i + 1}</span></div>
            <p className="mt-2 text-sm font-bold">{title}</p><p className="mt-1 text-xs text-gray-500">{sub}</p>
          </div>
        ))}
      </div>

      {(() => {
        const mine = exams.find((x) => x.my_tier !== undefined)?.my_tier ?? null;
        const plans = [['bronze', L('Bronz', 'Bronze'), 40, '#CD7F32', '#FBF1E6'], ['silver', L('Gümüş', 'Silver'), 60, '#8A94A6', '#F1F3F7'], ['gold', L('Altın', 'Gold'), 80, '#D4A017', '#FEF6DC']] as const;
        return (
          <div className="mt-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold">👑 {L('Canlı sınav premium üyelere açıktır', 'Live exams are for premium members')}</h2>
            <p className="mb-3 text-xs text-gray-500">{L('Paketine göre sınavın soru sayısı değişir; puanın kendi soru sayın üzerinden yüzde olarak hesaplanır.', 'The number of questions depends on your plan; your score is a percentage of your own question count.')}</p>
            <div className="grid grid-cols-3 gap-3">
              {plans.map(([k, name, n, col, bg]) => (
                <div key={k} className={`rounded-xl p-3 text-center ${mine === k ? 'ring-2' : ''}`} style={{ background: bg, ['--tw-ring-color' as string]: col }}>
                  <p className="text-xs font-extrabold" style={{ color: col }}>{name}</p>
                  <p className="text-2xl font-extrabold text-gray-900">{n}</p>
                  <p className="text-[10px] text-gray-500">{L('soru', 'questions')}</p>
                  {mine === k && <p className="mt-1 text-[10px] font-bold" style={{ color: col }}>{L('Paketin', 'Your plan')}</p>}
                </div>
              ))}
            </div>
            {!mine && <Link href="/premium" className="mt-3 block rounded-xl bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] py-2.5 text-center text-sm font-bold text-white">{L('Premium\'a geç', 'Go premium')}</Link>}
          </div>
        );
      })()}

      <div className="mt-4 flex items-start gap-2 rounded-2xl bg-blue-50 p-3 text-xs text-blue-900 dark:bg-slate-800 dark:text-blue-200"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />{t.rules}</div>
      {err && <p className="mt-3 text-sm font-semibold text-red-600">{err}</p>}
      {isDemo && (
        <div className="mt-4 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
          <b>{L('Örnek önizleme', 'Sample preview')}</b> · {L('Şu an planlanmış canlı sınav yok. Aşağıdaki kartlar, sınav yüklendiğinde sayfanın nasıl görüneceğini gösteren örnek verilerdir.', 'No live exam is scheduled yet. The cards below are sample data showing how this page will look once an exam is loaded.')}
        </div>
      )}

      {groups.map(([name, list, color]) => list.length > 0 && (
        <section key={name} className="mt-6">
          <h2 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide" style={{ color }}><span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />{name} ({list.length})</h2>
          <div className="flex flex-col gap-3">
            {list.map((e) => {
              const startMs = e.starts_at ? new Date(e.starts_at).getTime() : 0;
              const joinLeft = e.join_deadline ? Math.max(0, Math.round((new Date(e.join_deadline).getTime() - now) / 60000)) : 0;
              const b = boardOf(e.id);
              return (
                <article key={e.id} className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900" style={{ borderLeft: `5px solid ${color}` }}>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">{label(e)}</h3>
                        <p className="flex items-center gap-3 text-xs text-gray-500"><span className="flex items-center gap-1"><Clock className="h-3 w-3" />{e.duration_min} {t.m}</span><span>80 {L('soru', 'questions')}</span></p>
                      </div>
                      {e.status === 'live' && <span className="flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-xs font-extrabold text-red-600"><span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />LIVE</span>}
                      {e.status === 'finished' && <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">{t.past}</span>}
                    </div>

                    {e.status === 'polling' && (
                      <div className="mt-3">
                        <p className="mb-2 flex items-center gap-1 text-xs text-gray-500"><Vote className="h-3.5 w-3.5" />{t.pollEnds}: {e.poll_closes_at ? fmtDate(e.poll_closes_at) : '-'} · {e.total_votes} {t.votes}</p>
                        <div className="flex flex-col gap-2">
                          {e.options.map((o) => {
                            const pct = e.total_votes ? Math.round((100 * o.votes) / e.total_votes) : 0;
                            const mine = e.my_vote === o.id;
                            return (
                              <button key={o.id} onClick={() => vote(e, o.id)} className={`relative overflow-hidden rounded-xl border px-3 py-2.5 text-left text-sm ${mine ? 'border-[#7B5CFA]' : 'border-gray-200 dark:border-slate-700'}`}>
                                <span className="absolute inset-y-0 left-0 bg-violet-100/80 dark:bg-violet-900/30" style={{ width: `${pct}%` }} />
                                <span className="relative flex items-center justify-between gap-2">
                                  <span className="flex items-center gap-1.5 font-semibold">{mine && <CheckCircle2 className="h-4 w-4 text-[#7B5CFA]" />}{fmtDate(o.starts_at)}</span>
                                  <span className="text-xs font-bold text-gray-600">{o.votes} · {pct}%</span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {e.my_vote && <p className="mt-2 text-xs font-semibold text-emerald-600">{t.voted}</p>}
                      </div>
                    )}

                    {(e.status === 'scheduled' || e.status === 'live') && e.starts_at && (
                      <div className="mt-3">
                        <p className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300"><CalendarClock className="h-4 w-4" />{t.startsAt}: <b>{fmtDate(e.starts_at)}</b></p>
                        {e.status === 'scheduled' && (
                          <div className="mt-3 rounded-2xl bg-gradient-to-r from-[#16214d] to-[#2a2370] p-4">
                            <p className="mb-2 text-xs font-semibold text-white/60">{t.countdown}</p>
                            <Countdown ms={startMs - now} t={t} />
                          </div>
                        )}
                        {e.status === 'live' && !e.my_session && (
                          <div className="mt-3 rounded-2xl bg-red-50 p-3 dark:bg-red-500/10">
                            <p className="text-sm font-bold text-red-700 dark:text-red-300">{L(`Girişe son ${joinLeft} dakika`, `${joinLeft} minutes left to enter`)}</p>
                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-red-100"><div className="h-2 rounded-full bg-red-500" style={{ width: `${Math.min(100, (joinLeft / e.join_window_min) * 100)}%` }} /></div>
                            {e.join_deadline && <p className="mt-1 text-xs text-red-700/70">{t.joinUntil}: {fmtDate(e.join_deadline)}</p>}
                          </div>
                        )}
                        <div className="mt-3">
                          {e.my_session?.status === 'finished' ? (
                            <p className="text-sm font-semibold text-emerald-600">{t.done} · {t.score}: {e.my_session.score}</p>
                          ) : e.can_join ? (
                            <button disabled={!e.ready} onClick={() => (isDemo ? setErr(L('Bu bir örnek önizleme; gerçek sınav yüklenince giriş açılır.', 'This is a sample preview; entry opens when a real exam is loaded.')) : router.push(`/mock/${e.exam_type}?live=${e.id}`))} className="rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-6 py-3 text-sm font-extrabold text-white shadow-md disabled:opacity-40">{e.ready ? `🔴 ${t.join}` : t.notReady}</button>
                          ) : e.status === 'live' && e.my_tier === null ? (
                            <Link href="/premium" className="inline-block rounded-xl bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] px-5 py-2.5 text-sm font-bold text-white">{L('Girmek için premium gerekli', 'Premium required to enter')}</Link>
                          ) : e.status === 'live' ? (
                            <p className="text-sm font-semibold text-gray-500">{t.closed}</p>
                          ) : null}
                        </div>
                      </div>
                    )}

                    {e.status === 'finished' && (
                      <div className="mt-3">
                        {e.my_session?.status === 'finished' && (
                          <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-3 dark:bg-emerald-500/10"><span className="text-3xl font-extrabold text-emerald-600">{e.my_session.score}</span><span className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">{t.score}</span></div>
                        )}
                        {!b ? (
                          <button onClick={() => loadBoard(e.id)} className="mt-2 flex items-center gap-1 text-xs font-bold text-[#378ADD]"><Trophy className="h-3.5 w-3.5" />{t.board}</button>
                        ) : <BoardView b={b} tr={tr} t={t} />}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function LiveExamsPage() {
  const { locale } = useLocale();
  return isExamLocale(locale) ? <LiveExamsPageInner /> : <ComingSoon name="Live Exams" />;
}
