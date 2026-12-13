'use client';

// app/(app)/kids/page.tsx — Çocuk modu ana ekranı: "Dünya Turu" (13 Aralık 2026).
// İngilizce: MEB 2–8. sınıf temaları; diğer 12 dil: CEFR A1–B1 (lib/kidTourData.ts). Her tema bir ada,
// her gramer konusu adada bir taş; tema sonunda sandık (tema sınavı). İlerleme cihazda tutulur.
// Çizgi film yolu artık /kids/cartoon sayfasında.
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Check, Flame, Lock, Play, Star, X } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { statsApi, userLanguagesApi } from '@/lib/api';
import { kidTourApi } from '@/lib/kidTourApi';
import { kidTourT, type KidTourStrings } from '@/lib/kidTourStrings';
import { getTour, TOUR_LANGS, type TourLesson, type TourLevel, type TourTheme } from '@/lib/kidTourData';
import { useKidTourProgress } from '@/lib/kidTourProgress';
import { lessonText } from '@/lib/kidTourI18n';
import { themeName, themeSub } from '@/lib/kidTourThemes';
import { buildChestQuestions, buildTopicQuestions } from '@/lib/kidQuestions';
import { playKid } from '@/lib/kidSounds';
import { QuizRunner } from '@/components/kids/QuizRunner';
import { KidCheerStyles, KidMascot, RoadMascot, StarRow } from '@/components/kids/KidCheer';
import { SpeakBtn } from '@/components/kids/QuizRunner';
import type { MascotWho } from '@/components/Mascot';

const COL = ['#4C6FFF', '#9A4CF0', '#E0457B', '#E8731F', '#C28A00', '#17996B', '#0E9FB5'];
const MEB_TO_CEFR: Record<string, string> = { '2': 'A1', '3': 'A1', '4': 'A1', '5': 'A2', '6': 'A2', '7': 'B1', '8': 'B1' };
const langRank = (code: string, locale: string) => (code === locale ? 0 : code === 'en' ? 1 : 2);
const cefrOf = (lv: TourLevel) => MEB_TO_CEFR[lv.id] ?? lv.id;
const STEP = 104;

type Sheet = { kind: 'lesson'; key: string; lesson: TourLesson; theme: TourTheme } | { kind: 'chest'; key: string; theme: TourTheme } | null;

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

function LessonSheet({ lesson, topicKey, lang, rtl, locale, t, who, streak, onClose, onNext, prog }: { lesson: TourLesson; topicKey: string; lang: string; rtl: boolean; locale: string; t: KidTourStrings; who: MascotWho; streak: React.MutableRefObject<number>; onClose: () => void; onNext: () => void; prog: ReturnType<typeof useKidTourProgress> }) {
  const [step, setStep] = useState(0);
  const { title, rule, gloss } = lessonText(lesson, locale);
  const items = useMemo(() => buildTopicQuestions(lang, lesson, topicKey), [lang, lesson, topicKey]);
  const first = !prog.done.has(topicKey);
  return (
    <SheetFrame title={title} onClose={onClose}>
      {step === 0 ? (
        <div>
          <div className="flex justify-center"><KidMascot who={who} size={84} /></div>
          {rule && (
            <div className="mt-2 rounded-2xl bg-[#F3F6FF] p-4">
              <p className="text-xs font-extrabold text-[#6B76A8]">{t.rule}</p>
              <p className="mt-1 text-base font-semibold">{rule}</p>
            </div>
          )}
          <div className="mt-3 rounded-2xl bg-[#FFF6E5] p-4">
            <p className="text-xs font-extrabold text-[#A56A00]">{t.example}</p>
            <div className="mt-1 flex items-center gap-3">
              <p dir={rtl ? 'rtl' : 'ltr'} className="flex-1 text-xl font-extrabold">{lesson.ex}</p>
              <SpeakBtn text={lesson.ex} lang={lang} size={44} />
            </div>
            {gloss && <p className="mt-1 text-sm font-semibold text-[#6B76A8]">{gloss}</p>}
          </div>
          <button type="button" onClick={() => { playKid('pop'); setStep(1); }} className="mt-4 w-full rounded-2xl border-b-4 border-[#C85F1F] bg-[#FF8A3D] py-3 text-base font-extrabold text-white active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D]">
            {t.gotIt}
          </button>
        </div>
      ) : (
        <QuizRunner items={items} lang={lang} rtl={rtl} t={t} who={who} streak={streak} bonus={first ? 10 : 0} glossOf={() => gloss} onXp={prog.addXp} onComplete={(st) => prog.completeTopic(topicKey, st)} onContinue={onNext} />
      )}
    </SheetFrame>
  );
}

function ChestSheet({ theme, chestKey, lang, locale, rtl, t, who, streak, onClose, onNext, prog }: { theme: TourTheme; chestKey: string; lang: string; locale: string; rtl: boolean; t: KidTourStrings; who: MascotWho; streak: React.MutableRefObject<number>; onClose: () => void; onNext: () => void; prog: ReturnType<typeof useKidTourProgress> }) {
  const items = useMemo(() => buildChestQuestions(lang, theme.topics), [lang, theme]);
  return (
    <SheetFrame title={`${t.themeQuiz} · ${themeName(theme, locale)}`} onClose={onClose}>
      <QuizRunner items={items} lang={lang} rtl={rtl} t={t} who={who} streak={streak} bonus={prog.chests.has(chestKey) ? 0 : 20} onXp={prog.addXp} onComplete={(st) => prog.completeChest(chestKey, st)} onContinue={onNext} />
    </SheetFrame>
  );
}

export default function KidsTourPage() {
  const { locale } = useLocale();
  const t = kidTourT(locale);
  const prog = useKidTourProgress();
  const streak = useRef(0);
  const [pickedLang, setPickedLang] = useState<string | null>(null);
  const [sheet, setSheet] = useState<Sheet>(null);
  const scrolledFor = useRef<string | null>(null);

  const langsQ = useQuery({ queryKey: ['kid-my-languages'], queryFn: userLanguagesApi.getAll, staleTime: 60_000 });
  const stats = useQuery({ queryKey: ['kids-stats'], queryFn: statsApi.getSummary });

  const activeCode = langsQ.data?.find((l) => l.is_active)?.learning_lang;
  const lang = pickedLang ?? (activeCode && TOUR_LANGS.some((l) => l.code === activeCode) ? activeCode : 'en');
  const rtl = !!TOUR_LANGS.find((l) => l.code === lang)?.rtl;
  const tour = getTour(lang);

  // CEFR akışı: İngilizcede MEB 2–8 zaten A1–B1'i kapsadığı için tekrar eden CEFR A1/A2/B1 çıkarılır.
  const levels = useMemo(() => {
    if (!tour) return [] as TourLevel[];
    const hasMeb = tour.levels.some((l) => /^\d+$/.test(l.id));
    return tour.levels.filter((l) => !(hasMeb && ['A1', 'A2', 'B1'].includes(l.id)));
  }, [tour]);

  const themeDone = (th: TourTheme) => prog.chests.has(`chest-${th.id}`) && th.topics.every((tp) => prog.done.has(tp.key));
  const level = levels.find((lv) => lv.themes.some((th) => !themeDone(th))) ?? levels[levels.length - 1];
  const activeKey = levels.flatMap((lv) => lv.themes.flatMap((th) => th.topics)).find((tp) => !prog.done.has(tp.key))?.key;
  const levelFlat = level ? level.themes.flatMap((th) => th.topics) : [];
  const doneCount = levelFlat.filter((tp) => prog.done.has(tp.key)).length;
  const lvId = level?.id;
  useEffect(() => {
    if (!lvId) return;
    const isMeb = /^\d+$/.test(lvId);
    kidTourApi.put({ cefr_level: isMeb ? MEB_TO_CEFR[lvId] ?? null : lvId, meb_level: isMeb ? lvId : null }).catch(() => {});
  }, [lvId]);

  const findNext = (excludeThemeId: string): Sheet => {
    for (const lv of levels) {
      for (const th of lv.themes) {
        if (th.id === excludeThemeId) continue;
        const tp = th.topics.find((x) => !prog.done.has(x.key));
        if (tp) return { kind: 'lesson', key: tp.key, lesson: tp.lesson, theme: th };
        if (!prog.chests.has(`chest-${th.id}`)) return { kind: 'chest', key: `chest-${th.id}`, theme: th };
      }
    }
    return null;
  };
  const nextTargetKey = (sh: NonNullable<Sheet>): string | null => {
    if (sh.kind === 'lesson') {
      const idx = sh.theme.topics.findIndex((x) => x.key === sh.key);
      const nxt = sh.theme.topics[idx + 1];
      if (nxt) return nxt.key;
      if (!prog.chests.has(`chest-${sh.theme.id}`)) return `chest-${sh.theme.id}`;
    }
    return findNext(sh.theme.id)?.key ?? null;
  };
  /** Bölüm bitince sheet kapanır, sayfa sıradaki taşa kayar; çocuk o taşa dokunup girer. */
  const continueFrom = (sh: NonNullable<Sheet>) => {
    const to = nextTargetKey(sh);
    setSheet(null);
    if (!to) return;
    setTimeout(() => {
      playKid('slide');
      document.getElementById(`stone-${to}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
  };

  const allThemes = levels.flatMap((lv) => lv.themes);
  const firstOpen = allThemes.findIndex((th) => !themeDone(th));
  const activeGi = firstOpen < 0 ? allThemes.length - 1 : firstOpen;

  // Açılışta aktif temaya kaydır (dil başına bir kez)
  useEffect(() => {
    if (!tour || scrolledFor.current === lang) return;
    scrolledFor.current = lang;
    const th = allThemes[activeGi];
    if (!th) return;
    const h = setTimeout(() => document.getElementById(`theme-${th.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350);
    return () => clearTimeout(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, tour]);

  let gi = 0;
  const blocks: React.ReactNode[] = [];
  levels.forEach((lv, li) => {
    const cefr = cefrOf(lv);
    const prevCefr = li > 0 ? cefrOf(levels[li - 1]) : null;
    if (cefr !== prevCefr) {
      const lvTopics = levels.filter((x) => cefrOf(x) === cefr).flatMap((x) => x.themes.flatMap((th) => th.topics));
      const lvDone = lvTopics.filter((tp) => prog.done.has(tp.key)).length;
      blocks.push(
        <div key={`lvh-${lv.id}`} className="mb-2.5 flex justify-center" style={{ marginTop: li ? 18 : 0 }}>
          <div className="flex items-center gap-2.5 rounded-full border-b-[5px] border-[#C99A10] bg-[#FFC83D] px-[18px] py-2">
            <span className="text-xl font-black text-[#14286E]">CEFR {cefr}</span>
            <span className="text-xs font-extrabold text-[#6B4E00]">{lvDone}/{lvTopics.length}</span>
          </div>
        </div>,
      );
    }
    lv.themes.forEach((th) => {
      const g = gi++;
      const color = COL[g % COL.length];
      const nextColor = COL[(g + 1) % COL.length];
      const n = th.topics.length + 1;
      const H = n * STEP + 30;
      const chestKey = `chest-${th.id}`;
      const allDone = th.topics.every((tp) => prog.done.has(tp.key));
      const chestDone = prog.chests.has(chestKey);
      const pts: [number, number][] = [];
      const stones: React.ReactNode[] = [];
      for (let i = 0; i < n; i++) {
        const xp = i % 2 === 0 ? 0.38 : 0.62;
        const y = 60 + i * STEP;
        pts.push([xp * 360, y]);
        const chest = i === th.topics.length;
        const left = xp < 0.5;
        let label = '';
        let sub = '';
        let state: 'done' | 'active' | 'locked' = 'locked';
        let starCount = 0;
        let onClick: (() => void) | undefined;
        let id = '';
        if (chest) {
          id = chestKey;
          label = t.themeQuiz;
          sub = `${Math.min(6, th.topics.length)} ${t.questions}`;
          state = chestDone ? 'done' : allDone ? 'active' : 'locked';
          starCount = prog.stars[chestKey] ?? 0;
          if (state !== 'locked') onClick = () => setSheet({ kind: 'chest', key: chestKey, theme: th });
        } else {
          const tp = th.topics[i];
          id = tp.key;
          label = lessonText(tp.lesson, locale).title;
          state = prog.done.has(tp.key) ? 'done' : tp.key === activeKey ? 'active' : 'locked';
          starCount = prog.stars[tp.key] ?? 0;
          if (state !== 'locked') onClick = () => setSheet({ kind: 'lesson', key: tp.key, lesson: tp.lesson, theme: th });
        }
        const bg = chest && state === 'done' ? '#FFC83D' : state === 'done' ? '#FFFFFF' : state === 'active' ? '#FF8A3D' : 'rgba(10,20,70,0.55)';
        const Icon = state === 'locked' ? Lock : chest ? Star : state === 'done' ? Check : Play;
        const iconColor = state === 'locked' ? '#C9D3FF' : state === 'done' && !chest ? color : '#fff';
        stones.push(
          <div key={`${th.id}-${i}`}>
            {state === 'active' && (
              <RoadMascot who="lexo" size={50} variant={0} style={{ position: 'absolute', left: `${xp * 100}%`, top: y - 28 - 54, transform: 'translateX(-50%)', zIndex: 4 }} />
            )}
            {state === 'done' && starCount > 0 && (
              <div className="pointer-events-none absolute z-[2] flex w-20 -translate-x-1/2 justify-center" style={{ left: `${xp * 100}%`, top: y - 28 - 26 }}>
                <StarRow count={starCount} size={17} />
              </div>
            )}
            <button
              id={`stone-${id}`}
              type="button"
              aria-disabled={!onClick}
              aria-label={label}
              onClick={() => { if (onClick) { playKid('pop'); onClick(); } else playKid('locked'); }}
              className="absolute z-[3] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-b-[6px] border-white/45 border-b-black/30 transition active:translate-y-[-48%] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D] aria-disabled:cursor-not-allowed"
              style={{ left: `${xp * 100}%`, top: y, background: bg }}
            >
              <Icon size={26} color={iconColor} fill={chest || state === 'active' ? '#fff' : 'none'} strokeWidth={state === 'done' && !chest ? 3.6 : 2.2} />
            </button>
            <div className="pointer-events-none absolute z-[1] max-w-[34%] text-[13px] font-extrabold leading-tight text-white" style={{ top: y - 16, ...(left ? { left: `calc(${xp * 100}% + 38px)`, textAlign: 'left' as const } : { right: `calc(${100 - xp * 100}% + 38px)`, textAlign: 'right' as const }) }}>
              {label}
              {sub && <small className="block text-[11px] font-semibold text-white/85">{sub}</small>}
            </div>
          </div>,
        );
      }
      let dPath = '';
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        dPath += `${i ? '' : `M${a[0]} ${a[1]} `}C${a[0]} ${a[1] + 52} ${b[0]} ${b[1] - 52} ${b[0]} ${b[1]} `;
      }
      const who: MascotWho = g % 2 === 0 ? 'lexo' : 'lexa';
      const other: MascotWho = who === 'lexo' ? 'lexa' : 'lexo';
      const near = Math.abs(g - activeGi) <= 1;
      blocks.push(
        <section key={th.id} id={`theme-${th.id}`} aria-label={themeName(th, locale)} className="mb-3 scroll-mt-4 rounded-3xl pb-2" style={{ background: `linear-gradient(180deg, ${color}, ${nextColor})` }}>
          <div className="flex items-center gap-3 px-3.5 py-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-white/30 text-xl font-extrabold text-white">{g + 1}</span>
            <span className="min-w-0 flex-1">
              <b className="block text-[17px] font-extrabold leading-tight text-white">{themeName(th, locale)}</b>
              <span className="block text-xs font-semibold text-white/90">{themeSub(th, locale)}</span>
            </span>
          </div>
          <div className="relative" style={{ height: H }}>
            <svg viewBox={`0 0 360 ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <path vectorEffect="non-scaling-stroke" d={dPath} fill="none" stroke="#000" strokeOpacity="0.14" strokeWidth="32" strokeLinecap="round" />
              <path vectorEffect="non-scaling-stroke" d={dPath} fill="none" stroke="#FFE08A" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 14" />
            </svg>
            {near && <RoadMascot who={who} size={58} variant={g} style={{ position: 'absolute', right: 2, top: 60 + STEP * 0.5 - 30 }} />}
            {near && n > 3 && <RoadMascot who={other} size={58} variant={g + 1} style={{ position: 'absolute', left: 2, top: 60 + STEP * 2.5 - 30 }} />}
            {stones}
          </div>
        </section>,
      );
    });
  });

  const streakDays = (stats.data as { current_streak?: number } | undefined)?.current_streak;
  const sheetWho: MascotWho = sheet && sheet.theme.id.length % 2 === 0 ? 'lexo' : 'lexa';
  const chipCls = 'inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-sm font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC83D]';
  const isMeb = !!level && /^\d+$/.test(level.id);

  return (
    <div className="mx-auto max-w-lg px-4 pb-10 pt-6 text-white">
      <KidCheerStyles />
      <header className="flex items-center gap-2">
        <h1 className="flex-1 text-2xl font-extrabold">{t.menuTour}</h1>
        {typeof streakDays === 'number' && (
          <span className={chipCls}>
            <Flame size={16} className="text-[#FF8A3D]" aria-hidden="true" />
            {streakDays}
          </span>
        )}
        <Link href="/kids/wardrobe" aria-label="👗" className={chipCls}><span aria-hidden="true">👗</span></Link>
        <Link href="/kids/board" aria-label="🏆" className={chipCls}><span aria-hidden="true">🏆</span></Link>
        <span className={chipCls}>
          <Star size={16} className="text-[#FFC83D]" fill="currentColor" aria-hidden="true" />
          {prog.xp}
        </span>
      </header>

      <div role="group" aria-label="Language" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {[...TOUR_LANGS].sort((a, b) => langRank(a.code, locale) - langRank(b.code, locale)).map((l) => (
          <button
            key={l.code}
            type="button"
            aria-pressed={l.code === lang}
            onClick={() => setPickedLang(l.code)}
            className={`h-10 shrink-0 rounded-full px-4 text-[15px] font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC83D] ${l.code === lang ? 'bg-[#FFC83D] text-[#14286E]' : 'bg-white/15 text-white'}`}
          >
            {l.name}
          </button>
        ))}
      </div>

      {tour && level ? (
        <>
          <div className="mt-4 rounded-2xl bg-white/15 p-3.5">
            <b className="block text-base font-extrabold">{isMeb ? `MEB · ${level.label}` : `CEFR · ${level.label}`}</b>
            <p className="mt-1 text-xs leading-snug text-white/80">{isMeb ? t.subMeb : t.subCefr}</p>
            <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-black/25" aria-hidden="true">
              <i className="block h-full rounded-full bg-gradient-to-r from-[#FFC83D] to-[#FF8A3D] transition-all" style={{ width: `${levelFlat.length ? Math.round((doneCount / levelFlat.length) * 100) : 0}%` }} />
            </div>
            <p className="mt-1.5 text-xs font-extrabold">{doneCount} / {levelFlat.length} {t.topicsDone}</p>
          </div>

          <div className="mt-4">{blocks}</div>
        </>
      ) : (
        <p className="mt-10 rounded-2xl bg-white/15 px-4 py-10 text-center text-base font-extrabold text-white/80">{t.langSoon}</p>
      )}

      {sheet?.kind === 'lesson' && (
        <LessonSheet key={sheet.key} lesson={sheet.lesson} topicKey={sheet.key} lang={lang} rtl={rtl} locale={locale} t={t} who={sheetWho} streak={streak} onClose={() => setSheet(null)} onNext={() => continueFrom(sheet)} prog={prog} />
      )}
      {sheet?.kind === 'chest' && (
        <ChestSheet key={sheet.key} theme={sheet.theme} chestKey={sheet.key} lang={lang} rtl={rtl} locale={locale} t={t} who={sheetWho} streak={streak} onClose={() => setSheet(null)} onNext={() => continueFrom(sheet)} prog={prog} />
      )}
    </div>
  );
}
