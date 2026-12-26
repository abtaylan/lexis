'use client';

// app/(app)/lexo-games/wheel/page.tsx — "Çark Bulmaca" (D2, 26 Aralık 2026). Mobil: mobile/src/app/(app)/lexo-wheel.tsx
import { useRef, useState, type PointerEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { wheelT } from '@/lib/wheelStrings';
import { gamesT, lexoGamesApi, type WheelWord } from '@/lib/lexoGames';
import { GameFrame, ResultCard } from '@/components/lexo/GameFrame';

const GRADIENT = 'linear-gradient(120deg,#14B8A6,#0F766E)';
const GREY = 'flex-1 rounded-2xl bg-slate-500 px-3 py-3 font-extrabold text-white disabled:opacity-40';
/** Büyük harf: tr İ/I kurallarına uyar; ß "SS"e dönüşmesin. */
const upper = (ch: string, lang: string) => (ch === 'ß' ? ch : ch.toLocaleUpperCase(lang));
const cellsOf = (w: WheelWord) => [...w.word].map((ch, i) => ({ ch, key: w.dir === 'h' ? `${w.row}-${w.col + i}` : `${w.row + i}-${w.col}` }));

export default function WheelGame() {
  const { locale } = useLocale();
  const g = gamesT(locale);
  const t = wheelT(locale);
  const [session, setSession] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  const [extra, setExtra] = useState<string[]>([]);
  const [revealed, setRevealed] = useState<string[]>([]);
  const [path, setPath] = useState<number[]>([]);
  const [order, setOrder] = useState<number[] | null>(null);
  const [note, setNote] = useState('');
  const pathRef = useRef<number[]>([]);
  const moved = useRef(false);
  const q = useQuery({ queryKey: ['lexo-game', 'wheel', session], queryFn: () => lexoGamesApi.wheel(), staleTime: Infinity, gcTime: 0 });
  const puzzle = q.data?.puzzle ?? null;
  const lang = q.data?.lang ?? 'en';
  const letters = puzzle?.letters ?? [];
  const seats = order ?? letters.map((_, i) => i);
  const shownCells = new Map<string, string>();
  const gridCells = new Set<string>();
  puzzle?.words.forEach((w) => cellsOf(w).forEach(({ ch, key }) => {
    gridCells.add(key);
    if (found.includes(w.word) || revealed.includes(key)) shownCells.set(key, ch);
  }));
  // Kesişimlerden tamamen açılan kelime de bulunmuş sayılır.
  const solved = puzzle ? puzzle.words.filter((w) => cellsOf(w).every(({ key }) => shownCells.has(key))) : [];
  const done = !!puzzle && solved.length === puzzle.words.length;
  const score = puzzle ? puzzle.words.filter((w) => found.includes(w.word)).length : 0;

  const setSelection = (next: number[]) => { pathRef.current = next; setPath(next); };
  const submit = (selection: number[]) => {
    setSelection([]);
    if (!puzzle || selection.length < 3) return;
    const word = selection.map((i) => letters[i]).join('');
    if (found.includes(word) || extra.includes(word)) setNote(t.already);
    else if (puzzle.words.some((w) => w.word === word)) { setFound((f) => [...f, word]); setNote(''); }
    else if (puzzle.bonus.includes(word)) { setExtra((f) => [...f, word]); setNote(t.bonusFound); }
    else setNote(t.notWord);
  };
  const hint = () => {
    const hidden = puzzle?.words.flatMap((w) => cellsOf(w)).find(({ key }) => !shownCells.has(key));
    if (hidden) setRevealed((r) => [...r, hidden.key]);
  };
  const shuffle = () => { setSelection([]); setOrder([...seats].sort(() => Math.random() - 0.5)); };
  const again = () => { setSession((s) => s + 1); setFound([]); setExtra([]); setRevealed([]); setSelection([]); setOrder(null); setNote(''); };
  const current = path.map((i) => upper(letters[i], lang)).join('');

  const SIZE = 240;
  const KNOB = 56;
  const spot = (seat: number) => {
    const angle = (2 * Math.PI * seat) / Math.max(1, letters.length) - Math.PI / 2;
    const radiusPx = SIZE / 2 - KNOB / 2 - 4;
    return { x: SIZE / 2 + radiusPx * Math.cos(angle), y: SIZE / 2 + radiusPx * Math.sin(angle) };
  };
  const hit = (x: number, y: number) => {
    const seat = seats.findIndex((_, s) => Math.hypot(spot(s).x - x, spot(s).y - y) <= KNOB / 2);
    return seat < 0 ? null : seats[seat];
  };
  // Basınca harf eklenir, kaydırınca sıradakiler eklenir; kaydırma bitince gönderilir, tek dokunuş biriktirir.
  const press = (x: number, y: number) => {
    moved.current = false;
    const i = hit(x, y);
    if (i !== null && !pathRef.current.includes(i)) { setNote(''); setSelection([...pathRef.current, i]); }
  };
  const move = (x: number, y: number) => {
    const i = hit(x, y);
    if (i !== null && !pathRef.current.includes(i)) { moved.current = true; setSelection([...pathRef.current, i]); }
  };
  const release = () => { if (moved.current) submit(pathRef.current); moved.current = false; };
  const at = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return [e.clientX - box.left, e.clientY - box.top] as const;
  };

  return (
    <GameFrame g={g} emoji="🎡" title={g.wheelName} noSource loading={q.isLoading} error={q.isError} empty={!q.isLoading && !q.isError && !puzzle} emptyText={q.data && !q.data.supported ? t.soon : g.empty}>
      {puzzle ? (
        <div className="flex flex-col items-center gap-4">
          <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="grid gap-1" style={{ gridTemplateColumns: `repeat(${puzzle.cols}, 2.25rem)` }}>
            {Array.from({ length: puzzle.rows * puzzle.cols }, (_, n) => {
              const key = `${Math.floor(n / puzzle.cols)}-${n % puzzle.cols}`;
              const ch = shownCells.get(key);
              return (
                <div key={key} className={`h-9 rounded-md flex items-center justify-center text-lg font-extrabold ${!gridCells.has(key) ? '' : ch ? 'bg-teal-700 text-white' : 'border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900'}`}>
                  {ch ? upper(ch, lang) : ''}
                </div>
              );
            })}
          </div>

          {solved.map((w) => (
            <p key={`${w.word}-${w.row}-${w.col}`} className="text-sm text-gray-500 dark:text-slate-400"><b className="text-gray-900 dark:text-slate-100">{w.word}</b> — {w.meaning}</p>
          ))}

          {done ? (
            <div className="w-full">
              <ResultCard g={g} emoji="🎡" title={g.wheelDone} lines={[`${score}/${puzzle.words.length}`, t.bonus.replace('{n}', String(extra.length))]} gradient={GRADIENT} onAgain={again} game="wheel" score={score} total={puzzle.words.length} />
            </div>
          ) : (
            <>
              <p role="status" className="min-h-8 text-2xl font-extrabold text-gray-900 dark:text-slate-100">{current || note}</p>
              <div
                dir="ltr"
                className="relative select-none touch-none rounded-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                style={{ width: SIZE, height: SIZE }}
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); press(...at(e)); }}
                onPointerMove={(e) => { if (e.buttons) move(...at(e)); }}
                onPointerUp={release}
              >
                {seats.map((i, seat) => (
                  <button key={i} type="button" aria-pressed={path.includes(i)}
                    // Klavye ile seçim (fare/dokunma yukarıdaki işaretçi olaylarıyla).
                    onClick={(e) => { if (e.detail === 0 && !path.includes(i)) setSelection([...path, i]); }}
                    className={`absolute rounded-full text-2xl font-extrabold ${path.includes(i) ? 'bg-teal-700 text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-slate-100'}`}
                    style={{ left: spot(seat).x - KNOB / 2, top: spot(seat).y - KNOB / 2, width: KNOB, height: KNOB }}>
                    {upper(letters[i], lang)}
                  </button>
                ))}
              </div>
              <p className="text-center text-xs text-gray-500">{t.intro}</p>
              <button type="button" className="w-full rounded-2xl py-3 font-extrabold text-white disabled:opacity-40" style={{ background: GRADIENT }} disabled={path.length < 3} onClick={() => submit(path)}>{t.submit}</button>
              <div className="flex w-full gap-2">
                <button type="button" className={GREY} disabled={path.length === 0} onClick={() => setSelection([])}>{t.clear}</button>
                <button type="button" className={GREY} onClick={shuffle}>{t.shuffle}</button>
                <button type="button" className={GREY} onClick={hint}>{t.hint}</button>
              </div>
              <p className="text-sm text-gray-500">{t.bonus.replace('{n}', String(extra.length))}</p>
            </>
          )}
        </div>
      ) : null}
    </GameFrame>
  );
}
