// SHOTS — Hikaye 1, Sezon 1, Kisim 1 (S1E1-E5). Bolum dosyalari (e1..e5.js) K.shots'a ekler; burada birlestirilir + final karti.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, F = globalThis.F, K = globalThis.K, Shots = globalThis.Shots, Studio = globalThis.Studio;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, TX = S.TX;
  const shots = K.shots.slice();
  // end card: 5 hedef kelime (videonun dilinde), anlamlar Ingilizce (PROJE.md 10b-2)
  shots.push({ at: S.CARD, in: 'dip', draw: (ctx, t) => {
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1B1740'); g.addColorStop(1, '#3B2A7A'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
    G.text(ctx, TX.header, 760, 120, { size: 52, fam: 'Inter', weight: 800, color: '#C9BBFF', align: 'center' });
    TX.words.forEach((w, i) => {
      const u = ease.outBack(clamp((t - S.CARD - 0.1 - i * 0.22) / 0.3), 2);
      ctx.save(); ctx.translate(760, 270 + i * 165); ctx.scale(u, u); ctx.globalAlpha = clamp(u);
      G.rrect(ctx, -620, -68, 1240, 138, 28, { fill: '#FFF7D6', lw: 5, seed: 440 + i });
      G.text(ctx, S.RTL ? w : w.toUpperCase(), S.RTL ? 560 : -560, 8, { size: 62, fam: 'Inter', weight: 900, color: '#3B2A7A', align: S.RTL ? 'right' : 'left' });
      G.text(ctx, TX.defs[i], S.RTL ? 560 : -560, 52, { size: 34, fam: 'Inter', weight: 600, color: '#6A5CA8', align: S.RTL ? 'right' : 'left', lang: 'en' });
      ctx.restore();
    });
    K.lexo(ctx, { x: 1500, y: 880, s: 0.95, eyes: 'happy', mouth: 0.3, t });
    K.lexa(ctx, { x: 1760, y: 900, s: 0.8, eyes: 'happy', mouth: 0.3, t });
    G.text(ctx, 'LEXIS', 1630, 980, { size: 70, fam: 'Bungee', color: '#FFD23F', align: 'center' });
  } });
  const film = Shots.film(shots, { end: S.DURATION });
  Studio.film({ draw(ctx, t) { film(ctx, t); F.chapterCard(ctx, t); if (S.captionsOn(t)) F.captions(ctx, t); }, post: { paper: 0.25, vignette: 0.4, grain: 0.05 } });
})();
