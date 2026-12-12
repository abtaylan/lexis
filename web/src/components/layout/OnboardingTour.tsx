// components/layout/OnboardingTour.tsx — spotlight (ışık altına alma) tanıtım turu.
// 24 Eylül 2026'da ilk sürüm; 4 Aralık 2026'da Lexo & Lexa anlatıcılı; 12 Aralık 2026'da
// "adım adım menü turu"na çevrildi: her adımda sidebar'daki BİR menü grubu açılıp vurgulanır,
// ekranın geri kalanı karartılır ve tıklanamaz; "Anladım" ile sıradaki menüye animasyonlu geçilir.
//
// Sidebar ile iletişim: window 'lexis:tour' olayı ({ group, drawer }) — Sidebar.tsx dinler,
// grubu açar ve dar ekranda çekmeceyi açıp kapatır. Hedefler `data-tour="nav-<grup>"` ile bulunur;
// DOM'da olmayan grup (ör. koşullu menü) turdan otomatik çıkar. Başlık, menünün kendi (13 dilde
// çevrili) etiketinden okunur; açıklamalar tr/en, diğer diller İngilizce gösterir.
//
// Tamamen istemci taraflı: `lexis_onboarding_tour_v2_seen` bayrağı yoksa ilk ziyarette otomatik
// açılır; üstteki "?" butonuyla tekrar başlatılır. "Atla" (veya Esc) turu her an kapatır.
'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { X, HelpCircle } from 'lucide-react';
import { Mascot, type MascotPose } from '@/components/Mascot';
import { useLocale, type Locale } from '@/lib/i18n';

const SEEN_KEY = 'lexis_onboarding_tour_v2_seen';
const PAD = 6;

interface Step {
  /** Sidebar grup kimliği; yoksa ortada tam ekran karşılama/bitiş kartı */
  group?: string;
  who: 'lexo' | 'lexa';
  pose: MascotPose;
  title?: { tr: string; en: string };
  line: { tr: string; en: string };
}

const STEPS: Step[] = [
  {
    who: 'lexo', pose: 'merhaba',
    title: { tr: "Lexis'e hoş geldin!", en: 'Welcome to Lexis!' },
    line: {
      tr: 'Ben Lexo, yanımdaki de kardeşim Lexa. Sana sol menüyü adım adım gezdireceğiz.',
      en: "I'm Lexo, and this is my sister Lexa. We'll walk you through the menu, one step at a time.",
    },
  },
  {
    group: 'learn', who: 'lexa', pose: 'mutlu',
    line: {
      tr: 'Kelimelerin, flashcard, quiz, oyunlar, diyalog ve makaleler burada. Günlük çalışmana buradan başla.',
      en: 'Your words, flashcards, quizzes, games, dialogues and articles live here. Start your daily study from here.',
    },
  },
  {
    group: 'wordlab', who: 'lexo', pose: 'dusunuyor',
    line: {
      tr: 'Yanlış yaptığın kelimeleri farklı oyun ve kartlarla pekiştirirsin.',
      en: 'Reinforce the words you got wrong with different games and cards.',
    },
  },
  {
    group: 'social', who: 'lexa', pose: 'merhaba',
    line: {
      tr: 'Düello, lig, görevler ve arkadaşların. Yarışmak öğrenmeyi eğlenceli yapar.',
      en: 'Duels, leagues, quests and your friends. Competing makes learning fun.',
    },
  },
  {
    group: 'lexo', who: 'lexo', pose: 'mutlu',
    line: {
      tr: 'Çizgi filmimiz, dijital kitabımız, oyunlarımız ve çıkartmalar burada.',
      en: 'Our cartoon, digital book, games and stickers are here.',
    },
  },
  {
    group: 'exam', who: 'lexa', pose: 'dusunuyor',
    line: {
      tr: 'YDS ve YÖKDİL gibi sınavlara hazırlık, yol haritası ve çalışma programı.',
      en: 'Exam preparation such as YDS and YÖKDİL, your roadmap and study schedule.',
    },
  },
  {
    group: 'progress', who: 'lexo', pose: 'mutlu',
    line: {
      tr: 'Raporların, istatistiklerin ve ödüllerin burada. Her gün biraz, büyük fark!',
      en: 'Your reports, stats and rewards are here. A little every day makes a big difference!',
    },
  },
  {
    group: 'account', who: 'lexa', pose: 'merhaba',
    line: {
      tr: 'Profilin, kurumların ve hesap ayarların.',
      en: 'Your profile, organizations and account settings.',
    },
  },
  {
    who: 'lexo', pose: 'mutlu',
    title: { tr: 'Hazırsın!', en: "You're ready!" },
    line: {
      tr: 'Takıldığın yerde bu turu üstteki "?" butonundan tekrar başlatabilirsin.',
      en: 'You can restart this tour any time with the "?" button at the top.',
    },
  },
];

const UI: Partial<Record<Locale, { ok: string; back: string; skip: string; start: string; done: string; help: string }>> = {
  tr: { ok: 'Anladım', back: 'Geri', skip: 'Atla', start: 'Turu başlat', done: 'Bitir', help: 'Tanıtım turu' },
  en: { ok: 'Got it', back: 'Back', skip: 'Skip', start: 'Start tour', done: 'Finish', help: 'Guided tour' },
  nl: { ok: 'Begrepen', back: 'Terug', skip: 'Overslaan', start: 'Start rondleiding', done: 'Klaar', help: 'Rondleiding' },
  ko: { ok: '알겠어요', back: '뒤로', skip: '건너뛰기', start: '투어 시작', done: '완료', help: '가이드 투어' },
  zh: { ok: '明白了', back: '返回', skip: '跳过', start: '开始导览', done: '完成', help: '引导教程' },
};

const BUBBLE: Record<'lexo' | 'lexa', { bg: string; border: string; name: string }> = {
  lexo: { bg: '#F1ECFD', border: '#CBB9F5', name: '#6D4FC2' },
  lexa: { bg: '#E3F6F3', border: '#9FDDD3', name: '#1F8C80' },
};

type Box = { top: number; left: number; width: number; height: number };

function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, '1');
  } catch {
    /* localStorage kapalı olabilir — sessizce yut */
  }
}

function fireTour(detail: { group?: string | null; drawer?: boolean }) {
  window.dispatchEvent(new CustomEvent('lexis:tour', { detail }));
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function OnboardingTour() {
  const { locale } = useLocale();
  const ui = UI[locale] ?? UI.en!;
  const lang: 'tr' | 'en' = locale === 'tr' ? 'tr' : 'en';
  const [open, setOpen] = useState(false);
  const [steps, setSteps] = useState<Step[]>(STEPS);
  const [idx, setIdx] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [label, setLabel] = useState('');
  const [narrow, setNarrow] = useState(false);
  const okRef = useRef<HTMLButtonElement>(null);
  const [reduced, setReduced] = useState(false);

  const begin = useCallback(() => {
    // Sayfada gerçekten bulunan grupları al (koşullu menüler kendiliğinden elenir)
    const alive = STEPS.filter((s) => !s.group || document.querySelector(`[data-tour="nav-${s.group}"]`));
    setSteps(alive);
    setNarrow(window.innerWidth < 768);
    setIdx(0);
    setBox(null);
    setReduced(prefersReducedMotion());
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    markSeen();
    setOpen(false);
    setIdx(0);
    setBox(null);
    fireTour({ group: null, drawer: false });
  }, []);

  useEffect(() => {
    try {
      if (!localStorage.getItem(SEEN_KEY)) {
        // Menü ve dashboard yerleşsin diye kısa bekleme
        const t = setTimeout(begin, 900);
        return () => clearTimeout(t);
      }
    } catch {
      /* localStorage okunamıyorsa turu hiç gösterme */
    }
  }, [begin]);

  const cur = steps[idx];

  // Adım değişince: grubu aç (+ dar ekranda çekmeceyi aç), yerleşince hedefin konumunu ölç
  useLayoutEffect(() => {
    if (!open || !cur) return;
    const isNarrow = window.innerWidth < 768;
    if (!cur.group) {
      fireTour({ group: null, drawer: false });
      return;
    }
    fireTour({ group: cur.group, drawer: isNarrow });
    let cancelled = false;
    const measure = () => {
      if (cancelled) return;
      const el = document.querySelector<HTMLElement>(`[data-tour="nav-${cur.group}"]`);
      if (!el) return;
      el.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
      const r = el.getBoundingClientRect();
      setBox({ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 });
      setLabel(el.querySelector('button span')?.textContent?.trim() ?? '');
    };
    // çekmece kayması (200ms) + grup açılışı için bekle, sonra kaydırma bitince bir kez daha ölç
    const t1 = setTimeout(measure, 280);
    const t2 = setTimeout(measure, 650);
    return () => {
      cancelled = true;
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [open, idx, cur, reduced]);

  // Pencere boyutu değişirse yeniden ölç; Esc ile atla
  useEffect(() => {
    if (!open) return;
    const onResize = () => {
      if (!cur?.group) return;
      const el = document.querySelector<HTMLElement>(`[data-tour="nav-${cur.group}"]`);
      if (!el) return;
      const r = el.getBoundingClientRect();
      setNarrow(window.innerWidth < 768);
      setBox({ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 });
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, cur, close]);

  useEffect(() => {
    if (open) okRef.current?.focus();
  }, [open, idx]);

  if (!open || !cur) {
    return (
      <button
        type="button"
        onClick={begin}
        aria-label={ui.help}
        title={ui.help}
        className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 flex items-center justify-center text-gray-500 dark:text-slate-400 hover:text-blue-600 hover:dark:text-blue-400 hover:border-blue-200 transition-colors shrink-0"
      >
        <HelpCircle className="w-4 h-4" />
      </button>
    );
  }

  const activeBox = cur.group ? box : null;
  const activeLabel = cur.group ? label : '';
  const last = idx === steps.length - 1;
  const first = idx === 0;
  const tone = BUBBLE[cur.who];
  const speaker = cur.who === 'lexo' ? 'Lexo' : 'Lexa';
  const title = cur.title ? cur.title[lang] : activeLabel;
  const ease = reduced ? 'none' : 'all 480ms cubic-bezier(0.4, 0, 0.2, 1)';

  // Kart konumu: geniş ekranda hedefin sağında, dar ekranda altta sabit
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const cardStyle: React.CSSProperties =
    !activeBox || narrow
      ? narrow && activeBox
        ? { left: 12, right: 12, bottom: 12 }
        : { left: '50%', top: '50%', transform: 'translate(-50%, -50%)', width: 'min(92vw, 380px)' }
      : { left: activeBox.left + activeBox.width + 16, top: Math.max(12, Math.min(activeBox.top, vh - 280)), width: 340 };

  return (
    <>
      <button
        type="button"
        onClick={begin}
        aria-label={ui.help}
        title={ui.help}
        className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 flex items-center justify-center text-gray-500 dark:text-slate-400 shrink-0"
      >
        <HelpCircle className="w-4 h-4" />
      </button>

      {/* Tüm ekranı kaplayan katman: dışarıya (ve vurgulanan alana) tıklamayı engeller */}
      <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={ui.help}>
        {activeBox ? (
          <div
            aria-hidden="true"
            style={{
              position: 'fixed',
              top: activeBox.top,
              left: activeBox.left,
              width: activeBox.width,
              height: activeBox.height,
              borderRadius: 14,
              boxShadow: '0 0 0 9999px rgba(6, 12, 40, 0.74), 0 0 0 2px #4C6FFF',
              transition: ease,
              pointerEvents: 'none',
            }}
          />
        ) : (
          <div aria-hidden="true" className="fixed inset-0" style={{ background: 'rgba(6, 12, 40, 0.74)', transition: ease }} />
        )}

        <div
          className="fixed bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-4"
          style={{ ...cardStyle, transition: ease }}
        >
          <button
            type="button"
            onClick={close}
            aria-label={ui.skip}
            className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div key={idx} className="flex items-start gap-3 pr-5" style={{ animation: reduced ? 'none' : 'lexisTourIn 360ms ease both' }}>
            <Mascot who={cur.who} pose={cur.pose} size={56} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: tone.name }}>
                {speaker} · {idx + 1}/{steps.length}
              </p>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mt-0.5">{title}</h2>
            </div>
          </div>
          <p
            className="text-sm leading-relaxed mt-3 rounded-xl border px-3 py-2"
            style={{ background: tone.bg, borderColor: tone.border, color: '#1F2937' }}
          >
            {cur.line[lang]}
          </p>

          <div className="flex items-center gap-2 mt-3">
            {!first && (
              <button
                type="button"
                onClick={() => setIdx((i) => i - 1)}
                className="px-3 py-2 text-sm font-medium rounded-xl border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-50 hover:dark:bg-slate-800 transition-colors"
              >
                {ui.back}
              </button>
            )}
            <button
              type="button"
              onClick={close}
              className="px-3 py-2 text-sm font-medium text-gray-500 dark:text-slate-400 hover:text-gray-700 transition-colors"
            >
              {ui.skip}
            </button>
            <button
              ref={okRef}
              type="button"
              onClick={() => (last ? close() : setIdx((i) => i + 1))}
              className="ml-auto px-4 py-2 text-sm font-medium rounded-xl text-white transition-colors"
              style={{ background: '#4C6FFF' }}
            >
              {last ? ui.done : first ? ui.start : ui.ok}
            </button>
          </div>
        </div>

        <style>{`@keyframes lexisTourIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}`}</style>
      </div>
    </>
  );
}
