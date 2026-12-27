'use client';

// app/(app)/essay/[slug]/page.tsx — Ders: kural → renkli örnek → sık hata → alıştırma.
// Mobil karşılığı: mobile/src/app/(app)/essay-lesson.tsx
import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { essayApi } from '@/lib/api';
import { STAGES, extraT, pathNext, pathPosition, pathT } from '@/lib/essayPath';
import { useLocale } from '@/lib/i18n';
import { fill } from '@/lib/essayStrings';
import { CATEGORIES, categoryColor, type EssayCategory, type EssayExercise, type EssayLessonDetail } from '@/lib/essayTypes';
import { BTN_PRIMARY, BTN_SOFT, CARD, CAT_KEY, Chip, Heading, Loading, LoadError, MiniMarkdown, useEssayT } from '@/components/essay/common';

const norm = (s: string) => s.trim().toLowerCase().replace(/[’]/g, "'").replace(/[.,!?]+$/g, '');
const OPTION = 'min-h-11 rounded-xl border px-3 py-2 text-left text-sm text-gray-800 dark:text-slate-200';
const OFF = 'border-gray-200 dark:border-slate-700';

function Exercise({ ex }: { ex: EssayExercise }) {
  const t = useEssayT();
  const [picked, setPicked] = useState<number | string | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState(false);

  let correct = false;
  if (ex.type === 'choice' || ex.type === 'label') correct = picked === ex.answer;
  if (ex.type === 'order') correct = JSON.stringify(order) === JSON.stringify(ex.answer);
  if (ex.type === 'fill') correct = (ex.answers ?? []).some((a) => norm(a) === norm(typed));
  const ready =
    ex.type === 'choice' || ex.type === 'label' ? picked !== null : ex.type === 'order' ? order.length === (ex.items?.length ?? 0) : !!typed.trim();
  const choose = (v: number | string) => () => { setPicked(v); setChecked(false); };

  return (
    <div className={`${CARD} flex flex-col gap-2`}>
      <p className="font-bold text-gray-900 dark:text-white">{ex.prompt_tr}</p>
      {(ex.sentence || ex.text) && <p className="text-gray-500 dark:text-slate-400">{ex.sentence || ex.text}</p>}
      {ex.type === 'choice' &&
        (ex.options ?? []).map((o, i) => (
          <button key={i} type="button" aria-pressed={picked === i} onClick={choose(i)} className={`${OPTION} ${picked === i ? 'border-2 border-[#4C6FFF]' : OFF}`}>
            {o}
          </button>
        ))}
      {ex.type === 'label' && (
        <div className="flex flex-wrap gap-2">
          {(ex.options ?? []).map((o) => {
            const k = categoryColor(o);
            const label = CATEGORIES.includes(o as EssayCategory) ? t[CAT_KEY[o as EssayCategory]] : o;
            return <Chip key={o} label={label} active={picked === o} bg={k.bg} ink={k.ink} onClick={choose(o)} />;
          })}
        </div>
      )}
      {ex.type === 'order' && (
        <>
          {order.map((i, n) => (
            <p key={i} className="text-sm text-gray-800 dark:text-slate-200">{n + 1}. {ex.items?.[i]}</p>
          ))}
          {(ex.items ?? []).map((item, i) =>
            order.includes(i) ? null : (
              <button key={i} type="button" onClick={() => { setOrder([...order, i]); setChecked(false); }} className={`${OPTION} ${OFF}`}>
                {item}
              </button>
            ),
          )}
          {order.length > 0 && (
            <button type="button" className="self-start text-sm font-semibold text-gray-400" onClick={() => { setOrder([]); setChecked(false); }}>{t.reset}</button>
          )}
        </>
      )}
      {(ex.type === 'fill' || ex.type === 'rewrite') && (
        <textarea
          value={typed}
          rows={ex.type === 'rewrite' ? 3 : 1}
          aria-label={ex.prompt_tr}
          onChange={(e) => { setTyped(e.target.value); setChecked(false); }}
          className={`${OPTION} ${OFF} bg-transparent`}
        />
      )}
      {ex.type === 'rewrite' ? (
        checked ? (
          <p className="text-green-700 dark:text-green-400">{ex.sample_answer}</p>
        ) : (
          <button type="button" className={BTN_SOFT} onClick={() => setChecked(true)}>{t.showSample}</button>
        )
      ) : (
        <button type="button" className={BTN_SOFT} disabled={!ready} onClick={() => setChecked(true)}>{t.check}</button>
      )}
      <div aria-live="polite">
        {checked && ex.type !== 'rewrite' && (
          <p className={`font-bold ${correct ? 'text-green-700 dark:text-green-400' : 'text-red-600'}`}>{correct ? t.correct : t.incorrect}</p>
        )}
        {checked && ex.explain_tr && <p className="text-[13px] text-gray-500 dark:text-slate-400">{ex.explain_tr}</p>}
      </div>
    </div>
  );
}

function Lesson({ lesson }: { lesson: EssayLessonDetail }) {
  const t = useEssayT();
  const qc = useQueryClient();
  const [step, setStep] = useState(() => {
    const asked = typeof window === 'undefined' ? 0 : Number(new URLSearchParams(window.location.search).get('step'));
    if (asked >= 1 && asked <= 4) return asked;
    return lesson.completed ? 1 : Math.min(4, Math.max(1, lesson.step || 1));
  });
  const [finished, setFinished] = useState(false);
  const s = lesson.steps;
  const { uiLocale } = useLocale();
  const pos = pathPosition(lesson.slug);
  const nextSlug = pos ? pathNext(lesson.slug) : lesson.next_slug;
  const titles = [t.sRule, t.sExample, t.sMistake, t.sPractice];
  const task = lesson.writing_task;
  const x = extraT(uiLocale);
  const color = pos ? STAGES[pos.s - 1].color : '#378ADD';
  const models = s.models?.length ? s.models : [];
  const mistakes = [...(s.mistake ? [s.mistake] : []), ...(s.mistakes ?? [])];

  const report = (n: number, completed: boolean) => {
    essayApi
      .progress(lesson.slug, n, completed)
      .then(() => qc.invalidateQueries({ queryKey: ['essay-tracks'] }))
      .catch(() => {});
  };

  return (
    <>
      <div className="mb-4 rounded-3xl bg-gradient-to-br from-[#0B1330] via-[#16214d] to-[#2a2370] p-6 text-white shadow-lg">
        {pos && <p className="text-xs font-semibold uppercase tracking-widest text-white/50">{fill(pathT(uiLocale).at, pos)}</p>}
        <h1 className="mt-1 text-2xl font-extrabold">{lesson.title_tr}</h1>
        <p className="mt-2 text-sm text-white/70">{lesson.summary_tr}</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[[lesson.level.toUpperCase(), x.level], [String(s.vocab?.length ?? (s.example?.segments.length ?? 0)), x.vocab], [String((s.exercises ?? []).length), x.practice]].map(([v, l]) => (
            <div key={l} className="rounded-xl bg-white/10 px-3 py-2.5 text-center"><p className="text-xl font-extrabold">{v}</p><p className="text-[10px] uppercase tracking-wide text-white/60">{l}</p></div>
          ))}
        </div>
      </div>
      <div className="flex gap-1.5">
        {titles.map((title, i) => (
          <button key={title} type="button" aria-label={title} onClick={() => setStep(i + 1)} className="h-11 flex-1">
            <span className={`block h-1.5 rounded-full ${i < step ? 'bg-[#4C6FFF]' : 'bg-gray-200 dark:bg-slate-700'}`} />
          </button>
        ))}
      </div>
      <p className="mb-2 text-xs font-extrabold text-gray-400">{fill(t.stepN, { n: step })} · {titles[step - 1]}</p>

      {step === 1 && s.rule && (
        <div className="flex flex-col gap-3">
          {[s.rule, ...(s.sections ?? [])].map((sec, i) => (
            <div key={i} className={`${CARD} flex flex-col gap-3`}>
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white" style={{ background: color }}>{i + 1}</span>
                <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{sec.title_tr}</h2>
              </div>
              <MiniMarkdown source={sec.body_md} />
            </div>
          ))}
          {!!s.vocab?.length && (
            <div className={CARD}>
              <h2 className="mb-2 text-lg font-extrabold text-gray-900 dark:text-white">{x.vocab}</h2>
              <div className="grid gap-2 sm:grid-cols-2">
                {s.vocab.map((v) => (
                  <div key={v.term} className="rounded-xl bg-gray-50 p-3 dark:bg-slate-800">
                    <p className="text-sm font-extrabold text-gray-900 dark:text-white">{v.term}</p>
                    <p className="text-[13px] text-gray-500 dark:text-slate-400">{v.meaning_tr}</p>
                    <p className="mt-1 text-[13px] italic text-gray-700 dark:text-slate-300">{v.example}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {step === 2 && (
        <div className="flex flex-col gap-2">
          {s.example?.intro_tr && <p className="text-sm text-gray-500 dark:text-slate-400">{s.example.intro_tr}</p>}
          {[
            ...(s.example ? [{ title_tr: '', prompt_en: '', comment_tr: '', segments: s.example.segments.map((g) => ({ ...g, note_tr: '' })) }] : []),
            ...models,
          ].map((m, j) => (
            <div key={j} className="flex flex-col gap-2">
              {m.title_tr && (
                <div className={`${CARD} mt-3`}>
                  <p className="text-xs font-extrabold uppercase tracking-wide text-gray-400">{x.model}</p>
                  <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{m.title_tr}</h2>
                  <p className="mt-1 text-sm italic text-gray-600 dark:text-slate-300">{m.prompt_en}</p>
                </div>
              )}
              {m.segments.map((seg, i) => {
                const k = categoryColor(seg.category);
                return (
                  <div key={i} className="rounded-xl p-3" style={{ backgroundColor: k.bg, color: k.ink }}>
                    {seg.label_tr && <p className="mb-1 text-xs font-extrabold">{seg.label_tr}</p>}
                    <p className="text-[15px] leading-relaxed">{seg.text}</p>
                    {seg.note_tr && <p className="mt-2 border-t border-black/10 pt-2 text-[13px]">{seg.note_tr}</p>}
                  </div>
                );
              })}
              {m.comment_tr && <p className={`${CARD} text-sm text-gray-600 dark:text-slate-300`}>{m.comment_tr}</p>}
            </div>
          ))}
        </div>
      )}
      {step === 3 && (
        <div className="flex flex-col gap-2">
          {mistakes.map((m, i) => (
            <div key={i} className="flex flex-col gap-2 rounded-2xl bg-[#FFE3C2] p-4 text-[#5C2E00]">
              <p className="text-sm font-extrabold">{t.sMistake} {mistakes.length > 1 ? i + 1 : ''}</p>
              <p className="text-[#8A1C1C]">✗ {m.wrong}</p>
              <p className="font-bold text-[#0F4A2A]">✓ {m.correct}</p>
              {m.note_tr && <p className="text-[13px]">{m.note_tr}</p>}
            </div>
          ))}
        </div>
      )}
      {step === 4 && (
        <div className="flex flex-col gap-3">
          {(s.exercises ?? []).map((ex, i) => (
            <Exercise key={i} ex={ex} />
          ))}
          {task && (
            <div className={`${CARD} flex flex-col gap-2`}>
              <p className="font-extrabold text-gray-900 dark:text-white">{t.writingTask}</p>
              {task.instructions_tr && <p className="text-sm text-gray-500 dark:text-slate-400">{task.instructions_tr}</p>}
              {task.prompt_en && <p className="text-gray-800 dark:text-slate-200">{task.prompt_en}</p>}
              {!!task.checklist_tr?.length && (
                <div className="rounded-xl bg-gray-50 p-3 dark:bg-slate-800">
                  <p className="text-sm font-extrabold text-gray-900 dark:text-white">{x.checklist}</p>
                  {task.checklist_tr.map((c) => <p key={c} className="text-[13px] text-gray-600 dark:text-slate-300">☐ {c}</p>)}
                </div>
              )}
              {!!task.extra_prompts_en?.length && (
                <div>
                  <p className="text-sm font-extrabold text-gray-900 dark:text-white">{x.moreTasks}</p>
                  {task.extra_prompts_en.map((c) => <p key={c} className="text-[13px] text-gray-600 dark:text-slate-300">• {c}</p>)}
                </div>
              )}
              {task.template_slug && (
                <Link href={`/essay/yaz?template=${task.template_slug}`} className={`${BTN_SOFT} text-center`}>{t.startWriting}</Link>
              )}
            </div>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2">
        {step < 4 ? (
          <button type="button" className={BTN_PRIMARY} onClick={() => { setStep(step + 1); report(step + 1, false); }}>{t.next}</button>
        ) : !finished ? (
          <button type="button" className={BTN_PRIMARY} onClick={() => { setFinished(true); report(4, true); }}>{t.finish}</button>
        ) : (
          <>
            <p className="text-center font-extrabold text-green-700 dark:text-green-400">✓ {t.done}</p>
            {nextSlug && <Link href={`/essay/${nextSlug}`} className={`${BTN_PRIMARY} text-center`}>{t.nextLesson}</Link>}
          </>
        )}
      </div>
    </>
  );
}

export default function EssayLessonPage() {
  const { slug } = useParams<{ slug: string }>();
  const q = useQuery({ queryKey: ['essay-lesson', slug], queryFn: () => essayApi.lesson(slug) });
  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-6">
      {q.isLoading ? <Loading /> : q.data ? <Lesson key={q.data.slug} lesson={q.data} /> : <LoadError onRetry={() => q.refetch()} />}
    </div>
  );
}
