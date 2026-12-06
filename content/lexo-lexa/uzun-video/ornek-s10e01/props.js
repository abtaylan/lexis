// PROPS — Istanbul kitchen, grandfather, blue box, notebook, map (yatay 1920x1080)
(function () {
  const U = globalThis.U, G = globalThis.G, F = globalThis.F;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const INK = '#1B1740';

  // ---- Istanbul window (skyline: domes, slim towers, Galata-like tower, sea, gull) ----
  F.window = function (ctx, x, y, w, h, t) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#8FD3F4'); g.addColorStop(1, '#FFE9C2');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#FFF3B0'; ctx.beginPath(); ctx.arc(x + w * 0.8, y + h * 0.22, 34, 0, 7); ctx.fill();
    const base = y + h * 0.72;
    ctx.fillStyle = '#9FB4D6';
    ctx.beginPath(); ctx.ellipse(x + w * 0.3, base, w * 0.17, h * 0.2, 0, Math.PI, 0); ctx.fill();               // dome
    for (const k of [0.1, 0.5]) { ctx.fillRect(x + w * k - 6, base - h * 0.42, 12, h * 0.42); ctx.beginPath(); ctx.moveTo(x + w * k - 9, base - h * 0.42); ctx.lineTo(x + w * k, base - h * 0.54); ctx.lineTo(x + w * k + 9, base - h * 0.42); ctx.fill(); }
    ctx.fillStyle = '#8A9FC4';
    ctx.fillRect(x + w * 0.68, base - h * 0.4, 24, h * 0.4); ctx.beginPath(); ctx.moveTo(x + w * 0.68 - 6, base - h * 0.4); ctx.lineTo(x + w * 0.68 + 12, base - h * 0.52); ctx.lineTo(x + w * 0.68 + 30, base - h * 0.4); ctx.fill();
    ctx.fillStyle = '#4C9BD0'; ctx.fillRect(x, base, w, y + h - base);                                           // sea
    for (let i = 0; i < 4; i++) { const yy = base + 12 + i * 16; G.line(ctx, [[x, yy], [x + w, yy + Math.sin(t + i) * 4]], { color: 'rgba(255,255,255,0.5)', lw: 3, seed: 500 + i }); }
    const gx = x + ((t * 40) % (w + 80)) - 40, gy = y + h * 0.3 + Math.sin(t * 3) * 8;                             // gull
    G.line(ctx, [[gx - 18, gy], [gx, gy - 9 - Math.sin(t * 9) * 5], [gx + 18, gy]], { color: '#FFFFFF', lw: 5, outline: 0, seed: 510 });
    ctx.restore();
    G.rrect(ctx, x, y, w, h, 6, { fill: 'rgba(0,0,0,0)', lw: 12, seed: 520 });
    G.line(ctx, [[x + w / 2, y], [x + w / 2, y + h]], { color: INK, lw: 8, seed: 521 });
    G.line(ctx, [[x, y + h / 2], [x + w, y + h / 2]], { color: INK, lw: 8, seed: 522 });
  };

  // ---- kitchen room: wall, floor, window, shelf ----
  F.room = function (ctx, t, o = {}) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#F6E2BC'); g.addColorStop(1, '#EBCB98');
    ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
    G.poly(ctx, [[-60, 760], [W + 60, 760], [W + 60, H + 80], [-60, H + 80]], { fill: '#C79760', lw: 6, seed: 530, hatch: { color: 'rgba(80,40,10,0.18)', gap: 22 } });
    F.window(ctx, o.wx ?? 1250, o.wy ?? 130, o.ww ?? 420, o.wh ?? 360, t);
    G.poly(ctx, [[(o.wx ?? 1250) - 70, 110], [(o.wx ?? 1250) - 6, 110], [(o.wx ?? 1250) - 20, 520], [(o.wx ?? 1250) - 80, 520]], { fill: '#E17A66', lw: 5, seed: 531 });
    G.poly(ctx, [[(o.wx ?? 1250) + (o.ww ?? 420) + 6, 110], [(o.wx ?? 1250) + (o.ww ?? 420) + 70, 110], [(o.wx ?? 1250) + (o.ww ?? 420) + 80, 520], [(o.wx ?? 1250) + (o.ww ?? 420) + 20, 520]], { fill: '#E17A66', lw: 5, seed: 532 });
    // shelf with tea set + framed picture
    G.rrect(ctx, 150, 330, 440, 18, 6, { fill: '#8A5A33', lw: 5, seed: 533 });
    for (let i = 0; i < 3; i++) { G.rrect(ctx, 190 + i * 70, 280, 44, 50, 8, { fill: i === 1 ? '#E85D5D' : '#FFFFFF', lw: 4, seed: 534 + i }); }
    G.ellipse(ctx, 440, 300, 38, 30, { fill: '#2FB8A8', lw: 5, seed: 540 });
    G.rrect(ctx, 400, 120, 190, 130, 8, { fill: '#9FD0E8', lw: 8, seed: 541 });
    G.poly(ctx, [[408, 240], [470, 170], [510, 215], [545, 185], [583, 240]], { fill: '#5E9E6B', lw: 4, seed: 542 });
  };

  F.table = function (ctx, cx, topY = 700, w = 820) {
    G.poly(ctx, [[cx - w / 2 + 20, topY + 40], [cx + w / 2 - 20, topY + 40], [cx + w / 2 - 20, H + 60], [cx - w / 2 + 20, H + 60]], { fill: '#A8703F', lw: 6, seed: 550, hatch: { color: 'rgba(60,25,0,0.2)', gap: 16 } });
    G.rrect(ctx, cx - w / 2, topY, w, 52, 14, { fill: '#C98B52', lw: 6, seed: 551 });
  };

  F.bread = function (ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.ellipse(ctx, 0, 0, 62, 28, { fill: '#E4B26A', lw: 5, seed: 560 });
    for (let i = -1; i <= 1; i++) G.line(ctx, [[i * 24 - 6, -12], [i * 24 + 6, 8]], { color: '#B67F3A', lw: 5, outline: 0, seed: 561 + i });
    ctx.restore();
  };
  F.plate = function (ctx, x, y, s = 1) { G.ellipse(ctx, x, y, 90 * s, 22 * s, { fill: '#FFFFFF', lw: 5, seed: 570 }); };

  // ---- blue box: (x, y) = bottom centre; open 0..1 ----
  F.blueBox = function (ctx, x, y, s = 1, open = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (open > 0) G.rrect(ctx, -130, -150 - 120 * open, 260, 120 * open + 20, 10, { fill: '#3B7BE0', lw: 5, seed: 580 });   // lid, standing open
    G.rrect(ctx, -140, -150, 280, 150, 14, { fill: '#2F6FD6', lw: 6, seed: 581, hatch: { color: 'rgba(0,0,40,0.18)', gap: 12 } });
    if (open > 0) G.ellipse(ctx, 0, -146, 120, 14, { fill: '#10224D', lw: 0, seed: 582 });
    else { G.rrect(ctx, -146, -178, 292, 44, 12, { fill: '#4A8BEF', lw: 6, seed: 583 }); G.ellipse(ctx, 0, -134, 16, 16, { fill: '#FFD23F', lw: 4, seed: 584 }); }
    G.line(ctx, [[-110, -60], [110, -60]], { color: '#FFD23F', lw: 8, outline: 0, seed: 585 });
    ctx.restore();
  };

  // ---- closed notebook: (x, y) = centre ----
  F.notebook = function (ctx, x, y, s = 1, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    G.rrect(ctx, -90, -125, 180, 250, 12, { fill: '#8A5A33', lw: 6, seed: 590, hatch: { color: 'rgba(0,0,0,0.2)', gap: 10 } });
    G.rrect(ctx, -90, -125, 24, 250, 8, { fill: '#6B4222', lw: 4, seed: 591 });
    G.rrect(ctx, -40, -70, 100, 70, 8, { fill: '#E9CFA0', lw: 4, seed: 592 });
    G.line(ctx, [[-22, -50], [42, -50]], { color: '#6B4222', lw: 5, outline: 0, seed: 593 });
    G.line(ctx, [[-22, -30], [30, -30]], { color: '#6B4222', lw: 5, outline: 0, seed: 594 });
    ctx.restore();
  };

  // ---- open notebook, centred: mode 'boat' (first page drawing + line) | 'empty' ----
  F.openNotebook = function (ctx, x, y, s, mode, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.rrect(ctx, -330, -230, 660, 460, 14, { fill: '#8A5A33', lw: 7, seed: 600 });
    G.rrect(ctx, -310, -210, 300, 420, 8, { fill: '#FBF4E1', lw: 4, seed: 601 });
    G.rrect(ctx, 10, -210, 300, 420, 8, { fill: '#FBF4E1', lw: 4, seed: 602 });
    for (const sx of [-310, 10]) for (let i = 0; i < 9; i++) G.line(ctx, [[sx + 24, -150 + i * 44], [sx + 276, -150 + i * 44]], { color: 'rgba(120,150,200,0.45)', lw: 3, outline: 0, seed: 610 + i });
    if (mode === 'boat') {
      ctx.save(); ctx.translate(160, -40 + Math.sin(t * 1.5) * 4);
      G.poly(ctx, [[-90, 30], [90, 30], [60, 80], [-60, 80]], { fill: '#C94F4F', lw: 5, seed: 620 });
      G.line(ctx, [[0, 30], [0, -110]], { color: INK, lw: 6, seed: 621 });
      G.poly(ctx, [[8, -104], [8, 20], [80, 20]], { fill: '#FFFFFF', lw: 5, seed: 622 });
      G.poly(ctx, [[-8, -90], [-8, 20], [-62, 20]], { fill: '#FFD23F', lw: 5, seed: 623 });
      G.line(ctx, [[-110, 96], [-60, 88], [-10, 98], [40, 88], [90, 98], [130, 90]], { color: '#3B7BE0', lw: 6, seed: 624 });
      ctx.restore();
      { // defter satiri sayfaya sigsin: uzunsa iki satira bol (bosluktan, yoksa ortadan), boyutu kucult
        const txt = globalThis.SCORE.TX.nb, maxW = 250, lang = globalThis.SCORE.LANG;
        const opt = { fam: 'Caveat', weight: 700, color: '#3B2A7A', align: 'center' };
        if (G.measure(ctx, txt, 34, 'Caveat', 700, lang) <= maxW) G.text(ctx, txt, 160, 172, { size: 34, ...opt });
        else {
          const chars = [...txt]; let cut = Math.floor(chars.length / 2);
          for (let d = 0; d < chars.length / 2; d++) { if (chars[cut + d] === ' ') { cut += d; break; } if (chars[cut - d] === ' ') { cut -= d; break; } }
          const a = chars.slice(0, cut).join('').trim(), b = chars.slice(cut).join('').trim();
          const size = Math.min(30, 30 * maxW / Math.max(G.measure(ctx, a, 30, 'Caveat', 700, lang), G.measure(ctx, b, 30, 'Caveat', 700, lang)));
          G.text(ctx, a, 160, 152, { size, ...opt }); G.text(ctx, b, 160, 152 + size * 1.15, { size, ...opt });
        }
      }
    } else {
      G.text(ctx, '?', 160, 40, { size: 190, fam: 'Bungee', color: 'rgba(120,100,170,0.35)', align: 'center' });
      G.text(ctx, '?', -160, 40, { size: 190, fam: 'Bungee', color: 'rgba(120,100,170,0.35)', align: 'center' });
    }
    ctx.restore();
  };

  F.map = function (ctx, x, y, s = 1, rot = 0, t = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    G.poly(ctx, [[-200, -130], [200, -140], [210, 130], [-190, 140]], { fill: '#EAD3A0', lw: 6, seed: 640, hatch: { color: 'rgba(120,80,20,0.16)', gap: 14 } });
    G.poly(ctx, [[-150, -60], [-60, -90], [-20, -30], [-80, 20], [-150, 0]], { fill: '#8DBE7A', lw: 4, seed: 641 });
    G.poly(ctx, [[40, -20], [140, -60], [170, 20], [110, 80], [30, 60]], { fill: '#8DBE7A', lw: 4, seed: 642 });
    const pts = [[-100, 0], [-30, 70], [60, 30], [120, 10]];
    const n = 2 + Math.floor((t * 2) % 3);
    G.line(ctx, pts, { color: '#C94F4F', lw: 6, seed: 643, dash: [14, 12] });
    pts.forEach((p, i) => { ctx.fillStyle = i === pts.length - 1 ? '#C94F4F' : '#FFD23F'; ctx.beginPath(); ctx.arc(p[0], p[1], 11, 0, 7); ctx.fill(); });
    ctx.restore();
  };

  // ---- Grandfather: (x, y) = feet. face: 'smile'|'talk'|'laugh'. Cardigan, white moustache, round glasses ----
  F.grand = function (ctx, o) {
    const { x, y, s = 1, mouth = 0, face = 'smile', armL = 0.2, armR = 0.2, t = 0, flip = 1 } = o;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
    G.limb(ctx, [[-26, -190], [-30, -90], [-34, -4]], { color: '#3A3A5C', lw: 30, seed: 650 });
    G.limb(ctx, [[26, -190], [30, -90], [34, -4]], { color: '#3A3A5C', lw: 30, seed: 651 });
    G.ellipse(ctx, -40, -2, 34, 14, { fill: '#2A1E16', lw: 4, seed: 652 }); G.ellipse(ctx, 40, -2, 34, 14, { fill: '#2A1E16', lw: 4, seed: 653 });
    for (const [sd, a] of [[-1, armL], [1, armR]]) G.limb(ctx, [[sd * 86, -300], [sd * (118 + 30 * Math.sin(a)), -230 - 80 * a], [sd * (110 + 50 * a), -170 - 150 * a]], { color: '#8A5A3B', lw: 36, seed: 654 + sd });
    G.ellipse(ctx, 0, -270, 100, 130, { fill: '#8A5A3B', lw: 6, seed: 656, hatch: { color: 'rgba(40,10,0,0.2)', gap: 12 } });
    G.poly(ctx, [[-24, -390], [24, -390], [0, -250]], { fill: '#F4F0E6', lw: 4, seed: 657 });                      // shirt
    for (const sd of [-1, 1]) G.ellipse(ctx, sd * (110 + 50 * (sd < 0 ? armL : armR)), -170 - 150 * (sd < 0 ? armL : armR), 20, 20, { fill: '#F2D2B0', lw: 4, seed: 658 + sd });
    G.limb(ctx, [[0, -392], [0, -410]], { color: '#F2D2B0', lw: 34, seed: 660 });
    G.ellipse(ctx, 0, -470, 74, 80, { fill: '#F2D2B0', lw: 6, seed: 661 });                                         // head
    G.ellipse(ctx, -72, -470, 14, 36, { fill: '#F4F0E6', lw: 4, seed: 662 }); G.ellipse(ctx, 72, -470, 14, 36, { fill: '#F4F0E6', lw: 4, seed: 663 });
    G.poly(ctx, [[-60, -520], [-20, -552], [30, -548], [64, -516], [40, -526], [0, -532], [-40, -526]], { fill: '#F4F0E6', lw: 4, seed: 664 });
    for (const sd of [-1, 1]) {
      G.ellipse(ctx, sd * 30, -476, 22, 22, { fill: '#FFFFFF', lw: 4, seed: 665 + sd });
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(sd * 30, -474, face === 'laugh' ? 0 : 6, 0, 7); ctx.fill();
      if (face === 'laugh') G.line(ctx, [[sd * 30 - 14, -472], [sd * 30, -486], [sd * 30 + 14, -472]], { color: INK, lw: 5, seed: 668 + sd });
      G.line(ctx, [[sd * 30 - 14, -508], [sd * 30 + 14, -514]], { color: '#F4F0E6', lw: 8, outline: 0, seed: 670 + sd });
    }
    G.line(ctx, [[-8, -476], [8, -476]], { color: INK, lw: 4, seed: 672 });
    G.poly(ctx, [[-46, -436], [-10, -450], [0, -444], [10, -450], [46, -436], [24, -418], [0, -428], [-24, -418]], { fill: '#F4F0E6', lw: 4, seed: 673 });   // moustache
    if (mouth > 0.05) G.ellipse(ctx, 0, -400, 16 + 8 * mouth, 5 + 16 * mouth, { fill: '#3B1230', lw: 4, seed: 674 });
    else G.line(ctx, [[-16, -404], [0, -394], [16, -404]], { color: INK, lw: 5, seed: 675 });
    ctx.restore();
  };

  F.pin = function (ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.poly(ctx, [[-22, -62], [22, -62], [0, 0]], { fill: '#E85D5D', lw: 4, seed: 690 });
    G.ellipse(ctx, 0, -66, 26, 26, { fill: '#E85D5D', lw: 4, seed: 691 });
    G.ellipse(ctx, 0, -66, 9, 9, { fill: '#FFFFFF', lw: 0, seed: 692 });
    ctx.restore();
  };
})();
