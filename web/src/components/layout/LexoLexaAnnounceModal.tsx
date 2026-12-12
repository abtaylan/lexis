'use client';

// LexoLexaAnnounceModal.tsx — Lexo & Lexa animasyon dizisi uygulama-içi
// (web) duyuru alert'i (2 Aralık 2026 kullanıcı talebi). FeatureAnnounceModal.tsx
// ile AYNI desen: kullanıcının ana dilinde (useLocale), versiyonlu localStorage
// "görüldü" anahtarıyla bir kez gösterilir. CTA, YouTube kanalını yeni sekmede
// açar. Üst üste iki pencere göstermemek için: onboarding turu bitmemişse VE
// önceki özellik duyurusu (FeatureAnnounceModal) henüz görülmemişse bu pencere
// açılmaz; sıradaki girişte açılır.
import { useEffect, useState } from 'react';
import { X, Play } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { Mascot } from '@/components/Mascot';
import { LEXO_LEXA_STRINGS, LEXO_LEXA_YOUTUBE_URL } from '@/lib/lexoLexaAnnounceStrings';

const SEEN_KEY = 'lexis_lexo_lexa_announce_v1_seen';
const ONBOARDING_SEEN_KEY = 'lexis_onboarding_tour_v2_seen';
const FEATURE_ANNOUNCE_SEEN_KEY = 'lexis_feature_announce_lingo_update_v1_seen';

const NAVY_DARK = '#081A3D';
const NAVY = '#0B1E46';
const PRIMARY = '#378ADD';
const ACCENT = '#534AB7';

export function LexoLexaAnnounceModal() {
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const s = LEXO_LEXA_STRINGS[locale as keyof typeof LEXO_LEXA_STRINGS] ?? LEXO_LEXA_STRINGS.en;

  useEffect(() => {
    try {
      if (!localStorage.getItem(ONBOARDING_SEEN_KEY)) return;
      if (!localStorage.getItem(FEATURE_ANNOUNCE_SEEN_KEY)) return;
      if (!localStorage.getItem(SEEN_KEY)) setOpen(true);
    } catch {
      /* localStorage kapalı olabilir — kritik değil, sessizce atla */
    }
  }, []);

  const dismiss = () => {
    setOpen(false);
    try {
      localStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* yut */
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={dismiss}
    >
      <div
        className="relative w-full max-w-md rounded-3xl overflow-hidden text-white shadow-2xl"
        style={{ background: `linear-gradient(160deg, ${NAVY} 0%, ${NAVY_DARK} 100%)`, border: '1px solid rgba(255,255,255,0.1)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={dismiss}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
          aria-label="close"
        >
          <X size={16} />
        </button>

        <div className="px-7 pt-8 pb-7 text-center">
          <div className="flex justify-center -space-x-4 mb-3"><Mascot who="lexo" pose="merhaba" size={84} /><Mascot who="lexa" pose="mutlu" size={84} /></div>
          <span
            className="inline-block text-[11px] font-bold tracking-wider rounded-full px-3 py-1 mb-4"
            style={{ color: PRIMARY, background: `${PRIMARY}1f`, border: `1px solid ${PRIMARY}59` }}
          >
            {s.kicker}
          </span>
          <h2 className="text-3xl font-extrabold leading-snug mb-3">{s.headline}</h2>
          <p className="text-sm text-slate-300 mb-7">{s.subtitle}</p>

          <a
            href={LEXO_LEXA_YOUTUBE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={dismiss}
            className="flex items-center justify-center gap-2 w-full rounded-full font-bold text-[15px] py-3.5 text-white transition hover:brightness-110"
            style={{ background: `linear-gradient(120deg, ${PRIMARY}, ${ACCENT})` }}
          >
            <Play size={16} fill="currentColor" />
            {s.cta}
          </a>
          <button onClick={dismiss} className="w-full text-center text-xs text-slate-400 mt-3 hover:text-slate-200 transition">
            {s.dismiss}
          </button>
        </div>
      </div>
    </div>
  );
}
