// src/components/lexoLexaSplashMath.ts — Lexo & Lexa splash zaman çizelgesi.
// Tüm hareketler tek bir t (saniye) değerinden hesaplanır; böylece sahneler
// birbirine kilitli kalır ve ayar yapmak kolay olur. (Reanimated worklet'leri)

export const T_TOTAL = 6.4; // toplam süre (sn)
export const TI = 4.45; // "çak" çarpışma anı

export function clamp(x: number) {
  'worklet';
  return Math.max(0, Math.min(1, x));
}
export function eo(x: number) {
  'worklet';
  const u = 1 - clamp(x);
  return 1 - u * u * u;
}
export function ei(x: number) {
  'worklet';
  const u = clamp(x);
  return u * u * u;
}
export function eio(x: number) {
  'worklet';
  const u = clamp(x);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}
/** Hafif aşıp yerine oturan "pop" eğrisi (0 → 1, ortada ~1.1). */
export function backOut(x: number) {
  'worklet';
  const u = clamp(x) - 1;
  return 1 + 2.70158 * u * u * u + 1.70158 * u * u;
}

/**
 * side = -1 → Lexo (YUKARIDAN düşer, zıplar), side = +1 → Lexa (AŞAĞIDAN fırlar, dönerek gelir).
 * x,y piksel (sahne merkezine göre), rot derece, sx/sy ölçek. H = ekran yüksekliği.
 */
export function charState(side: number, t: number, H: number) {
  'worklet';
  const far = H / 2 + 220;
  let x = side * 74;
  let y = 0;
  let rot = 0;
  let sx = 1;
  let sy = 1;

  // 1) Giriş
  if (side < 0) {
    const u = (t - 0.2) / 0.6;
    if (t < 0.8) {
      y = -far * (1 - ei(u));
      sy = 1 + 0.12 * ei(u); // düşerken uzar
    } else if (t < 1.1) {
      y = -46 * Math.sin((Math.PI * (t - 0.8)) / 0.3);
    } else if (t < 1.3) {
      y = -14 * Math.sin((Math.PI * (t - 1.1)) / 0.2);
    }
    if (t >= 0.8 && t < 1.0) sy = 1 - 0.22 * Math.sin((Math.PI * (t - 0.8)) / 0.2); // yere çarpınca ezilir
    else if (t >= 1.1 && t < 1.2) sy = 1 - 0.08 * Math.sin((Math.PI * (t - 1.1)) / 0.1);
  } else {
    const u = (t - 0.5) / 0.75;
    y = far * (1 - backOut(u)); // aşağıdan fırlar, hafif tepeyi aşar
    rot = -360 * (1 - eo(u)); // dönerek gelir
  }

  // 2) Bekleme nefesi
  if (t > 1.3 && t < 2.2) y += -3 * Math.sin(2 * Math.PI * 1.2 * (t - 1.3));

  // 3) Dans (Lexa ters fazda)
  const g1 = clamp((t - 2.2) / 0.12) * (1 - clamp((t - 3.35) / 0.05));
  if (g1 > 0) {
    const ph = (t - 2.2) / 0.46 + (side > 0 ? 0.5 : 0);
    y += -24 * Math.abs(Math.sin(Math.PI * ph)) * g1;
    rot += side * 10 * Math.cos(2 * Math.PI * ph) * g1;
    sy += 0.04 * Math.sin(2 * Math.PI * ph) * g1;
    x += side * 8 * Math.sin(Math.PI * ph) * g1;
  }

  // 4) Gösteri: Lexo takla atar, Lexa kendi etrafında döner
  const u2 = (t - 3.4) / 0.65;
  if (u2 > 0 && u2 < 1) {
    y += -80 * Math.sin(Math.PI * u2);
    if (side < 0) rot += 360 * eio(u2);
    else sx = Math.cos(4 * Math.PI * eio(u2));
  }

  // 5) Çak: geri çekil → sıçrayıp hızla yaklaş → çarp → yaylanarak yerine dön
  const a = side * 74;
  const near = side * 14;
  const back = side * 96;
  if (t >= 4.0 && t < 4.2) {
    x = a + (back - a) * eo((t - 4.0) / 0.2);
  } else if (t >= 4.2 && t < TI) {
    x = back + (near - back) * ei((t - 4.2) / (TI - 4.2));
    y += -12 * Math.sin((Math.PI * clamp((t - 4.2) / 0.25)));
  } else if (t >= TI) {
    const v = t - TI;
    x = a + (near - a) * Math.exp(-5 * v) * Math.cos(14 * v);
  }
  if (t >= 4.2) {
    const lean = t < TI ? clamp((t - 4.2) / (TI - 4.2)) : Math.exp(-6 * (t - TI));
    rot += -side * 14 * lean;
  }

  // 6) Final: birlikte coşku dansı
  const g2 = clamp((t - 4.7) / 0.1);
  if (g2 > 0) {
    const ph2 = (t - 4.7) / 0.4;
    y += -30 * Math.abs(Math.sin(Math.PI * ph2)) * g2;
    rot += side * 7 * Math.cos(2 * Math.PI * ph2) * g2;
  }

  return { x, y, rot, sx, sy };
}
