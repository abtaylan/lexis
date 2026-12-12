'use client';

// KidsPlayground.tsx — /cocuk oyun alanı (13 Aralık 2026): balon, yıldız, gezegen, roket ve menü/hikâye simgeleri
// gece gökyüzünde süzülür; imleç/parmak yaklaşınca kaçışırlar.
//  - balon / yıldız / gezegen / roket: dokununca kelime o dilde sesli okunur (speechSynthesis; ses yoksa yalnızca gösterir), sonra başka kelimeyle döner.
//  - simgeler (Oyunlar, Hikâyeler, Pekiştir, Kutsal Yolculuk, İlahi, Ebeveynler): dokununca adı okunur ve sayfada o bölüme kayar.
// prefers-reduced-motion: nesneler sabit durur, dokunma yine çalışır.
import { useEffect, useRef, useState } from 'react';
import { BookOpen, Compass, Gamepad2, Music2, ShieldCheck, Sparkles, Volume2, type LucideIcon } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { KIDS_LANDING, KIDS_EXTRA } from '@/lib/kidsLandingStrings';
import { KIDS_PLUS } from '@/lib/kidsPlus';
import { PEKISTIR_TITLE } from '@/lib/landingPlus';
import { GLOBE_LANGS, GLOBE_WORDS } from '@/lib/globeWords';

type Kind = 'balloon' | 'star' | 'planet' | 'rocket' | 'icon';
const KINDS: Kind[] = ['balloon', 'icon', 'star', 'rocket', 'balloon', 'icon', 'planet', 'balloon', 'icon', 'star', 'rocket', 'icon', 'planet', 'balloon', 'icon', 'icon'];
const COLORS = ['#3F62F5', '#FFC83D', '#FF8A3D', '#2FB8A8', '#EC4899', '#7B5CFA'];
const SPEECH: Record<string, string> = {
  tr: 'tr-TR', en: 'en-US', ar: 'ar-SA', ru: 'ru-RU', de: 'de-DE', fr: 'fr-FR', es: 'es-ES',
  it: 'it-IT', ja: 'ja-JP', pt: 'pt-BR', nl: 'nl-NL', ko: 'ko-KR', zh: 'zh-CN',
};
const ICONS: { icon: LucideIcon; color: string; href: string }[] = [
  { icon: Gamepad2, color: '#3F62F5', href: '#games2' },
  { icon: BookOpen, color: '#FF8A3D', href: '#stories' },
  { icon: Sparkles, color: '#7B5CFA', href: '#games2' },
  { icon: Compass, color: '#2FB8A8', href: '#stories' },
  { icon: Music2, color: '#EC4899', href: '#stories' },
  { icon: ShieldCheck, color: '#14286E', href: '#parents' },
];
const STAR = 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)';
const RADIUS: Record<Kind, number> = { balloon: 50, star: 52, planet: 52, rocket: 44, icon: 38 };

interface Meta { r: number; c: number; l: number; popped: boolean; icon: number }
interface Pos { x: number; y: number; vx: number; vy: number }
interface Said { text: string; code: string | null; name: string | null }

const initialMeta = (): Meta[] => {
  let ic = -1;
  return KINDS.map((k, i) => {
    if (k === 'icon') ic += 1;
    return { r: RADIUS[k] + ((i * 7) % 3) * 4, c: i % COLORS.length, l: (i * 4) % GLOBE_LANGS.length, popped: false, icon: k === 'icon' ? ic : -1 };
  });
};

function speak(text: string, lang: string) {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = SPEECH[lang] ?? 'en-US';
    u.rate = 0.85;
    synth.speak(u);
  } catch { /* ses desteklenmiyor: sorun değil */ }
}

function Rocket({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      <path className="kid-flame" d="M42 78Q50 100 58 78Z" fill="#FFC83D" />
      <path d="M30 70L18 84L36 78Z M70 70L82 84L64 78Z" fill="#FF8A3D" />
      <path d="M50 6Q72 26 68 72H32Q28 26 50 6Z" fill={color} />
      <path d="M50 6Q58 14 62 28H38Q42 14 50 6Z" fill="#FF8A3D" />
      <circle cx="50" cy="46" r="9" fill="#fff" stroke="#14286E" strokeWidth="4" />
    </svg>
  );
}

export function KidsPlayground() {
  const { locale } = useLocale();
  const k = KIDS_LANDING[locale] ?? KIDS_LANDING.en;
  const x = KIDS_EXTRA[locale] ?? KIDS_EXTRA.en;
  const p = KIDS_PLUS[locale] ?? KIDS_PLUS.en;
  const labels = [k.navGames, x.navStories, PEKISTIR_TITLE[locale] ?? PEKISTIR_TITLE.en, x.journey, x.ilahi, k.navParents];

  const area = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLButtonElement | null)[]>([]);
  const [meta, setMeta] = useState<Meta[]>(initialMeta);
  const metaRef = useRef<Meta[]>(meta);
  const pos = useRef<Pos[]>([]);
  const [said, setSaid] = useState<Said | null>(null);

  useEffect(() => { metaRef.current = meta; });

  useEffect(() => {
    const box = area.current!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const b = box.getBoundingClientRect();
    const n = KINDS.length;
    pos.current = Array.from({ length: n }, (_, i) => ({
      x: ((i + 0.5) / n) * b.width,
      y: 50 + ((i * 97) % Math.max(60, b.height - 110)),
      vx: (((i * 53) % 7) - 3) * 0.12 || 0.1,
      vy: (((i * 31) % 5) - 2) * 0.1 || -0.08,
    }));

    const mouse = { x: -999, y: -999 };
    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const leave = () => { mouse.x = mouse.y = -999; };
    box.addEventListener('pointermove', move);
    box.addEventListener('pointerleave', leave);

    let raf = 0, visible = true;
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
    io.observe(box);
    const paint = () => {
      pos.current.forEach((q, i) => {
        const el = els.current[i];
        const r = metaRef.current[i].r;
        if (el) el.style.transform = `translate(${q.x - r}px, ${q.y - r}px)`;
      });
    };
    const tick = () => {
      if (visible && !reduced) {
        const r = box.getBoundingClientRect();
        pos.current.forEach((q, i) => {
          const rad = metaRef.current[i].r;
          const dx = q.x - mouse.x, dy = q.y - mouse.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < rad + 90) {
            const f = (1 - d / (rad + 90)) * 0.9;
            q.vx += (dx / d) * f;
            q.vy += (dy / d) * f;
          }
          q.vx *= 0.985;
          q.vy *= 0.985;
          if (Math.hypot(q.vx, q.vy) < 0.12) { q.vx += Math.sin(q.x * 0.01) * 0.01; q.vy += Math.cos(q.y * 0.01) * 0.01 - 0.003; }
          q.x += q.vx;
          q.y += q.vy;
          if (q.x < rad) { q.x = rad; q.vx = Math.abs(q.vx); }
          if (q.x > r.width - rad) { q.x = r.width - rad; q.vx = -Math.abs(q.vx); }
          if (q.y < rad) { q.y = rad; q.vy = Math.abs(q.vy); }
          if (q.y > r.height - rad - 16) { q.y = r.height - rad - 16; q.vy = -Math.abs(q.vy); }
        });
      }
      paint();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      box.removeEventListener('pointermove', move);
      box.removeEventListener('pointerleave', leave);
    };
  }, []);

  const wordOf = (i: number, l: number) => GLOBE_WORDS[(i * 5 + l) % GLOBE_WORDS.length][l];

  const tap = (i: number) => {
    const m = meta[i];
    if (!m || m.popped) return;
    if (KINDS[i] === 'icon') {
      const label = labels[m.icon];
      speak(label, locale);
      setSaid({ text: label, code: locale, name: null });
      const target = ICONS[m.icon].href;
      const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.setTimeout(() => document.querySelector(target)?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' }), 450);
      return;
    }
    const text = wordOf(i, m.l);
    speak(text, GLOBE_LANGS[m.l].code);
    setSaid({ text, code: GLOBE_LANGS[m.l].code, name: GLOBE_LANGS[m.l].name });
    setMeta((a) => a.map((v, j) => (j === i ? { ...v, popped: true } : v)));
    window.setTimeout(() => {
      setMeta((a) => a.map((v, j) => (j === i ? { ...v, popped: false, l: (v.l + 5) % GLOBE_LANGS.length } : v)));
    }, KINDS[i] === 'rocket' ? 1500 : 1100);
  };

  return (
    <section id="play" className="bg-[#F3F7FF] px-5 py-16">
      <div className="mx-auto max-w-5xl">
        <h2 className="kid-display text-center text-3xl font-extrabold text-[#14286E] sm:text-4xl">{p.playTitle}</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-base font-bold text-[#5B6BB5]">{p.playHint}</p>
        <div ref={area} className="kid-sky relative mt-8 h-[400px] overflow-hidden rounded-[2rem] border-4 border-[#B9C4FF] sm:h-[460px]">
          {meta.map((m, i) => {
            const kind = KINDS[i];
            const word = kind === 'icon' ? '' : wordOf(i, m.l);
            const lg = GLOBE_LANGS[m.l];
            const color = COLORS[m.c];
            const dark = m.c === 1;
            const size = m.r * 2;
            const ic = kind === 'icon' ? ICONS[m.icon] : null;
            const IconC = ic?.icon;
            const popClass = !m.popped ? '' : kind === 'rocket' ? 'kid-rocket-fly' : kind === 'planet' ? 'kid-planet-spin' : 'kid-bubble-pop';
            return (
              <button
                key={i}
                ref={(el) => { els.current[i] = el; }}
                type="button"
                onClick={() => tap(i)}
                aria-label={kind === 'icon' ? labels[m.icon] : `${word} (${lg.name})`}
                lang={kind === 'icon' ? locale : lg.code}
                className={`kid-bubble absolute left-0 top-0 ${popClass}`}
                style={{ width: size, height: size }}
              >
                {kind === 'balloon' && (
                  <span className="flex h-full w-full flex-col items-center justify-center rounded-full text-center font-extrabold" style={{ background: color, color: dark ? '#14286E' : '#fff', boxShadow: 'inset -6px -8px 0 rgba(0,0,0,0.12), 0 5px 0 rgba(20,40,110,0.3)' }}>
                    <span className="kid-display leading-tight" style={{ fontSize: Math.max(13, m.r * 0.34) }}>{word}</span>
                    <span className="text-[10px] font-bold opacity-80">{lg.name}</span>
                  </span>
                )}
                {kind === 'star' && (
                  <span className="flex h-full w-full flex-col items-center justify-center pt-2 text-center font-extrabold" style={{ background: dark ? '#FFC83D' : '#FFD84D', color: '#14286E', clipPath: STAR }}>
                    <span className="kid-display leading-none" style={{ fontSize: Math.max(11, m.r * 0.26) }}>{word}</span>
                    <span className="text-[9px] font-bold opacity-70">{lg.name}</span>
                  </span>
                )}
                {kind === 'planet' && (
                  <span className="relative flex h-full w-full items-center justify-center">
                    <span className="absolute left-1/2 top-1/2 h-[34%] w-[170%] -translate-x-1/2 -translate-y-1/2 -rotate-[18deg] rounded-[50%] border-4" style={{ borderColor: 'rgba(255,255,255,0.7)' }} />
                    <span className="relative flex h-[84%] w-[84%] flex-col items-center justify-center rounded-full text-center font-extrabold text-white" style={{ background: `radial-gradient(circle at 30% 28%, #fff7 0%, ${color} 55%)`, boxShadow: '0 5px 0 rgba(20,40,110,0.35)' }}>
                      <span className="kid-display leading-tight" style={{ fontSize: Math.max(12, m.r * 0.3), color: dark ? '#14286E' : '#fff' }}>{word}</span>
                      <span className="text-[9px] font-bold opacity-80">{lg.name}</span>
                    </span>
                  </span>
                )}
                {kind === 'rocket' && (
                  <span className="relative block h-full w-full">
                    <Rocket color={color} />
                    <span className="kid-display absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-[#14286E] shadow">{word}</span>
                  </span>
                )}
                {kind === 'icon' && IconC && ic && (
                  <span className="relative flex h-full w-full items-center justify-center rounded-[28%] text-white" style={{ background: ic.color, boxShadow: '0 5px 0 rgba(0,0,0,0.3)' }}>
                    <IconC className="h-1/2 w-1/2" aria-hidden />
                    <span className="kid-display absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-[#14286E] shadow">{labels[m.icon]}</span>
                  </span>
                )}
              </button>
            );
          })}
          <div aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
            {said && (
              <span key={said.text + said.code} className="kid-said inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[#14286E]">
                <Volume2 className="h-4 w-4" aria-hidden />
                <span lang={said.code ?? undefined}>{said.text}</span>
                {said.name && <span className="text-[#5B6BB5]">{said.name}</span>}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
