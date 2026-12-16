'use client';

// SpaceBackdrop.tsx — "Lexo & Lexa ile tanış" bölümünün arkasındaki uzay (16 Aralık 2026, v2).
// Güneş, Ay ve gezegenler 3B bir "platform" üzerinde dünyanın (ön plandaki küre) çevresinde döner; platformu boşluğa
// sürükleyerek döndürebilirsin, küre yerinde sabit kalır. Her gök cismi kendi ekseninde de döner: işlemsel dokulu,
// ışıklandırılmış (terminatör + kenar parıltısı) küreler, halkalı Satürn, yıldız katmanları ve kayan yıldızlar.
// Tek canvas, pointer-events yok (sürükleme section üzerinden dinlenir); görünmezken durur; prefers-reduced-motion: durağan.
import { useEffect, useRef } from 'react';
import { useLocale } from '@/lib/i18n';

type RGB = [number, number, number];
type Kind = 'sun' | 'moon' | 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune';
interface Body { id: Kind; th: number; rho: number; h: number; r: number; tilt: number; spin: number; atm: RGB; ring?: boolean }

// th: platformdaki başlangıç açısı, rho: yörünge yarıçapı (genişliğin oranı), h: dikey kayma (yüksekliğin oranı), r: yarıçap (genişliğin oranı)
const BODIES: Body[] = [
  { id: 'sun', th: Math.PI, rho: 0.43, h: -0.1, r: 0.062, tilt: 0.1, spin: 0.07, atm: [255, 170, 60] },
  { id: 'mercury', th: -0.9, rho: 0.34, h: -0.2, r: 0.011, tilt: 0.0, spin: 0.12, atm: [190, 185, 175] },
  { id: 'venus', th: 2.35, rho: 0.37, h: 0.1, r: 0.025, tilt: 0.05, spin: -0.06, atm: [255, 215, 140] },
  { id: 'moon', th: 3.95, rho: 0.31, h: 0.2, r: 0.017, tilt: 0.1, spin: 0.1, atm: [200, 210, 235] },
  { id: 'mars', th: 5.2, rho: 0.4, h: 0.17, r: 0.016, tilt: 0.44, spin: 0.26, atm: [255, 150, 110] },
  { id: 'jupiter', th: 0, rho: 0.46, h: -0.08, r: 0.05, tilt: 0.05, spin: 0.52, atm: [235, 190, 150] },
  { id: 'saturn', th: 0.75, rho: 0.4, h: 0.13, r: 0.029, tilt: -0.4, spin: 0.46, atm: [245, 225, 170], ring: true },
  { id: 'uranus', th: -0.62, rho: 0.47, h: 0.24, r: 0.019, tilt: 1.2, spin: 0.3, atm: [150, 235, 240] },
  { id: 'neptune', th: -2.25, rho: 0.35, h: -0.16, r: 0.02, tilt: 0.5, spin: 0.32, atm: [110, 150, 255] },
];

const L = (() => { const x = -0.62, y = -0.28, z = 0.73, n = Math.hypot(x, y, z); return [x / n, y / n, z / n]; })();

// ---------- işlemsel doku ----------
function h2(ix: number, iy: number, s: number) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(s, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n ^= n >>> 16;
  return (n >>> 0) / 4294967296;
}
function vnoise(x: number, y: number, per: number, s: number) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const x0 = ((xi % per) + per) % per, x1 = (((xi + 1) % per) + per) % per;
  const a = h2(x0, yi, s), b = h2(x1, yi, s), c = h2(x0, yi + 1, s), d = h2(x1, yi + 1, s);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
function fbm(u: number, v: number, per: number, oct: number, s: number) {
  let sum = 0, amp = 0.5, tot = 0, f = 1;
  for (let o = 0; o < oct; o++) { sum += amp * vnoise(u * per * f, v * per * 0.5 * f, per * f, s + o * 7); tot += amp; amp *= 0.5; f *= 2; }
  return sum / tot;
}
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function band(pal: RGB[], v: number): RGB {
  const p = Math.max(0, Math.min(0.9999, v)) * (pal.length - 1), i = Math.floor(p);
  return mix(pal[i], pal[i + 1], p - i);
}

interface Tex { w: number; h: number; d: Uint8ClampedArray }

function craters(tx: Tex, count: number, seed: number, strength: number) {
  const { w, h, d } = tx;
  for (let k = 0; k < count; k++) {
    const cu = h2(k, 1, seed) * w, cv = (0.1 + 0.8 * h2(k, 2, seed)) * h;
    const rad = (2 + Math.pow(h2(k, 3, seed), 2.2) * 11) * (w / 256);
    const R = Math.ceil(rad * 1.3);
    for (let dy = -R; dy <= R; dy++) {
      const y = Math.round(cv + dy); if (y < 0 || y >= h) continue;
      for (let dx = -R; dx <= R; dx++) {
        const dd = Math.hypot(dx, dy) / rad; if (dd > 1.3) continue;
        const x = (((Math.round(cu + dx)) % w) + w) % w;
        const m = dd < 1 ? 1 - strength * (1 - dd * dd * 0.6) : 1 + strength * 0.7 * Math.exp(-Math.pow((dd - 1) / 0.12, 2));
        const i = (y * w + x) * 4;
        d[i] *= m; d[i + 1] *= m; d[i + 2] *= m;
      }
    }
  }
}

function makeTexture(kind: Kind, w: number, h: number): Tex {
  const d = new Uint8ClampedArray(w * h * 4);
  const tx: Tex = { w, h, d };
  const put = (x: number, y: number, c: RGB) => { const i = (y * w + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; };
  const JUP: RGB[] = [[196, 168, 140], [150, 108, 78], [228, 204, 172], [172, 122, 86], [238, 218, 192], [182, 132, 96], [218, 188, 152], [142, 100, 74], [208, 178, 146]];
  const SAT: RGB[] = [[232, 212, 164], [212, 188, 134], [242, 228, 184], [206, 182, 128], [236, 218, 170]];
  const URA: RGB[] = [[150, 226, 232], [132, 212, 222], [162, 232, 238]];
  const NEP: RGB[] = [[62, 92, 222], [42, 72, 192], [78, 112, 238], [52, 84, 204]];
  for (let y = 0; y < h; y++) {
    const v = y / h, lat = (0.5 - v) * Math.PI;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      let c: RGB;
      switch (kind) {
        case 'sun': {
          const g = fbm(u, v, 24, 4, 3), g2 = fbm(u, v, 8, 3, 9);
          const t = Math.max(0, Math.min(1, 0.35 + g * 0.9));
          c = mix([226, 104, 18], [255, 232, 120], t);
          const spot = smooth(0.62, 0.7, g2) * smooth(0.55, 0.15, Math.abs(lat) / (Math.PI / 2));
          c = mix(c, [120, 40, 8], spot * 0.8);
          break;
        }
        case 'jupiter': {
          const wv = v + (fbm(u, v, 6, 4, 11) - 0.5) * 0.07;
          c = band(JUP, wv);
          const f = 0.88 + 0.24 * vnoise(u * 90, v * 28, 90, 5);
          c = [c[0] * f, c[1] * f, c[2] * f];
          const dx = Math.min(Math.abs(u - 0.62), 1 - Math.abs(u - 0.62)) * w, dy = (v - 0.63) * h;
          const e = Math.hypot(dx / (w * 0.055), dy / (h * 0.06));
          if (e < 1.6) c = mix(c, e < 1 ? [196, 84, 62] : [232, 200, 176], e < 1 ? 0.88 - e * 0.25 : 0.5 * (1.6 - e));
          break;
        }
        case 'saturn': {
          c = band(SAT, v + (fbm(u, v, 5, 3, 21) - 0.5) * 0.04);
          const f = 0.94 + 0.12 * vnoise(u * 70, v * 24, 70, 6);
          c = [c[0] * f, c[1] * f, c[2] * f];
          break;
        }
        case 'uranus': {
          c = band(URA, v + (fbm(u, v, 4, 2, 31) - 0.5) * 0.03);
          const f = 0.97 + 0.06 * vnoise(u * 30, v * 10, 30, 3);
          c = [c[0] * f, c[1] * f, c[2] * f];
          break;
        }
        case 'neptune': {
          c = band(NEP, v + (fbm(u, v, 6, 4, 41) - 0.5) * 0.08);
          const dx = Math.min(Math.abs(u - 0.3), 1 - Math.abs(u - 0.3)) * w, dy = (v - 0.56) * h;
          const e = Math.hypot(dx / (w * 0.06), dy / (h * 0.07));
          if (e < 1.5) c = mix(c, [18, 28, 110], 0.8 * (1 - e / 1.5));
          if (fbm(u, v, 12, 3, 43) > 0.66 && Math.abs(lat) < 1.0) c = mix(c, [210, 225, 255], 0.5);
          break;
        }
        case 'venus': {
          const sw = fbm(u + 0.3 * fbm(u, v, 5, 3, 55), v, 5, 4, 51);
          c = mix([212, 170, 100], [250, 226, 160], Math.max(0, Math.min(1, sw * 1.3 - 0.1)));
          const st = 0.5 + 0.5 * Math.sin(lat * 14 + sw * 6);
          c = mix(c, [255, 238, 190], st * 0.2);
          break;
        }
        case 'mars': {
          const f = fbm(u, v, 6, 5, 61);
          c = f > 0.55 ? mix([196, 100, 64], [112, 56, 42], smooth(0.55, 0.72, f)) : mix([196, 100, 64], [226, 150, 98], smooth(0.4, 0.2, f));
          c = mix(c, [246, 244, 240], smooth(1.12, 1.3, Math.abs(lat)) * 0.95);
          break;
        }
        case 'moon': {
          const f = fbm(u, v, 3, 4, 71), g = 0.86 + 0.28 * fbm(u, v, 40, 3, 73);
          c = mix([196, 198, 206], [88, 92, 104], smooth(0.52, 0.64, f) * 0.8);
          c = [c[0] * g, c[1] * g, c[2] * g];
          break;
        }
        default: { // mercury
          const g = 0.72 + 0.5 * fbm(u, v, 20, 4, 81);
          c = [150 * g, 144 * g, 136 * g];
        }
      }
      put(x, y, c);
    }
  }
  if (kind === 'mercury') craters(tx, 70, 5, 0.3);
  if (kind === 'moon') craters(tx, 95, 6, 0.26);
  return tx;
}

// ---------- küre piksel haritası ----------
interface Sphere {
  R: number; D: number; n: number;
  pi: Int32Array; u0: Float32Array; row: Uint32Array; sh: Float32Array; rim: Float32Array;
  oc: HTMLCanvasElement; img: ImageData;
}
function buildSphere(b: Body, R: number, tx: Tex): Sphere {
  const D = 2 * R + 2, N = D * D;
  const pi = new Int32Array(N), u0 = new Float32Array(N), row = new Uint32Array(N), sh = new Float32Array(N), rim = new Float32Array(N);
  const cT = Math.cos(b.tilt), sT = Math.sin(b.tilt);
  let n = 0;
  for (let j = 0; j < D; j++) {
    for (let i = 0; i < D; i++) {
      const nx = (i + 0.5 - D / 2) / R, ny = (j + 0.5 - D / 2) / R, rr = nx * nx + ny * ny;
      if (rr >= 1) continue;
      const nz = Math.sqrt(1 - rr);
      const xp = nx * cT + ny * sT, yp = -nx * sT + ny * cT;
      const lat = Math.asin(-yp), lon = Math.atan2(xp, nz);
      pi[n] = j * D + i;
      u0[n] = (lon / (2 * Math.PI) + 0.5) * tx.w;
      row[n] = Math.min(tx.h - 1, Math.max(0, Math.floor((0.5 - lat / Math.PI) * tx.h))) * tx.w;
      const nd = nx * L[0] + ny * L[1] + nz * L[2];
      const edge = Math.max(0, Math.min(1, (1 - Math.sqrt(rr)) * R)); // kenar yumuşatma
      if (b.id === 'sun') { sh[n] = (0.62 + 0.55 * nz) * 1.12; rim[n] = 0; }
      else {
        sh[n] = 0.1 + 1.0 * smooth(-0.12, 0.85, nd);
        rim[n] = Math.pow(1 - nz, 2.6) * 70 * Math.max(0, nd + 0.45);
      }
      // kenar alfa: shade'e gömülü (alfa ayrı dizide tutulmadığı için sh'yi kenarda azaltmak yerine rim'e işaret bırakılır)
      if (edge < 1) sh[n] *= 0.35 + 0.65 * edge;
      n++;
    }
  }
  const oc = document.createElement('canvas'); oc.width = D; oc.height = D;
  const img = oc.getContext('2d')!.createImageData(D, D);
  return { R, D, n, pi, u0, row, sh, rim, oc, img };
}
function renderSphere(s: Sphere, tx: Tex, rot: number, atm: RGB) {
  const shift = ((rot / (2 * Math.PI)) * tx.w) % tx.w, mask = tx.w - 1, t = tx.d, o = s.img.data;
  for (let k = 0; k < s.n; k++) {
    const x = ((s.u0[k] - shift) | 0) & mask, ti = (s.row[k] + x) * 4, j = s.pi[k] * 4, f = s.sh[k], rm = s.rim[k];
    o[j] = t[ti] * f + atm[0] * rm * 0.005;
    o[j + 1] = t[ti + 1] * f + atm[1] * rm * 0.005;
    o[j + 2] = t[ti + 2] * f + atm[2] * rm * 0.005;
    o[j + 3] = 255;
  }
  s.oc.getContext('2d')!.putImageData(s.img, 0, 0);
}

function rng(seed: number) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const HINT: Record<string, string> = {
  tr: 'Boşluğu sürükle · gezegenleri döndür', en: 'Drag the space · spin the planets', de: 'Raum ziehen · Planeten drehen', fr: "Glisse l'espace · fais tourner les planètes",
  es: 'Arrastra el espacio · gira los planetas', it: 'Trascina lo spazio · ruota i pianeti', pt: 'Arraste o espaço · gire os planetas', nl: 'Sleep door de ruimte · draai de planeten',
  ru: 'Потяните космос · вращайте планеты', ar: 'اسحب الفضاء · لتدوير الكواكب', ja: '宇宙をドラッグ · 惑星を回そう', ko: '우주를 드래그 · 행성을 돌려 보세요', zh: '拖动太空 · 转动行星',
};

export function SpaceBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const { locale } = useLocale();

  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    const host = cv.parentElement as HTMLElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rnd = rng(20261216);
    const COLS: RGB[] = [[205, 220, 255], [255, 244, 215], [255, 255, 255], [180, 205, 255], [255, 220, 190]];
    const mk = (n: number, r0: number, r1: number, a0: number, a1: number) => Array.from({ length: n }, () => ({ x: rnd(), y: rnd(), r: r0 + rnd() * (r1 - r0), a: a0 + rnd() * (a1 - a0), f: 0.5 + rnd() * 1.6, p: rnd() * 6.28, c: COLS[(rnd() * COLS.length) | 0] }));
    const small = mk(240, 0.35, 0.85, 0.4, 0.85), med = mk(70, 0.85, 1.5, 0.6, 1), bright = mk(15, 1.3, 2.1, 0.85, 1);
    const tex: Partial<Record<Kind, Tex>> = {};
    const spheres: Partial<Record<Kind, Sphere>> = {};
    let W = 0, H = 0, raf = 0, visible = true, alive = true, frame = 0;
    let yaw = 0, w = reduce ? 0 : 0.00005, dragging = false, lastX = 0, lastT = 0;
    const shoots: { x: number; y: number; vx: number; vy: number; born: number; life: number; len: number }[] = [];
    let nextShoot = 1500, lastNow = 0;

    // dokuları sırayla (ana iş parçacığını bloklamadan) üret
    const queue = BODIES.map((b) => b.id);
    const gen = () => {
      if (!alive) return;
      const id = queue.shift(); if (!id) { size(); return; }
      const big = id === 'sun' || id === 'jupiter';
      tex[id] = makeTexture(id, big ? 512 : 256, big ? 256 : 128);
      size();
      setTimeout(gen, 0);
    };

    function size() {
      W = host.clientWidth; H = host.clientHeight;
      const d = Math.min(window.devicePixelRatio || 1, 2);
      cv!.width = Math.round(W * d); cv!.height = Math.round(H * d);
      ctx!.setTransform(d, 0, 0, d, 0, 0);
      const q = Math.min(d, 1.25);
      for (const b of BODIES) {
        const t = tex[b.id]; if (!t) continue;
        const R = Math.max(9, Math.round(b.r * W * 1.3 * q));
        const sp = spheres[b.id];
        if (!sp || sp.R !== R) { spheres[b.id] = buildSphere(b, R, t); renderSphere(spheres[b.id]!, t, 0, b.atm); }
      }
      if (reduce) draw(0);
    }

    const rgba = (c: RGB, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

    function drawStars(t: number) {
      const layers: [typeof small, number][] = [[small, 0.4], [med, 0.7], [bright, 1]];
      for (const [arr, par] of layers) {
        for (const s of arr) {
          const sx = ((((s.x * W + yaw * 26 * par) % W) + W) % W), sy = s.y * H;
          const tw = reduce ? 1 : 0.62 + 0.38 * Math.sin(t * 0.0011 * s.f + s.p);
          const a = s.a * tw;
          if (arr === bright) {
            const gr = ctx!.createRadialGradient(sx, sy, 0, sx, sy, s.r * 6);
            gr.addColorStop(0, rgba(s.c, 0.55 * a)); gr.addColorStop(1, rgba(s.c, 0));
            ctx!.fillStyle = gr; ctx!.beginPath(); ctx!.arc(sx, sy, s.r * 6, 0, 6.283); ctx!.fill();
            ctx!.strokeStyle = rgba(s.c, 0.5 * a); ctx!.lineWidth = 0.8; ctx!.beginPath();
            ctx!.moveTo(sx - s.r * 5, sy); ctx!.lineTo(sx + s.r * 5, sy); ctx!.moveTo(sx, sy - s.r * 5); ctx!.lineTo(sx, sy + s.r * 5); ctx!.stroke();
          } else if (arr === med) {
            const gr = ctx!.createRadialGradient(sx, sy, 0, sx, sy, s.r * 3);
            gr.addColorStop(0, rgba(s.c, 0.35 * a)); gr.addColorStop(1, rgba(s.c, 0));
            ctx!.fillStyle = gr; ctx!.beginPath(); ctx!.arc(sx, sy, s.r * 3, 0, 6.283); ctx!.fill();
          }
          ctx!.fillStyle = rgba(s.c, Math.min(1, a));
          ctx!.beginPath(); ctx!.arc(sx, sy, s.r, 0, 6.283); ctx!.fill();
        }
      }
    }

    function drawShoots(t: number) {
      for (let i = shoots.length - 1; i >= 0; i--) {
        const s = shoots[i], k = (t - s.born) / s.life;
        if (k >= 1) { shoots.splice(i, 1); continue; }
        const dist = (t - s.born);
        const hx = s.x + s.vx * dist, hy = s.y + s.vy * dist, sp = Math.hypot(s.vx, s.vy);
        const fade = Math.sin(Math.PI * Math.min(1, k * 1.15));
        const tx2 = hx - (s.vx / sp) * s.len, ty2 = hy - (s.vy / sp) * s.len;
        const g = ctx!.createLinearGradient(hx, hy, tx2, ty2);
        g.addColorStop(0, `rgba(255,255,255,${0.95 * fade})`); g.addColorStop(0.3, `rgba(180,205,255,${0.5 * fade})`); g.addColorStop(1, 'rgba(120,160,255,0)');
        ctx!.strokeStyle = g; ctx!.lineWidth = 1.8; ctx!.lineCap = 'round';
        ctx!.beginPath(); ctx!.moveTo(hx, hy); ctx!.lineTo(tx2, ty2); ctx!.stroke();
        const gl = ctx!.createRadialGradient(hx, hy, 0, hx, hy, 7);
        gl.addColorStop(0, `rgba(255,255,255,${0.9 * fade})`); gl.addColorStop(1, 'rgba(255,255,255,0)');
        ctx!.fillStyle = gl; ctx!.beginPath(); ctx!.arc(hx, hy, 7, 0, 6.283); ctx!.fill();
      }
    }

    function ringArc(x: number, y: number, R: number, tilt: number, front: boolean, al: number) {
      ctx!.save(); ctx!.translate(x, y); ctx!.rotate(tilt);
      for (let k = 1.28; k <= 2.2; k += 0.035) {
        const gap = k > 1.84 && k < 1.93, inner = k < 1.48;
        const a = (gap ? 0.07 : inner ? 0.2 : 0.62 - (k - 1.5) * 0.12) * al;
        ctx!.beginPath();
        ctx!.ellipse(0, 0, R * k, R * k * 0.3, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
        ctx!.strokeStyle = `rgba(${236 - (k * 8) | 0},${216 - (k * 10) | 0},${164 - (k * 12) | 0},${Math.max(0, a)})`;
        ctx!.lineWidth = Math.max(1, R * 0.045); ctx!.stroke();
      }
      ctx!.restore();
    }

    function draw(t: number) {
      ctx!.clearRect(0, 0, W, H);
      drawStars(t);
      drawShoots(t);
      const cx = W / 2, cy = H * 0.52, mob = W < 760;
      const list = BODIES.map((b) => { const a = b.th + yaw; return { b, a, z: Math.sin(a), x3: Math.cos(a) * b.rho * W }; }).sort((p, q) => p.z - q.z);
      for (const { b, z, x3 } of list) {
        const sp = spheres[b.id], tx = tex[b.id]; if (!sp || !tx) continue;
        const s = 1 + z * 0.3, X = cx + x3, Y = cy + b.h * H + z * 0.13 * H;
        const R = Math.max(7, b.r * W * s * (mob ? 0.85 : 1));
        const depthA = 0.55 + 0.45 * (z + 1) / 2;
        const centre = z > 0 ? 0.12 + 0.88 * smooth(0.1 * W, 0.26 * W, Math.abs(x3)) : 1;
        const A = depthA * centre * (mob ? 0.65 : 1);
        if (A < 0.02) continue;
        ctx!.save(); ctx!.globalAlpha = A;
        const sun = b.id === 'sun';
        // dış parıltı (ışık tarafına kaymış)
        const gR = R * (sun ? 3.2 : 1.35);
        const gx = X - L[0] * R * (sun ? 0 : 0.1), gy = Y - L[1] * R * (sun ? 0 : 0.1);
        const gr = ctx!.createRadialGradient(gx, gy, R * 0.92, gx, gy, gR);
        gr.addColorStop(0, rgba(b.atm, sun ? 0.5 + 0.06 * Math.sin(t * 0.0011) : 0.3)); gr.addColorStop(1, rgba(b.atm, 0));
        ctx!.fillStyle = gr; ctx!.beginPath(); ctx!.arc(gx, gy, gR, 0, 6.283); ctx!.fill();
        if (b.ring) ringArc(X, Y, R, b.tilt, false, 1);
        ctx!.drawImage(sp.oc, X - R * (sp.D / 2 / sp.R), Y - R * (sp.D / 2 / sp.R), R * (sp.D / sp.R), R * (sp.D / sp.R));
        if (b.ring) ringArc(X, Y, R, b.tilt, true, 1);
        ctx!.restore();
      }
    }

    const loop = (now: number) => {
      if (!alive) return;
      const dt = Math.min(64, now - (lastNow || now)); lastNow = now;
      if (visible) {
        if (!dragging) { w += ((reduce ? 0 : 0.00005) - w) * (1 - Math.exp(-dt / 900)); yaw += w * dt; }
        if (frame++ % 2 === 0) for (const b of BODIES) { const sp = spheres[b.id], t = tex[b.id]; if (sp && t) renderSphere(sp, t, reduce ? 0 : b.spin * now * 0.001, b.atm); }
        if (!reduce && now > nextShoot) {
          const dir = rnd() < 0.5 ? 1 : -1, ang = 0.4 + rnd() * 0.4, v = 0.9 + rnd() * 0.6;
          shoots.push({ x: W * (dir > 0 ? 0.02 + rnd() * 0.55 : 0.45 + rnd() * 0.53), y: H * (0.02 + rnd() * 0.4), vx: dir * v * Math.cos(ang), vy: v * Math.sin(ang), born: now, life: 650 + rnd() * 300, len: 110 + rnd() * 120 });
          nextShoot = now + 2200 + rnd() * 4800;
        }
        draw(now);
      }
      raf = requestAnimationFrame(loop);
    };

    // platformu sürükleyerek döndürme (küre ve panel gibi etkileşimli öğeler hariç)
    const skip = 'canvas:not([data-space]), aside, a, button, input, textarea, select, [role="dialog"]';
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as HTMLElement).closest(skip)) return;
      dragging = true; lastX = e.clientX; lastT = performance.now(); w = 0;
      host.setPointerCapture(e.pointerId); host.style.cursor = 'grabbing'; host.style.userSelect = 'none';
      if (hintRef.current) hintRef.current.style.opacity = '0';
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now(), dx = e.clientX - lastX, dt = Math.max(1, now - lastT);
      yaw -= dx * 0.006; w = w * 0.6 + (-dx * 0.006 / dt) * 0.4; lastX = e.clientX; lastT = now;
      if (reduce) draw(now);
    };
    const up = () => { if (!dragging) return; dragging = false; host.style.cursor = 'grab'; host.style.userSelect = ''; };
    host.style.cursor = 'grab';
    host.addEventListener('pointerdown', down); host.addEventListener('pointermove', move);
    host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);

    const ro = new ResizeObserver(size); ro.observe(host);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 });
    io.observe(host);
    size();
    setTimeout(gen, 0);
    raf = requestAnimationFrame(loop);
    return () => {
      alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      host.removeEventListener('pointerdown', down); host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerup', up); host.removeEventListener('pointercancel', up);
      host.style.cursor = ''; host.style.userSelect = '';
    };
  }, []);

  return (
    <>
      <canvas ref={ref} data-space aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
      <div ref={hintRef} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-3 z-10 text-center text-[11px] font-medium tracking-wide text-white/45 transition-opacity duration-700">
        {HINT[locale] ?? HINT.en}
      </div>
    </>
  );
}
