// ORTAK SAHNE YARDIMCILARI — Hikaye 1 kismi. Her bolum dosyasi (e1.js..e5.js) K.ep(c) ile kendi cumle numaralarina (bolum ici k) baglanir; scenes.js hepsini birlestirir.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, F = globalThis.F;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const K = { shots: [] };
  K.bob = (t, a = 6, f = 2) => Math.sin(t * f) * a;
  K.talk = (t, t0, t1) => (t > t0 && t < t1 ? 0.3 + 0.4 * Math.abs(Math.sin(t * 15)) : 0);
  K.lexo = (ctx, o) => F.lexo(ctx, { hat: true, ...o });
  K.lexa = (ctx, o) => F.lexo(ctx, { pal: F.LEXA, bow: true, ...o });
  K.rook = (ctx, o) => F.pirate(ctx, { kind: 'rook', ...o });
  K.barn = (ctx, o) => F.pirate(ctx, { kind: 'barnaby', ...o });
  K.pip = (ctx, o) => F.pirate(ctx, { kind: 'crew', hatCol: '#7A8CA8', ...o });
  K.crew = (ctx, o) => F.pirate(ctx, { kind: 'crew', ...o });
  // bolum baglayici: k = bolum ici cumle numarasi (0'dan), f = cumle ici kesir
  K.ep = (c) => {
    const ch = S.CHAPTERS[c];
    const A = (k, f = 0) => S.atC(c, Math.min(k, ch.i1 - ch.i0 - 1), f);
    const add = (k, f, draw, opts = {}) => K.shots.push({ at: A(k, f), draw, ...opts });
    const open = (draw, opts = {}) => K.shots.push({ at: ch.t0, draw, ...opts });
    // konusma baloncugu: k. cumlenin tirnak ici metni
    const say = (ctx, t, k, x, y, tx, ty, size = 58) => {
      const q = S.quote(ch.i0 + k); if (!q) return;
      const sz = q.length > 46 ? size - 10 : q.length > 30 ? size - 4 : size;
      G.bubble(ctx, q, x, y, tx, ty, t, A(k, 0), A(k, 1) + 0.25, { size: sz });
    };
    const sfx = (ctx, t, k, x, y, size = 150, col = '#FFD23F') => { const q = S.quote(ch.i0 + k) || S.L[ch.i0 + k].text; if (t > A(k, 0) && t < A(k, 1) + 0.6) { const u = ease.outBack(clamp((t - A(k, 0)) / 0.25), 2); ctx.save(); ctx.translate(x, y); ctx.scale(u, u); F.txt(ctx, q, 0, 0, size, col); ctx.restore(); } };
    return { A, add, open, say, sfx, ch };
  };
  globalThis.K = K;
})();
