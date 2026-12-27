/* eslint-disable @next/next/no-img-element */
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { dailyIndex, gameHubT } from '@/lib/gameHubStrings';

const LOGOS: Record<string, string> = {
  multiple_choice: 'coktan-secmeli',
  typing: 'yazma',
  listening: 'dinleme',
  matching: 'eslestirme',
  wordle: 'adam-asmaca',
  lingo: 'lingo',
  crossword: 'cengel-bulmaca',
  harf: 'harf-cemberi',
  word_chain: 'kelime-zinciri',
  sentence_building: 'cumle-kurma',
  fill_blank: 'bosluk-doldurma',
  true_false: 'dogru-yanlis',
  sprint: 'sprint',
  fishing: 'olta-duellosu',
  match: 'eslestirme-cilginligi',
  arena: 'kelime-arenasi',
  babel: 'babil-duellosu',
  teamlive: 'takim-canli',
  lava: 'lav-kacisi',
  escape: 'kacis-odasi',
  gold: 'altin-avi',
  phone: 'bozuk-telefon',
  bluff: 'kandir-beni',
  telaffuz: 'haydi-konusalim',
  clip: 'muzikle-ogren',
};
const src = (key: string) => `/game-logos/${LOGOS[key]}.jpg`;

const ARROWS: Record<string, [string, string]> = {
  tr: ['Önceki', 'Sonraki'],
  en: ['Previous', 'Next'],
  ar: ['السابق', 'التالي'],
  ru: ['Назад', 'Вперёд'],
  de: ['Zurück', 'Weiter'],
  fr: ['Précédent', 'Suivant'],
  es: ['Anterior', 'Siguiente'],
  it: ['Precedente', 'Successivo'],
  ja: ['前へ', '次へ'],
  pt: ['Anterior', 'Próximo'],
  nl: ['Vorige', 'Volgende'],
  ko: ['이전', '다음'],
  zh: ['上一个', '下一个'],
};

/** Yatay oyun sırası: farede kaydırma ve kaydırma çubuğu yok, oklarla ilerlenir (dokunmatikte parmakla da kayar). */
function ArrowRow({ locale, children }: { locale: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });
  const [prev, next] = ARROWS[locale] ?? ARROWS.en;

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const pos = Math.abs(el.scrollLeft); // RTL'de scrollLeft negatiftir
    setEdge({ start: pos <= 1, end: pos + el.clientWidth >= el.scrollWidth - 1 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [update, children]);

  const move = (step: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const dir = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
    el.scrollBy({ left: step * dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  const arrow =
    'absolute top-[4.5rem] md:top-20 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-900 shadow-lg ring-1 ring-black/5 hover:bg-indigo-50 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700';

  return (
    <div className="relative">
      <div
        ref={ref}
        onScroll={update}
        className="flex snap-x gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [@media(pointer:fine)]:overflow-x-hidden"
      >
        {children}
      </div>
      {!edge.start && (
        <button type="button" aria-label={prev} onClick={() => move(-1)} className={`${arrow} start-1`}>
          <ChevronLeft className="h-6 w-6 rtl:rotate-180" />
        </button>
      )}
      {!edge.end && (
        <button type="button" aria-label={next} onClick={() => move(1)} className={`${arrow} end-1`}>
          <ChevronRight className="h-6 w-6 rtl:rotate-180" />
        </button>
      )}
    </div>
  );
}

export type HubCard = { key: string; title: string; desc?: string; onClick: () => void };
export type HubSection = { key: string; title: string; cards: HubCard[] };

export function GameHub({
  sections,
  locale,
  openSection,
  onOpenSection,
}: {
  sections: HubSection[];
  locale: string;
  openSection: string | null;
  onOpenSection: (key: string) => void;
}) {
  const t = gameHubT(locale);
  const opened = sections.find((s) => s.key === openSection);

  const tile = (card: HubCard, className: string) => (
    <button key={card.key} type="button" onClick={card.onClick} className={`group text-start ${className}`}>
      <img
        src={src(card.key)}
        alt=""
        loading="lazy"
        className="aspect-square w-full rounded-2xl object-cover shadow-sm transition group-hover:-translate-y-0.5 group-hover:shadow-lg group-focus-visible:ring-2 group-focus-visible:ring-indigo-500"
      />
      <span className="mt-1.5 block text-sm font-bold leading-tight text-gray-900 dark:text-slate-100">{card.title}</span>
      {card.desc && <span className="mt-0.5 block text-[11px] leading-snug text-gray-500 dark:text-slate-400 line-clamp-2">{card.desc}</span>}
    </button>
  );

  if (opened) {
    return (
      <section aria-label={opened.title} className="space-y-3">
        <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{opened.title}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">{opened.cards.map((c) => tile(c, ''))}</div>
      </section>
    );
  }

  const all = sections.flatMap((s) => s.cards);
  const today = all[dailyIndex(all.length)];

  return (
    <div className="space-y-6">
      <button type="button" onClick={today.onClick} className="relative block h-56 md:h-72 w-full overflow-hidden rounded-3xl text-start shadow-md">
        <img src={src(today.key)} alt="" className="h-full w-full object-cover" />
        <span className="absolute inset-x-0 bottom-0 flex flex-col items-start bg-gradient-to-t from-slate-950/90 to-transparent p-4 pt-14">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-200">{t.today}</span>
          <span className="text-xl font-extrabold text-white">{today.title}</span>
          {today.desc && <span className="text-xs text-white/85 line-clamp-2">{today.desc}</span>}
          <span className="mt-2 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-[#2D2A6E]">{t.play} ▶</span>
        </span>
      </button>

      {sections.map((sec) => (
        <section key={sec.key} aria-label={sec.title} className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-extrabold text-gray-900 dark:text-white">{sec.title}</h2>
            {sec.cards.length > 2 && (
              <button type="button" onClick={() => onOpenSection(sec.key)} className="shrink-0 text-sm font-bold text-indigo-600 dark:text-indigo-400">
                {t.all} ({sec.cards.length})
              </button>
            )}
          </div>
          <ArrowRow locale={locale}>{sec.cards.map((c) => tile(c, 'w-36 md:w-40 shrink-0 snap-start'))}</ArrowRow>
        </section>
      ))}
    </div>
  );
}
