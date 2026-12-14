'use client';

// Kelime Kartı Oluştur (Aralık 2026) — kullanıcı ister Lexis kelime
// havuzundan (seviye başına ~600 kelime) ister kendi listesinden basılabilir
// kelime kartı destesi oluşturur, 3 tasarımdan birini seçip PDF indirir.
//
// Buradaki HTML önizleme kartları backend'deki
// app/services/word_card_pdf_service.py şablonlarını (classic/vivid/minimal)
// taklit eder — renk veya yerleşim değişirse ikisi birlikte güncellenmeli.

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen, Check, Download, ExternalLink, GraduationCap, Library, Loader2, Printer, Scissors, Store,
} from 'lucide-react';
import {
  wordCardsApi,
  type WordCardCefr,
  type WordCardExam,
  type WordCardLevel,
  type WordCardOptions,
  type WordCardOwnStatus,
  type WordCardSample,
  type WordCardSource,
  type WordCardTemplate,
} from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import { wordCardsStrings } from '@/lib/wordCardsLocale';
import { HARF_STRINGS } from '@/lib/harfStrings';
import { examDisplayName } from '@/lib/examLabels';

const examKeys = (c?: Record<string, number>) => Object.keys(c ?? {}).filter((k) => k !== 'all' && (c?.[k] ?? 0) > 0);
import { PRINT_PARTNERS } from '@/lib/printPartners';
import { Mascot, type MascotPose } from '@/components/Mascot';

// Karttaki karakter kelimeden deterministik seçilir — backend
// word_card_pdf_service.py::mascot_who ile AYNI kural (harf kodları toplamı çift -> Lexo).
function mascotWho(word: string): 'lexo' | 'lexa' {
  let sum = 0;
  for (const ch of word) sum += ch.codePointAt(0) ?? 0;
  return sum % 2 === 0 ? 'lexo' : 'lexa';
}

function CardMascot({ word, pose, className }: { word: string; pose: MascotPose; className: string }) {
  return <Mascot who={mascotWho(word)} pose={pose} className={`absolute h-auto ${className}`} />;
}

const CARDS_PER_SHEET = 9;
const BATCH = 90; // 10 yaprak

// Backend LEVEL_COLORS ile aynı (koyu, açık) — CEFR seviyesi başına renk
const LEVEL_COLORS: Record<string, [string, string]> = {
  A1: ['#2E9E6A', '#E7F6EE'],
  A2: ['#1C9A9A', '#E3F5F5'],
  B1: ['#378ADD', '#E6F0FB'],
  B2: ['#4F5BD5', '#ECEEFB'],
  C1: ['#7A4FD6', '#F0EAFB'],
  own: ['#E07A2E', '#FDF0E6'],
};
const NAVY = '#071C44';
const CEFR_LEVELS: WordCardCefr[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

type Labels = WordCardOptions['card_labels'];

// ── Önizleme kartları ─────────────────────────────────────────
function CardShell({ children, className = '', style }: {
  children: React.ReactNode; className?: string; style?: React.CSSProperties;
}) {
  return (
    <div
      className={`relative w-full overflow-hidden ${className}`}
      style={{ aspectRatio: '63 / 88', ...style }}
    >
      {children}
    </div>
  );
}

function QrStub({ color = NAVY }: { color?: string }) {
  // Gerçek QR değil — önizlemede yer tutucu desen.
  const cells = [1,1,1,0,1, 1,0,1,1,0, 1,1,1,0,1, 0,1,0,1,1, 1,0,1,1,1];
  return (
    <div className="grid grid-cols-5 gap-[1px] w-[18%] aspect-square">
      {cells.map((c, i) => <span key={i} style={{ background: c ? color : 'transparent' }} />)}
    </div>
  );
}

function PreviewFront({ tpl, card, labels }: { tpl: WordCardTemplate; card: WordCardSample; labels: Labels }) {
  const [dark, light] = LEVEL_COLORS[card.level] ?? LEVEL_COLORS.own;
  // Kart üzerinde CEFR seviyesi (A1..C1); havuzla eşleşmeyen kendi
  // kelimelerinde "Listem" — backend level_badge() ile aynı mantık.
  const levelLabel = CEFR_LEVELS.includes(card.level as WordCardCefr) ? card.level : labels.own;
  const wordSize = card.word.length > 12 ? 'text-[0.8rem]' : card.word.length > 8 ? 'text-base' : 'text-xl';

  if (tpl === 'vivid') {
    return (
      <CardShell className="rounded-xl text-white" style={{ background: dark }}>
        <span className="absolute -top-6 -right-6 w-20 h-20 rounded-full bg-white/10" />
        <span className="absolute -bottom-4 -left-4 w-12 h-12 rounded-full bg-white/10" />
        <span className="absolute top-2 left-2 text-[8px] font-bold bg-white rounded-full px-2 py-0.5" style={{ color: dark }}>{levelLabel}</span>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
          <span className={`${wordSize} font-bold leading-tight break-words`}>{card.word}</span>
          {card.word_type && <span className="text-[8px] mt-1 opacity-80">{card.word_type}</span>}
        </div>
        <span className="absolute bottom-2 left-2 text-[8px] font-bold">LEXIS</span>
        <CardMascot word={card.word} pose="merhaba" className="bottom-[4.5%] left-1/2 -translate-x-1/2 w-[27%]" />
      </CardShell>
    );
  }
  if (tpl === 'minimal') {
    return (
      <CardShell className="bg-white border border-gray-800 text-gray-900">
        <span className="absolute top-2 left-2 text-[7px] uppercase tracking-wide">{levelLabel}</span>
        <CardMascot word={card.word} pose="merhaba" className="top-[10%] right-[8%] w-[17%] grayscale" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
          <span className={`${wordSize} font-bold leading-tight break-words`}>{card.word}</span>
          <span className="block w-8 h-px bg-gray-800 mt-1.5" />
          {card.word_type && <span className="text-[8px] mt-1 font-medium text-gray-500">{card.word_type}</span>}
        </div>
        <div className="absolute bottom-2 left-2 flex gap-[3px]">
          {[1, 2, 3, 4, 5].map((n) => <span key={n} className="w-2 h-2 border border-gray-400" />)}
        </div>
        <span className="absolute bottom-2 right-2 text-[7px] font-bold">LEXIS</span>
      </CardShell>
    );
  }
  // classic
  return (
    <CardShell className="bg-white rounded-xl border-2" style={{ borderColor: NAVY }}>
      <span className="absolute top-2 left-2 text-[8px] font-bold rounded-full px-2 py-0.5" style={{ background: light, color: dark }}>{levelLabel}</span>
      <CardMascot word={card.word} pose="merhaba" className="top-[5%] right-[8%] w-[21%]" />
      <div className="absolute inset-x-0 top-0 bottom-[12%] flex flex-col items-center justify-center px-2 text-center">
        <span className={`${wordSize} font-bold leading-tight break-words`} style={{ color: NAVY }}>{card.word}</span>
        {card.word_type && <span className="text-[8px] mt-1 font-medium text-gray-500">{card.word_type}</span>}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[12%] flex items-center px-2" style={{ background: NAVY }}>
        <span className="text-[8px] font-bold text-white">LEXIS</span>
      </div>
    </CardShell>
  );
}

function PreviewBack({ tpl, card, labels }: { tpl: WordCardTemplate; card: WordCardSample; labels: Labels }) {
  const [dark, light] = LEVEL_COLORS[card.level] ?? LEVEL_COLORS.own;

  if (tpl === 'vivid') {
    return (
      <CardShell className="rounded-xl" style={{ background: light }}>
        <div className="h-[13%] flex items-center justify-center text-white text-[9px] font-bold px-1 truncate" style={{ background: dark }}>{card.word}</div>
        <div className="px-2 pt-2 text-center">
          <p className="text-[11px] font-bold leading-tight line-clamp-3" style={{ color: dark }}>{card.meaning}</p>
          {card.example && <p className="mt-2 bg-white rounded-md p-1.5 text-left text-[7.5px] text-gray-700 leading-snug line-clamp-4">{card.example}</p>}
        </div>
        <div className="absolute bottom-2 inset-x-2 flex items-end justify-between">
          <span className="text-[7px] font-bold" style={{ color: dark }}>LEXIS</span>
          <QrStub />
        </div>
        <CardMascot word={card.word} pose="mutlu" className="bottom-[4%] left-1/2 -translate-x-[45%] w-[18%]" />
      </CardShell>
    );
  }
  if (tpl === 'minimal') {
    return (
      <CardShell className="bg-white border border-gray-800 text-gray-900">
        <div className="p-2">
          <p className="text-[11px] font-bold leading-tight line-clamp-3">{card.meaning}</p>
          {card.example && <p className="mt-1.5 border-l-2 border-gray-800 pl-1.5 text-[7.5px] leading-snug line-clamp-3">{card.example}</p>}
          <p className="mt-2 text-[7px] text-gray-500">{labels.note}</p>
          {[0, 1, 2].map((i) => <span key={i} className="block h-px bg-gray-300 mt-2.5" />)}
        </div>
        <span className="absolute bottom-1.5 left-2 text-[6px] text-gray-500">lexiswords.com</span>
        <CardMascot word={card.word} pose="mutlu" className="bottom-[4%] right-[8%] w-[15%] grayscale" />
      </CardShell>
    );
  }
  return (
    <CardShell className="bg-white rounded-xl border-2" style={{ borderColor: NAVY }}>
      <div className="p-2">
        <p className="text-[6.5px] font-bold uppercase" style={{ color: dark }}>{labels.meaning}</p>
        <p className="text-[11px] font-bold leading-tight line-clamp-3" style={{ color: NAVY }}>{card.meaning}</p>
        {card.example && (
          <>
            <span className="block h-px bg-gray-200 my-1.5" />
            <p className="text-[6.5px] font-bold uppercase" style={{ color: dark }}>{labels.example}</p>
            <p className="text-[7.5px] text-gray-700 leading-snug line-clamp-4">{card.example}</p>
          </>
        )}
      </div>
      <div className="absolute bottom-2 inset-x-2 flex items-end justify-between">
        <div>
          <p className="text-[7px] font-bold" style={{ color: NAVY }}>LEXIS</p>
          <p className="text-[6px] text-gray-500">lexiswords.com</p>
        </div>
        <QrStub />
      </div>
      <CardMascot word={card.word} pose="mutlu" className="bottom-[4%] left-1/2 -translate-x-[45%] w-[18%]" />
    </CardShell>
  );
}

// ── Sayfa ───────────────────────────────────────────────────────
export default function WordCardsPage() {
  const { locale } = useLocale();
  const s = wordCardsStrings(locale);
  const hs = HARF_STRINGS[locale] ?? HARF_STRINGS.en;

  const [options, setOptions] = useState<WordCardOptions | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'error' | 'ready'>('loading');

  const [source, setSource] = useState<WordCardSource>('system');
  const [level, setLevel] = useState<WordCardLevel>('A1');
  const [status, setStatus] = useState<WordCardOwnStatus>('all');
  const [exam, setExam] = useState<WordCardExam>('all');
  const [rangeStart, setRangeStart] = useState<number>(1); // 0 = hepsi
  const [template, setTemplate] = useState<WordCardTemplate>('classic');
  const [includeGuide, setIncludeGuide] = useState(true);

  const [sample, setSample] = useState<WordCardSample | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');

  const loadOptions = useCallback(() => {
    setLoadState('loading');
    wordCardsApi.getOptions()
      .then((o) => { setOptions(o); setLoadState('ready'); })
      .catch(() => setLoadState('error'));
  }, []);

  useEffect(() => { loadOptions(); }, [loadOptions]);

  useEffect(() => {
    if (loadState !== 'ready') return;
    let cancelled = false;
    wordCardsApi.getSample(source, level, status, exam)
      .then((r) => { if (!cancelled) setSample(r.cards[0] ?? null); })
      .catch(() => { if (!cancelled) setSample(null); });
    return () => { cancelled = true; };
  }, [source, level, status, exam, loadState]);

  const total = useMemo(() => {
    if (!options) return 0;
    if (source === 'exam') return options.exam_counts?.[exam] ?? 0;
    return source === 'system' ? options.system_counts[level] ?? 0 : options.own_counts[status] ?? 0;
  }, [options, source, level, status, exam]);

  // Seçim değişince aralığı başa al
  useEffect(() => {
    setRangeStart(total > 0 && total <= (options?.max_cards ?? 600) ? 0 : 1);
  }, [total, options?.max_cards]);

  const ranges = useMemo(() => {
    const out: { start: number; count: number; label: string }[] = [];
    const max = options?.max_cards ?? 600;
    if (total > 0 && total <= max) out.push({ start: 0, count: total, label: s.rangeAll });
    for (let a = 1; a <= total; a += BATCH) {
      const b = Math.min(a + BATCH - 1, total);
      if (total <= BATCH) break; // tek parça ise "Hepsi" yeterli
      out.push({ start: a, count: b - a + 1, label: s.rangeTpl.replace('{a}', String(a)).replace('{b}', String(b)) });
    }
    return out;
  }, [total, options?.max_cards, s.rangeAll, s.rangeTpl]);

  const selectedRange = ranges.find((r) => r.start === rangeStart) ?? ranges[0];
  const cardCount = selectedRange?.count ?? 0;
  const sheets = Math.ceil(cardCount / CARDS_PER_SHEET);

  const previewCard: WordCardSample = sample ?? {
    word: s.sampleFallbackWord,
    meaning: s.sampleFallbackMeaning,
    example: s.sampleFallbackExample,
    word_type: 'noun',
    level: source === 'own' ? 'own' : source === 'exam' ? 'C1' : (level === 'all' ? 'A1' : level),
  };

  const handleDownload = async () => {
    if (!selectedRange) return;
    setError('');
    setDownloading(true);
    try {
      await wordCardsApi.downloadPdf({
        source,
        level,
        status,
        exam,
        start: selectedRange.start === 0 ? 1 : selectedRange.start,
        count: selectedRange.count,
        template,
        include_guide: includeGuide,
      });
    } catch {
      setError(s.downloadError);
    } finally {
      setDownloading(false);
    }
  };

  if (loadState === 'loading') {
    return <div className="p-6 flex items-center gap-2 text-gray-500"><Loader2 className="w-4 h-4 animate-spin" />{s.loading}</div>;
  }
  if (loadState === 'error' || !options) {
    return (
      <div className="p-6 space-y-3">
        <p className="text-red-600">{s.loadError}</p>
        <button onClick={loadOptions} className="text-sm font-medium text-[#378ADD]">{s.retry}</button>
      </div>
    );
  }

  const labels = options.card_labels;
  const pairLabel = `${options.learning_lang_name} → ${options.native_lang_name}`;
  const templates: { id: WordCardTemplate; name: string; desc: string }[] = [
    { id: 'classic', name: s.tplClassic, desc: s.tplClassicDesc },
    { id: 'vivid', name: s.tplVivid, desc: s.tplVividDesc },
    { id: 'minimal', name: s.tplMinimal, desc: s.tplMinimalDesc },
  ];
  const levelChips: { id: WordCardLevel; label: string }[] = [
    ...CEFR_LEVELS.map((c) => ({ id: c as WordCardLevel, label: `${c} · ${s.levelNames[c]}` })),
    { id: 'all', label: s.levelAll },
  ];
  const statusChips: { id: WordCardOwnStatus; label: string }[] = [
    { id: 'all', label: s.statusAll },
    { id: 'learning', label: s.statusLearning },
    { id: 'learned', label: s.statusLearned },
  ];

  const sectionCls = 'bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5 space-y-4';
  const h2Cls = 'text-base font-semibold text-gray-900 dark:text-slate-100';
  const chip = (active: boolean) =>
    `px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors ${
      active
        ? 'bg-[#378ADD] border-[#378ADD] text-white'
        : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:border-[#378ADD]'
    }`;

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100 flex items-center gap-2">
          <Printer className="w-6 h-6 text-[#378ADD]" />{s.title}
        </h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{s.subtitle}</p>
        <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{pairLabel}</p>
      </div>

      {/* 1. Kaynak */}
      <section className={sectionCls}>
        <h2 className={h2Cls}>{s.step1}</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {([
            { id: 'system', icon: Library, name: s.sourceSystem, desc: s.sourceSystemDesc, n: options.system_counts.all ?? 0 },
            { id: 'exam', icon: GraduationCap, name: hs.srcExam, desc: 'YDS · YÖKDİL · IELTS · TOEFL', n: options.exam_counts?.all ?? 0 },
            { id: 'own', icon: BookOpen, name: s.sourceOwn, desc: s.sourceOwnDesc, n: options.own_counts.all ?? 0 },
          ] as const).map((o) => {
            const active = source === o.id;
            const Icon = o.icon;
            return (
              <button
                key={o.id}
                onClick={() => setSource(o.id)}
                className={`text-left rounded-2xl border-2 p-4 flex gap-3 transition-colors ${
                  active ? 'border-[#378ADD] bg-[#378ADD]/5' : 'border-gray-100 dark:border-slate-800 hover:border-gray-300'
                }`}
              >
                <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${active ? 'bg-[#378ADD] text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-500'}`}>
                  <Icon className="w-5 h-5" />
                </span>
                <span className="flex-1">
                  <span className="block font-semibold text-gray-900 dark:text-slate-100">{o.name}</span>
                  <span className="block text-xs text-gray-500 dark:text-slate-400">{o.desc}</span>
                  <span className="block text-xs font-medium text-[#378ADD] mt-1">{s.wordsTpl.replace('{n}', String(o.n))}</span>
                </span>
                {active && <Check className="w-5 h-5 text-[#378ADD]" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Seviye / durum */}
      <section className={sectionCls}>
        <h2 className={h2Cls}>{source === 'system' ? s.step2System : source === 'exam' ? hs.exam : s.step2Own}</h2>
        <div className="flex flex-wrap gap-2">
          {source === 'exam'
            ? (['all', ...examKeys(options.exam_counts)] as WordCardExam[]).map((e) => (
              <button key={e} onClick={() => setExam(e)} className={chip(exam === e)}>
                {e === 'all' ? hs.examAll : examDisplayName(e)} <span className="opacity-70">· {options.exam_counts?.[e] ?? 0}</span>
              </button>
            ))
            : source === 'system'
            ? levelChips.map((c) => (
              <button key={c.id} onClick={() => setLevel(c.id)} className={chip(level === c.id)}>
                {c.label} <span className="opacity-70">· {options.system_counts[c.id] ?? 0}</span>
              </button>
            ))
            : statusChips.map((c) => (
              <button key={c.id} onClick={() => setStatus(c.id)} className={chip(status === c.id)}>
                {c.label} <span className="opacity-70">· {options.own_counts[c.id] ?? 0}</span>
              </button>
            ))}
        </div>
        {source === 'own' && total === 0 && (
          <p className="text-sm text-gray-500">
            {s.emptyOwn}{' '}
            <Link href="/words" className="font-medium text-[#378ADD]">{s.emptyOwnCta}</Link>
          </p>
        )}
      </section>

      {/* 3. Aralık */}
      {total > 0 && (
        <section className={sectionCls}>
          <h2 className={h2Cls}>{s.step3}</h2>
          <div className="flex flex-wrap gap-2">
            {ranges.map((r) => (
              <button key={r.start} onClick={() => setRangeStart(r.start)} className={chip(selectedRange?.start === r.start)}>
                {r.label} <span className="opacity-70">· {s.sheetsTpl.replace('{n}', String(Math.ceil(r.count / CARDS_PER_SHEET)))}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500 dark:text-slate-400">{s.rangeHint}</p>
        </section>
      )}

      {/* 4. Şablon */}
      <section className={sectionCls}>
        <h2 className={h2Cls}>{s.step4}</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {templates.map((tpl) => {
            const active = template === tpl.id;
            return (
              <button
                key={tpl.id}
                onClick={() => setTemplate(tpl.id)}
                className={`text-left rounded-2xl border-2 p-3 transition-colors ${
                  active ? 'border-[#378ADD] bg-[#378ADD]/5' : 'border-gray-100 dark:border-slate-800 hover:border-gray-300'
                }`}
              >
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <PreviewFront tpl={tpl.id} card={previewCard} labels={labels} />
                    <p className="text-[10px] text-center text-gray-400 mt-1">{s.front}</p>
                  </div>
                  <div>
                    <PreviewBack tpl={tpl.id} card={previewCard} labels={labels} />
                    <p className="text-[10px] text-center text-gray-400 mt-1">{s.back}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-slate-100">{tpl.name}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">{tpl.desc}</p>
                  </div>
                  {active && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-white bg-[#378ADD] rounded-full px-2 py-0.5">
                      <Check className="w-3 h-3" />{s.selected}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* İndir */}
      <section className={sectionCls}>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={includeGuide}
            onChange={(e) => setIncludeGuide(e.target.checked)}
            className="mt-1 w-4 h-4 accent-[#378ADD]"
          />
          <span>
            <span className="block text-sm font-medium text-gray-900 dark:text-slate-100">{s.includeGuide}</span>
            <span className="block text-xs text-gray-500 dark:text-slate-400">{s.includeGuideDesc}</span>
          </span>
        </label>
        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={handleDownload}
            disabled={downloading || cardCount === 0}
            className="flex items-center gap-2 bg-[#378ADD] hover:bg-[#2d73c4] disabled:opacity-50 text-white rounded-xl px-5 py-3 text-sm font-semibold shadow-sm transition-colors"
          >
            {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {downloading ? s.generating : s.downloadBtn}
          </button>
          {cardCount > 0 && (
            <span className="text-sm text-gray-500 dark:text-slate-400">
              {s.summaryTpl.replace('{cards}', String(cardCount)).replace('{sheets}', String(sheets))}
            </span>
          )}
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </section>

      {/* İpuçları + baskı noktaları */}
      <div className="grid md:grid-cols-2 gap-4">
        <section className={sectionCls}>
          <h2 className={`${h2Cls} flex items-center gap-2`}><Scissors className="w-4 h-4 text-[#378ADD]" />{s.tipsTitle}</h2>
          <ul className="space-y-2">
            {s.tips.map((tip, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-600 dark:text-slate-300">
                <span className="w-5 h-5 shrink-0 rounded-full bg-[#378ADD] text-white text-[11px] font-bold flex items-center justify-center">{i + 1}</span>
                {tip}
              </li>
            ))}
          </ul>
        </section>
        <section className={sectionCls}>
          <h2 className={`${h2Cls} flex items-center gap-2`}><Store className="w-4 h-4 text-[#378ADD]" />{s.partnersTitle}</h2>
          <p className="text-sm text-gray-600 dark:text-slate-300">{s.partnersDesc}</p>
          {PRINT_PARTNERS.length === 0 ? (
            <p className="text-sm text-gray-400 italic">{s.partnersSoon}</p>
          ) : (
            <ul className="space-y-3">
              {PRINT_PARTNERS.map((p) => (
                <li key={p.id} className="flex items-center gap-3 rounded-xl border border-gray-100 dark:border-slate-800 p-3">
                  {p.logo && <img src={p.logo} alt="" className="w-10 h-10 rounded-lg object-contain" />}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-slate-100">{p.name}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">{p.description}{p.region ? ` · ${p.region}` : ''}</p>
                    {p.discountCode && <p className="text-xs font-semibold text-[#2E9E6A] mt-0.5">{p.discountCode}</p>}
                  </div>
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-[#378ADD]">
                    {s.partnerVisit}<ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
