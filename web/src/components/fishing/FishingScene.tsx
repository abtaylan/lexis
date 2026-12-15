'use client';

// Olta Düellosu sahnesi (SVG + CSS animasyon): karşılıklı iskeleler, ortada göl.
// Soldaki = sen, sağdaki = rakip. Tur sürerken ortada o turun balığı yüzer
// (türü/rengi puanını gösterir); ilk doğru cevapta olta balığı yakalayanın
// iskelesine çeker, diğer tarafta "kaçırdı" işareti çıkar.

import type { FishKind } from '@/types';

export type ScenePhase = 'idle' | 'me-catch' | 'opp-catch' | 'gone' | 'tangled';

const FISH_COLORS: Record<FishKind, { body: string; fin: string }> = {
  small: { body: '#7FB3E8', fin: '#4F8CC9' },
  medium: { body: '#5BA66B', fin: '#3B7D4B' },
  big: { body: '#E8963C', fin: '#C2701C' },
  golden: { body: '#F5C518', fin: '#D9A400' },
};
const FISH_SCALE: Record<FishKind, number> = { small: 0.8, medium: 1, big: 1.25, golden: 1.15 };

function Fish({ kind }: { kind: FishKind }) {
  const c = FISH_COLORS[kind];
  return (
    <g transform={`scale(${FISH_SCALE[kind]})`}>
      {kind === 'golden' && <circle r="20" fill="#FFF3B0" opacity="0.55" className="fd-glow" />}
      <polygon points="-12,0 -22,-8 -22,8" fill={c.fin} />
      <ellipse rx="14" ry="8" fill={c.body} />
      <path d="M-2,-8 Q4,-14 8,-7" fill={c.fin} />
      <circle cx="7" cy="-2" r="2" fill="#fff" />
      <circle cx="7.6" cy="-2" r="1" fill="#1b2a3a" />
    </g>
  );
}

function Fisher({ x, color, initial, flip }: { x: number; color: string; initial: string; flip?: boolean }) {
  return (
    <g transform={`translate(${x},0)`}>
      <rect x="-9" y="78" width="18" height="22" rx="5" fill={color} />
      <circle cx="0" cy="68" r="10" fill="#FFD9B3" />
      <text x="0" y="72" textAnchor="middle" fontSize="11" fontWeight="700" fill="#5b3b1a">
        {initial}
      </text>
      <rect x={flip ? -14 : -6} y="60" width="20" height="5" rx="2.5" fill={color} />
    </g>
  );
}

interface Props {
  phase: ScenePhase;
  fishKind: FishKind;
  roundKey: number;
  myInitial: string;
  oppInitial: string;
  myScore: number;
  oppScore: number;
  ariaLabel: string;
}

export default function FishingScene({
  phase, fishKind, roundKey, myInitial, oppInitial, myScore, oppScore, ariaLabel,
}: Props) {
  const tangled = phase === 'tangled';
  return (
    <svg viewBox="0 0 360 190" role="img" aria-label={ariaLabel} className="w-full rounded-2xl overflow-hidden select-none">
      <style>{`
        .fd-wave{animation:fd-wave 4s linear infinite}
        .fd-swim{animation:fd-swim 2.6s ease-in-out infinite}
        .fd-bob{animation:fd-bob 1.4s ease-in-out infinite}
        .fd-glow{animation:fd-glow 1.2s ease-in-out infinite}
        .fd-up-me{animation:fd-up-me .9s cubic-bezier(.3,.7,.3,1) forwards}
        .fd-up-opp{animation:fd-up-opp .9s cubic-bezier(.3,.7,.3,1) forwards}
        .fd-gone{animation:fd-gone 1s ease-in forwards}
        .fd-shake{animation:fd-shake .25s linear 4}
        .fd-miss{animation:fd-miss .5s ease-out forwards}
        .fd-box{transform-box:fill-box;transform-origin:center}
        @keyframes fd-wave{from{transform:translateX(0)}to{transform:translateX(-60px)}}
        @keyframes fd-swim{0%,100%{transform:translate(-34px,0)}50%{transform:translate(34px,5px)}}
        @keyframes fd-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(2px)}}
        @keyframes fd-glow{0%,100%{opacity:.35}50%{opacity:.8}}
        @keyframes fd-up-me{0%{transform:translate(0,0) scale(.7)}45%{transform:translate(-62px,-84px) scale(1) rotate(-25deg)}100%{transform:translate(-96px,-66px) scale(1.05) rotate(0)}}
        @keyframes fd-up-opp{0%{transform:translate(0,0) scale(.7)}45%{transform:translate(62px,-84px) scale(1) rotate(25deg)}100%{transform:translate(96px,-66px) scale(1.05) rotate(0)}}
        @keyframes fd-gone{0%{opacity:1;transform:translate(0,0)}100%{opacity:0;transform:translate(80px,8px)}}
        @keyframes fd-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
        @keyframes fd-miss{0%{opacity:0;transform:scale(.4)}60%{opacity:1;transform:scale(1.25)}100%{opacity:.9;transform:scale(1)}}
      `}</style>
      <defs>
        <linearGradient id="fd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#BFE3FF" />
          <stop offset="1" stopColor="#EAF6FF" />
        </linearGradient>
        <linearGradient id="fd-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4BA3E0" />
          <stop offset="1" stopColor="#2A6FB0" />
        </linearGradient>
        <clipPath id="fd-clip"><rect x="0" y="108" width="360" height="82" /></clipPath>
      </defs>

      <rect width="360" height="112" fill="url(#fd-sky)" />
      <circle cx="180" cy="28" r="14" fill="#FFE27A" opacity="0.9" />
      <rect y="108" width="360" height="82" fill="url(#fd-water)" />
      <g clipPath="url(#fd-clip)" opacity="0.35">
        <g className="fd-wave">
          {Array.from({ length: 10 }).map((_, i) => (
            <path key={i} d={`M${i * 60 - 30},126 q15,-8 30,0 t30,0`} stroke="#fff" strokeWidth="2" fill="none" />
          ))}
          {Array.from({ length: 10 }).map((_, i) => (
            <path key={`b${i}`} d={`M${i * 60},152 q15,-8 30,0 t30,0`} stroke="#fff" strokeWidth="2" fill="none" />
          ))}
        </g>
      </g>

      {/* iskeleler */}
      <rect x="0" y="100" width="92" height="9" fill="#9C6B3A" />
      <rect x="14" y="108" width="6" height="40" fill="#7B5129" />
      <rect x="66" y="108" width="6" height="40" fill="#7B5129" />
      <rect x="268" y="100" width="92" height="9" fill="#9C6B3A" />
      <rect x="288" y="108" width="6" height="40" fill="#7B5129" />
      <rect x="340" y="108" width="6" height="40" fill="#7B5129" />

      <Fisher x={48} color="#2F7BEA" initial={myInitial} />
      <Fisher x={312} color="#E8832E" initial={oppInitial} flip />

      {/* oltalar */}
      <line x1="58" y1="84" x2="124" y2="40" stroke="#5b3b1a" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="302" y1="84" x2="236" y2="40" stroke="#5b3b1a" strokeWidth="2.5" strokeLinecap="round" />
      {tangled ? (
        <g className="fd-box fd-shake" key={`t${roundKey}`}>
          <path d="M124,40 L136,70 L120,86 L142,104 L128,120 L150,126" stroke="#444" strokeWidth="1.4" fill="none" />
        </g>
      ) : (
        <line x1="124" y1="40" x2="150" y2="124" stroke="#444" strokeWidth="1.2" />
      )}
      <line x1="236" y1="40" x2="210" y2="124" stroke="#444" strokeWidth="1.2" />
      <g className="fd-bob">
        <circle cx="150" cy="126" r="4.5" fill="#E24B4A" stroke="#fff" strokeWidth="1.5" />
        <circle cx="210" cy="126" r="4.5" fill="#E24B4A" stroke="#fff" strokeWidth="1.5" />
      </g>

      {/* balık: tur boyunca ortada yüzer; tutulunca yakalayanın iskelesine çıkar */}
      <g key={`${roundKey}-${phase}`}>
        {(phase === 'idle' || phase === 'tangled') && (
          <g transform="translate(180,146)">
            <g className="fd-swim fd-box"><Fish kind={fishKind} /></g>
          </g>
        )}
        {phase === 'me-catch' && (
          <g transform="translate(150,128)"><g className="fd-up-me fd-box"><Fish kind={fishKind} /></g></g>
        )}
        {phase === 'opp-catch' && (
          <g transform="translate(210,128)"><g className="fd-up-opp fd-box"><Fish kind={fishKind} /></g></g>
        )}
        {phase === 'gone' && (
          <g transform="translate(180,146)"><g className="fd-gone fd-box"><Fish kind={fishKind} /></g></g>
        )}
        {phase === 'opp-catch' && (
          <text x="48" y="52" className="fd-miss fd-box" textAnchor="middle" fontSize="22">💨</text>
        )}
        {phase === 'me-catch' && (
          <text x="312" y="52" className="fd-miss fd-box" textAnchor="middle" fontSize="22">💨</text>
        )}
      </g>

      {/* sepet / skor */}
      <g>
        <rect x="6" y="150" width="46" height="26" rx="8" fill="#fff" opacity="0.9" />
        <text x="29" y="168" textAnchor="middle" fontSize="15" fontWeight="700" fill="#2F7BEA">🧺 {myScore}</text>
        <rect x="308" y="150" width="46" height="26" rx="8" fill="#fff" opacity="0.9" />
        <text x="331" y="168" textAnchor="middle" fontSize="15" fontWeight="700" fill="#E8832E">🧺 {oppScore}</text>
      </g>
    </svg>
  );
}
