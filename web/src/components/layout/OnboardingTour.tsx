// components/layout/OnboardingTour.tsx — onboarding turu (24 Eylül 2026), 4 Aralık 2026'da
// Lexo & Lexa anlatıcılı sürüme çevrildi: her adımı bir maskot konuşma balonuyla anlatır
// (Lexo ve Lexa sırayla), son iki adım Lexo & Lexa dünyasını (çizgi film, kitap, oyunlar) tanıtır.
//
// Tamamen istemci taraflı, tek seferlik tur: `lexis_onboarding_tour_seen` localStorage bayrağı
// yoksa ilk ziyarette otomatik açılır; "?" yardım butonuyla tekrar açılabilir.
// Not: metinler tr/en; diğer diller İngilizce gösterir (Lexo & Lexa içeriği İngilizce).
'use client';

import { useEffect, useState } from 'react';
import { X, HelpCircle } from 'lucide-react';
import { Mascot, type MascotPose } from '@/components/Mascot';
import { GameStyles } from '@/components/lexo/GameStyles';
import { useLocale, type Locale } from '@/lib/i18n';

const SEEN_KEY = 'lexis_onboarding_tour_seen';

type Who = 'lexo' | 'lexa' | 'both';
interface Step {
  who: Who;
  pose: MascotPose;
  title: { tr: string; en: string };
  line: { tr: string; en: string };
}

const STEPS: Step[] = [
  {
    who: 'lexo', pose: 'merhaba',
    title: { tr: "Lexis'e Hoş Geldin!", en: 'Welcome to Lexis!' },
    line: {
      tr: 'Selam! Ben Lexo. Yanımdaki de kardeşim Lexa. Dil öğrenme yolculuğuna birlikte çıkıyoruz!',
      en: "Hi! I'm Lexo, and this is my little sister Lexa. We're starting your language journey together!",
    },
  },
  {
    who: 'lexa', pose: 'mutlu',
    title: { tr: 'Kelime Listeni Oluştur', en: 'Build Your Word List' },
    line: {
      tr: 'Öğrenmek istediğin kelimeleri ekle. Ben onları CEFR seviyene göre düzenlerim!',
      en: 'Add the words you want to learn. I will sort them by your CEFR level!',
    },
  },
  {
    who: 'lexo', pose: 'dusunuyor',
    title: { tr: 'Oyunlarla Pratik Yap', en: 'Practice with Games' },
    line: {
      tr: 'Wordle, rol yapma, cümle kurma... Bir de bizim oyunlarımız var: Hazine Avı, Balon Patlat ve daha fazlası!',
      en: 'Wordle, roleplay, sentence building... and our own games too: Treasure Hunt, Balloon Pop and more!',
    },
  },
  {
    who: 'lexa', pose: 'merhaba',
    title: { tr: "Flashcard'larla Tekrar Et", en: 'Review with Flashcards' },
    line: {
      tr: 'Kartları çevir, telaffuzu dinle. Akıllı tekrar seni tam zamanında hatırlatır!',
      en: 'Flip the cards and listen to pronunciation. Smart repetition reminds you at just the right time!',
    },
  },
  {
    who: 'lexo', pose: 'mutlu',
    title: { tr: 'İlerlemeni Takip Et', en: 'Track Your Progress' },
    line: {
      tr: 'Seviye rozetin, XP’in ve çalışma takvimin gelişimini gösterir. Her gün biraz, büyük fark!',
      en: 'Your level badge, XP and activity calendar show how far you have come. A little every day makes a big difference!',
    },
  },
  {
    who: 'lexa', pose: 'mutlu',
    title: { tr: 'Bizim Dünyamız', en: 'Our World' },
    line: {
      tr: "Sol menüdeki Lexo & Lexa bölümünde çizgi filmimizi izle, kitabımızı oku, Günlük Macera'yı oyna ve seri yap!",
      en: 'In the Lexo & Lexa section of the menu, watch our cartoon, read our book, play the Daily Adventure and build a streak!',
    },
  },
  {
    who: 'both', pose: 'mutlu',
    title: { tr: 'Hazır mısın?', en: 'Ready?' },
    line: {
      tr: 'Hadi başlayalım! Takıldığın yerde bu turu üstteki "?" butonundan tekrar açabilirsin.',
      en: 'Let’s go! You can reopen this tour any time with the "?" button at the top.',
    },
  },
];

const UI: Partial<Record<Locale, { next: string; back: string; skip: string; start: string; help: string }>> = {
  tr: { next: 'İleri', back: 'Geri', skip: 'Geç', start: 'Başlayalım!', help: 'Tanıtım turu' },
  en: { next: 'Next', back: 'Back', skip: 'Skip', start: "Let's start!", help: 'Guided tour' },
  nl: { next: 'Volgende', back: 'Terug', skip: 'Overslaan', start: "Laten we beginnen!", help: 'Rondleiding' },
  ko: { next: '다음', back: '뒤로', skip: '건너뛰기', start: "시작해 볼까요!", help: '가이드 투어' },
  zh: { next: '下一步', back: '返回', skip: '跳过', start: "开始吧！", help: '引导教程' },
};

const BUBBLE: Record<'lexo' | 'lexa', { bg: string; border: string; name: string }> = {
  lexo: { bg: '#F1ECFD', border: '#CBB9F5', name: '#6D4FC2' },
  lexa: { bg: '#E3F6F3', border: '#9FDDD3', name: '#1F8C80' },
};

function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, '1');
  } catch {
    /* localStorage kapalı olabilir (gizli sekme vb.) — sessizce yut */
  }
}

export function OnboardingTour() {
  const { locale } = useLocale();
  const ui = UI[locale] ?? UI.en!;
  const lang: 'tr' | 'en' = locale === 'tr' ? 'tr' : 'en';
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    try {
      if (!localStorage.getItem(SEEN_KEY)) setOpen(true);
    } catch {
      /* localStorage okunamıyorsa turu hiç gösterme — kritik değil */
    }
  }, []);

  function close() {
    markSeen();
    setOpen(false);
    setStep(0);
  }

  const cur = STEPS[step];
  const tone = BUBBLE[cur.who === 'both' ? 'lexa' : cur.who];
  const speaker = cur.who === 'both' ? 'Lexo & Lexa' : cur.who === 'lexo' ? 'Lexo' : 'Lexa';

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setStep(0);
          setOpen(true);
        }}
        aria-label={ui.help}
        title={ui.help}
        className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 flex items-center justify-center text-gray-500 dark:text-slate-400 hover:text-blue-600 hover:dark:text-blue-400 hover:border-blue-200 transition-colors shrink-0"
      >
        <HelpCircle className="w-4 h-4" />
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <GameStyles />
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-sm p-6 relative">
            <button
              type="button"
              onClick={close}
              aria-label={ui.skip}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div key={step} className="flex flex-col items-center text-center gap-3 mt-2">
              <h2 className="text-base font-semibold text-gray-900 dark:text-slate-100">{cur.title[lang]}</h2>

              <div className="flex justify-center -space-x-3 lx-pop">
                {cur.who === 'both' ? (
                  <>
                    <Mascot who="lexo" pose={cur.pose} size={84} className="lx-bounce" />
                    <Mascot who="lexa" pose={cur.pose} size={84} className="lx-bounce" />
                  </>
                ) : (
                  <Mascot who={cur.who} pose={cur.pose} size={96} className="lx-bounce" />
                )}
              </div>

              {/* Konuşma balonu: kuyruk maskota doğru bakar */}
              <div className="relative w-full rounded-2xl border px-4 py-3 text-left lx-pop" style={{ background: tone.bg, borderColor: tone.border }}>
                <span
                  className="absolute -top-[7px] left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 border-l border-t"
                  style={{ background: tone.bg, borderColor: tone.border }}
                />
                <p className="text-[11px] font-extrabold uppercase tracking-wide mb-0.5" style={{ color: tone.name }}>{speaker}</p>
                <p className="text-sm leading-relaxed text-gray-800 dark:text-slate-800">{cur.line[lang]}</p>
              </div>

              <div className="flex items-center gap-1.5">
                {STEPS.map((_, i) => (
                  <span
                    key={i}
                    className="rounded-full transition-all"
                    style={{ width: i === step ? 18 : 6, height: 6, backgroundColor: i === step ? '#378ADD' : '#D8E7F7' }}
                  />
                ))}
              </div>

              <div className="w-full flex items-center gap-2 mt-1">
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="flex-1 text-sm font-medium px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-50 hover:dark:bg-slate-800 transition-colors"
                  >
                    {ui.back}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => (step === STEPS.length - 1 ? close() : setStep((s) => s + 1))}
                  className="flex-1 text-sm font-medium px-4 py-2.5 rounded-xl text-white transition-colors"
                  style={{ background: '#378ADD' }}
                >
                  {step === STEPS.length - 1 ? ui.start : ui.next}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
