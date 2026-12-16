'use client';

import { useEffect, useRef, useState } from 'react';
import { X, BookOpen, Gamepad2 } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { APP_URL } from '@/lib/config';
import { LEXO_LEXA_LANDING, LEXO_LEXA_STORY, LEXO_LEXA_YOUTUBE_URL } from '@/lib/lexoLexaStrings';
import { WORLD_BORDERS } from '@/lib/worldBorders';
import { STORY_TEXT, ROLE_TEXT, CTA_TEXT } from '@/lib/storyGlobeI18n';
import { STORY_GEO, STORY_GLOBE_UI, cityName, pickText, type StoryGeo } from '@/lib/storyGlobeData';

/**
 * "Lexo & Lexa ile tanış" — hikâye dünyası (16 Aralık 2026).
 * Hero'daki küre ile aynı görünüm; hikâyelerin geçtiği yerler işaretli. Bir noktaya dokununca
 * küre o bölgeye döner, rota çizilir ve yan panelde bölgenin 3B "adası" yükselir (hikâye, tarih, karakterler).
 * Canvas 2B; ek kütüphane yok. prefers-reduced-motion'a saygılı.
 */
const RAD = Math.PI / 180;

type Ring = { xs: number[]; ys: number[]; mnx: number; mxx: number; mny: number; mxy: number };
const RINGS: Ring[] = WORLD_BORDERS.map((a) => {
  const xs: number[] = [], ys: number[] = [];
  let mnx = 999, mxx = -999, mny = 999, mxy = -999;
  for (let i = 0; i < a.length; i += 2) {
    xs.push(a[i]); ys.push(a[i + 1]);
    mnx = Math.min(mnx, a[i]); mxx = Math.max(mxx, a[i]); mny = Math.min(mny, a[i + 1]); mxy = Math.max(mxy, a[i + 1]);
  }
  return { xs, ys, mnx, mxx, mny, mxy };
});

const hexA = (c: string, a: number) => {
  const n = parseInt(c.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};

function gcPts(a: [number, number], b: [number, number], n: number) {
  const v = (la: number, lo: number) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD)];
  const va = v(a[0], a[1]), vb = v(b[0], b[1]);
  const d = Math.acos(Math.max(-1, Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2])));
  if (d < 1e-4) return [[a[0], a[1], 0]];
  const out: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s1 = Math.sin((1 - t) * d) / Math.sin(d), s2 = Math.sin(t * d) / Math.sin(d);
    const x = s1 * va[0] + s2 * vb[0], y = s1 * va[1] + s2 * vb[1], z = s1 * va[2] + s2 * vb[2];
    out.push([Math.asin(z) / RAD, Math.atan2(y, x) / RAD, Math.sin(Math.PI * t) * d * 0.08]);
  }
  return out;
}

export function StoryGlobe() {
  const { locale } = useLocale();
  const ui = STORY_GLOBE_UI[locale] ?? STORY_GLOBE_UI.en;
  const s = LEXO_LEXA_LANDING[locale] ?? LEXO_LEXA_LANDING.en;
  const t = LEXO_LEXA_STORY[locale] ?? LEXO_LEXA_STORY.en;
  const title = (n: number) => (t as unknown as Record<string, string>)[`story${n}`] ?? '';

  const [sel, setSel] = useState<number | null>(null);
  const selRef = useRef<number | null>(null);
  const localeRef = useRef(locale);
  useEffect(() => { localeRef.current = locale; }, [locale]);
  const boxRef = useRef<HTMLDivElement>(null);
  const gRef = useRef<HTMLCanvasElement>(null);
  const dRef = useRef<HTMLCanvasElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const api = useRef<{ select: (n: number | null) => void } | null>(null);

  const choose = (n: number | null) => { setSel(n); selRef.current = n; api.current?.select(n); };

  useEffect(() => {
    const gc = gRef.current, dc = dRef.current, box = boxRef.current;
    if (!gc || !dc || !box) return;
    const gx = gc.getContext('2d')!, dx = dc.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let GW = 0, dpr = 1, DW = 0, DH = 0, dd = 1;
    let yaw = -30 * RAD, pitch = 22 * RAD, zoom = 1, tz = 1, vYaw = reduce ? 0 : 0.0022;
    let tYaw: number | null = null, tPitch = 0;
    let drag: { x: number; y: number; yaw: number; pitch: number } | null = null;
    let hover: number | null = null, moved = 0, raf = 0, alive = true, visible = true;
    // diorama
    let dioS: StoryGeo | null = null, dioRaf = 0, dioT0 = 0, dioAng = -0.6, dioDrag: { x: number; a: number } | null = null;
    let bx = { cla: 0, clo: 0, w: 1, h: 1, k: 1 };
    const qs = new Map<number, { x: number; y: number; z: number }>();

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = gc.getBoundingClientRect();
      GW = r.width; gc.width = Math.round(r.width * dpr); gc.height = Math.round(r.width * dpr);
    };
    const dsize = () => {
      dd = Math.min(window.devicePixelRatio || 1, 2);
      const r = dc.getBoundingClientRect();
      DW = r.width; DH = r.height; dc.width = Math.round(DW * dd); dc.height = Math.round(DH * dd);
    };
    const proj = (la: number, lo: number, R: number, h = 0) => {
      const p = la * RAD, l = lo * RAD - yaw;
      const x = Math.cos(p) * Math.sin(l), y = Math.sin(p), z = Math.cos(p) * Math.cos(l);
      const y2 = y * Math.cos(pitch) - z * Math.sin(pitch), z2 = y * Math.sin(pitch) + z * Math.cos(pitch);
      const k = 1 + h;
      return { x: GW / 2 + x * R * k, y: GW / 2 - y2 * R * k, z: z2 };
    };

    const drawGlobe = (time: number) => {
      const R = GW * 0.33 * zoom, cx = GW / 2, cy = GW / 2;
      gx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gx.clearRect(0, 0, GW, GW);
      let g = gx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.35);
      g.addColorStop(0, 'rgba(76,111,255,0.28)'); g.addColorStop(1, 'rgba(76,111,255,0)');
      gx.fillStyle = g; gx.beginPath(); gx.arc(cx, cy, R * 1.35, 0, 7); gx.fill();
      g = gx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
      g.addColorStop(0, 'rgba(76,111,255,0.16)'); g.addColorStop(1, 'rgba(123,92,250,0.10)');
      gx.fillStyle = g; gx.beginPath(); gx.arc(cx, cy, R, 0, 7); gx.fill();
      gx.lineWidth = 1.2; gx.strokeStyle = 'rgba(140,170,255,0.45)'; gx.stroke();
      const fp = new Path2D(), bp = new Path2D();
      for (const r of RINGS) {
        let pf: boolean | null = null, px = 0, py = 0;
        for (let i = 0; i < r.xs.length; i++) {
          const q = proj(r.ys[i], r.xs[i], R), f = q.z >= 0;
          if (i > 0) { const pa = f && pf ? fp : !f && !pf ? bp : null; if (pa) { pa.moveTo(px, py); pa.lineTo(q.x, q.y); } }
          px = q.x; py = q.y; pf = f;
        }
      }
      gx.lineWidth = 0.7; gx.strokeStyle = 'rgba(120,150,255,0.14)'; gx.stroke(bp);
      gx.lineWidth = 0.9; gx.strokeStyle = 'rgba(165,190,255,0.62)'; gx.stroke(fp);

      const cur = selRef.current, hi = cur ? STORY_GEO[cur - 1] : null;
      if (hi && hi.r.length > 1) {
        gx.lineWidth = 2; gx.strokeStyle = hexA(hi.c, 0.95); gx.shadowColor = hi.c; gx.shadowBlur = 10;
        gx.beginPath();
        let pen = false;
        for (let i = 0; i < hi.r.length - 1; i++) {
          const pts = gcPts([hi.r[i][1], hi.r[i][2]], [hi.r[i + 1][1], hi.r[i + 1][2]], 14);
          for (const p of pts) {
            const q = proj(p[0], p[1], R, p[2] || 0);
            if (q.z > 0.02) { if (pen) gx.lineTo(q.x, q.y); else gx.moveTo(q.x, q.y); pen = true; } else pen = false;
          }
          pen = false;
        }
        gx.stroke(); gx.shadowBlur = 0;
        for (const c of hi.r) { const q = proj(c[1], c[2], R); if (q.z > 0) { gx.fillStyle = '#fff'; gx.beginPath(); gx.arc(q.x, q.y, 2.6, 0, 7); gx.fill(); } }
      }
      for (const st of STORY_GEO) {
        const q = proj(st.pos[0], st.pos[1], R, st.fake ? 0.06 : 0);
        qs.set(st.n, q);
        if (q.z <= 0.05) continue;
        const on = cur === st.n, hv = hover === st.n;
        const pulse = reduce ? 0 : Math.sin(time / 500 + st.n) * 0.5 + 0.5;
        const base = on ? 9 : 6.5;
        gx.fillStyle = hexA(st.c, 0.18 + pulse * 0.18); gx.beginPath(); gx.arc(q.x, q.y, base + 6 + pulse * 7, 0, 7); gx.fill();
        gx.fillStyle = st.c; gx.shadowColor = st.c; gx.shadowBlur = 14; gx.beginPath();
        if (st.fake) { const r = base + 1; gx.moveTo(q.x, q.y - r); gx.lineTo(q.x + r, q.y); gx.lineTo(q.x, q.y + r); gx.lineTo(q.x - r, q.y); gx.closePath(); } else gx.arc(q.x, q.y, base, 0, 7);
        gx.fill(); gx.shadowBlur = 0;
        gx.lineWidth = on || hv ? 2.4 : 1.4; gx.strokeStyle = '#fff'; gx.stroke();
        gx.fillStyle = '#fff'; gx.font = '700 10px system-ui,sans-serif'; gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.fillText(String(st.n), q.x, q.y + 0.5);
      }
    };

    const loop = (time: number) => {
      if (!alive) return;
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (!drag) {
        if (tYaw !== null) {
          let dy = tYaw - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
          yaw += dy * 0.085; pitch += (tPitch - pitch) * 0.085;
          if (Math.abs(dy) < 0.002 && Math.abs(tPitch - pitch) < 0.002) tYaw = null;
        } else if (!selRef.current && !reduce) yaw += vYaw;
        else if (Math.abs(vYaw) > 1e-4) yaw += vYaw;
      }
      zoom += (tz - zoom) * 0.08;
      vYaw *= 0.97;
      if (Math.abs(vYaw) < 0.0008 && !selRef.current && !reduce && !drag && tYaw === null) vYaw = 0.0022;
      drawGlobe(time);
    };

    const ptr = (e: PointerEvent) => {
      const r = gc.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (GW / r.width), y: (e.clientY - r.top) * (GW / r.height), r };
    };
    const hit = (p: { x: number; y: number }) => {
      let best: number | null = null, bd = 20;
      qs.forEach((q, n) => { if (q.z <= 0.05) return; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = n; } });
      return best;
    };
    const onDown = (e: PointerEvent) => {
      gc.setPointerCapture(e.pointerId);
      const p = ptr(e); drag = { x: p.x, y: p.y, yaw, pitch }; moved = 0; tYaw = null; vYaw = 0;
    };
    const onMove = (e: PointerEvent) => {
      const p = ptr(e);
      if (drag) {
        const dX = p.x - drag.x, dY = p.y - drag.y; moved = Math.max(moved, Math.hypot(dX, dY));
        const k = 1 / (GW * 0.33 * zoom);
        yaw = drag.yaw - dX * k; pitch = Math.max(-1.2, Math.min(1.2, drag.pitch + dY * k)); vYaw = -(e.movementX || 0) * k * 0.6;
      } else {
        const h = hit(p); hover = h; gc.style.cursor = h ? 'pointer' : 'grab';
        const tip = tipRef.current;
        if (tip) {
          if (h) {
            const st = STORY_GEO[h - 1];
            const tt = (LEXO_LEXA_STORY[localeRef.current] ?? LEXO_LEXA_STORY.en) as unknown as Record<string, string>;
            tip.textContent = `${tt.storyWord} ${st.n} · ${tt[`story${st.n}`]}`;
            tip.style.left = `${Math.min(p.x * (p.r.width / GW) + 14, p.r.width - 230)}px`;
            tip.style.top = `${p.y * (p.r.height / GW) - 8}px`;
            tip.style.opacity = '1';
          } else tip.style.opacity = '0';
        }
      }
    };
    const onUp = (e: PointerEvent) => {
      const p = ptr(e);
      if (drag && moved < 6) { const h = hit(p); if (h) { setSel(h); selRef.current = h; selectInner(h); } }
      drag = null;
    };
    const onLeave = () => { hover = null; if (tipRef.current) tipRef.current.style.opacity = '0'; };
    gc.addEventListener('pointerdown', onDown); gc.addEventListener('pointermove', onMove);
    gc.addEventListener('pointerup', onUp); gc.addEventListener('pointerleave', onLeave);

    /* ---- diorama ---- */
    const mkBox = (st: StoryGeo) => {
      let mnla = 90, mxla = -90, mnlo = 180, mxlo = -180;
      for (const c of st.r) { mnla = Math.min(mnla, c[1]); mxla = Math.max(mxla, c[1]); mnlo = Math.min(mnlo, c[2]); mxlo = Math.max(mxlo, c[2]); }
      if (st.fake) { mnla = st.pos[0] - 8; mxla = st.pos[0] + 8; mnlo = st.pos[1] - 14; mxlo = st.pos[1] + 14; }
      const mla = (mnla + mxla) / 2, k = Math.cos(mla * RAD);
      let w = (mxlo - mnlo) * k, h = mxla - mnla;
      w = Math.max(w * 1.2, 6); h = Math.max(h * 1.2, 4.5);
      if (w > h) h = w; else w = h;
      bx = { cla: mla, clo: (mnlo + mxlo) / 2, w, h, k };
    };
    const bpl = (la: number, lo: number): [number, number] => [((lo - bx.clo) * bx.k) / bx.w * 200, (-(la - bx.cla) / bx.h) * 200];
    const tr3 = (x: number, y: number, z: number, ang: number): [number, number] => {
      const X = x * Math.cos(ang) - y * Math.sin(ang), Y = x * Math.sin(ang) + y * Math.cos(ang);
      const sc = Math.min(DW / 235, DH / 185);
      return [DW / 2 + X * sc, DH * 0.56 + Y * sc * 0.5 - z * sc];
    };
    const dioFrame = (time: number) => {
      if (!dioS || !alive) return;
      dioRaf = requestAnimationFrame(dioFrame);
      const st = dioS, loc = localeRef.current;
      const e = reduce ? 1 : Math.min(1, (time - dioT0) / 1300), ease = 1 - Math.pow(1 - e, 3);
      if (!reduce && !dioDrag && e >= 1) dioAng += 0.0035;
      dx.setTransform(dd, 0, 0, dd, 0, 0); dx.clearRect(0, 0, DW, DH);
      const ang = dioAng, rise = (1 - ease) * 60, TH = 16 * ease;
      const P = (x: number, y: number, z = 0) => tr3(x, y, z - rise, ang);
      const NC = 72, C: [number, number][] = [];
      for (let i = 0; i < NC; i++) { const a = (i / NC) * Math.PI * 2; C.push([Math.cos(a) * 100, Math.sin(a) * 100]); }
      dx.fillStyle = 'rgba(0,0,0,.35)'; dx.beginPath();
      C.forEach((c, i) => { const p = tr3(c[0] * 1.06, c[1] * 1.06, -TH - 14, ang); if (i) dx.lineTo(p[0], p[1]); else dx.moveTo(p[0], p[1]); });
      dx.closePath(); dx.filter = 'blur(9px)'; dx.fill(); dx.filter = 'none';
      const top = C.map((c) => P(c[0], c[1], 0)), bot = C.map((c) => P(c[0], c[1], -TH));
      const segs: [number, number, number][] = [];
      for (let i = 0; i < NC; i++) { const j = (i + 1) % NC; segs.push([i, j, (top[i][1] + top[j][1]) / 2]); }
      segs.sort((a, b) => a[2] - b[2]);
      for (const [i, j] of segs) {
        const sh = 0.5 + 0.5 * Math.sin((i / NC) * Math.PI * 2 + ang);
        dx.fillStyle = `rgb(${(8 + sh * 8) | 0},${(24 + sh * 22) | 0},${(70 + sh * 40) | 0})`;
        dx.beginPath(); dx.moveTo(top[i][0], top[i][1]); dx.lineTo(top[j][0], top[j][1]); dx.lineTo(bot[j][0], bot[j][1]); dx.lineTo(bot[i][0], bot[i][1]); dx.closePath(); dx.fill();
      }
      dx.beginPath(); top.forEach((p, i) => { if (i) dx.lineTo(p[0], p[1]); else dx.moveTo(p[0], p[1]); }); dx.closePath();
      const gr = dx.createRadialGradient(DW / 2, DH * 0.5, 10, DW / 2, DH * 0.5, DW * 0.35);
      gr.addColorStop(0, '#1f45a6'); gr.addColorStop(1, '#12306f'); dx.fillStyle = gr; dx.fill();
      dx.save(); dx.clip();
      for (const rr of [25, 50, 75]) {
        dx.strokeStyle = 'rgba(150,180,255,.12)'; dx.lineWidth = 0.6; dx.beginPath();
        for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2, p = P(Math.cos(a) * rr, Math.sin(a) * rr); if (i) dx.lineTo(p[0], p[1]); else dx.moveTo(p[0], p[1]); }
        dx.stroke();
      }
      const la0 = bx.cla - bx.h / 2 - 1, la1 = bx.cla + bx.h / 2 + 1, lo0 = bx.clo - bx.w / bx.k / 2 - 1, lo1 = bx.clo + bx.w / bx.k / 2 + 1;
      const near = RINGS.filter((r) => !(r.mxx < lo0 || r.mnx > lo1 || r.mxy < la0 || r.mny > la1));
      const path = (zl: number) => {
        dx.beginPath();
        for (const r of near) {
          for (let i = 0; i < r.xs.length; i++) { const b = bpl(r.ys[i], r.xs[i]), p = P(b[0], b[1], zl * ease); if (i) dx.lineTo(p[0], p[1]); else dx.moveTo(p[0], p[1]); }
          dx.closePath();
        }
      };
      path(8); dx.fillStyle = '#0b3a46'; dx.fill();
      path(4); dx.fillStyle = '#12525a'; dx.fill();
      path(0); dx.fillStyle = '#2a7c86'; dx.fill();
      path(8); dx.fillStyle = hexA(st.c, 0.28); dx.fill();
      dx.strokeStyle = 'rgba(220,235,255,.55)'; dx.lineWidth = 0.8;
      for (const r of near) {
        dx.beginPath();
        for (let i = 0; i < r.xs.length; i++) { const b = bpl(r.ys[i], r.xs[i]), p = P(b[0], b[1], 8 * ease); if (i) dx.lineTo(p[0], p[1]); else dx.moveTo(p[0], p[1]); }
        dx.closePath(); dx.stroke();
      }
      dx.restore();
      dx.beginPath(); top.forEach((p, i) => { if (i) dx.lineTo(p[0], p[1]); else dx.moveTo(p[0], p[1]); }); dx.closePath();
      dx.strokeStyle = hexA(st.c, 0.9); dx.shadowColor = st.c; dx.shadowBlur = 10; dx.lineWidth = 1.6; dx.stroke(); dx.shadowBlur = 0;

      const pts: [number, number][] = st.fake ? [[0, 0]] : st.r.map((c) => bpl(c[1], c[2]));
      const lift = (18 + 10 * Math.sin(time / 700)) * ease;
      if (pts.length > 1) {
        dx.lineWidth = 2.4; dx.strokeStyle = st.c; dx.shadowColor = st.c; dx.shadowBlur = 10; dx.beginPath();
        let first = true; const drawTo = (pts.length - 1) * Math.min(1, e * 1.3);
        for (let i = 0; i < pts.length - 1; i++) {
          const f = Math.max(0, Math.min(1, drawTo - i)); if (f <= 0) break;
          const a = pts[i], b = pts[i + 1];
          for (let k = 0; k <= 12; k++) {
            const u = (k / 12) * f, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
            const z = 8 * ease + Math.sin(Math.PI * u) * 14 * ease + 4, p = P(x, y, z);
            if (first) { dx.moveTo(p[0], p[1]); first = false; } else dx.lineTo(p[0], p[1]);
          }
        }
        dx.stroke(); dx.shadowBlur = 0;
      }
      const pins = st.r.map((c, i) => {
        const b = st.fake ? ([0, 0] as [number, number]) : bpl(c[1], c[2]);
        const g = P(b[0], b[1], 8 * ease), tp = P(b[0], b[1], 8 * ease + lift * (st.fake ? 1.4 : 1) + (i % 3) * 7);
        return { n: cityName(c[0], loc), g, tp, y: g[1], i };
      }).sort((a, b) => a.y - b.y);
      dx.font = '600 11px system-ui,sans-serif'; dx.textAlign = 'center';
      const placed: { x0: number; x1: number; y0: number; y1: number }[] = [];
      for (const p of pins) {
        const vis = reduce ? 1 : Math.max(0, Math.min(1, e * st.r.length * 1.2 - p.i * 0.6)); if (vis <= 0) continue;
        dx.globalAlpha = vis;
        dx.strokeStyle = 'rgba(255,255,255,.65)'; dx.lineWidth = 1.2; dx.beginPath(); dx.moveTo(p.g[0], p.g[1]); dx.lineTo(p.tp[0], p.tp[1]); dx.stroke();
        dx.fillStyle = 'rgba(255,255,255,.3)'; dx.beginPath(); dx.ellipse(p.g[0], p.g[1], 5, 2.4, 0, 0, 7); dx.fill();
        dx.fillStyle = st.c; dx.shadowColor = st.c; dx.shadowBlur = 12; dx.beginPath(); dx.arc(p.tp[0], p.tp[1], st.fake ? 8 : 5, 0, 7); dx.fill(); dx.shadowBlur = 0;
        dx.lineWidth = 1.6; dx.strokeStyle = '#fff'; dx.stroke();
        const lbl = p.n, w = dx.measureText(lbl).width + 4;
        let ly = p.tp[1] - 10;
        for (let tries = 0; tries < 8; tries++) {
          const r = { x0: p.tp[0] - w / 2, x1: p.tp[0] + w / 2, y0: ly - 11, y1: ly + 3 };
          if (!placed.some((o) => r.x0 < o.x1 && r.x1 > o.x0 && r.y0 < o.y1 && r.y1 > o.y0)) { placed.push(r); break; }
          ly -= 13;
        }
        dx.strokeStyle = 'rgba(8,20,56,.9)'; dx.lineWidth = 3; dx.fillStyle = '#fff';
        dx.strokeText(lbl, p.tp[0], ly); dx.fillText(lbl, p.tp[0], ly);
        dx.globalAlpha = 1;
      }
    };
    const startDio = (st: StoryGeo) => {
      cancelAnimationFrame(dioRaf); dioS = st; mkBox(st); dsize(); dioT0 = performance.now(); dioAng = -0.6;
      dioRaf = requestAnimationFrame(dioFrame);
    };
    const stopDio = () => { cancelAnimationFrame(dioRaf); dioS = null; };
    const dDown = (e: PointerEvent) => { dc.setPointerCapture(e.pointerId); dioDrag = { x: e.clientX, a: dioAng }; };
    const dMove = (e: PointerEvent) => { if (dioDrag) dioAng = dioDrag.a + (e.clientX - dioDrag.x) * 0.008; };
    const dUp = () => { dioDrag = null; };
    dc.addEventListener('pointerdown', dDown); dc.addEventListener('pointermove', dMove); dc.addEventListener('pointerup', dUp);

    function selectInner(n: number | null) {
      if (n === null) { tz = 1; stopDio(); vYaw = reduce ? 0 : 0.0022; requestAnimationFrame(size); return; }
      const st = STORY_GEO[n - 1];
      tYaw = st.pos[1] * RAD; tPitch = Math.max(-0.9, Math.min(0.9, st.pos[0] * RAD * 0.9)); tz = 1.18; vYaw = 0;
      requestAnimationFrame(() => { size(); if (dRef.current) startDio(st); });
    }
    api.current = { select: selectInner };

    const ro = new ResizeObserver(() => { size(); if (dioS) dsize(); });
    ro.observe(box);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 });
    io.observe(box);
    size();
    raf = requestAnimationFrame(loop);
    return () => {
      alive = false; cancelAnimationFrame(raf); cancelAnimationFrame(dioRaf); ro.disconnect(); io.disconnect();
      gc.removeEventListener('pointerdown', onDown); gc.removeEventListener('pointermove', onMove);
      gc.removeEventListener('pointerup', onUp); gc.removeEventListener('pointerleave', onLeave);
      dc.removeEventListener('pointerdown', dDown); dc.removeEventListener('pointermove', dMove); dc.removeEventListener('pointerup', dUp);
      api.current = null;
    };
  }, []);

  // Panel açılınca (mobilde) görünüme kaydır; Esc kapatır
  useEffect(() => {
    if (sel && window.innerWidth <= 860) panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [sel]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && selRef.current) choose(null); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  const st = sel ? STORY_GEO[sel - 1] : null;
  const seasonRange = st && st.n !== 1 ? `${t.season.replace('{n}', `${st.s0}–${st.s0 + 8}`)}` : '';

  return (
    <div>
      <div className={`grid items-start gap-6 transition-all duration-500 ${st ? 'md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]' : ''}`}>
        <div ref={boxRef} className={`relative mx-auto aspect-square w-full ${st ? 'max-w-[520px] md:max-w-none' : 'max-w-[700px]'}`}>
          <canvas ref={gRef} className="block h-full w-full cursor-grab touch-none" aria-hidden="true" />
          <div ref={tipRef} className="pointer-events-none absolute z-10 max-w-[220px] rounded-xl border border-white/20 bg-[#081438]/90 px-3 py-1.5 text-xs text-white opacity-0 transition-opacity" />
          <p className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-xs text-white/55">{ui.hint}</p>
          {/* Klavye / ekran okuyucu: noktalar buton olarak da erişilebilir */}
          <ul className="sr-only">
            {STORY_GEO.map((g) => (
              <li key={g.n}><button type="button" onClick={() => choose(g.n)}>{t.storyWord} {g.n}: {title(g.n)}</button></li>
            ))}
          </ul>
        </div>

        <aside ref={panelRef} aria-live="polite" className={`${st ? 'block' : 'hidden'} overflow-hidden rounded-3xl border border-white/10 bg-[#0B1330]/70 backdrop-blur`}>
          <div className="relative h-[250px] sm:h-[310px]" style={{ background: 'radial-gradient(ellipse at 50% 80%, rgba(255,255,255,.07), transparent 70%)' }}>
            <canvas ref={dRef} className="block h-full w-full cursor-grab touch-none" aria-hidden="true" />
            <span className="pointer-events-none absolute start-3.5 top-3 text-[11px] text-white/60">{st?.fake ? ui.fake : ui.cap}</span>
            <button type="button" onClick={() => choose(null)} aria-label={ui.close} className="absolute end-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/30 text-white transition hover:bg-black/50">
              <X size={16} />
            </button>
          </div>
          {st && (
            <div className="px-5 pb-6 pt-4 sm:px-6">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-wider" style={{ color: st.c }}>
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: st.c }} />
                <span>{t.storyWord} {st.n}</span>
                <span className="text-white/50">·</span>
                <span className="text-white/70">{t.meta}</span>
              </div>
              <h3 className="display mt-2 text-2xl font-bold leading-tight text-white">{title(st.n)}</h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-slate-300">{pickText(st.h, locale, STORY_TEXT[st.n]?.h)}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {seasonRange && <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-xs text-white">{seasonRange}</span>}
                {st.lv && <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-xs text-white">{ui.level} {st.lv}</span>}
              </div>
              <p className="mb-2 mt-5 text-[11px] font-semibold tracking-[0.14em] text-white/50">{ui.hist}</p>
              <p className="text-[15px] leading-relaxed text-slate-300">{pickText(st.hist, locale, STORY_TEXT[st.n]?.hist)}</p>
              {st.r.length > 1 && (
                <>
                  <p className="mb-2 mt-5 text-[11px] font-semibold tracking-[0.14em] text-white/50">{ui.route}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {st.r.map((c, i) => (
                      <span key={c[0]} className="rounded-full border bg-white/10 px-2.5 py-1 text-xs text-white" style={{ borderColor: hexA(st.c, 0.5) }}>{i + 1}. {cityName(c[0], locale)}</span>
                    ))}
                  </div>
                </>
              )}
              <p className="mb-2 mt-5 text-[11px] font-semibold tracking-[0.14em] text-white/50">{ui.chars}</p>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2.5">
                {st.ch.map((c) => (
                  <div key={c[0]} className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-2">
                    <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center overflow-hidden rounded-full text-base font-bold text-white" style={{ background: c[2] ? '#1d2d63' : st.c }}>
                      {c[2] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c[2] === 'lexo' ? '/mascots/lexo-merhaba.png' : '/mascots/lexa-mutlu.png'} alt="" loading="lazy" className="h-full w-full object-cover" />
                      ) : c[0][0]}
                    </span>
                    <span className="min-w-0">
                      <b className="block truncate text-[13px] text-white">{c[0]}</b>
                      <span className="block text-[11px] text-white/60">{pickText(c[1], locale, ROLE_TEXT[c[1].en])}</span>
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <a href={`${APP_URL}/digital-book`} className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-center text-[13px] leading-tight font-semibold text-white transition hover:brightness-110" style={{ background: st.c }}>
                  <BookOpen size={18} className="shrink-0" aria-hidden /> <span>{(CTA_TEXT[locale] ?? CTA_TEXT.en).book}</span>
                </a>
                <a href={`${APP_URL}/lexo-games`} className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl py-2 text-center text-[13px] leading-tight bg-[#7B5CFA] px-3 text-sm font-semibold text-white transition hover:brightness-110">
                  <Gamepad2 size={19} className="shrink-0" aria-hidden /> <span>{(CTA_TEXT[locale] ?? CTA_TEXT.en).games}</span>
                </a>
                <a href={LEXO_LEXA_YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl py-2 text-center text-[13px] leading-tight bg-[#E5112B] px-3 text-sm font-semibold text-white transition hover:brightness-110">
                  <svg className="shrink-0" width="22" height="16" viewBox="0 0 22 16" aria-hidden><rect width="22" height="16" rx="4.5" fill="#fff" /><path d="M9 4.6v6.8L15 8z" fill="#E5112B" /></svg> <span>{s.channel}</span>
                </a>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
