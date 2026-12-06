// SHOTS — S10E01 "The Blue Box" (yatay 1920x1080). Anahtar: SCORE.at(cumleNo, kesir).
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, F = globalThis.F, Shots = globalThis.Shots, Studio = globalThis.Studio;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, at = S.at, LEXA = F.LEXA;
  const bob = (t, a = 5, f = 2) => Math.sin(t * f) * a;
  const talk = (t, t0, t1) => (t > t0 && t < t1 ? 0.3 + 0.4 * Math.abs(Math.sin(t * 15)) : 0);
  const lexo = (ctx, o) => F.lexo(ctx, { hat: false, ...o });
  const lexa = (ctx, o) => F.lexo(ctx, { pal: LEXA, bow: true, ...o });
  const FLOOR = 900;
  const room = (ctx, t, o) => F.room(ctx, t, o);

  const shots = [];
  const add = (a, draw, opts = {}) => shots.push({ at: a, draw, ...opts });

  // 0 title
  add(0, (ctx, t, s) => {
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2A2170'); g.addColorStop(1, '#5B3FB0'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
    const a = ease.outBack(clamp(t / 0.6), 2);
    ctx.save(); ctx.translate(560, 560); ctx.scale(a, a); F.blueBox(ctx, 0, 220, 1.7, clamp((t - 1.6) / 1.2)); ctx.restore();
    G.text(ctx, 'LEXO & LEXA', 1230, 330, { size: 60, fam: 'Inter', weight: 800, color: '#C9BBFF', align: 'center' });
    G.text(ctx, 'THE BLUE BOX', 1230, 500, { size: 120, fam: 'Bungee', color: '#FFD23F', stroke: '#0A0716', strokeW: 16, align: 'center' });
    G.text(ctx, 'English  ·  Level A1', 1230, 600, { size: 48, fam: 'Inter', weight: 700, color: '#FFFFFF', align: 'center' });
    lexo(ctx, { x: 1000, y: 1010, s: 0.62, eyes: 'happy', mouth: 0.3, t });
    lexa(ctx, { x: 1480, y: 1010, s: 0.62, eyes: 'happy', mouth: 0.3, t });
  }, { cam: Shots.push(1, 1.04) });

  // 1 wide kitchen: s0-2
  add(at(0, 0) - 0.3, (ctx, t, s) => {
    room(ctx, t);
    F.grand(ctx, { x: 960, y: 900, s: 1.0, t, face: 'smile' });
    F.table(ctx, 960, 690, 860);
    F.plate(ctx, 640, 690, 1); F.bread(ctx, 640, 676, 1);
    F.blueBox(ctx, 1010, 692, 0.8, 0);
    lexo(ctx, { x: 430, y: FLOOR + 40, s: 1.15, eyes: 'open', t, armL: 0.3, armR: 0.5 + 0.2 * Math.sin(t * 2) });
    lexa(ctx, { x: 1520, y: FLOOR + 40, s: 1.05, eyes: 'open', t, armL: 0.4, armR: 0.3, look: -1 });
  }, { in: 'dip', cam: Shots.push(1, 1.06) });

  // 2 grandfather: s3-4
  add(at(3, 0), (ctx, t, s) => {
    room(ctx, t, { wx: 1330 });
    F.grand(ctx, { x: 1180, y: 1090, s: 1.5, t, mouth: talk(t, at(3, 0.2), at(4, 1)), armR: 0.9 });
    F.table(ctx, 700, 760, 860);
    F.blueBox(ctx, 700, 764, 1.15, 0);
    if (t < at(4, 1)) G.bubble(ctx, t < at(4, 0) ? 'This box is old.' : 'It is for you.', 760, 230, 1000, 480, t, at(3, 0.1), at(4, 1), { size: 66 });
  }, { in: 'cut', cam: Shots.push(1, 1.05) });

  // 3 Lexa opens / Lexo bread: s5-8
  add(at(5, 0), (ctx, t, s) => {
    room(ctx, t, { wx: 1300 });
    F.table(ctx, 960, 740, 1100);
    F.plate(ctx, 520, 740, 1.3); F.bread(ctx, 520, 722, 1.3);
    const open = ease.outBack(clamp((t - at(7, 0.25)) / 0.5), 2);
    F.blueBox(ctx, 1280, 744, 1.25, open);
    const chew = t > at(8, 0) ? 0.25 + 0.25 * Math.abs(Math.sin(t * 9)) : 0;
    lexo(ctx, { x: 330, y: 1060, s: 1.3, eyes: t > at(8, 0) ? 'happy' : 'open', t, armL: 0.3, armR: t > at(8, 0) ? 1.3 : 0.9, mouth: chew, look: 1 });
    lexa(ctx, { x: 1640, y: 1060, s: 1.2, eyes: 'wide', t, armL: t > at(7, 0) ? 1.2 : 0.5, armR: 0.4, look: -1, mouth: t > at(5, 0) && t < at(5, 1) ? 0.4 : 0 });
    if (t > at(5, 0.1) && t < at(6, 0)) G.bubble(ctx, 'Open it now!', 1500, 380, 1620, 560, t, at(5, 0.1), at(5, 1), { size: 60 });
    if (t > at(6, 0.1) && t < at(7, 0)) G.bubble(ctx, 'Breakfast first!', 430, 380, 360, 600, t, at(6, 0.1), at(6, 1), { size: 60 });
  }, { in: 'cut', cam: Shots.pan(-30, 30) });

  // 4 inside the box: s9-11
  add(at(9, 0), (ctx, t, s) => {
    room(ctx, t, { wx: 1400 });
    F.table(ctx, 960, 830, 1500);
    F.blueBox(ctx, 960, 830, 2.4, 1);
    const rise = ease.outCubic(clamp((t - at(9, 0.1)) / 0.9));
    F.notebook(ctx, 960, lerp(700, 330, rise), 1.5, lerp(0.2, -0.05, rise));
  }, { in: 'cut', cam: Shots.push(1, 1.08) });

  // 5 grandfather: s12-13
  add(at(12, 0), (ctx, t, s) => {
    room(ctx, t, { wx: 1330 });
    F.grand(ctx, { x: 1200, y: 1090, s: 1.5, t, mouth: talk(t, at(12, 0.1), at(13, 1)), armL: 0.2, armR: 1.1 });
    F.notebook(ctx, 1010, 790, 1.2, -0.25);
    lexo(ctx, { x: 360, y: 1060, s: 1.2, eyes: 'open', t, armL: 0.3, armR: 0.3, look: 1 });
    if (t < at(13, 1)) G.bubble(ctx, t < at(13, 0) ? 'This is my travel notebook.' : 'I wrote it many years ago.', 700, 230, 1100, 480, t, at(12, 0.05), at(13, 1), { size: 62 });
  }, { in: 'cut', cam: Shots.push(1.04, 1) });

  // 6 notebook: boat page s14-16, then empty s17-18
  add(at(14, 0), (ctx, t, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6B4A2B'); g.addColorStop(1, '#4A301A'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
    const flip = t > at(17, 0) ? 1 : 0;
    const k = ease.outBack(clamp((t - at(14, 0.2)) / 0.6), 2);
    F.openNotebook(ctx, 960, 480, 1.28 * k, flip ? 'empty' : 'boat', t);
    lexo(ctx, { x: 250, y: 1130, s: 1.2, eyes: flip ? 'wide' : 'happy', t, armL: 0.6, armR: 1.1, look: 1 });
    lexa(ctx, { x: 1690, y: 1130, s: 1.1, eyes: 'open', t, armL: 0.5, armR: 0.4, look: -1 });
  }, { in: 'cut', cam: Shots.push(1, 1.06) });

  // 7 Lexa asks: s19
  add(at(19, 0), (ctx, t, s) => {
    room(ctx, t, { wx: 1330 });
    F.grand(ctx, { x: 1280, y: 1010, s: 1.2, t, face: 'smile' });
    F.table(ctx, 960, 790, 1200);
    F.notebook(ctx, 600, 765, 0.9, 0.2);
    lexa(ctx, { x: 520, y: 1070, s: 1.45, eyes: 'open', t, armL: 0.5, armR: 1.0, mouth: talk(t, at(19, 0.05), at(19, 0.8)), worried: true });
    lexo(ctx, { x: 920, y: 1100, s: 1.0, eyes: 'wide', t, look: -1 });
    G.bubble(ctx, 'Why are the pages empty?', 560, 200, 520, 500, t, at(19, 0.02), at(19, 1), { size: 66 });
  }, { in: 'cut', cam: Shots.push(1, 1.05) });

  // 8 grandfather answers: s20-24
  const lines8 = [['', 20], ['I did not finish my notebook.', 21], ['Now you can finish it.', 22], ['Go to many cities.', 23], ['Write one page in every city.', 24]];
  add(at(20, 0), (ctx, t, s) => {
    room(ctx, t, { wx: 1330 });
    F.grand(ctx, { x: 1170, y: 1100, s: 1.55, t, face: 'smile', mouth: t > at(21, 0) ? talk(t, at(21, 0), at(24, 1)) : 0, armL: 0.4, armR: 0.8 + 0.2 * Math.sin(t * 2) });
    F.table(ctx, 520, 900, 800);
    F.notebook(ctx, 520, 880, 1.0, -0.1);
    const pinsAt = [at(23, 0.2), at(23, 0.6), at(24, 0.3)];
    [[1520, 300], [1640, 420], [1450, 460]].forEach((p, i) => { const u = ease.outBack(clamp((t - pinsAt[i]) / 0.4), 2); if (u > 0) F.pin(ctx, p[0], p[1], 0.9 * u); });
    for (const [txt, i] of lines8) if (txt && t >= at(i, 0) - 0.05 && t <= at(i, 1) + 0.2) G.bubble(ctx, txt, 640, 200, 980, 520, t, at(i, 0), at(i, 1), { size: 62 });
  }, { in: 'cut', cam: Shots.push(1, 1.05) });

  // 9 map + yes: s25-27
  add(at(25, 0), (ctx, t, s) => {
    room(ctx, t, { wx: 1400 });
    F.table(ctx, 960, 800, 1500);
    F.blueBox(ctx, 1500, 804, 0.9, 1);
    F.map(ctx, 960, 560, 1.7, -0.04, t);
    lexo(ctx, { x: 330, y: 1060, s: 1.35, eyes: 'open', t, armL: 0.4, armR: 0.8, look: 1 });
    lexa(ctx, { x: 1590, y: 1060, s: 1.2, eyes: 'open', t, armL: 0.4, armR: 0.5, look: -1 });
    if (t > S.ev.yes) {
      G.bubble(ctx, 'Yes!', 400, 300, 360, 560, t, S.ev.yes, at(27, 1) + 0.6, { size: 90 });
      G.bubble(ctx, 'Yes!', 1500, 300, 1560, 560, t, S.ev.yes, at(27, 1) + 0.6, { size: 90 });
    }
  }, { in: 'cut', cam: Shots.push(1, 1.07) });

  // 10 "Good... breakfast": s28-29
  add(at(28, 0), (ctx, t, s) => {
    room(ctx, t, { wx: 1330 });
    F.grand(ctx, { x: 1230, y: 1090, s: 1.5, t, mouth: talk(t, at(28, 0.05), at(29, 1)), face: 'laugh', armR: 1.0, armL: 0.5 });
    F.table(ctx, 620, 800, 900);
    F.plate(ctx, 500, 800, 1.2); F.bread(ctx, 500, 784, 1.2);
    lexo(ctx, { x: 360, y: 1130, s: 1.1, eyes: 'wide', t, armL: 0.4, armR: 0.8, look: 1 });
    G.bubble(ctx, t < at(29, 0) ? 'Good!' : 'But first, eat your breakfast.', 780, 210, 1130, 500, t, at(28, 0.02), at(29, 1), { size: 64 });
  }, { in: 'cut', cam: Shots.push(1, 1.05) });

  // 11 happy ending: s30-31
  add(at(30, 0), (ctx, t, s) => {
    room(ctx, t);
    F.grand(ctx, { x: 1290, y: 900, s: 1.0, t, face: 'laugh', armL: 0.6 });
    F.table(ctx, 1290, 700, 700);
    lexa(ctx, { x: 1640, y: FLOOR + 40, s: 1.0, eyes: 'happy', t, armL: 0.6, armR: 0.6, mouth: 0.3 });
    lexo(ctx, { x: 700, y: 1000 + bob(t, 4, 3), s: 1.5, eyes: 'happy', t, armL: 0.3, armR: 1.4, mouth: 0.35 + 0.2 * Math.abs(Math.sin(t * 6)) });
    F.bread(ctx, 600, 560, 1.1);
  }, { in: 'cut', cam: Shots.push(1, 1.06) });

  // end card
  add(S.CARD, (ctx, t, s) => {
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1B1740'); g.addColorStop(1, '#3B2A7A'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
    G.text(ctx, 'WORDS FROM THIS STORY', 760, 120, { size: 52, fam: 'Inter', weight: 800, color: '#C9BBFF', align: 'center' });
    const items = [['box', 'a thing you keep other things in'], ['old', 'not new'], ['open', 'the opposite of close'], ['grandfather', 'the father of your mother or father'], ['page', 'one side of paper in a book']];
    items.forEach(([w, d], i) => {
      const u = ease.outBack(clamp((t - S.CARD - 0.1 - i * 0.22) / 0.3), 2);
      ctx.save(); ctx.translate(760, 270 + i * 165); ctx.scale(u, u); ctx.globalAlpha = clamp(u);
      G.rrect(ctx, -620, -68, 1240, 138, 28, { fill: '#FFF7D6', lw: 5, seed: 440 + i });
      G.text(ctx, w.toUpperCase(), -560, 8, { size: 62, fam: 'Inter', weight: 900, color: '#3B2A7A', align: 'left' });
      G.text(ctx, d, -560, 52, { size: 34, fam: 'Inter', weight: 600, color: '#6A5CA8', align: 'left' });
      ctx.restore();
    });
    lexo(ctx, { x: 1500, y: 880, s: 0.95, eyes: 'happy', mouth: 0.3, t });
    lexa(ctx, { x: 1760, y: 900, s: 0.8, eyes: 'happy', mouth: 0.3, t });
    G.text(ctx, 'LEXIS', 1630, 980, { size: 70, fam: 'Bungee', color: '#FFD23F', align: 'center' });
  }, { in: 'dip' });

  const film = Shots.film(shots, { end: S.DURATION });
  Studio.film({
    draw(ctx, t) {
      film(ctx, t);
      if (t >= S.L[0].t0 - 0.2 && t < S.CARD) F.captions(ctx, t);
    },
    post: { paper: 0.25, vignette: 0.4, grain: 0.05 },
  });
})();
