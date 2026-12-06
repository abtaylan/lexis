// THE FILM — characters, props and helpers. Shots are in scenes.js.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const INK = '#1B1740';
  const F = {};

  // ---------- LEXO (reused from the pilot) ----------
  F.lexo = function (ctx, o) {
    const P = o.pal || { b: '#7B5CD6', l: '#A58BF0', f: '#5B3FB0' };
    const { x, y, s = 1.5, sx = 1, sy = 1, rot = 0, eyes = 'open', mouth = 0, look = 0, armL = 0.3, armR = 0.3, belly = 0, worried = false, hat = false, spy = false, t = 0 } = o;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sx, s * sy);
    G.ellipse(ctx, -42, -4, 32, 18, { fill: P.f, lw: 4, seed: 2 });
    G.ellipse(ctx, 42, -4, 32, 18, { fill: P.f, lw: 4, seed: 3 });
    for (const [side, a] of [[-1, armL], [1, armR]]) {
      G.limb(ctx, [[side * 92, -100], [side * (118 + 20 * Math.sin(a)), -100 - 60 * a]], { color: P.b, lw: 28, seed: side + 4 });
    }
    G.limb(ctx, [[0, -222], [8 * Math.sin(t * 3 + 1), -262], [14, -292]], { color: INK, lw: 6, outline: 0, seed: 6 });
    G.ellipse(ctx, 14, -300, 16, 16, { fill: o.bow ? '#FF6FA5' : '#FFB347', lw: 4, seed: 7 });
    G.ellipse(ctx, 0, -112 - belly * 2, 108 + belly * 8, 116 + belly * 6, { fill: P.b, lw: 5.5, seed: 8, hatch: { color: 'rgba(30,10,80,0.16)', gap: 11 } });
    G.ellipse(ctx, 0, -78, 66 + belly * 8, 68 + belly * 6, { fill: P.l, lw: 0, seed: 9 });
    if (o.bow) { // Lexa's bow + lashes
      G.poly(ctx, [[-70, -218], [-20, -240], [-20, -196]], { fill: '#FF6FA5', lw: 4, seed: 14 });
      G.poly(ctx, [[-70, -218], [-120, -240], [-120, -196]], { fill: '#FF6FA5', lw: 4, seed: 15 });
      G.ellipse(ctx, -70, -218, 12, 12, { fill: '#D6407A', lw: 3, seed: 16 });
    }
    if (hat) { // red bandana
      G.poly(ctx, [[-100, -190], [0, -236], [100, -190], [92, -172], [0, -208], [-92, -172]], { fill: '#D6403A', lw: 4.5, seed: 12 });
      G.ellipse(ctx, 98, -170, 14, 10, { fill: '#D6403A', lw: 4, seed: 13 });
    }
    for (const sd of [-1, 1]) {
      const ex = sd * 40, ey = -150;
      if (eyes === 'closed') G.line(ctx, [[ex - 26, ey + 4], [ex, ey + 12], [ex + 26, ey + 4]], { color: INK, lw: 6, seed: 20 + sd });
      else if (eyes === 'happy') G.line(ctx, [[ex - 26, ey + 10], [ex, ey - 12], [ex + 26, ey + 10]], { color: INK, lw: 7, seed: 22 + sd });
      else if (eyes === 'flat') { // deadpan
        G.ellipse(ctx, ex, ey, 30, 30, { fill: '#FFFFFF', lw: 4.5, seed: 24 + sd });
        G.ellipse(ctx, ex + look * 12, ey + 6, 12, 12, { fill: INK, lw: 0, seed: 26 + sd });
        G.poly(ctx, [[ex - 34, ey - 34], [ex + 34, ey - 34], [ex + 34, ey - 6], [ex - 34, ey - 6]], { fill: P.b, lw: 0, seed: 27 });
        G.line(ctx, [[ex - 32, ey - 6], [ex + 32, ey - 6]], { color: INK, lw: 6, seed: 28 + sd });
      } else {
        const er = eyes === 'wide' ? 36 : 30;
        G.ellipse(ctx, ex, ey, er, er + 4, { fill: '#FFFFFF', lw: 4.5, seed: 24 + sd });
        G.ellipse(ctx, ex + look * 12, ey + 3, eyes === 'wide' ? 9 : 14, eyes === 'wide' ? 9 : 14, { fill: INK, lw: 0, seed: 26 + sd });
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ex + look * 12 - 4, ey - 2, 4, 0, 7); ctx.fill();
      }
      if (o.bow && eyes !== 'closed' && eyes !== 'happy') { G.line(ctx, [[ex + sd * 24, ey - 22], [ex + sd * 38, ey - 34]], { color: INK, lw: 5, seed: 50 + sd }); G.line(ctx, [[ex + sd * 14, ey - 30], [ex + sd * 24, ey - 44]], { color: INK, lw: 5, seed: 52 + sd }); }
      if (worried) G.line(ctx, [[ex - sd * 30, ey - 32], [ex + sd * 24, ey - 50]], { color: INK, lw: 6, seed: 40 + sd });
    }
    ctx.fillStyle = 'rgba(255,120,160,0.45)';
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 70, -108, 16, 10, 0, 0, 7); ctx.fill(); }
    if (mouth > 0.05) {
      G.ellipse(ctx, 0, -92, 26 + 22 * mouth, 8 + 40 * mouth, { fill: '#3B1230', lw: 4.5, seed: 30 });
      if (mouth > 0.4) G.ellipse(ctx, 0, -78 + 22 * (1 - mouth), 16 + 10 * mouth, 10 * mouth + 4, { fill: '#F06C8A', lw: 0, seed: 31 });
    } else if (eyes === 'flat') G.line(ctx, [[-20, -88], [20, -88]], { color: INK, lw: 6, seed: 33 });
    else if (worried) G.line(ctx, [[-22, -84], [0, -94], [22, -84]], { color: INK, lw: 6, seed: 32 });
    else G.line(ctx, [[-24, -96], [0, -80], [24, -96]], { color: INK, lw: 6, seed: 33 });
    if (spy) { // spyglass
      ctx.save(); ctx.translate(-130, -150); ctx.rotate(-0.5);
      G.rrect(ctx, -10, -80, 38, 110, 8, { fill: '#B8863A', lw: 4, seed: 60 });
      G.rrect(ctx, -16, -100, 50, 30, 6, { fill: '#7A5420', lw: 4, seed: 61 });
      ctx.restore();
    }
    ctx.restore();
  };

  // ---------- stick-figure pirate (Rook / Barnaby / crew) ----------
  // o: x,y (feet), s, kind:'rook'|'barnaby'|'crew', face:'neutral|smug|shock|grin|angry|sunglasses|sleepy', arms:[a,b] angles, step phase, dig
  F.pirate = function (ctx, o) {
    const { x, y, s = 1, flip = 1, kind = 'crew', face = 'neutral', armL = 0.2, armR = 0.2, walk = 0, rot = 0, sy = 1, shovel = false, dig = 0, sweat = false, glasses = false, hatCol } = o;
    const tall = kind === 'rook' ? 1 : kind === 'barnaby' ? 0.5 : 0.9;
    const skin = '#F6E6CF';
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * flip, s * sy);
    const legH = 120 * tall, bodyH = 130 * tall, headR = (kind === 'barnaby' ? 62 : 56);
    const hipY = -legH, neckY = -legH - bodyH;
    const st = Math.sin(walk * 6.28) * 22 * tall;
    G.limb(ctx, [[0, hipY], [st, -legH / 2], [st * 1.2, 0]], { color: INK, lw: 11, outline: 0, seed: 70 });
    G.limb(ctx, [[0, hipY], [-st, -legH / 2], [-st * 1.2, 0]], { color: INK, lw: 11, outline: 0, seed: 71 });
    G.ellipse(ctx, st * 1.2 + 10, -3, 20, 9, { fill: '#3B2A1E', lw: 3, seed: 72 });
    G.ellipse(ctx, -st * 1.2 + 10, -3, 20, 9, { fill: '#3B2A1E', lw: 3, seed: 73 });
    // coat / body
    const coat = kind === 'rook' ? '#8E1F2E' : kind === 'barnaby' ? '#2E6FA3' : '#C8964B';
    G.poly(ctx, [[-34, neckY], [34, neckY], [42, hipY + 10], [-42, hipY + 10]], { fill: coat, lw: 4.5, seed: 74, hatch: { color: 'rgba(0,0,0,0.14)', gap: 9 } });
    if (kind === 'crew') { for (let i = -3; i < 4; i++) G.line(ctx, [[-36 + i * 0, neckY + 20 + (i + 3) * 14], [36, neckY + 20 + (i + 3) * 14]], { color: '#F4EBDD', lw: 6, seed: 80 + i }); }
    if (kind === 'barnaby') G.poly(ctx, [[-26, neckY + 8], [26, neckY + 8], [14, neckY + 30], [-14, neckY + 30]], { fill: '#D6403A', lw: 3.5, seed: 75 });
    if (kind === 'rook') { G.poly(ctx, [[-34, neckY], [-8, neckY + 40], [-34, hipY]], { fill: '#C9A24A', lw: 3, seed: 76 }); G.rrect(ctx, -44, hipY - 6, 88, 16, 4, { fill: '#3B2A1E', lw: 3, seed: 77 }); G.rrect(ctx, -10, hipY - 8, 20, 20, 3, { fill: '#E9C34B', lw: 3, seed: 78 }); }
    // arms
    const shoulder = [0, neckY + 18];
    const arm = (a, sd, sh) => {
      const ex = sd * (56 + 30 * Math.cos(a)), ey = shoulder[1] + 52 - 70 * Math.sin(a);
      const hx = sd * (70 + 52 * Math.cos(a * 0.7)), hy = shoulder[1] + 90 - 120 * Math.sin(a * 0.9);
      G.limb(ctx, [shoulder, [ex, ey], [hx, hy]], { color: INK, lw: 10, outline: 0, seed: 90 + sd });
      G.ellipse(ctx, hx, hy, 11, 11, { fill: skin, lw: 3, seed: 92 + sd });
      return [hx, hy];
    };
    const hL = arm(armL, -1), hR = arm(armR, 1);
    if (shovel) {
      const [hx, hy] = hR;
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.35 + dig * 0.9);
      G.limb(ctx, [[0, 30], [0, -150]], { color: '#8A5A2B', lw: 9, outline: 0, seed: 95 });
      G.poly(ctx, [[-22, 30], [22, 30], [18, 80], [0, 96], [-18, 80]], { fill: '#9AA3AD', lw: 4, seed: 96 });
      ctx.restore();
    }
    // head
    const hy = neckY - headR + 8;
    G.ellipse(ctx, 0, hy, headR, headR + 3, { fill: skin, lw: 5, seed: 100 });
    // eyes
    const eyeY = hy + 4;
    const eye = (ex, big) => { G.ellipse(ctx, ex, eyeY, big ? 15 : 11, big ? 18 : 14, { fill: '#FFF', lw: 3.5, seed: 101 + ex }); G.ellipse(ctx, ex + 3, eyeY + 2, big ? 4 : 5, big ? 4 : 5, { fill: INK, lw: 0, seed: 103 + ex }); };
    if (face === 'sunglasses' || glasses) {
      G.rrect(ctx, -40, eyeY - 14, 36, 24, 8, { fill: '#111', lw: 3, seed: 110 }); G.rrect(ctx, 4, eyeY - 14, 36, 24, 8, { fill: '#111', lw: 3, seed: 111 });
      G.line(ctx, [[-4, eyeY - 6], [4, eyeY - 6]], { color: '#111', lw: 4, seed: 112 });
    } else if (face === 'sleepy') { G.line(ctx, [[-34, eyeY], [-14, eyeY + 4]], { color: INK, lw: 5, seed: 113 }); G.line(ctx, [[14, eyeY + 4], [34, eyeY]], { color: INK, lw: 5, seed: 114 }); }
    else if (face === 'smug') { eye(-22); eye(22); G.line(ctx, [[-36, eyeY - 8], [-8, eyeY - 6]], { color: INK, lw: 7, seed: 115 }); G.line(ctx, [[8, eyeY - 6], [36, eyeY - 8]], { color: INK, lw: 7, seed: 116 }); }
    else if (face === 'angry') { eye(-22); eye(22); G.line(ctx, [[-38, eyeY - 22], [-10, eyeY - 10]], { color: INK, lw: 7, seed: 117 }); G.line(ctx, [[10, eyeY - 10], [38, eyeY - 22]], { color: INK, lw: 7, seed: 118 }); }
    else if (face === 'shock') { eye(-22, true); eye(22, true); }
    else { eye(-22); eye(22); }
    // eyepatch (Rook)
    if (kind === 'rook') {
      G.ellipse(ctx, 22, eyeY, 21, 19, { fill: '#15121C', lw: 3, seed: 119 });
      G.line(ctx, [[-30, eyeY - 30], [22, eyeY - 4]], { color: '#15121C', lw: 4, outline: 0, seed: 120 });
      // beard
      G.poly(ctx, [[-46, hy + 18], [0, hy + 90], [46, hy + 18], [24, hy + 36], [0, hy + 28], [-24, hy + 36]], { fill: '#3A2A22', lw: 4, seed: 121, hatch: { color: 'rgba(255,255,255,0.1)', gap: 8 } });
    }
    // mouth
    const mY = hy + 30;
    if (kind === 'rook') { /* hidden in beard */ }
    else if (face === 'grin' || face === 'smug') G.line(ctx, [[-16, mY], [0, mY + 10], [16, mY - 2]], { color: INK, lw: 5, seed: 122 });
    else if (face === 'shock') G.ellipse(ctx, 0, mY + 6, 11, 15, { fill: '#3B1230', lw: 4, seed: 123 });
    else G.line(ctx, [[-12, mY + 4], [12, mY + 4]], { color: INK, lw: 5, seed: 124 });
    if (sweat) { ctx.fillStyle = '#8FD3F4'; ctx.beginPath(); ctx.ellipse(headR - 6, hy - 20, 7, 11, 0.3, 0, 7); ctx.fill(); }
    // hat
    const hc = hatCol || (kind === 'rook' ? '#1F1B2E' : kind === 'barnaby' ? '#D6403A' : '#5A4632');
    if (kind === 'barnaby') {
      G.poly(ctx, [[-60, hy - 20], [0, hy - 66], [60, hy - 20], [48, hy - 6], [0, hy - 34], [-48, hy - 6]], { fill: hc, lw: 4.5, seed: 125 });
    } else if (kind === 'rook') {
      G.poly(ctx, [[-110, hy - 28], [-60, hy - 54], [-30, hy - 120], [30, hy - 120], [60, hy - 54], [110, hy - 28], [60, hy - 30], [0, hy - 40], [-60, hy - 30]], { fill: hc, lw: 5, seed: 126 });
      G.ellipse(ctx, 0, hy - 80, 17, 17, { fill: '#F4EBDD', lw: 3, seed: 127 });
      G.line(ctx, [[-10, hy - 66], [10, hy - 94]], { color: INK, lw: 3, seed: 128 }); G.line(ctx, [[10, hy - 66], [-10, hy - 94]], { color: INK, lw: 3, seed: 129 });
    } else {
      G.poly(ctx, [[-60, hy - 16], [-38, hy - 52], [38, hy - 52], [60, hy - 16], [0, hy - 26]], { fill: hc, lw: 4.5, seed: 130 });
    }
    ctx.restore();
  };

  // ---------- props ----------
  F.chest = function (ctx, x, y, s = 1, open = 0, glow = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (glow > 0) {
      const g = ctx.createRadialGradient(0, -60, 10, 0, -60, 340 * glow);
      g.addColorStop(0, 'rgba(255,225,120,0.9)'); g.addColorStop(1, 'rgba(255,225,120,0)');
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(-400, -420, 800, 800); ctx.restore();
    }
    G.rrect(ctx, -100, -90, 200, 90, 8, { fill: '#8A5A2B', lw: 5, seed: 140, hatch: { color: 'rgba(0,0,0,0.2)', gap: 10 } });
    G.rect && 0;
    G.rrect(ctx, -100, -52, 200, 14, 2, { fill: '#C9A24A', lw: 3, seed: 141 });
    G.rrect(ctx, -14, -62, 28, 34, 5, { fill: '#E9C34B', lw: 3.5, seed: 142 });
    // lid
    ctx.save(); ctx.translate(-100, -90); ctx.rotate(-open * 1.25);
    G.poly(ctx, [[0, 0], [200, 0], [196, -46], [160, -76], [40, -76], [4, -46]], { fill: '#9A6630', lw: 5, seed: 143, hatch: { color: 'rgba(0,0,0,0.2)', gap: 10 } });
    ctx.restore();
    ctx.restore();
  };
  F.map = function (ctx, x, y, s = 1, rot = 0, unroll = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s * (0.25 + 0.75 * unroll));
    G.tornPaper(ctx, -170, -120, 340, 240, { seed: 150, fill: '#EBD9A6' });
    G.line(ctx, [[-100, 60], [-40, 0], [20, 30], [90, -50]], { color: '#B23A2E', lw: 6, seed: 151 });
    G.line(ctx, [[80, -70], [110, -30]], { color: '#B23A2E', lw: 9, seed: 152 }); G.line(ctx, [[110, -70], [80, -30]], { color: '#B23A2E', lw: 9, seed: 153 });
    G.ellipse(ctx, -90, -50, 44, 28, { fill: '#7DBE7A', lw: 4, seed: 154 });
    ctx.restore();
  };
  F.ship = function (ctx, x, y, s = 1, t = 0, lamp = true) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 1.6) * 8); ctx.rotate(Math.sin(t * 1.2) * 0.03); ctx.scale(s, s);
    G.poly(ctx, [[-260, -90], [260, -90], [200, 40], [-200, 40]], { fill: '#6B4423', lw: 6, seed: 160, hatch: { color: 'rgba(0,0,0,0.2)', gap: 12 } });
    G.line(ctx, [[0, -90], [0, -420]], { color: '#4A2F18', lw: 14, seed: 161 });
    G.poly(ctx, [[10, -400], [200, -330], [200, -160], [10, -120]], { fill: '#EFE3C8', lw: 5, seed: 162, hatch: { color: 'rgba(120,90,50,0.15)', gap: 12 } });
    G.poly(ctx, [[-170, -400], [-10, -370], [-10, -170], [-170, -140]], { fill: '#E4D6B6', lw: 5, seed: 163 });
    G.poly(ctx, [[0, -420], [90, -450], [0, -480]], { fill: '#15121C', lw: 4, seed: 164 });
    G.rrect(ctx, -40, -450, 80, 34, 6, { fill: '#6B4423', lw: 4, seed: 165 }); // crow's nest
    if (lamp) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(-230, -60, 4, -230, -60, 90); g.addColorStop(0, 'rgba(255,200,90,0.9)'); g.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = g; ctx.fillRect(-340, -170, 220, 220); ctx.restore(); }
    ctx.restore();
  };
  F.shovelHole = function (ctx, x, y, w) { G.ellipse(ctx, x, y, w, w * 0.28, { fill: '#2A1B12', lw: 5, seed: 170 }); };
  F.mound = function (ctx, x, y, w) { G.ellipse(ctx, x, y, w, w * 0.4, { fill: '#8C6A43', lw: 4, seed: 171 }); };
  F.pool = function (ctx, x, y, w, t) {
    G.rrect(ctx, x - w / 2 - 14, y - 12, w + 28, 70, 20, { fill: '#F4F4F6', lw: 5, seed: 180 });
    G.rrect(ctx, x - w / 2, y, w, 52, 14, { fill: '#4FC3E8', lw: 4, seed: 181 });
    for (let i = 0; i < 5; i++) G.line(ctx, [[x - w / 2 + 20 + i * w / 5, y + 14 + Math.sin(t * 3 + i) * 3], [x - w / 2 + 50 + i * w / 5, y + 20 + Math.sin(t * 3 + i) * 3]], { color: 'rgba(255,255,255,0.8)', lw: 4, seed: 182 + i });
  };
  F.palm = function (ctx, x, y, s = 1, t = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.limb(ctx, [[0, 0], [14, -120], [-6, -240]], { color: '#8A5A2B', lw: 24, seed: 190 });
    for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.55 + Math.sin(t * 2 + i) * 0.04; G.limb(ctx, [[-6, -240], [-6 + Math.cos(a) * 90, -240 + Math.sin(a) * 40 - 20], [-6 + Math.cos(a) * 160, -240 + Math.sin(a) * 90 + 24]], { color: '#3E8A57', lw: 20, seed: 191 + i }); }
    ctx.restore();
  };


  // ---------- E02 props ----------
  F.LEXA = { b: '#2FB8A8', l: '#9BE8DC', f: '#1F8C80' };
  F.parcel = function (ctx, x, y, s = 1, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    G.rrect(ctx, -110, -80, 220, 160, 10, { fill: '#C89A5B', lw: 5, seed: 500, hatch: { color: 'rgba(0,0,0,0.15)', gap: 10 } });
    G.rrect(ctx, -14, -80, 28, 160, 2, { fill: '#E8D3A3', lw: 3, seed: 501 });
    G.rrect(ctx, -110, -12, 220, 24, 2, { fill: '#E8D3A3', lw: 3, seed: 502 });
    G.poly(ctx, [[0, -80], [-46, -118], [-30, -76]], { fill: '#D6403A', lw: 4, seed: 503 });
    G.poly(ctx, [[0, -80], [46, -118], [30, -76]], { fill: '#D6403A', lw: 4, seed: 504 });
    G.rrect(ctx, 20, 20, 80, 44, 4, { fill: '#FFF7D6', lw: 3, seed: 505 });
    ctx.restore();
  };
  F.ghostShip = function (ctx, x, y, s = 1, t = 0, glow = 1) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 1.4) * 10); ctx.rotate(Math.sin(t * 1.0) * 0.025); ctx.scale(s, s);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gg = ctx.createRadialGradient(0, -200, 20, 0, -200, 520); gg.addColorStop(0, 'rgba(120,255,170,' + 0.35 * glow + ')'); gg.addColorStop(1, 'rgba(120,255,170,0)'); ctx.fillStyle = gg; ctx.fillRect(-600, -700, 1200, 1100); ctx.restore();
    G.poly(ctx, [[-260, -90], [260, -90], [200, 40], [-200, 40]], { fill: '#6F9C8A', lw: 6, seed: 510, hatch: { color: 'rgba(0,0,0,0.2)', gap: 12 } });
    G.line(ctx, [[0, -90], [0, -420]], { color: '#47665A', lw: 14, seed: 511 });
    G.poly(ctx, [[10, -400], [200, -330], [200, -160], [10, -120]], { fill: '#D9F3E4', lw: 5, seed: 512 });
    G.poly(ctx, [[-170, -400], [-10, -370], [-10, -170], [-170, -140]], { fill: '#C6E8D4', lw: 5, seed: 513 });
    G.ellipse(ctx, 100, -240, 22, 28, { fill: '#2A4A3C', lw: 3, seed: 514 }); G.ellipse(ctx, 160, -250, 18, 24, { fill: '#2A4A3C', lw: 3, seed: 515 });
    for (const px of [-150, -50, 50, 150]) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(140,255,170,' + (0.55 + 0.3 * Math.sin(t * 3 + px)) + ')'; ctx.beginPath(); ctx.arc(px, -40, 17, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.restore();
  };
  F.fog = function (ctx, t, a = 0.5, y0 = 900, h = 700) {
    for (let i = 0; i < 6; i++) {
      const x = ((i * 260 + t * (30 + i * 9)) % (W + 700)) - 350, y = y0 + (i % 3) * h / 3 + Math.sin(t * 0.8 + i) * 18;
      const g = ctx.createRadialGradient(x, y, 10, x, y, 360); g.addColorStop(0, 'rgba(210,235,225,' + a + ')'); g.addColorStop(1, 'rgba(210,235,225,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 380, y - 380, 760, 760);
    }
  };
  F.ghostSheet = function (ctx, x, y, s = 1, t = 0, alpha = 0.9) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 12); ctx.scale(s, s); ctx.globalAlpha = alpha;
    G.poly(ctx, [[-90, 0], [-100, -150], [-60, -230], [0, -250], [60, -230], [100, -150], [90, 0], [60, -24], [30, 0], [0, -24], [-30, 0], [-60, -24]], { fill: '#F4F8FF', lw: 5, seed: 520 });
    G.ellipse(ctx, -32, -160, 14, 22, { fill: '#1B1740', lw: 0, seed: 521 }); G.ellipse(ctx, 32, -160, 14, 22, { fill: '#1B1740', lw: 0, seed: 522 });
    G.ellipse(ctx, 0, -110, 16, 22, { fill: '#1B1740', lw: 0, seed: 523 });
    ctx.restore();
  };
  F.fogMachine = function (ctx, x, y, s = 1, puff = 0, t = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.rrect(ctx, -90, -110, 180, 110, 16, { fill: '#8E97A8', lw: 5, seed: 530, hatch: { color: 'rgba(0,0,0,0.15)', gap: 10 } });
    G.rrect(ctx, 70, -90, 50, 40, 8, { fill: '#5E667A', lw: 4, seed: 531 });
    G.ellipse(ctx, -50, -60, 14, 14, { fill: '#FF6FA5', lw: 3, seed: 532 });
    if (puff > 0) for (let i = 0; i < 4; i++) { const u = (t * 1.5 + i * 0.25) % 1; ctx.fillStyle = 'rgba(235,245,240,' + (0.8 * (1 - u)) + ')'; ctx.beginPath(); ctx.arc(140 + u * 160, -70 - u * 60 + i * 6, 24 + u * 46, 0, 7); ctx.fill(); }
    ctx.restore();
  };
  F.barrel = function (ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.rrect(ctx, -90, -190, 180, 190, 30, { fill: '#8A5A2B', lw: 5, seed: 540, hatch: { color: 'rgba(0,0,0,0.2)', gap: 10 } });
    G.rrect(ctx, -90, -150, 180, 14, 4, { fill: '#3B2A1E', lw: 3, seed: 541 }); G.rrect(ctx, -90, -50, 180, 14, 4, { fill: '#3B2A1E', lw: 3, seed: 542 });
    ctx.restore();
  };

  // ---------- backgrounds ----------
  F.sky = function (ctx, t, top, bot, stars = true) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot);
    ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
    if (stars) for (let i = 0; i < 40; i++) { const x = U.hash(i * 3 + 1) * W, y = U.hash(i * 3 + 2) * H * 0.5; ctx.fillStyle = `rgba(255,255,240,${0.4 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))})`; ctx.beginPath(); ctx.arc(x, y, 2 + U.hash(i * 3 + 3) * 2.5, 0, 7); ctx.fill(); }
  };
  F.moon = function (ctx, x, y, r) {
    const g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 3); g.addColorStop(0, 'rgba(255,250,220,0.45)'); g.addColorStop(1, 'rgba(255,250,220,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
    G.ellipse(ctx, x, y, r, r, { fill: '#FFF6D6', lw: 4, seed: 200 });
  };
  F.sea = function (ctx, t, y0, col1 = '#16356B', col2 = '#0B1C3F') {
    const g = ctx.createLinearGradient(0, y0, 0, H); g.addColorStop(0, col1); g.addColorStop(1, col2);
    ctx.fillStyle = g; ctx.fillRect(-200, y0, W + 400, H - y0 + 200);
    for (let r = 0; r < 7; r++) { const y = y0 + 40 + r * ((H - y0) / 7); const pts = []; for (let x = -100; x <= W + 100; x += 60) pts.push([x, y + Math.sin(x * 0.01 + t * 1.3 + r) * 10]); G.line(ctx, pts, { color: 'rgba(200,225,255,0.25)', lw: 4, seed: 210 + r }); }
  };
  F.island = function (ctx, x, y, w, col = '#3E7A4E', sand = '#D9C48E') {
    G.ellipse(ctx, x, y, w, w * 0.18, { fill: sand, lw: 5, seed: 220 });
    G.poly(ctx, [[x - w * 0.7, y - 4], [x - w * 0.3, y - w * 0.28], [x + w * 0.1, y - w * 0.2], [x + w * 0.5, y - w * 0.34], [x + w * 0.75, y - 4]], { fill: col, lw: 5, seed: 221, hatch: { color: 'rgba(0,0,0,0.15)', gap: 10 } });
  };

  // ---------- bolum baslik karti (cok bolumlu uzun video): "Sezon 1 · Bolum 2" + bolum adi; S.CHAPTERS[c].t0..cardEnd arasi, yumusak giris/cikis ----------
  F.chapterCard = function (ctx, t) {
    const ch = S.CHAPTERS.find((c) => t >= c.t0 && t < c.cardEnd);
    if (!ch) return;
    const lang = S.LANG, label = globalThis.DILLER.DILLER[lang].bolum.replace('{s}', ch.season).replace('{e}', ch.episode);
    const a = clamp((t - ch.t0) / 0.35) * clamp((ch.cardEnd - t) / 0.35); // gorunurluk
    ctx.save();
    ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2A2170'); g.addColorStop(1, '#5B3FB0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const k = 0.94 + 0.06 * ease.outBack(clamp((t - ch.t0) / 0.5), 2);
    ctx.translate(W / 2, H / 2); ctx.scale(k, k);
    G.text(ctx, label, 0, -70, { size: 56, fam: 'Inter', weight: 800, color: '#C9BBFF', align: 'center', lang });
    const fitK = Math.min(1, 1700 / (G.measure(ctx, ch.title, 110, 'Bungee', 400, lang) || 1)); ctx.save(); ctx.scale(fitK, fitK); G.text(ctx, ch.title, 0, 60, { size: 110, fam: 'Bungee', color: '#FFD23F', stroke: '#0A0716', strokeW: 16, align: 'center', lang }); ctx.restore();
    ctx.restore();
  };

  // ---------- word-highlight captions (viral style) ----------
  F.captions = function (ctx, t) {
    const c = S.chunks.find((k) => t >= k.t0 - 0.02 && t < k.hold);
    if (!c) return;
    const size = 74, y = H - 70;
    const lang = S.LANG || G.lang, rtl = !!S.RTL, cjk = !!S.CJK;
    const clean = (w) => { const x = w.w.replace(/^["“”「『]|["“”」』]$/g, ''); return lang === 'ja' || lang === 'zh' || lang === 'ko' || lang === 'ar' ? x : x.toUpperCase(); };
    ctx.save();
    const gap = cjk ? 10 : 48; // aktif kelime x1.1 + kontur payi icin genis bosluk
    const ws = c.words.map((w) => G.measure(ctx, clean(w), size, 'Inter', 900, lang));
    const total = ws.reduce((a, b) => a + b, 0) + gap * (c.words.length - 1);
    const maxW = W - 140;
    const k = total > maxW ? maxW / total : 1;
    const a = clamp((t - c.t0) / 0.08);
    ctx.translate(W / 2, y); ctx.scale(k * (0.92 + 0.08 * ease.outBack(a, 2)), k * (0.92 + 0.08 * ease.outBack(a, 2)));
    // RTL (Arapca): kelimeler sagdan sola dizilir; ilk kelime en saga gelir
    const idx = c.words.map((_, i) => i); if (rtl) idx.reverse();
    let x = -total / 2;
    idx.forEach((i) => {
      const w = c.words[i];
      const txt = clean(w);
      const active = t >= w.t0 && t < w.t1;
      const col = w.key ? '#FFD23F' : active ? '#FFFFFF' : 'rgba(255,255,255,0.88)';
      const sc = active ? 1.1 : 1;
      ctx.save(); ctx.translate(x + ws[i] / 2, 0); ctx.scale(sc, sc);
      if (w.key) { ctx.shadowColor = 'rgba(255,210,63,0.8)'; ctx.shadowBlur = 24; }
      G.text(ctx, txt, 0, 0, { size, fam: 'Inter', weight: 900, color: col, align: 'center', stroke: '#0A0716', strokeW: 14, boil: 0, lang });
      ctx.restore();
      x += ws[i] + gap;
    });
    ctx.restore();
  };

  F.bubbleText = function (ctx, text, x, y, tx, ty, t, t0, t1, size = 64) { G.bubble(ctx, text, x, y, tx, ty, t, t0, t1, { size }); };

  globalThis.F = F;
})();
