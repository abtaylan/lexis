'use client';

// src/components/KidsSplash.tsx — lexiswords.com/cocuk açılış ekranı (14 Aralık 2026).
//
// Yetişkin sitesindeki lacivert "AnimatedSplash" yerine /cocuk'a ilk girişte
// çocuklara özel bir açılış: gök mavisi zemin, güneş, Lexo & Lexa'nın
// zıplayarak girişi ve 13 dilde "Merhaba" balonları. Metin dilden bağımsız
// tutuldu (marka adı + selamlar) çünkü kök layout'ta LocaleProvider'ın dışında
// çalışıyor. İçerik DOM'da zaten var (SSR) — sadece kısa süre örtülüyor.
// prefers-reduced-motion açıksa hiç gösterilmez.

import { useEffect, useState } from 'react';

const ANIM_MS = 2900;
const FADE_MS = 450;

// 13 dil — balonlar sırayla pat diye açılır.
const HELLOS: Array<{ w: string; x: number; y: number; bg: string; fg: string; d: number }> = [
  { w: 'Merhaba!', x: 8, y: 14, bg: '#FFC83D', fg: '#14286E', d: 0.25 },
  { w: 'Hello!', x: 58, y: 24, bg: '#FFFFFF', fg: '#14286E', d: 0.4 },
  { w: 'Hola!', x: 84, y: 34, bg: '#FF8A3D', fg: '#FFFFFF', d: 0.55 },
  { w: 'Bonjour!', x: 3, y: 38, bg: '#7BE0A6', fg: '#14286E', d: 0.7 },
  { w: 'こんにちは', x: 76, y: 62, bg: '#FFFFFF', fg: '#14286E', d: 0.85 },
  { w: 'Hallo!', x: 10, y: 72, bg: '#FFC83D', fg: '#14286E', d: 1.0 },
  { w: 'Ciao!', x: 42, y: 6, bg: '#FF8A3D', fg: '#FFFFFF', d: 1.1 },
  { w: 'Привет!', x: 62, y: 80, bg: '#7BE0A6', fg: '#14286E', d: 1.2 },
  { w: 'مرحبا', x: 28, y: 82, bg: '#FFFFFF', fg: '#14286E', d: 1.3 },
  { w: '你好!', x: 90, y: 14, bg: '#FFC83D', fg: '#14286E', d: 1.4 },
  { w: '안녕!', x: 2, y: 82, bg: '#FF8A3D', fg: '#FFFFFF', d: 1.5 },
  { w: 'Olá!', x: 88, y: 84, bg: '#7BE0A6', fg: '#14286E', d: 1.6 },
  { w: 'Hoi!', x: 50, y: 90, bg: '#FFC83D', fg: '#14286E', d: 1.7 },
];

type Phase = 'visible' | 'fading' | 'done';

export function KidsSplash() {
  const [phase, setPhase] = useState<Phase>('visible');

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setPhase('done');
      return;
    }
    const f = setTimeout(() => setPhase('fading'), ANIM_MS);
    const d = setTimeout(() => setPhase('done'), ANIM_MS + FADE_MS);
    return () => {
      clearTimeout(f);
      clearTimeout(d);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div className={`ks${phase === 'fading' ? ' ks-fade' : ''}`} aria-hidden="true">
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&display=swap"
      />

      <span className="ks-sun" />
      <span className="ks-float ks-star">⭐</span>
      <span className="ks-float ks-rocket">🚀</span>
      <span className="ks-float ks-planet">🪐</span>
      <span className="ks-float ks-cloud">☁️</span>

      {HELLOS.map((h) => (
        <span
          key={h.w}
          className="ks-hello"
          style={{ left: `${h.x}%`, top: `${h.y}%`, background: h.bg, color: h.fg, animationDelay: `${h.d}s` }}
        >
          {h.w}
        </span>
      ))}

      <div className="ks-center">
        <div className="ks-mascots">
          {/* eslint-disable-next-line @next/next/no-img-element -- açılış ekranı, optimizasyona gerek yok */}
          <img src="/mascots/lexo-merhaba.png" alt="" className="ks-lexo" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/mascots/lexa-mutlu.png" alt="" className="ks-lexa" />
        </div>
        <div className="ks-title">
          Lexis <span>Çocuk</span>
        </div>
        <div className="ks-bar">
          <span className="ks-bar-fill" />
        </div>
      </div>

      <style jsx>{`
        .ks {
          position: fixed;
          inset: 0;
          z-index: 9999;
          overflow: hidden;
          background: linear-gradient(180deg, #3f62f5 0%, #5a7bff 70%, #7f9aff 100%);
          font-family: 'Baloo 2', 'Nunito', system-ui, sans-serif;
          opacity: 1;
          transition: opacity ${FADE_MS}ms ease;
        }
        .ks-fade {
          opacity: 0;
          pointer-events: none;
        }
        .ks-sun {
          position: absolute;
          right: 8%;
          top: 7%;
          width: 110px;
          height: 110px;
          border-radius: 50%;
          background: #ffc83d;
          box-shadow: 0 0 0 16px rgba(255, 200, 61, 0.25), 0 0 0 36px rgba(255, 200, 61, 0.12);
          animation: ks-pulse 1.6s ease-in-out infinite;
        }
        .ks-float {
          position: absolute;
          font-size: 40px;
          animation: ks-bob 2.2s ease-in-out infinite;
        }
        .ks-star { left: 6%; top: 22%; }
        .ks-rocket { left: 44%; top: 14%; animation-delay: 0.4s; }
        .ks-planet { left: 20%; bottom: 14%; animation-delay: 0.8s; }
        .ks-cloud { right: 16%; top: 48%; font-size: 52px; animation-delay: 1.1s; opacity: 0.9; }

        .ks-hello {
          position: absolute;
          padding: 8px 18px;
          border-radius: 999px;
          font-weight: 800;
          font-size: 20px;
          box-shadow: 0 5px 0 rgba(20, 40, 110, 0.25);
          transform: scale(0);
          animation: ks-pop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
          white-space: nowrap;
        }

        .ks-center {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
        }
        .ks-mascots {
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }
        .ks-lexo,
        .ks-lexa {
          width: min(38vw, 210px);
          height: auto;
          filter: drop-shadow(0 10px 0 rgba(20, 40, 110, 0.18));
        }
        .ks-lexo {
          animation: ks-in-left 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) both, ks-bounce 1s ease-in-out 0.9s infinite;
        }
        .ks-lexa {
          margin-left: -14px;
          animation: ks-in-right 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) 0.15s both, ks-bounce 1s ease-in-out 1.05s infinite;
        }
        .ks-title {
          font-size: clamp(40px, 9vw, 76px);
          font-weight: 800;
          color: #fff;
          line-height: 1;
          text-shadow: 0 5px 0 rgba(20, 40, 110, 0.3);
          animation: ks-rise 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.6s both;
        }
        .ks-title span {
          color: #ffc83d;
        }
        .ks-bar {
          width: min(60vw, 280px);
          height: 14px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.3);
          overflow: hidden;
          animation: ks-rise 0.6s ease 0.9s both;
        }
        .ks-bar-fill {
          display: block;
          height: 100%;
          width: 0;
          border-radius: 999px;
          background: linear-gradient(90deg, #ffc83d, #ff8a3d, #7be0a6);
          animation: ks-fill ${ANIM_MS - 900}ms ease-out 0.9s forwards;
        }

        @keyframes ks-pop { to { transform: scale(1) rotate(-3deg); } }
        @keyframes ks-in-left { from { transform: translateX(-60vw) rotate(-20deg); } to { transform: none; } }
        @keyframes ks-in-right { from { transform: translateX(60vw) rotate(20deg); } to { transform: none; } }
        @keyframes ks-bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
        @keyframes ks-rise { from { opacity: 0; transform: translateY(24px) scale(0.9); } to { opacity: 1; transform: none; } }
        @keyframes ks-fill { to { width: 100%; } }
        @keyframes ks-bob { 0%, 100% { transform: translateY(0) rotate(-6deg); } 50% { transform: translateY(-12px) rotate(6deg); } }
        @keyframes ks-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); } }

        @media (max-width: 640px) {
          .ks-hello { font-size: 15px; padding: 6px 12px; }
          .ks-sun { width: 76px; height: 76px; }
        }
      `}</style>
    </div>
  );
}
