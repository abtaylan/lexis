'use client';

// src/components/KidsSplash.tsx — lexiswords.com/cocuk açılış ekranı ("Uzay gecesi", 14 Aralık 2026).
//
// Yetişkin sitesindeki lacivert "AnimatedSplash" yerine /cocuk'a ilk girişte
// çocuklara özel bir açılış: koyu uzay zemini, yanıp sönen yıldızlar, halkalı
// gezegen, uçan roket, Lexo & Lexa'nın zıplayarak girişi ve 13 dilde "Merhaba"
// balonları. Ölçüler container-query birimleriyle (cqmin/cqw) verildi: aynı
// tasarım geniş masaüstünde de dar telefonda da orantılı kalır; balon yerleşimi
// dikey ekranda ayrı koordinatlara geçer. Metin dilden bağımsız (marka adı +
// selamlar), çünkü kök layout'ta LocaleProvider'ın dışında çalışıyor.
// İçerik DOM'da zaten var (SSR) — sadece kısa süre örtülüyor.
// prefers-reduced-motion açıksa hiç gösterilmez.

import { useEffect, useState } from 'react';

const ANIM_MS = 3400;
const FADE_MS = 450;

// [metin, x, y (geniş %), mx, my (dikey %), arka plan, yazı, gecikme sn, eğim derece]
const HELLOS: Array<[string, number, number, number, number, string, string, number, number]> = [
  ['Merhaba!', 5, 10, 6, 5, '#FFC83D', '#14286E', 0.25, -3],
  ['Hello!', 24, 22, 40, 15, '#FFFFFF', '#14286E', 0.4, 4],
  ['Hola!', 7, 40, 70, 24, '#FF8A3D', '#FFFFFF', 0.55, -4],
  ['Bonjour!', 17, 64, 4, 28, '#7BE0A6', '#14286E', 0.7, 3],
  ['Ciao!', 42, 7, 56, 6, '#FF8A3D', '#FFFFFF', 0.85, -2],
  ['Hallo!', 70, 9, 6, 86, '#FFC83D', '#14286E', 1.0, 4],
  ['こんにちは', 78, 26, 56, 76, '#FFFFFF', '#14286E', 1.1, -3],
  ['Привет!', 83, 47, 34, 92, '#7BE0A6', '#14286E', 1.2, 3],
  ['مرحبا', 75, 68, 4, 70, '#FFFFFF', '#14286E', 1.3, -4],
  ['你好!', 90, 36, 72, 38, '#FFC83D', '#14286E', 1.4, 4],
  ['안녕!', 10, 84, 70, 88, '#FF8A3D', '#FFFFFF', 1.5, -3],
  ['Olá!', 60, 85, 72, 64, '#7BE0A6', '#14286E', 1.6, 3],
  ['Hoi!', 35, 86, 2, 48, '#FFC83D', '#14286E', 1.7, -2],
];

// Sabit (rastgele olmayan) yıldız dağılımı — sunucu/istemci uyumsuzluğu olmasın.
const DOTS = Array.from({ length: 26 }, (_, i) => ({
  x: ((i * 37) % 97) + 1,
  y: ((i * 53) % 93) + 2,
  d: (i % 7) * 0.3,
}));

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

      {DOTS.map((s, i) => (
        <span key={i} className="ks-dot" style={{ left: `${s.x}%`, top: `${s.y}%`, animationDelay: `${s.d}s` }} />
      ))}
      <span className="ks-planet" />
      <span className="ks-moon" />
      <span className="ks-rocket" />

      {HELLOS.map((h, i) => (
        <span
          key={i}
          className="ks-pill"
          style={
            {
              '--x': `${h[1]}%`,
              '--y': `${h[2]}%`,
              '--mx': `${h[3]}%`,
              '--my': `${h[4]}%`,
              '--r': `${h[8]}deg`,
              background: h[5],
              color: h[6],
              animationDelay: `${h[7]}s`,
            } as React.CSSProperties
          }
        >
          {h[0]}
        </span>
      ))}

      <div className="ks-center">
        <div className="ks-masc">
          {/* eslint-disable-next-line @next/next/no-img-element -- açılış ekranı, optimizasyona gerek yok */}
          <img src="/mascots/lexo-merhaba.png" alt="" className="ks-lexo" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/mascots/lexa-mutlu.png" alt="" className="ks-lexa" />
        </div>
        <div className="ks-title">
          Lexis <b>Çocuk</b>
        </div>
        <div className="ks-bar">
          <i />
        </div>
      </div>

      <style jsx>{`
        .ks {
          position: fixed;
          inset: 0;
          z-index: 9999;
          overflow: hidden;
          container-type: size;
          background: linear-gradient(180deg, #0b1240, #1c2a86 70%, #3b2f9e);
          font-family: 'Baloo 2', 'Nunito', system-ui, sans-serif;
          opacity: 1;
          transition: opacity ${FADE_MS}ms ease;
        }
        .ks-fade {
          opacity: 0;
          pointer-events: none;
        }
        .ks-dot {
          position: absolute;
          width: 0.8cqmin;
          aspect-ratio: 1;
          border-radius: 50%;
          background: #fff;
          animation: ks-twinkle 2.2s ease-in-out infinite;
        }
        .ks-planet {
          position: absolute;
          right: 8%;
          top: 10%;
          width: 13cqmin;
          aspect-ratio: 1;
          border-radius: 50%;
          background: radial-gradient(circle at 35% 35%, #ffb36b, #ff8a3d 60%, #d9601c);
        }
        .ks-planet::after {
          content: '';
          position: absolute;
          left: -30%;
          right: -30%;
          top: 38%;
          height: 24%;
          border: 0.9cqmin solid #ffc83d;
          border-radius: 50%;
          transform: rotate(-18deg);
        }
        .ks-moon {
          position: absolute;
          left: 6%;
          top: 16%;
          width: 8cqmin;
          aspect-ratio: 1;
          border-radius: 50%;
          background: #fff3c4;
          box-shadow: inset -1.2cqmin -1cqmin 0 #e8d68a;
          animation: ks-floaty 5s ease-in-out infinite;
        }
        .ks-rocket {
          position: absolute;
          left: 46%;
          top: -12%;
          width: 5cqmin;
          height: 11cqmin;
          background: #fff;
          border-radius: 50% 50% 20% 20%;
          animation: ks-fly 3.2s ease-in 0.3s both;
        }
        .ks-rocket::before {
          content: '';
          position: absolute;
          left: 25%;
          top: 25%;
          width: 50%;
          aspect-ratio: 1;
          border-radius: 50%;
          background: #3f62f5;
        }
        .ks-rocket::after {
          content: '';
          position: absolute;
          left: 20%;
          right: 20%;
          top: 100%;
          height: 60%;
          background: linear-gradient(#ffc83d, #ff8a3d, transparent);
          border-radius: 0 0 50% 50%;
        }

        .ks-pill {
          position: absolute;
          left: var(--x);
          top: var(--y);
          padding: 1.1cqmin 2.4cqmin;
          border-radius: 999px;
          font-weight: 800;
          font-size: max(13px, 3.4cqmin);
          white-space: nowrap;
          box-shadow: 0 0.7cqmin 0 rgba(20, 40, 110, 0.22);
          transform: scale(0) rotate(var(--r));
          opacity: 0;
          animation: ks-pop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @container (aspect-ratio < 1) {
          .ks-pill {
            left: var(--mx);
            top: var(--my);
            font-size: max(13px, 4.6cqmin);
            padding: 1.4cqmin 3.2cqmin;
          }
        }

        .ks-center {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2cqmin;
        }
        .ks-masc {
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }
        .ks-lexo,
        .ks-lexa {
          width: min(34cqmin, 40cqw);
          height: auto;
          filter: drop-shadow(0 1.4cqmin 0 rgba(20, 40, 110, 0.18));
          opacity: 0;
        }
        .ks-lexa {
          margin-left: -2.5cqmin;
        }
        .ks-lexo {
          animation: ks-in-l 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) both, ks-bob 1.1s ease-in-out 0.9s infinite;
        }
        .ks-lexa {
          animation: ks-in-r 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) 0.15s both, ks-bob 1.1s ease-in-out 1.05s infinite;
        }
        .ks-title {
          font-size: min(12cqmin, 16cqw);
          font-weight: 800;
          line-height: 1;
          color: #fff;
          text-shadow: 0 0 3cqmin rgba(255, 200, 61, 0.55);
          opacity: 0;
          animation: ks-rise 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.6s forwards;
        }
        .ks-title b {
          color: #ffc83d;
        }
        .ks-bar {
          width: min(40cqmin, 62cqw);
          height: 1.8cqmin;
          border-radius: 99px;
          background: rgba(255, 255, 255, 0.18);
          overflow: hidden;
          margin-top: 1cqmin;
          opacity: 0;
          animation: ks-rise 0.5s ease 0.9s forwards;
        }
        .ks-bar i {
          display: block;
          height: 100%;
          width: 0;
          border-radius: 99px;
          background: linear-gradient(90deg, #7be0a6, #ffc83d, #ff8a3d);
          animation: ks-fill ${ANIM_MS - 1000}ms ease-out 0.9s forwards;
        }

        @keyframes ks-pop { to { transform: scale(1) rotate(var(--r)); opacity: 1; } }
        @keyframes ks-in-l { from { transform: translateX(-70cqw) rotate(-20deg); opacity: 1; } to { transform: none; opacity: 1; } }
        @keyframes ks-in-r { from { transform: translateX(70cqw) rotate(20deg); opacity: 1; } to { transform: none; opacity: 1; } }
        @keyframes ks-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2.2cqmin); } }
        @keyframes ks-rise { from { opacity: 0; transform: translateY(3cqmin) scale(0.92); } to { opacity: 1; transform: none; } }
        @keyframes ks-fill { to { width: 100%; } }
        @keyframes ks-twinkle { 0%, 100% { opacity: 0.25; } 50% { opacity: 1; } }
        @keyframes ks-floaty { 0%, 100% { transform: translateY(0) rotate(-4deg); } 50% { transform: translateY(-2.5cqmin) rotate(4deg); } }
        @keyframes ks-fly {
          from { top: 112%; left: 30%; transform: rotate(25deg); }
          to { top: -22%; left: 70%; transform: rotate(25deg); }
        }
      `}</style>
    </div>
  );
}
