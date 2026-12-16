'use client';

// SpaceBackdrop.tsx — "Lexo & Lexa ile tanış" bölümünün iki yanındaki boşluğa yerleşen şeffaf gezegenler,
// Güneş, Ay ve yıldızlar (16 Aralık 2026). Hero küresiyle aynı mantık: yarı saydam gövde, ince çizgi, dış parıltı.
// Tek canvas, pointer-events yok; görünür değilken durur; prefers-reduced-motion: tek kare çizer.
import { useEffect, useRef } from 'react';

interface Body { id: string; x: number; y: number; r: number; c: [number, number, number]; kind: 'sun' | 'moon' | 'gas' | 'rock' | 'ring'; bands?: number; tilt?: number; ph: number }

const BODIES: Body[] = [
  { id: 'sun', x: 0.045, y: 0.27, r: 0.072, c: [255, 176, 60], kind: 'sun', ph: 0 },
  { id: 'mercury', x: 0.195, y: 0.12, r: 0.011, c: [190, 184, 172], kind: 'rock', ph: 1 },
  { id: 'venus', x: 0.14, y: 0.57, r: 0.027, c: [236, 196, 120], kind: 'rock', bands: 3, ph: 2 },
  { id: 'moon', x: 0.075, y: 0.81, r: 0.02, c: [214, 220, 236], kind: 'moon', ph: 3 },
  { id: 'mars', x: 0.205, y: 0.79, r: 0.016, c: [232, 105, 78], kind: 'rock', ph: 4 },
  { id: 'neptune', x: 0.815, y: 0.13, r: 0.019, c: [96, 128, 255], kind: 'gas', bands: 3, ph: 5 },
  { id: 'jupiter', x: 0.935, y: 0.3, r: 0.058, c: [226, 170, 120], kind: 'gas', bands: 7, ph: 6 },
  { id: 'saturn', x: 0.865, y: 0.62, r: 0.032, c: [236, 214, 150], kind: 'ring', bands: 4, tilt: -0.36, ph: 7 },
  { id: 'uranus', x: 0.955, y: 0.83, r: 0.02, c: [140, 228, 234], kind: 'gas', bands: 2, ph: 8 },
];

function rng(seed: number) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

export function SpaceBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    const host = cv.parentElement as HTMLElement;
    const rnd = rng(20261216);
    const stars = Array.from({ length: 170 }, () => ({ x: rnd(), y: rnd(), r: 0.3 + rnd() * 1.1, a: 0.25 + rnd() * 0.6, f: 0.6 + rnd() * 1.8, p: rnd() * 6.28 }));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, raf = 0, visible = true, alive = true;

    const size = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      W = host.clientWidth; H = host.clientHeight;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      if (reduce) draw(0);
    };

    const rgba = (c: [number, number, number], a: number, k = 1) => `rgba(${Math.min(255, c[0] * k) | 0},${Math.min(255, c[1] * k) | 0},${Math.min(255, c[2] * k) | 0},${a})`;

    const drawBody = (b: Body, t: number, mob: boolean) => {
      const R = Math.max(7, b.r * W * (mob ? 0.8 : 1));
      const x = b.x * W + Math.sin(t * 0.00018 + b.ph) * R * 0.18;
      const y = b.y * H + Math.cos(t * 0.00022 + b.ph * 1.7) * R * 0.25;
      const A = mob ? 0.5 : 1;
      ctx.save();
      ctx.globalAlpha = A;
      // dış parıltı
      const glow = ctx.createRadialGradient(x, y, R * 0.9, x, y, R * (b.kind === 'sun' ? 2.6 : 1.7));
      glow.addColorStop(0, rgba(b.c, b.kind === 'sun' ? 0.34 : 0.22));
      glow.addColorStop(1, rgba(b.c, 0));
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, y, R * (b.kind === 'sun' ? 2.6 : 1.7), 0, 6.283); ctx.fill();

      // Satürn halkası arka yarı
      const tilt = b.tilt ?? 0;
      const ring = (front: boolean) => {
        ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
        for (const [k, w, al] of [[1.55, 1.6, 0.5], [1.9, 2.4, 0.38], [2.2, 1, 0.28]] as const) {
          ctx.beginPath();
          ctx.ellipse(0, 0, R * k, R * k * 0.3, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
          ctx.strokeStyle = rgba(b.c, al, 1.1); ctx.lineWidth = w; ctx.stroke();
        }
        ctx.restore();
      };
      if (b.kind === 'ring') ring(false);

      // gövde (yarı saydam)
      const g = ctx.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R);
      g.addColorStop(0, rgba(b.c, b.kind === 'sun' ? 0.7 : 0.34, 1.15));
      g.addColorStop(1, rgba(b.c, b.kind === 'sun' ? 0.32 : 0.1));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, R, 0, 6.283); ctx.fill();

      // yüzey çizgileri (kuşaklar / enlemler) gövdeye kırpılı
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, R, 0, 6.283); ctx.clip();
      if (b.bands) {
        for (let i = 1; i <= b.bands; i++) {
          const yy = y - R + (2 * R * i) / (b.bands + 1);
          const dy = (yy - y) / R;
          const w = Math.sqrt(Math.max(0, 1 - dy * dy)) * R;
          ctx.beginPath(); ctx.ellipse(x, yy, w, w * 0.16, 0, 0, 6.283);
          ctx.strokeStyle = rgba(b.c, 0.26, 1.2); ctx.lineWidth = b.kind === 'gas' && b.r > 0.04 ? 1.8 : 1; ctx.stroke();
        }
      }
      if (b.kind === 'moon') {
        for (const [cx, cy, cr] of [[-0.35, -0.2, 0.22], [0.25, 0.3, 0.17], [0.3, -0.38, 0.1], [-0.2, 0.42, 0.09]]) {
          ctx.beginPath(); ctx.arc(x + cx * R, y + cy * R, cr * R, 0, 6.283);
          ctx.strokeStyle = rgba(b.c, 0.3); ctx.lineWidth = 1; ctx.stroke();
        }
      }
      if (b.kind === 'sun') {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath(); ctx.arc(x, y, R * (0.45 + i * 0.2), 0, 6.283);
          ctx.strokeStyle = rgba(b.c, 0.16 - i * 0.03, 1.2); ctx.lineWidth = 1; ctx.stroke();
        }
      }
      ctx.restore();

      // dış çizgi
      ctx.beginPath(); ctx.arc(x, y, R, 0, 6.283);
      ctx.strokeStyle = rgba(b.c, b.kind === 'sun' ? 0.7 : 0.55, 1.25); ctx.lineWidth = 1.3; ctx.stroke();

      if (b.kind === 'ring') ring(true);
      ctx.restore();
    };

    function draw(t: number) {
      ctx!.clearRect(0, 0, W, H);
      const mob = W < 760;
      for (const s of stars) {
        const a = s.a * (reduce ? 1 : 0.65 + 0.35 * Math.sin(t * 0.001 * s.f + s.p));
        ctx!.fillStyle = `rgba(200,215,255,${a})`;
        ctx!.beginPath(); ctx!.arc(s.x * W, s.y * H, s.r, 0, 6.283); ctx!.fill();
      }
      for (const b of BODIES) drawBody(b, t, mob);
    }

    const loop = (t: number) => {
      if (!alive) return;
      if (visible) draw(t);
      raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(size); ro.observe(host);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
    io.observe(host);
    size();
    if (!reduce) raf = requestAnimationFrame(loop);
    return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
