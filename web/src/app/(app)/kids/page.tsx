'use client';

// app/(app)/kids/page.tsx — Çocuk modu ana ekranı: "Dünya Turu" (13 Aralık 2026).
// İngilizce: MEB 2–8. sınıf temaları; diğer 12 dil: CEFR A1–B1 (lib/kidTourData.ts). Her tema bir ada,
// her gramer konusu adada bir taş; tema sonunda sandık (tema sınavı). İlerleme cihazda tutulur.
// Çizgi film yolu artık /kids/cartoon sayfasında.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, Flame, Lock, Play, Star, X } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { statsApi, userLanguagesApi } from '@/lib/api';
import { kidTourT, type KidTourStrings } from '@/lib/kidTourStrings';
import { getTour, TOUR_LANGS, type TourLesson, type TourQuestion, type TourTheme } from '@/lib/kidTourData';
import { useKidTourProgress } from '@/lib/kidTourProgress';
import { lessonText } from '@/lib/kidTourI18n';
import { themeName, themeSub } from '@/lib/kidTourThemes';

const COL = ['#4C6FFF', '#E8731F', '#17996B', '#9A4CF0', '#C28A00', '#E0457B', '#0E9FB5'];
const STEP = 104;

type Sheet = { kind: 'lesson'; key: string; lesson: TourLesson } | { kind: 'chest'; key: string; theme: TourTheme } | null;

function QuestionView({ q, gloss, rtl, t, last, onDone }: { q: TourQuestion; gloss?: string; rtl: boolean; t: KidTourStrings; last: boolean; onDone: () => void }) {
  const [wrong, setWrong] = useState<number[]>([]);
  const [ok, setOk] = useState(false);
  const pick = (i: number) => {
    if (ok || wrong.includes(i)) return;
    if (i === q.ans) setOk(true);
    else setWrong((w) => [...w, i]);
  };
  return (
    <div>
      <p dir={rtl ? 'rtl' : 'ltr'} className="rounded-2xl bg-[#E8EDFF] px-4 py-4 text-center text-xl font-extrabold text-[#14286E]">{q.stem}</p>
      {gloss && <p className="mt-2 text-center text-sm font-semibold text-[#6B76A8]">{gloss}</p>}
      <div className="mt-4 grid gap-2">
        {q.opts.map((o, i) => {
          const isWrong = wrong.includes(i);
          const isRight = ok && i === q.ans;
          return (
            <button
              key={`${i}-${o}`}
              type="button"
              dir={rtl ? 'rtl' : 'ltr'}
              onClick={() => pick(i)}
              disabled={isWrong}
              aria-pressed={isRight}
              className={`rounded-2xl border-2 px-4 py-3 text-lg font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4C6FFF] ${
                isRight ? 'border-[#17996B] bg-[#E3F7EE] text-[#0E6B49]' : isWrong ? 'border-red-300 bg-red-50 text-red-400 line-through' : 'border-[#D5DCF5] bg-white text-[#14286E] hover:bg-[#F3F6FF]'
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
      <p role="status" aria-live="polite" className={`mt-3 min-h-6 text-center text-sm font-extrabold ${ok ? 'text-[#0E6B49]' : 'text-red-500'}`}>
        {ok ? t.correct : wrong.length > 0 ? t.tryAgain : ''}
      </p>
      {ok && (
        <button type="button" onClick={onDone} className="mt-2 w-full rounded-2xl bg-[#FF8A3D] py-3 text-base font-extrabold text-white shadow-[0_4px_0_#C85F1F] active:translate-y-0.5">
          {last ? t.cont : t.next}
        </button>
      )}
    </div>
  );
}

function SheetFrame({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 text-[#14286E] md:rounded-3xl">
        <div className="mb-3 flex items-center gap-3">
          <h2 className="flex-1 text-lg font-extrabold">{title}</h2>
          <button ref={ref} type="button" onClick={onClose} aria-label="×" className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E8EDFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4C6FFF]">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function LessonSheet({ lesson, rtl, locale, t, onClose, onComplete }: { lesson: TourLesson; rtl: boolean; locale: string; t: KidTourStrings; onClose: () => void; onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const { title, rule, gloss } = lessonText(lesson, locale);
  const finish = () => {
    onComplete();
    onClose();
  };
  return (
    <SheetFrame title={title} onClose={onClose}>
      {step === 0 || !lesson.q ? (
        <div>
          {rule && (
            <div className="rounded-2xl bg-[#F3F6FF] p-4">
              <p className="text-xs font-extrabold text-[#6B76A8]">{t.rule}</p>
              <p className="mt-1 text-base font-semibold">{rule}</p>
            </div>
          )}
          <div className="mt-3 rounded-2xl bg-[#FFF6E5] p-4">
            <p className="text-xs font-extrabold text-[#A56A00]">{t.example}</p>
            <p dir={rtl ? 'rtl' : 'ltr'} className="mt-1 text-xl font-extrabold">{lesson.ex}</p>
            {gloss && <p className="mt-1 text-sm font-semibold text-[#6B76A8]">{gloss}</p>}
          </div>
          <button
            type="button"
            onClick={lesson.q ? () => setStep(1) : finish}
            className="mt-4 w-full rounded-2xl bg-[#FF8A3D] py-3 text-base font-extrabold text-white shadow-[0_4px_0_#C85F1F] active:translate-y-0.5"
          >
            {t.gotIt}
          </button>
        </div>
      ) : (
        <QuestionView q={lesson.q} gloss={gloss} rtl={rtl} t={t} last onDone={finish} />
      )}
    </SheetFrame>
  );
}

function ChestSheet({ theme, locale, rtl, t, onClose, onComplete }: { theme: TourTheme; locale: string; rtl: boolean; t: KidTourStrings; onClose: () => void; onComplete: () => void }) {
  const qs = useMemo(() => theme.topics.filter((tp) => tp.lesson.q).slice(0, 5), [theme]);
  const [i, setI] = useState(0);
  const [fin, setFin] = useState(false);
  const cur = qs[i];
  return (
    <SheetFrame title={`${t.themeQuiz} · ${locale === 'tr' ? theme.tr : theme.en}`} onClose={onClose}>
      {fin || !cur ? (
        <div className="py-6 text-center">
          <Star className="mx-auto h-12 w-12 text-[#FFC83D]" fill="currentColor" />
          <p className="mt-2 text-lg font-extrabold">{t.quizDone}</p>
          <button
            type="button"
            onClick={() => {
              onComplete();
              onClose();
            }}
            className="mt-4 w-full rounded-2xl bg-[#FF8A3D] py-3 text-base font-extrabold text-white shadow-[0_4px_0_#C85F1F]"
          >
            {t.cont}
          </button>
        </div>
      ) : (
        <div>
          <p className="mb-2 text-center text-xs font-bold text-[#6B76A8]">{i + 1} / {qs.length}</p>
          <QuestionView
            key={cur.key}
            q={cur.lesson.q as TourQuestion}
            gloss={lessonText(cur.lesson, locale).gloss}
            rtl={rtl}
            t={t}
            last={i === qs.length - 1}
            onDone={() => (i === qs.length - 1 ? setFin(true) : setI(i + 1))}
          />
        </div>
      )}
    </SheetFrame>
  );
}

export default function KidsTourPage() {
  const { locale } = useLocale();
  const t = kidTourT(locale);
  const uiTr = locale === 'tr';
  const prog = useKidTourProgress();
  const [pickedLang, setPickedLang] = useState<string | null>(null);
  const [levelByLang, setLevelByLang] = useState<Record<string, string>>({});
  const [sheet, setSheet] = useState<Sheet>(null);

  const langsQ = useQuery({ queryKey: ['kid-my-languages'], queryFn: userLanguagesApi.getAll, staleTime: 60_000 });
  const stats = useQuery({ queryKey: ['kids-stats'], queryFn: statsApi.getSummary });

  const activeCode = langsQ.data?.find((l) => l.is_active)?.learning_lang;
  const lang = pickedLang ?? (activeCode && TOUR_LANGS.some((l) => l.code === activeCode) ? activeCode : 'en');
  const rtl = !!TOUR_LANGS.find((l) => l.code === lang)?.rtl;
  const tour = getTour(lang);
  const level = tour ? tour.levels.find((l) => l.id === levelByLang[lang]) ?? tour.levels[0] : undefined;

  const flat = level ? level.themes.flatMap((th) => th.topics.map((tp) => ({ th, tp }))) : [];
  const doneCount = flat.filter((x) => prog.done.has(x.tp.key)).length;
  const activeKey = flat.find((x) => !prog.done.has(x.tp.key))?.tp.key;

  const themeBlocks = level?.themes.map((th, ti) => {
    const n = th.topics.length + 1;
    const H = n * STEP + 30;
    const chestKey = `chest-${th.id}`;
    const allDone = th.topics.every((tp) => prog.done.has(tp.key));
    const chestDone = prog.chests.has(chestKey);
    const pts: [number, number][] = [];
    const stones = [];
    for (let i = 0; i < n; i++) {
      const x = i % 2 === 0 ? 38 : 62;
      const y = 60 + i * STEP;
      pts.push([x, y]);
      const chest = i === th.topics.length;
      const left = x < 50;
      let label = '';
      let sub = '';
      let state: 'done' | 'active' | 'locked' = 'locked';
      let onClick: (() => void) | undefined;
      if (chest) {
        label = t.themeQuiz;
        sub = `${Math.min(5, th.topics.filter((tp) => tp.lesson.q).length)} ${t.questions}`;
        state = chestDone ? 'done' : allDone ? 'active' : 'locked';
        if (state !== 'locked') onClick = () => setSheet({ kind: 'chest', key: chestKey, theme: th });
      } else {
        const tp = th.topics[i];
        label = lessonText(tp.lesson, locale).title;
        state = prog.done.has(tp.key) ? 'done' : tp.key === activeKey ? 'active' : 'locked';
        if (state !== 'locked') onClick = () => setSheet({ kind: 'lesson', key: tp.key, lesson: tp.lesson });
      }
      const bg = state === 'done' ? '#4C6FFF' : state === 'active' ? '#FF8A3D' : '#2B3F8F';
      const sh = state === 'done' ? '#2E4FD0' : state === 'active' ? '#C85F1F' : '#0D1B4F';
      const Icon = state === 'locked' ? Lock : chest ? Star : state === 'done' ? Check : Play;
      stones.push(
        <div key={`${th.id}-${i}`}>
          {state === 'active' && (
            <span className="pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap rounded-xl bg-white px-3 py-1 text-xs font-extrabold text-[#14286E]" style={{ left: `${x}%`, top: y - 58 }}>
              {t.cont}
            </span>
          )}
          <button
            type="button"
            disabled={!onClick}
            onClick={onClick}
            aria-label={label}
            className="absolute z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition active:translate-y-[-48%] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D] disabled:cursor-not-allowed"
            style={{ left: `${x}%`, top: y, background: chest && state === 'done' ? '#FFC83D' : bg, boxShadow: `0 5px 0 ${chest && state === 'done' ? '#C99A10' : sh}` }}
          >
            <Icon size={26} className={state === 'locked' ? 'text-[#AEBBEA]' : 'text-white'} fill={chest || state === 'active' ? 'currentColor' : 'none'} strokeWidth={state === 'done' && !chest ? 3.4 : 2.2} />
          </button>
          <div className="pointer-events-none absolute z-0 max-w-[34%] text-[13px] font-extrabold leading-tight text-white" style={{ top: y - 16, ...(left ? { left: `calc(${x}% + 44px)` } : { right: `calc(${100 - x}% + 44px)`, textAlign: 'right' as const }) }}>
            {label}
            {sub && <small className="block text-[11px] font-semibold text-[#AEBBEA]">{sub}</small>}
          </div>
        </div>,
      );
    }
    let d = '';
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const ax = a[0] * 3.6;
      const bx = b[0] * 3.6;
      d += `${i ? '' : `M${ax} ${a[1]} `}C${ax} ${a[1] + 52} ${bx} ${b[1] - 52} ${bx} ${b[1]} `;
    }
    return (
      <section key={th.id} className="mb-2" aria-label={themeName(th, locale)}>
        <div className="flex items-center gap-3 rounded-2xl px-3.5 py-3 text-white" style={{ background: COL[ti % COL.length], boxShadow: '0 5px 0 rgba(0,0,0,.28)' }}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/25 text-xl font-extrabold">{ti + 1}</span>
          <span className="min-w-0">
            <b className="block text-[17px] font-extrabold leading-tight">{themeName(th, locale)}</b>
            <span className="block text-xs font-semibold opacity-90">{themeSub(th, locale)}</span>
          </span>
        </div>
        <div className="relative" style={{ height: H }}>
          <svg viewBox={`0 0 360 ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <path vectorEffect="non-scaling-stroke" d={d} fill="none" stroke="#2B3F8F" strokeWidth="8" strokeLinecap="round" strokeDasharray="2 16" />
          </svg>
          {stones}
        </div>
      </section>
    );
  });

  return (
    <div className="mx-auto max-w-lg px-4 pb-10 pt-6 text-white">
      <header className="flex items-center gap-3">
        <h1 className="flex-1 text-2xl font-extrabold">{t.menuTour}</h1>
        {typeof stats.data?.current_streak === 'number' && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1F3A8F] px-3 py-1.5 text-sm font-bold">
            <Flame size={16} className="text-[#FF8A3D]" aria-hidden="true" />
            {stats.data.current_streak}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1F3A8F] px-3 py-1.5 text-sm font-bold">
          <Star size={16} className="text-[#FFC83D]" fill="currentColor" aria-hidden="true" />
          {prog.xp}
        </span>
      </header>

      <div role="group" aria-label="Language" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {TOUR_LANGS.map((l) => (
          <button
            key={l.code}
            type="button"
            aria-pressed={l.code === lang}
            onClick={() => setPickedLang(l.code)}
            className={`h-10 shrink-0 rounded-full px-4 text-[15px] font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC83D] ${l.code === lang ? 'bg-[#FFC83D] text-[#14286E]' : 'bg-[#1F3A8F] text-white'}`}
          >
            {l.name}
          </button>
        ))}
      </div>

      {tour && level ? (
        <>
          <div role="group" aria-label="Level" className="mt-3 flex flex-wrap gap-2">
            {tour.levels.map((lv) => (
              <button
                key={lv.id}
                type="button"
                aria-pressed={lv.id === level.id}
                onClick={() => setLevelByLang((m) => ({ ...m, [lang]: lv.id }))}
                className={`h-10 min-w-10 rounded-full px-3.5 text-base font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC83D] ${lv.id === level.id ? 'bg-[#FF8A3D] text-white' : 'bg-[#1F3A8F] text-[#AEBBEA]'}`}
              >
                {lv.label}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-2xl bg-[#1F3A8F] p-3.5">
            <b className="block text-base font-extrabold">{/^\d+$/.test(level.id) ? `MEB · ${level.label}. ${uiTr ? 'Sınıf' : 'Grade'}` : `CEFR · ${level.label}`}</b>
            <p className="mt-1 text-xs leading-snug text-[#AEBBEA]">{/^\d+$/.test(level.id) ? t.subMeb : t.subCefr}</p>
            <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-[#0D1B4F]" aria-hidden="true">
              <i className="block h-full rounded-full bg-gradient-to-r from-[#FFC83D] to-[#FF8A3D] transition-all" style={{ width: `${flat.length ? Math.round((doneCount / flat.length) * 100) : 0}%` }} />
            </div>
            <p className="mt-1.5 text-xs font-extrabold">{doneCount} / {flat.length} {t.topicsDone}</p>
          </div>

          <div className="mt-4">{themeBlocks}</div>
        </>
      ) : (
        <p className="mt-10 rounded-2xl bg-[#1F3A8F] px-4 py-10 text-center text-base font-extrabold text-[#AEBBEA]">{t.langSoon}</p>
      )}

      {sheet?.kind === 'lesson' && (
        <LessonSheet key={sheet.key} lesson={sheet.lesson} rtl={rtl} locale={locale} t={t} onClose={() => setSheet(null)} onComplete={() => prog.completeTopic(sheet.key)} />
      )}
      {sheet?.kind === 'chest' && (
        <ChestSheet key={sheet.key} theme={sheet.theme} rtl={rtl} locale={locale} t={t} onClose={() => setSheet(null)} onComplete={() => prog.completeChest(sheet.key)} />
      )}
    </div>
  );
}
