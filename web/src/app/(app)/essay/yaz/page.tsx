'use client';

// app/(app)/essay/yaz/page.tsx — Yazma sayfası (tasarım D5: iskelet / yazı alanı / kalıp paleti + kontrol),
// süreli mod ve "Kendimi kontrol et". Mobil karşılığı: mobile/src/app/(app)/essay-write.tsx
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { essayApi } from '@/lib/api';
import { fill } from '@/lib/essayStrings';
import { CATEGORIES, categoryColor, type EssayCategory, type EssayDraft, type EssayPhrase, type EssayTemplate } from '@/lib/essayTypes';
import { EXAM_CRITERIA, countWords, insertPhrase, runChecks, type CheckItem } from '@/lib/essayCheck';
import { BTN_PRIMARY, BTN_SOFT, CARD, CAT_KEY, Chip, Heading, Loading, LoadError, PhraseText, useEssayT } from '@/components/essay/common';

function Editor({ tpl, phrases, draft }: { tpl: EssayTemplate; phrases: EssayPhrase[]; draft: EssayDraft | null }) {
  const t = useEssayT();
  const qc = useQueryClient();
  const [contents, setContents] = useState<Record<string, string>>(() => Object.fromEntries((draft?.blocks_content ?? []).map((b) => [b.key, b.text])));
  const [active, setActive] = useState(0);
  const [category, setCategory] = useState<EssayCategory | null>(null);
  const [checks, setChecks] = useState<CheckItem[] | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saved' | 'error'>('idle');
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [rating, setRating] = useState<Record<string, number>>({});
  const [showModel, setShowModel] = useState(false);
  const areas = useRef<Record<string, HTMLTextAreaElement | null>>({});

  // ── Kayıt: istekler sırayla gider (ilk kayıt iki kez oluşturulmasın). ──
  const contentsRef = useRef(contents);
  const draftId = useRef<string | null>(draft?.id ?? null);
  const dirty = useRef(false);
  const chain = useRef<Promise<void>>(Promise.resolve());
  const save = useCallback(() => {
    chain.current = chain.current.then(async () => {
      if (!dirty.current) return;
      const blocks_content = tpl.blocks.map((b) => ({ key: b.key, text: contentsRef.current[b.key] ?? '' }));
      if (!draftId.current && !blocks_content.some((b) => b.text.trim())) return;
      dirty.current = false;
      try {
        if (draftId.current) await essayApi.updateDraft(draftId.current, { blocks_content });
        else draftId.current = (await essayApi.createDraft({ template_slug: tpl.slug, title: tpl.title_tr, blocks_content })).id;
        setSaveState('saved');
        qc.invalidateQueries({ queryKey: ['essay-drafts'] });
      } catch {
        dirty.current = true;
        setSaveState('error');
      }
    });
  }, [qc, tpl]);

  useEffect(() => {
    contentsRef.current = contents;
    if (!dirty.current) return;
    const timer = setTimeout(save, 3000);
    return () => clearTimeout(timer);
  }, [contents, save]);
  useEffect(() => () => save(), [save]); // sayfadan ayrılırken

  useEffect(() => {
    if (!endsAt) return;
    const tick = () => {
      const s = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) { setEndsAt(null); save(); }
    };
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, [endsAt, save]);

  const setText = (key: string, value: string) => {
    dirty.current = true;
    setSaveState('idle');
    setChecks(null);
    setContents((p) => ({ ...p, [key]: value }));
  };

  const block = tpl.blocks[Math.min(active, tpl.blocks.length - 1)];
  const insert = (phrase: string) => {
    const area = areas.current[block.key];
    const current = contents[block.key] ?? '';
    const r = insertPhrase(current, phrase, area?.selectionStart ?? current.length);
    setText(block.key, r.text);
    requestAnimationFrame(() => {
      area?.focus();
      area?.setSelectionRange(r.cursor, r.cursor);
    });
  };
  const goTo = (i: number) => {
    setActive(i);
    setCategory(null);
    areas.current[tpl.blocks[i].key]?.focus();
  };

  const cats = category ? [category] : (block.categories as EssayCategory[]);
  const forCats = phrases.filter((p) => cats.includes(p.category));
  const fitting = forCats.filter((p) => p.blocks.includes(block.type) && p.tracks.includes(tpl.track_slug));
  const suggestions = (fitting.length >= 4 ? fitting : forCats).slice(0, 8);
  const total = countWords(tpl.blocks.map((b) => contents[b.key] ?? '').join('\n'));
  const criteria = tpl.exam ? EXAM_CRITERIA[tpl.exam] : undefined;
  const timeUp = left === 0;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[220px_minmax(0,1fr)_300px]">
      {/* Sol: iskelet */}
      <aside className="flex flex-col gap-2 lg:sticky lg:top-4">
        <p className="text-[13px] font-bold text-gray-500 dark:text-slate-400">{fill(t.wordsN, { n: total, t: tpl.word_target })}</p>
        <div className="flex h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
          {tpl.blocks.map((b) => (
            <span key={b.key} style={{ width: `${(countWords(contents[b.key] ?? '') / Math.max(tpl.word_target, total)) * 100}%`, backgroundColor: categoryColor(b.color).line }} />
          ))}
        </div>
        {tpl.blocks.map((b, i) => {
          const k = categoryColor(b.color);
          return (
            <button key={b.key} type="button" onClick={() => goTo(i)} aria-current={i === active} className="min-h-11 rounded-xl border-2 px-3 py-2 text-left text-[13px] font-bold" style={{ backgroundColor: k.bg, color: k.ink, borderColor: i === active ? k.ink : 'transparent' }}>
              {b.name_tr} · {countWords(contents[b.key] ?? '')}/{b.word_target}
            </button>
          );
        })}
        {tpl.time_limit_minutes ? (
          <div aria-live="polite">
            {endsAt && left !== null ? (
              <p className="text-center text-2xl font-extrabold tabular-nums text-amber-600">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
            ) : timeUp ? (
              <p className="text-center text-sm font-extrabold text-amber-600">{t.timeUp}</p>
            ) : (
              <button type="button" className={`${BTN_SOFT} w-full`} onClick={() => setEndsAt(Date.now() + (tpl.time_limit_minutes as number) * 60000)}>
                {fill(t.timer, { n: tpl.time_limit_minutes })}
              </button>
            )}
          </div>
        ) : null}
      </aside>

      {/* Orta: yazı alanı */}
      <section className="flex flex-col gap-3">
        <Heading title={tpl.title_tr} />
        {tpl.sample_prompt && <p className={`${CARD} text-sm leading-relaxed text-gray-800 dark:text-slate-200`}>{tpl.sample_prompt}</p>}
        {tpl.blocks.map((b, i) => {
          const k = categoryColor(b.color);
          const value = contents[b.key] ?? '';
          return (
            <div key={b.key} className={`${CARD} border-l-[6px]`} style={{ borderLeftColor: k.line, outline: i === active ? `2px solid ${k.line}` : 'none' }}>
              <label htmlFor={`essay-${b.key}`} className="text-[13px] font-extrabold text-gray-900 dark:text-white">{b.name_tr}</label>
              <p className="text-xs text-gray-500 dark:text-slate-400">{b.hint_tr}</p>
              <textarea
                id={`essay-${b.key}`}
                ref={(el) => { areas.current[b.key] = el; }}
                value={value}
                maxLength={6000}
                rows={Math.max(4, Math.ceil(b.word_target / 14))}
                onFocus={() => { if (i !== active) { setActive(i); setCategory(null); } }}
                onChange={(e) => setText(b.key, e.target.value)}
                className="mt-2 w-full resize-y bg-transparent text-[15px] leading-relaxed text-gray-900 outline-none dark:text-slate-100"
              />
              {value && <PhraseText text={value} phrases={phrases} className="border-t border-dashed border-gray-200 pt-2 text-gray-500 dark:border-slate-700 dark:text-slate-400" />}
            </div>
          );
        })}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={BTN_PRIMARY} onClick={() => { setChecks(runChecks(tpl.blocks, contents, phrases, tpl.word_target)); save(); }}>{t.selfCheck}</button>
          {active < tpl.blocks.length - 1 && (
            <button type="button" className={BTN_SOFT} onClick={() => goTo(active + 1)}>{t.next}: {tpl.blocks[active + 1].name_tr}</button>
          )}
          <button type="button" className={BTN_SOFT} onClick={() => { dirty.current = true; save(); }}>{saveState === 'saved' ? t.saved : t.save}</button>
        </div>
        {saveState === 'error' && <p role="alert" className="text-sm text-red-600">{t.saveError}</p>}
        {tpl.model_essay && (checks || timeUp) && (
          <div className="flex flex-col gap-2">
            {!showModel ? (
              <button type="button" className={BTN_SOFT} onClick={() => setShowModel(true)}>{t.model}</button>
            ) : (
              tpl.model_essay.segments.map((seg, i) => {
                const k = categoryColor(seg.category);
                return <p key={i} className="rounded-xl p-3 text-[15px] leading-relaxed" style={{ backgroundColor: k.bg, color: k.ink }}>{seg.text}</p>;
              })
            )}
          </div>
        )}
      </section>

      {/* Sağ: kalıp paleti, kontrol listesi, ipucu */}
      <aside className="flex flex-col gap-2 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto [&>*]:shrink-0">
        <p className="text-sm font-extrabold text-gray-900 dark:text-white">{t.suggestions}</p>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => {
            const k = categoryColor(cat);
            return <Chip key={cat} label={t[CAT_KEY[cat]]} active={category === cat} bg={k.bg} ink={k.ink} onClick={() => setCategory(category === cat ? null : cat)} />;
          })}
        </div>
        {suggestions.map((p) => {
          const k = categoryColor(p.category);
          return (
            <button key={p.id} type="button" onClick={() => insert(p.text)} title={p.tip_tr ?? undefined} className="min-h-11 rounded-xl p-2 text-left" style={{ backgroundColor: k.bg, color: k.ink }}>
              <span className="block text-sm font-bold">{p.text}</span>
              <span className="block text-xs">{p.meaning_tr}</span>
            </button>
          );
        })}
        {checks && (
          <ul className={`${CARD} flex flex-col gap-1.5 text-sm`} aria-live="polite">
            {checks.map((item) => (
              <li key={item.id} className={item.ok ? 'text-green-700 dark:text-green-400' : 'text-amber-700 dark:text-amber-400'}>
                {item.ok ? '✓' : '!'} {fill(t[item.id], item.vars)}
              </li>
            ))}
          </ul>
        )}
        {criteria && (checks || timeUp) && (
          <div className={`${CARD} flex flex-col gap-3`}>
            <p className="font-extrabold text-gray-900 dark:text-white">{t.selfScore}</p>
            <p className="text-xs text-gray-400">{t.scoreHint}</p>
            {criteria.map((cr) => (
              <div key={cr.name}>
                <p className="text-sm font-bold text-gray-900 dark:text-white">{cr.name}</p>
                <p className="text-xs text-gray-500 dark:text-slate-400">{t[cr.key]}</p>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" aria-label={`${cr.name} ${n}/5`} aria-pressed={rating[cr.name] === n} onClick={() => setRating((p) => ({ ...p, [cr.name]: n }))} className={`h-11 w-11 text-2xl ${n <= (rating[cr.name] ?? 0) ? 'text-amber-500' : 'text-gray-400'}`}>
                      {n <= (rating[cr.name] ?? 0) ? '★' : '☆'}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}

function Writer() {
  const params = useSearchParams();
  const template = params.get('template');
  const draft = params.get('draft');
  const templates = useQuery({ queryKey: ['essay-templates'], queryFn: essayApi.templates });
  const phrases = useQuery({ queryKey: ['essay-phrases'], queryFn: essayApi.phrases });
  const saved = useQuery({ queryKey: ['essay-draft', draft], queryFn: () => essayApi.draft(draft as string), enabled: !!draft, staleTime: Infinity, gcTime: 0, refetchOnMount: 'always' });
  const tpl = templates.data?.find((x) => x.slug === (template || saved.data?.template_slug));
  const loading = templates.isLoading || phrases.isLoading || (!!draft && saved.isLoading);

  if (loading) return <Loading />;
  if (!tpl || !phrases.data || (draft && !saved.data)) {
    return <LoadError onRetry={() => { templates.refetch(); phrases.refetch(); if (draft) saved.refetch(); }} />;
  }
  return <Editor key={`${tpl.slug}:${draft ?? ''}`} tpl={tpl} phrases={phrases.data} draft={draft ? saved.data! : null} />;
}

export default function EssayWritePage() {
  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6">
      <Suspense fallback={<Loading />}>
        <Writer />
      </Suspense>
    </div>
  );
}
