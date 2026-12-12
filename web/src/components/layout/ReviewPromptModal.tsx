'use client';

// ReviewPromptModal.tsx — web uygulaması "Lexis'i puanla" penceresi
// (1 Aralık 2026 kullanıcı talebi: kullanıcılar Google Play / App Store'da
// güzel yorum ve puan bıraksın — ne kadar çok yorum/puan, o kadar çok görünürlük).
// mobile/src/components/ReviewPromptModal.tsx ile AYNI mantık ve içerik kaynağı
// (lib/reviewPromptStrings.ts); kullanıcının ANA DİLİNDE gösterilir.
//
// Platform: telefon tarayıcısında (Android/iOS) doğrudan ilgili mağazanın yorum
// sayfası; masaüstünde iki mağaza butonu yan yana (kullanıcı hangi cihazda
// kullanıyorsa onu seçer).
//
// Gösterim kuralı (kullanıcıyı sıkmamak için, mobil ile aynı):
//  - Onboarding turu VE "yeni özellik" duyurusu bitmiş olmalı.
//  - İlk ziyaretten ≥3 gün geçmiş VE ≥3 farklı günde ziyaret edilmiş olmalı.
//  - Mağazaya gidince / "Tekrar gösterme" → bir daha gösterilmez.
//  - "Daha sonra" → 45 gün sonra tekrar sorulur.
import { useEffect, useRef, useState } from 'react';
import { Star, X } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { REVIEW_PROMPT_STRINGS } from '@/lib/reviewPromptStrings';

const STATE_KEY = 'lexis_review_prompt_v1';
const ONBOARDING_SEEN_KEY = 'lexis_onboarding_tour_v2_seen';
const FEATURE_ANNOUNCE_SEEN_KEY = 'lexis_feature_announce_lingo_update_v1_seen';

const MIN_AGE_MS = 3 * 24 * 3600 * 1000;
const MIN_ACTIVE_DAYS = 3;
const SNOOZE_MS = 45 * 24 * 3600 * 1000;
const SHOW_DELAY_MS = 4000;

const APP_STORE_URL = 'https://apps.apple.com/app/id6806612758?action=write-review';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=app.lexis.mobile';

const NAVY_DARK = '#081A3D';
const NAVY = '#0B1E46';
const PRIMARY = '#378ADD';
const ACCENT = '#534AB7';
const GOLD = '#FFC845';

interface ReviewState {
  first: number;
  days: string[];
  status?: 'rated' | 'never';
  snoozeUntil?: number;
}

function loadState(): ReviewState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as ReviewState;
      if (p && typeof p.first === 'number' && Array.isArray(p.days)) return p;
    }
  } catch {
    /* bozuk kayıt — sıfırdan başla */
  }
  return { first: Date.now(), days: [] };
}

function saveState(s: ReviewState) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(s));
  } catch {
    /* yut */
  }
}

type Platform = 'android' | 'ios' | 'desktop';
function detectPlatform(): Platform {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
  return 'desktop';
}

export function ReviewPromptModal() {
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<Platform>('desktop');
  const stateRef = useRef<ReviewState | null>(null);
  const s = REVIEW_PROMPT_STRINGS[locale] ?? REVIEW_PROMPT_STRINGS.tr;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const state = loadState();
      const today = new Date().toISOString().slice(0, 10);
      if (!state.days.includes(today)) state.days = [...state.days, today].slice(-30);
      stateRef.current = state;
      saveState(state);

      if (state.status) return;
      if (state.snoozeUntil && Date.now() < state.snoozeUntil) return;
      if (Date.now() - state.first < MIN_AGE_MS) return;
      if (state.days.length < MIN_ACTIVE_DAYS) return;
      if (!localStorage.getItem(ONBOARDING_SEEN_KEY)) return;
      if (!localStorage.getItem(FEATURE_ANNOUNCE_SEEN_KEY)) return;
      setPlatform(detectPlatform());
      timer = setTimeout(() => setOpen(true), SHOW_DELAY_MS);
    } catch {
      /* localStorage kapalı olabilir — kritik değil, sessizce atla */
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, []);

  const finish = (patch: Partial<ReviewState>) => {
    setOpen(false);
    const next = { ...(stateRef.current ?? { first: Date.now(), days: [] }), ...patch };
    stateRef.current = next;
    saveState(next);
  };

  const onStore = (url: string) => {
    finish({ status: 'rated' });
    window.open(url, '_blank', 'noopener,noreferrer');
  };
  const onLater = () => finish({ snoozeUntil: Date.now() + SNOOZE_MS });
  const onNever = () => finish({ status: 'never' });

  if (!open) return null;

  const ctaStyle = { background: `linear-gradient(120deg, ${PRIMARY}, ${ACCENT})` };
  const ctaClass = 'w-full rounded-full font-bold text-[15px] py-3.5 text-white transition hover:brightness-110';

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onLater}
    >
      <div
        className="relative w-full max-w-sm rounded-3xl overflow-hidden text-white shadow-2xl"
        style={{ background: `linear-gradient(160deg, ${NAVY} 0%, ${NAVY_DARK} 100%)`, border: '1px solid rgba(255,255,255,0.1)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onLater}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
          aria-label="close"
        >
          <X size={16} />
        </button>

        <div className="px-7 pt-9 pb-7 flex flex-col items-center text-center">
          <div className="flex gap-1.5 mb-4">
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} size={34} color={GOLD} fill={GOLD} />
            ))}
          </div>
          <span
            className="inline-block text-[11px] font-bold tracking-wider rounded-full px-3 py-1 mb-3"
            style={{ color: PRIMARY, background: `${PRIMARY}1f`, border: `1px solid ${PRIMARY}59` }}
          >
            {s.kicker}
          </span>
          <h2 className="text-2xl font-extrabold leading-snug mb-2">{s.headline}</h2>
          <p className="text-sm text-slate-300 mb-6">{s.subtitle}</p>

          {platform === 'desktop' ? (
            <div className="w-full flex flex-col gap-2.5">
              <button onClick={() => onStore(PLAY_STORE_URL)} className={ctaClass} style={ctaStyle}>
                Google Play
              </button>
              <button onClick={() => onStore(APP_STORE_URL)} className={ctaClass} style={ctaStyle}>
                App Store
              </button>
            </div>
          ) : (
            <button
              onClick={() => onStore(platform === 'ios' ? APP_STORE_URL : PLAY_STORE_URL)}
              className={ctaClass}
              style={ctaStyle}
            >
              {s.cta}
            </button>
          )}
          <button onClick={onLater} className="text-sm text-slate-300 mt-4 hover:text-white transition">
            {s.later}
          </button>
          <button onClick={onNever} className="text-xs text-slate-500 mt-2 hover:text-slate-300 transition">
            {s.never}
          </button>
        </div>
      </div>
    </div>
  );
}
