// PIRAT KITI — Hikaye 1 (Lexo & Lexa korsan serisi), yatay 1920x1080. film.js'teki F.pirate/F.ship/F.sea/F.sky/F.island/F.chest/F.map/F.pool/F.fog... ustune
// yatay arka planlar ve Shorts sahnelerinden tasinan yardimcilar (kazan, kase, pusula, kaya, yagmur, denizalti...). Metin yok: ekran yazilari cumlelerden gelir (S.quote).
(function () {
  const U = globalThis.U, G = globalThis.G, F = globalThis.F, S = globalThis.SCORE;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const INK = '#1B1740';
  const bob = (t, a = 6, f = 2) => Math.sin(t * f) * a;

  // ---------- backgrounds ----------
  const SKY = { day: ['#7EC8F0', '#CDEBFA'], night: ['#0A1030', '#27306B'], dusk: ['#3B2A6B', '#F2A05A'], storm: ['#232B3C', '#56607A'], fog: ['#3E5560', '#8FA8A6'], inside: ['#12365A', '#1E5A7E'] };
  F.sky2 = (ctx, t, kind = 'day', moon = true) => {
    const c = SKY[kind] || SKY.day;
    F.sky(ctx, t, c[0], c[1], kind === 'night');
    if (kind === 'night' && moon) F.moon(ctx, 1500, 200, 80);
  };
  F.seaBy = (ctx, t, kind = 'day', y0 = 560) => {
    const col = kind === 'night' ? ['#16356B', '#0B1C3F'] : kind === 'storm' ? ['#24476E', '#12294A'] : kind === 'fog' ? ['#4C6C74', '#2A4650'] : ['#3F8FD0', '#1F5FA0'];
    F.sea(ctx, t, y0, col[0], col[1]);
  };
  // gemi guvertesi: tahta zemin (y'den asagi) + arka korkuluk
  F.deck = (ctx, y = 760, storm = false) => {
    const wood = storm ? '#4E3720' : '#7A5230';
    G.poly(ctx, [[-50, y], [W + 50, y], [W + 50, H + 50], [-50, H + 50]], { fill: wood, lw: 6, seed: 300, hatch: { color: 'rgba(0,0,0,0.24)', gap: 14 } });
    for (let i = 0; i < 12; i++) G.line(ctx, [[i * 190 - 60, y], [i * 190 - 150, H]], { color: 'rgba(0,0,0,0.26)', lw: 3, seed: 301 + i });
    G.rrect(ctx, -40, y - 62, W + 80, 16, 4, { fill: '#5A3A1E', lw: 4, seed: 330 });
    for (let i = 0; i < 14; i++) G.rrect(ctx, i * 150 + 20, y - 62, 18, 62, 3, { fill: '#6B4423', lw: 3.5, seed: 331 + i });
  };
  F.ship0 = (ctx, t, kind = 'day', y = 760) => { F.sky2(ctx, t, kind); F.seaBy(ctx, t, kind, y - 200); F.deck(ctx, y, kind === 'storm'); };
  F.beach = (ctx, t, kind = 'night', y = 700) => {
    F.sky2(ctx, t, kind); F.seaBy(ctx, t, kind, y - 150);
    G.poly(ctx, [[-50, y], [W + 50, y - 24], [W + 50, H + 50], [-50, H + 50]], { fill: '#C9B27A', lw: 6, seed: 310, hatch: { color: 'rgba(90,60,20,0.18)', gap: 10 } });
  };
  F.mast = (ctx, x, y0, y1, w = 26) => G.line(ctx, [[x, y0], [x, y1]], { color: '#4A2F18', lw: w, seed: 340 });

  // ---------- small props ----------
  F.pot = (ctx, x, y, s, col, t, steam = true) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.rrect(ctx, -130, -150, 260, 150, 26, { fill: '#4A4F5C', lw: 6, seed: 610 });
    G.ellipse(ctx, 0, -150, 130, 34, { fill: col, lw: 5, seed: 611 });
    G.ellipse(ctx, -142, -100, 22, 22, { fill: '#4A4F5C', lw: 5, seed: 612 });
    G.ellipse(ctx, 142, -100, 22, 22, { fill: '#4A4F5C', lw: 5, seed: 613 });
    if (steam) for (let i = 0; i < 3; i++) G.line(ctx, [[(i - 1) * 50, -190], [(i - 1) * 50 + 14 * Math.sin(t * 3 + i), -240], [(i - 1) * 50, -290]], { color: 'rgba(255,255,255,0.75)', lw: 10, seed: 614 + i });
    ctx.restore();
  };
  F.bowl = (ctx, x, y, s, col) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); G.poly(ctx, [[-90, -40], [90, -40], [60, 30], [-60, 30]], { fill: '#E9E6F5', lw: 5, seed: 630 }); G.ellipse(ctx, 0, -40, 90, 20, { fill: col, lw: 4, seed: 631 }); ctx.restore(); };
  F.spoon = (ctx, x, y, dx, dy) => { G.line(ctx, [[x, y], [x + dx, y + dy]], { color: '#C9CFD8', lw: 12, seed: 640 }); G.ellipse(ctx, x + dx, y + dy, 20, 28, { fill: '#C9CFD8', lw: 4, seed: 641 }); };
  F.fish = (ctx, x, y, s, flip = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); G.ellipse(ctx, 0, 0, 60, 34, { fill: '#6FB6D6', lw: 5, seed: 650 }); G.poly(ctx, [[50, 0], [96, -30], [96, 30]], { fill: '#4F96B8', lw: 5, seed: 651 }); G.ellipse(ctx, -28, -8, 6, 6, { fill: INK, lw: 0, seed: 652 }); ctx.restore(); };
  F.boat = (ctx, x, y, s, t) => { ctx.save(); ctx.translate(x, y + bob(t, 10, 2.5)); ctx.rotate(Math.sin(t * 2) * 0.03); ctx.scale(s, s); G.poly(ctx, [[-230, 0], [230, 0], [170, 90], [-170, 90]], { fill: '#8C5A32', lw: 7, seed: 620, hatch: { color: 'rgba(0,0,0,0.2)', gap: 14 } }); ctx.restore(); };
  F.sack = (ctx, x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); G.ellipse(ctx, 0, 0, 70, 80, { fill: '#C9A46A', lw: 5, seed: 660 }); G.poly(ctx, [[-30, -70], [30, -70], [20, -100], [-20, -100]], { fill: '#C9A46A', lw: 5, seed: 661 }); ctx.restore(); };
  F.rock = (ctx, x, y, s, col = '#7C7A85') => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); G.poly(ctx, [[-120, 0], [-80, -110], [-10, -150], [70, -100], [130, 0]], { fill: col, lw: 6, seed: 700, hatch: { color: 'rgba(0,0,0,0.22)', gap: 12 } }); ctx.restore(); };
  F.compass = (ctx, x, y, s, needle, upside = false) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (upside) ctx.rotate(Math.PI);
    G.ellipse(ctx, 0, 0, 120, 120, { fill: '#C9A24A', lw: 7, seed: 710 }); G.ellipse(ctx, 0, 0, 92, 92, { fill: '#FBF1D4', lw: 4, seed: 711 });
    ctx.save(); ctx.rotate(needle); G.poly(ctx, [[0, -80], [14, 0], [-14, 0]], { fill: '#D6402E', lw: 3, seed: 712 }); G.poly(ctx, [[0, 80], [14, 0], [-14, 0]], { fill: '#2A3A5A', lw: 3, seed: 713 }); ctx.restore();
    G.text(ctx, 'N', 0, -62, { size: 34, fam: 'Bungee', color: '#7A2A22', align: 'center' });
    ctx.restore();
  };
  F.bucket = (ctx, x, y, s = 1, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); G.poly(ctx, [[-60, -70], [60, -70], [46, 0], [-46, 0]], { fill: '#8FA2B8', lw: 5, seed: 670, hatch: { color: 'rgba(0,0,0,0.18)', gap: 10 } }); G.ellipse(ctx, 0, -70, 60, 14, { fill: '#5E6E82', lw: 4, seed: 671 }); ctx.restore(); };
  F.chefHat = (ctx, x, y, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); G.rrect(ctx, -50, -20, 100, 34, 8, { fill: '#FFFFFF', lw: 4.5, seed: 680 }); for (const [cx, r] of [[-38, 34], [0, 42], [38, 34]]) G.ellipse(ctx, cx, -50, r, r, { fill: '#FFFFFF', lw: 4.5, seed: 681 + cx }); ctx.restore(); };
  F.lantern = (ctx, x, y, s = 1, t = 0) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 200); g.addColorStop(0, 'rgba(255,205,100,0.75)'); g.addColorStop(1, 'rgba(255,205,100,0)'); ctx.fillStyle = g; ctx.fillRect(-220, -220, 440, 440); ctx.restore(); G.rrect(ctx, -22, -30, 44, 60, 8, { fill: '#F2B53C', lw: 4, seed: 690 }); G.line(ctx, [[-14, -30], [0, -50], [14, -30]], { color: INK, lw: 4, seed: 691 }); ctx.restore(); };
  F.ticket = (ctx, x, y, s = 1, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); G.rrect(ctx, -60, -32, 120, 64, 8, { fill: '#FFD23F', lw: 4, seed: 695 }); G.ellipse(ctx, 0, 0, 16, 16, { fill: '#E9A800', lw: 3, seed: 696 }); ctx.restore(); };
  F.coin = (ctx, x, y, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); G.ellipse(ctx, 0, 0, 22, 22, { fill: '#FFD23F', lw: 4, seed: 697 }); G.ellipse(ctx, 0, 0, 12, 12, { fill: '#E9A800', lw: 2, seed: 698 }); ctx.restore(); };
  F.note = (ctx, x, y, s = 1, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); G.tornPaper(ctx, -150, -100, 300, 200, { seed: 160, fill: '#FFF7D6' }); for (let i = 0; i < 3; i++) G.line(ctx, [[-110, -40 + i * 40], [110, -40 + i * 40 + (i % 2) * 4]], { color: '#6A5CA8', lw: 5, seed: 161 + i }); ctx.restore(); };
  F.zzz = (ctx, t, x, y) => { for (let i = 0; i < 3; i++) { const k = (t * 0.8 + i * 0.33) % 1; G.text(ctx, 'Z', x + i * 40 + k * 30, y - k * 150 - i * 30, { size: 60 + i * 20, fam: 'Bungee', color: '#E9E6F5', stroke: '#0A0716', strokeW: 8, align: 'center' }); } };
  F.wheel = (ctx, x, y, s, rot) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(rot); G.ellipse(ctx, 0, 0, 120, 120, { fill: 'rgba(0,0,0,0)', lw: 16, seed: 760 }); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; G.line(ctx, [[Math.cos(a) * -140, Math.sin(a) * -140], [Math.cos(a) * 140, Math.sin(a) * 140]], { color: '#8A5A2B', lw: 14, seed: 761 + k }); } G.ellipse(ctx, 0, 0, 26, 26, { fill: '#C9A24A', lw: 5, seed: 770 }); ctx.restore(); };
  F.rollShip = (ctx, x, y, sc, t, amp = 0.12) => { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2.6) * amp); F.ship(ctx, 0, 0, sc, t, false); ctx.restore(); };
  F.hammock = (ctx, x, y, w, t) => { const sag = 70 + Math.sin(t * 1.6) * 8; G.line(ctx, [[x - w / 2, y - 120], [x, y + sag], [x + w / 2, y - 120]], { color: '#C9A46A', lw: 34, seed: 780 }); G.line(ctx, [[x - w / 2, y - 120], [x - w / 2, y - 220]], { color: '#6B4423', lw: 8, seed: 781 }); G.line(ctx, [[x + w / 2, y - 120], [x + w / 2, y - 220]], { color: '#6B4423', lw: 8, seed: 782 }); };
  F.pillow = (ctx, x, y, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); G.rrect(ctx, -60, -30, 120, 60, 22, { fill: '#FFFFFF', lw: 4.5, seed: 785 }); ctx.restore(); };
  // sari denizalti (E5): yan gorunus, kule + periskop + yuvarlak pencere
  F.sub = (ctx, x, y, s = 1, t = 0, hatch = 0) => {
    ctx.save(); ctx.translate(x, y + bob(t, 8, 1.8)); ctx.scale(s, s);
    G.ellipse(ctx, 0, 0, 300, 120, { fill: '#F2C230', lw: 7, seed: 800, hatch: { color: 'rgba(120,70,0,0.2)', gap: 12 } });
    G.rrect(ctx, -60, -190, 120, 90, 18, { fill: '#E5B125', lw: 6, seed: 801 });
    G.line(ctx, [[0, -190], [0, -250], [40, -250]], { color: '#8E97A8', lw: 10, seed: 802 });
    for (const px of [-150, -50, 50, 150]) { G.ellipse(ctx, px, -6, 32, 32, { fill: '#9ED8F0', lw: 5, seed: 803 + px }); }
    G.poly(ctx, [[300, 0], [370, -50], [370, 50]], { fill: '#E5B125', lw: 6, seed: 810 });
    G.poly(ctx, [[-290, 0], [-350, -60], [-350, 60]], { fill: '#E5B125', lw: 6, seed: 811 });
    if (hatch > 0) { ctx.save(); ctx.translate(0, -190 - 36 * hatch); G.ellipse(ctx, 0, 0, 50 * (0.6 + 0.4 * hatch), 16, { fill: '#6C5A18', lw: 4, seed: 812 }); ctx.restore(); }
    ctx.restore();
  };
  F.subIn = (ctx, t) => { // denizalti ici: yuvarlak pencere, sakin su
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2E5E7E'); g.addColorStop(1, '#1B3550'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
    G.rrect(ctx, 0, 820, W, 300, 0, { fill: '#8E97A8', lw: 6, seed: 820, hatch: { color: 'rgba(0,0,0,0.2)', gap: 16 } });
    for (const px of [380, 960, 1540]) { G.ellipse(ctx, px, 360, 150, 150, { fill: '#2C7BA8', lw: 14, seed: 821 + px }); G.ellipse(ctx, px, 360, 120, 120, { fill: '#5FB6DA', lw: 0, seed: 822 + px }); F.fish(ctx, px + Math.sin(t * 0.7 + px) * 40, 360 + 20, 0.9, Math.sin(t * 0.7 + px) > 0 ? -1 : 1); }
  };
  // ---------- weather ----------
  F.rain = (ctx, t, n = 70) => { for (let i = 0; i < n; i++) { const x = ((i * 97 + t * 380) % 2100) - 100, y = ((i * 211 + t * 1500) % 1300) - 100; G.line(ctx, [[x, y], [x - 34, y + 100]], { color: 'rgba(215,232,255,0.55)', lw: 5, seed: 830 + (i % 40) }); } };
  const flashAt = (t, ts) => { let a = 0; ts.forEach((x) => { const d = t - x; if (d > 0 && d < 0.5) a = Math.max(a, (1 - d / 0.5) * (d < 0.12 ? 1 : 0.6)); }); return a; };
  F.flash = (ctx, t, ts) => { const a = flashAt(t, ts); if (a > 0) { ctx.save(); ctx.fillStyle = `rgba(255,255,235,${0.55 * a})`; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore(); } };

  // ---------- text from the story (translated automatically with the narration) ----------
  // S.quote(i): konusma baloncugu metni = cumledeki tirnak ici parcalar (tirnak bir sonraki cumleye tasabilir; paragraf basinda sifirlanir). Yoksa null.
  const OPEN = '„«「『', CLOSE = '»」』', TOG = '"“”';
  let QC = null;
  const buildQ = () => {
    QC = []; let inQ = false, key = null;
    S.L.forEach((l) => {
      const k = l.c + ':' + l.p; if (k !== key) { inQ = false; key = k; }
      const segs = []; let cur = '';
      const flush = () => { if (cur.trim()) segs.push(cur.trim()); cur = ''; };
      for (const ch of l.text) {
        if (OPEN.includes(ch)) inQ = true;
        else if (CLOSE.includes(ch)) { if (inQ) flush(); inQ = false; }
        else if (TOG.includes(ch)) { if (inQ) flush(); inQ = !inQ; }
        else if (inQ) cur += ch;
      }
      flush(); QC.push(segs.length ? segs.join(' ') : null);
    });
  };
  S.quote = (i) => { if (!QC) buildQ(); return QC[i]; };
  F.txt = (ctx, s, x, y, size, col = '#FFD23F') => G.text(ctx, s, x, y, { size, fam: 'Bungee', color: col, stroke: '#0A0716', strokeW: 14, align: 'center' });
})();
