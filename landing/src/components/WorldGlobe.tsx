'use client';

// WorldGlobe.tsx — yetişkin hero'nun canlı görseli (13 Aralık 2026): ülke sınırları çizili (isimsiz) şeffaf dünya;
// içinde ve çevresinde sistemimizin kelimeleri, oyunları, seviyeleri ve özellikleri yörüngede akar.
// Fare: dünya sürüklenir (atalet), imleç yaklaşınca çipler kaçıp büyür, üstüne gelen kelime 13 dilde "çevrilir",
// tıklayınca kart açılır (kelime/oyun/seviye) ya da özellik bölümüne gidilir. Şehirler arası ışık yayları globalliği gösterir.
// prefers-reduced-motion: otomatik dönüş/akış yok, yalnızca etkileşimde yeniden çizilir. Mobilde daha az çip.
import { useEffect, useRef } from 'react';
import { GLOBE_LANGS, GLOBE_WORDS } from '@/lib/globeWords';
import { WORLD_BORDERS } from '@/lib/worldBorders';

interface Props {
  selected: number | null;
  onSelect: (concept: number, tag?: string) => void;
  onFeature: (index: number) => void;
  label: string;
  uiLang: number;
  games: string[];
  features: string[];
}

type Kind = 'word' | 'game' | 'level' | 'feature';
interface Chip { v0: [number, number, number]; ax: [number, number, number]; spd: number; ph: number; rho: number; c: number; kind: Kind; off: number; tag: string; idx: number }
interface Rect { x: number; y: number; w: number; h: number; z: number; chip: Chip }

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const FONT = "'IBM Plex Sans','Noto Sans','Noto Sans CJK JP',system-ui,sans-serif";
const NC = GLOBE_WORDS.length;
const CITIES: [number, number][] = [[41, 29], [51.5, -0.1], [35.7, 139.7], [40.7, -74], [-23.5, -46.6], [30, 31.2], [37.6, 127], [52.5, 13.4], [-33.9, 151.2], [19.4, -99.1]];
const ARCS: [number, number][] = [[0, 1], [0, 2], [1, 3], [3, 4], [0, 5], [2, 6], [7, 9], [8, 2], [4, 7]];

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const ll = (lat: number, lon: number): [number, number, number] => {
  const p = (lat * Math.PI) / 180, l = (lon * Math.PI) / 180;
  return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)];
};
function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function WorldGlobe({ selected, onSelect, onFeature, label, uiLang, games, features }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);
  const selRef = useRef<number | null>(selected);
  const gamesRef = useRef(games);
  const featRef = useRef(features);
  const cbRef = useRef(onSelect);
  const fbRef = useRef(onFeature);
  const redraw = useRef<() => void>(() => {});
  const rectsRef = useRef<Rect[]>([]);

  useEffect(() => {
    selRef.current = selected;
    gamesRef.current = games;
    featRef.current = features;
    cbRef.current = onSelect;
    fbRef.current = onFeature;
  });

  useEffect(() => {
    const canvas = cvs.current!;
    const box = wrap.current!;
    const ctx = canvas.getContext('2d')!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.matchMedia('(max-width: 640px)').matches;
    const COUNT = small ? 30 : 52;
    const rand = rng(1337);

    const chips: Chip[] = [];
    for (let i = 0; i < COUNT; i++) {
      const th = Math.acos(2 * rand() - 1), ph = rand() * Math.PI * 2;
      const v0: [number, number, number] = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
      let a: [number, number, number] = [rand() - 0.5, rand() - 0.5, rand() - 0.5];
      const d = a[0] * v0[0] + a[1] * v0[1] + a[2] * v0[2];
      a = [a[0] - d * v0[0], a[1] - d * v0[1], a[2] - d * v0[2]];
      const n = Math.hypot(a[0], a[1], a[2]) || 1;
      a = [a[0] / n, a[1] / n, a[2] / n];
      const r = (i * 7 + 3) % 13;
      const kind: Kind = r < 2 ? 'game' : r === 2 ? 'level' : r === 3 || r === 4 ? 'feature' : 'word';
      chips.push({
        v0, ax: a, spd: (0.05 + rand() * 0.09) * (rand() < 0.5 ? -1 : 1), ph: rand() * Math.PI * 2,
        rho: 0.3 + rand() * 0.9, c: (i * 5) % NC, kind, off: (i * 3) % GLOBE_LANGS.length,
        tag: kind === 'level' ? LEVELS[i % 6] : '', idx: kind === 'game' ? i % 6 : kind === 'feature' ? i % 8 : 0,
      });
    }

    let W = 0, H = 0;
    const mouse = { x: 0, y: 0, in: false, nx: 0, ny: 0 };
    let yaw = 0.5, pitch = 0.35, vyaw = 0, dragging = false, lastX = 0;
    let hover: Chip | null = null, hoverSince = 0, visible = true, raf = 0;

    const resize = () => {
      const b = box.getBoundingClientRect();
      W = b.width; H = b.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const frame = (now: number) => {
      const t = reduced ? 0 : now / 1000;
      if (!dragging) {
        yaw += reduced ? 0 : 0.0016 + vyaw;
        vyaw *= 0.95;
      }
      const targetPitch = 0.3 + mouse.ny * 0.25;
      pitch += (targetPitch - pitch) * (reduced ? 1 : 0.06);
      const cyaw = Math.cos(yaw), syaw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const R = Math.min(W, H) * 0.4;
      const cx = W / 2, cy = H / 2;
      const rot = (x: number, y: number, z: number): [number, number, number] => {
        const x1 = x * cyaw + z * syaw, z1 = -x * syaw + z * cyaw;
        return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
      };
      const sel = selRef.current;
      ctx.clearRect(0, 0, W, H);

      // atmosfer
      const glow = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.35);
      glow.addColorStop(0, 'rgba(76,111,255,0.28)');
      glow.addColorStop(1, 'rgba(76,111,255,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.35, 0, Math.PI * 2); ctx.fill();

      // çipleri hesapla
      const items = chips.map((c) => {
        const th = c.ph + t * c.spd * 6;
        const cs = Math.cos(th), sn = Math.sin(th);
        const cr: [number, number, number] = [c.ax[1] * c.v0[2] - c.ax[2] * c.v0[1], c.ax[2] * c.v0[0] - c.ax[0] * c.v0[2], c.ax[0] * c.v0[1] - c.ax[1] * c.v0[0]];
        const x = (c.v0[0] * cs + cr[0] * sn) * c.rho, y = (c.v0[1] * cs + cr[1] * sn) * c.rho, z = (c.v0[2] * cs + cr[2] * sn) * c.rho;
        const [rx, ry, rz] = rot(x, y, z);
        return { c, x: cx + rx * R, y: cy - ry * R, z: rz };
      });
      items.sort((a, b) => a.z - b.z);

      const drawChips = (list: typeof items, rects: Rect[], sink: { hover: Chip | null }, lines: { x: number; y: number }[]) => {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const { c, x, y, z } of list) {
          const depth = (z + 1.2) / 2.4;
          let sc = 0.78 + depth * 0.4;
          let px = x, py = y;
          const isSel = sel !== null && c.kind === 'word' && c.c === sel;
          if (mouse.in && !reduced) {
            const dx = px - mouse.x, dy = py - mouse.y, d = Math.hypot(dx, dy) || 1;
            if (d < 110) { const n = 1 - d / 110; px += (dx / d) * n * n * 24; py += (dy / d) * n * n * 24; sc *= 1 + n * 0.5; }
          }
          if (isSel) sc *= 1.12;
          const isH = hover === c;
          let li = (c.off + Math.floor(t / 3.6)) % GLOBE_LANGS.length;
          if (isH && !reduced) li = (c.off + Math.floor((now - hoverSince) / 420)) % GLOBE_LANGS.length;
          const text = c.kind === 'word' ? GLOBE_WORDS[c.c][reduced ? c.off : li] : c.kind === 'game' ? gamesRef.current[c.idx] ?? '' : c.kind === 'feature' ? featRef.current[c.idx] ?? '' : c.tag;
          ctx.font = `500 ${Math.max(9, 13 * sc)}px ${FONT}`;
          const pad = 10 * sc, tw = ctx.measureText(text).width, dot = c.kind === 'word' ? 10 * sc : 0;
          const w = tw + pad * 2 + dot, h = 26 * sc, x0 = px - w / 2, y0 = py - h / 2;
          const hw = w * 0.55, hh = 14 * sc;
          rects.push({ x: x - hw, y: y - hh, w: hw * 2, h: hh * 2, z, chip: c });
          if (mouse.in && mouse.x >= x - hw && mouse.x <= x + hw && mouse.y >= y - hh && mouse.y <= y + hh) sink.hover = c;
          let al = 0.35 + depth * 0.65;
          if (sel !== null && !isSel) al *= 0.4;
          ctx.globalAlpha = al;
          if (isSel || isH) { ctx.shadowColor = '#6d8cff'; ctx.shadowBlur = 16; }
          rr(ctx, x0, y0, w, h, h / 2);
          if (c.kind === 'game') { ctx.fillStyle = '#4c6fff'; ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; }
          else if (c.kind === 'level') { ctx.fillStyle = '#FFC83D'; ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#14286E'; }
          else if (c.kind === 'feature') { ctx.fillStyle = '#7b5cfa'; ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; }
          else {
            ctx.fillStyle = isH || isSel ? 'rgba(30,44,98,0.96)' : 'rgba(18,27,61,0.88)';
            ctx.fill(); ctx.shadowBlur = 0;
            ctx.lineWidth = isH || isSel ? 1.4 : 1;
            ctx.strokeStyle = GLOBE_LANGS[li].color;
            ctx.globalAlpha = al * (isH || isSel ? 1 : 0.7);
            ctx.stroke(); ctx.globalAlpha = al;
            ctx.beginPath(); ctx.arc(x0 + pad * 0.9, py, 2.6 * sc, 0, Math.PI * 2); ctx.fillStyle = GLOBE_LANGS[li].color; ctx.fill();
            ctx.fillStyle = '#fff';
          }
          ctx.fillText(text, px + dot / 2, py + 0.5);
          ctx.shadowBlur = 0;
          if (isH && c.kind === 'word') {
            ctx.font = `500 ${Math.max(9, 10.5 * sc)}px ${FONT}`;
            ctx.fillStyle = 'rgba(255,255,255,0.8)';
            ctx.fillText(GLOBE_LANGS[li].name, px, y0 + h + 9 * sc);
          }
          if (isSel) lines.push({ x: px, y: py });
        }
        ctx.globalAlpha = 1;
      };

      const rects: Rect[] = [];
      const sink: { hover: Chip | null } = { hover: null };
      const lines: { x: number; y: number }[] = [];
      const back = items.filter((i) => i.z < 0), front = items.filter((i) => i.z >= 0);
      drawChips(back, rects, sink, lines);

      // küre gövdesi
      const body = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
      body.addColorStop(0, 'rgba(76,111,255,0.16)');
      body.addColorStop(1, 'rgba(123,92,250,0.10)');
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(140,170,255,0.45)';
      ctx.stroke();

      // ülke sınırları: ön yüz parlak, arka yüz soluk
      const fp = new Path2D(), bp = new Path2D();
      for (const line of WORLD_BORDERS) {
        let prevFront: boolean | null = null, px = 0, py = 0;
        for (let i = 0; i < line.length; i += 2) {
          const [vx, vy, vz] = ll(line[i + 1], line[i]);
          const [rx, ry, rz] = rot(vx, vy, vz);
          const x = cx + rx * R, y = cy - ry * R, f = rz >= 0;
          if (i > 0) {
            const path = f && prevFront ? fp : !f && !prevFront ? bp : null;
            if (path) { path.moveTo(px, py); path.lineTo(x, y); }
          }
          px = x; py = y; prevFront = f;
        }
      }
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = 'rgba(120,150,255,0.14)';
      ctx.stroke(bp);
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = 'rgba(165,190,255,0.62)';
      ctx.stroke(fp);

      // şehirler arası ışık yayları
      ARCS.forEach(([a, b], k) => {
        const A = ll(CITIES[a][0], CITIES[a][1]), B = ll(CITIES[b][0], CITIES[b][1]);
        const dot = Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]));
        const om = Math.acos(dot), so = Math.sin(om) || 1;
        const lift = 0.12 + om * 0.1;
        const pts: { x: number; y: number; f: boolean }[] = [];
        for (let s = 0; s <= 28; s++) {
          const u = s / 28;
          const w1 = Math.sin((1 - u) * om) / so, w2 = Math.sin(u * om) / so;
          const k2 = 1 + Math.sin(u * Math.PI) * lift;
          const [rx, ry, rz] = rot((A[0] * w1 + B[0] * w2) * k2, (A[1] * w1 + B[1] * w2) * k2, (A[2] * w1 + B[2] * w2) * k2);
          pts.push({ x: cx + rx * R, y: cy - ry * R, f: rz > -0.05 });
        }
        ctx.beginPath();
        pts.forEach((p, i) => { if (p.f && i && pts[i - 1].f) { ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(p.x, p.y); } });
        ctx.strokeStyle = 'rgba(143,123,255,0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
        const head = pts[Math.floor(((t * 0.22 + k * 0.173) % 1) * 28)];
        if (head && head.f) {
          ctx.beginPath(); ctx.arc(head.x, head.y, 2.4, 0, Math.PI * 2);
          ctx.fillStyle = '#FFC83D'; ctx.shadowColor = '#FFC83D'; ctx.shadowBlur = 10; ctx.fill(); ctx.shadowBlur = 0;
        }
      });
      CITIES.forEach(([la, lo]) => {
        const [vx, vy, vz] = ll(la, lo);
        const [rx, ry, rz] = rot(vx, vy, vz);
        if (rz > 0) { ctx.beginPath(); ctx.arc(cx + rx * R, cy - ry * R, 2, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); }
      });

      drawChips(front, rects, sink, lines);

      if (lines.length > 1) {
        ctx.beginPath();
        lines.forEach((l, i) => (i === 0 ? ctx.moveTo(l.x, l.y) : ctx.lineTo(l.x, l.y)));
        ctx.closePath();
        ctx.strokeStyle = 'rgba(143,123,255,0.55)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      rectsRef.current = rects;
      if (sink.hover !== hover) {
        hover = sink.hover;
        hoverSince = now;
        canvas.style.cursor = hover ? 'pointer' : dragging ? 'grabbing' : 'grab';
      }
    };

    const loop = (now: number) => { if (visible) frame(now); raf = requestAnimationFrame(loop); };
    redraw.current = () => frame(performance.now());

    const pos = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; mouse.in = true;
      mouse.nx = (mouse.x / b.width - 0.5) * 2; mouse.ny = (mouse.y / b.height - 0.5) * 2;
    };
    let moved = 0;
    const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; moved = 0; vyaw = 0; };
    const onMove = (e: PointerEvent) => {
      pos(e);
      if (dragging) {
        const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
        yaw += dx * 0.006; vyaw = dx * 0.0016;
        if (moved > 4) canvas.style.cursor = 'grabbing';
      }
      if (reduced) redraw.current();
    };
    const onUp = () => { dragging = false; };
    const onLeave = () => { mouse.in = false; mouse.nx = 0; mouse.ny = 0; dragging = false; if (reduced) redraw.current(); };
    const onClick = (e: MouseEvent) => {
      if (moved > 4) return;
      const b = canvas.getBoundingClientRect();
      const x = e.clientX - b.left, y = e.clientY - b.top;
      const hits = rectsRef.current.filter((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
      if (!hits.length) return;
      hits.sort((a, b2) => b2.z - a.z);
      const c = hits[0].chip;
      if (c.kind === 'feature') { fbRef.current(c.idx); return; }
      const tag = c.kind === 'game' ? gamesRef.current[c.idx] : c.kind === 'level' ? c.tag : undefined;
      cbRef.current(c.c, tag);
      if (reduced) redraw.current();
    };

    const ro = new ResizeObserver(() => { resize(); redraw.current(); });
    ro.observe(box);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 });
    io.observe(box);
    resize();
    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('click', onClick);
    if (reduced) redraw.current(); else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
    };
  }, []);

  useEffect(() => { redraw.current(); }, [selected]);

  return (
    <div ref={wrap} className="absolute inset-0">
      <canvas ref={cvs} role="img" aria-label={label} className="block touch-pan-y" />
      <ul className="sr-only">
        {GLOBE_WORDS.map((w, i) => (
          <li key={i}><button type="button" onClick={() => onSelect(i)}>{w[uiLang]}</button></li>
        ))}
      </ul>
    </div>
  );
}
