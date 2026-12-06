// BOLUM 1 — The Treasure Nobody Wanted (55 cumle). k = bolum ici cumle numarasi.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, F = globalThis.F, K = globalThis.K, Shots = globalThis.Shots;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, { bob, talk, lexo, lexa, rook, barn, pip, crew } = K;
  const E = K.ep(0), A = E.A;
  const sandwich = (ctx, x, y, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); G.rrect(ctx, -46, -8, 92, 18, 8, { fill: '#E9C98A', lw: 4, seed: 900 }); G.rrect(ctx, -44, -22, 88, 16, 6, { fill: '#6FBF6A', lw: 3.5, seed: 901 }); G.rrect(ctx, -46, -40, 92, 20, 10, { fill: '#E9C98A', lw: 4, seed: 902 }); ctx.restore(); };
  const holes = (ctx, n, y0 = 900) => { for (let i = 0; i < n; i++) { F.mound(ctx, 120 + i * 290 % 1700, y0 + 20 + (i % 3) * 24, 70); F.shovelHole(ctx, 190 + i * 290 % 1700, y0 + 40 + (i % 3) * 24, 70); } };
  const dots = (ctx, t, x, y, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); G.ellipse(ctx, 0, 0, 70, 44, { fill: '#FFFFFF', lw: 4, seed: 905 }); for (let i = -1; i <= 1; i++) { const d = 7 + 3 * Math.sin(t * 6 + i); G.ellipse(ctx, i * 24, 0, d, d, { fill: '#1B1740', lw: 0, seed: 906 + i }); } ctx.restore(); };
  const skullIsland = (ctx, t, x, y) => {
    F.island(ctx, x, y, 520, '#2E5A3C');
    G.ellipse(ctx, x, y - 250, 170, 150, { fill: '#E9E6DA', lw: 6, seed: 330 }); G.ellipse(ctx, x - 55, y - 262, 38, 44, { fill: '#15121C', lw: 4, seed: 331 }); G.ellipse(ctx, x + 55, y - 262, 38, 44, { fill: '#15121C', lw: 4, seed: 332 });
    G.poly(ctx, [[x - 14, y - 212], [x, y - 244], [x + 14, y - 212]], { fill: '#15121C', lw: 3, seed: 333 });
    const g = 0.6 + 0.4 * Math.sin(t * 5); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,220,100,${0.45 * g})`; ctx.beginPath(); ctx.arc(x, y - 30, 100 * g + 40, 0, 7); ctx.fill(); ctx.restore();
  };
  const night = (ctx, t, y = 760) => F.ship0(ctx, t, 'night', y);
  const beachNight = (ctx, t) => F.beach(ctx, t, 'night', 700);

  // --- opening: ship at night (under the chapter card)
  E.open((ctx, t) => { F.sky2(ctx, t, 'night'); F.seaBy(ctx, t, 'night', 640); F.ship(ctx, 960, 700, 1.15, t); }, { cam: Shots.push(1, 1.1) });
  // k0 Rook never trusted a rumor
  E.add(0, 0, (ctx, t) => { night(ctx, t); F.lantern(ctx, 1500, 420, 1.1, t); rook(ctx, { x: 960, y: 1020, s: 1.4, face: 'smug', armL: 0.45, armR: 0.45, rot: Math.sin(t * 6) * 0.01 }); }, { in: 'cut', cam: Shots.push(1, 1.07) });
  // k1 hundreds of rumors
  E.add(1, 0, (ctx, t, s) => {
    night(ctx, t); rook(ctx, { x: 560, y: 1020, s: 1.4, face: 'neutral', armL: 0.3, armR: 0.3 });
    for (let i = 0; i < 7; i++) { const u = clamp(s.u * 3 - i * 0.18); if (u > 0) dots(ctx, t + i, 900 + (i % 4) * 230, 330 + Math.floor(i / 4) * 200 + bob(t + i, 10, 2), 0.8 * ease.outBack(u, 2)); }
  }, { in: 'cut', cam: Shots.push(1, 1.05) });
  // k2 a talking fish
  E.add(2, 0, (ctx, t) => { F.sky2(ctx, t, 'night'); F.seaBy(ctx, t, 'night', 500); const o = Math.abs(Math.sin(t * 9)); F.fish(ctx, 960, 640 + bob(t, 14, 3), 3.0); G.ellipse(ctx, 880, 650 + bob(t, 14, 3), 24, 8 + 22 * o, { fill: '#3B1230', lw: 4, seed: 910 }); dots(ctx, t, 1330, 360, 1.4); }, { in: 'cut', cam: Shots.push(1.05, 1) });
  // k3 a mountain made of cheese
  E.add(3, 0, (ctx, t) => { F.sky2(ctx, t, 'day'); F.seaBy(ctx, t, 'day', 820); G.poly(ctx, [[260, 840], [960, 220], [1660, 840]], { fill: '#F6D152', lw: 7, seed: 920, hatch: { color: 'rgba(160,110,0,0.18)', gap: 14 } }); [[820, 470, 60], [1080, 560, 80], [900, 690, 70], [1240, 720, 54], [700, 760, 50], [1000, 390, 36]].forEach(([x, y, r], i) => G.ellipse(ctx, x, y, r, r * 0.8, { fill: '#E4B72E', lw: 5, seed: 921 + i })); }, { in: 'cut', cam: Shots.push(1, 1.07) });
  // k4 a pirate who never ate dinner
  E.add(4, 0, (ctx, t) => {
    night(ctx, t, 700); G.rrect(ctx, 640, 700, 640, 40, 8, { fill: '#8A5A2B', lw: 5, seed: 930 }); G.ellipse(ctx, 960, 690, 140, 30, { fill: '#FFFFFF', lw: 5, seed: 931 });
    crew(ctx, { x: 960, y: 1060, s: 1.5, face: 'sleepy', armL: 0.2, armR: 0.2 });
  }, { in: 'cut', cam: Shots.push(1, 1.06) });
  // k5 foggy evening: a sailor whispers
  E.add(5, 0, (ctx, t) => {
    night(ctx, t); rook(ctx, { x: 640, y: 1030, s: 1.45, face: 'neutral', armL: 0.2, armR: 0.2 });
    crew(ctx, { x: 1180, y: 1030, s: 1.3, flip: -1, face: 'grin', armL: 0.9, armR: 0.2, rot: -0.05 });
    F.fog(ctx, t, 0.45, 650, 600);
    if (t > A(5, 0.25)) G.text(ctx, '... ... ...', 1000, 380, { size: 70, fam: 'Bungee', color: '#E9E6F5', stroke: '#0A0716', strokeW: 10, align: 'center' });
  }, { in: 'cut', cam: Shots.pan(-20, 20) });
  E.add(5, 0.55, (ctx, t) => { F.sky2(ctx, t, 'night'); F.seaBy(ctx, t, 'night', 760); skullIsland(ctx, t, 1100, 800); F.ship(ctx, 430, 900, 0.7, t); }, { in: 'dip', cam: Shots.push(1, 1.15) });
  // k6-8 Rook mutters
  E.add(6, 0, (ctx, t) => {
    night(ctx, t); rook(ctx, { x: 700, y: 1130, s: 2.1, face: t < A(8, 0) ? 'smug' : 'shock', armL: 0.3, armR: 0.3 });
    E.say(ctx, t, 6, 1260, 300, 960, 520); E.say(ctx, t, 7, 1280, 300, 960, 520); E.say(ctx, t, 8, 1280, 300, 960, 520);
  }, { in: 'cut', cam: Shots.push(1, 1.06) });
  // k9 only Lexo had doubts / k10 high on the mast / k11 trap
  E.add(9, 0, (ctx, t) => { F.sky2(ctx, t, 'night'); F.seaBy(ctx, t, 'night', 900); F.ship(ctx, 960, 960, 1.25, t); }, { in: 'cut', cam: Shots.pan(0, 0, -80, 80) });
  E.add(10, 0, (ctx, t) => {
    F.sky2(ctx, t, 'night'); F.seaBy(ctx, t, 'night', 920);
    const sway = Math.sin(t * 1.5) * 0.04; ctx.save(); ctx.translate(960, 1000); ctx.rotate(sway); ctx.translate(-960, -1000);
    F.mast(ctx, 960, 1000, 380, 30);
    G.rrect(ctx, 760, 590, 400, 50, 12, { fill: '#8A5A2B', lw: 6, seed: 341, hatch: { color: 'rgba(0,0,0,0.2)', gap: 10 } });
    lexo(ctx, { x: 960, y: 640, s: 1.1, eyes: 'open', spy: true, look: Math.sin(t) * 0.6, armL: 0.7, armR: 0.2, t });
    sandwich(ctx, 1100, 560, 0.9);
    ctx.restore();
  }, { in: 'cut', cam: Shots.push(1, 1.08) });
  E.add(11, 0, (ctx, t) => {
    F.sky2(ctx, t, 'night'); F.seaBy(ctx, t, 'night', 920);
    ctx.save(); ctx.translate(960, 1000); ctx.rotate(Math.sin(t * 1.5) * 0.04); ctx.translate(-960, -1000);
    F.mast(ctx, 960, 1000, 380, 30); G.rrect(ctx, 760, 590, 400, 50, 12, { fill: '#8A5A2B', lw: 6, seed: 341 });
    lexo(ctx, { x: 960, y: 640, s: 1.3, eyes: 'open', worried: true, look: -0.4, armL: 0.7, armR: 0.2, t, mouth: talk(t, A(11, 0.1), A(11, 1)) });
    ctx.restore(); E.say(ctx, t, 11, 1400, 360, 1100, 520);
  }, { in: 'cut', cam: Shots.push(1, 1.1) });
  // k12 Rook ignored him
  E.add(12, 0, (ctx, t, s) => { night(ctx, t); rook(ctx, { x: lerp(500, 1500, ease.inQuad(s.u)), y: 1030, s: 1.45, face: 'smug', walk: t * 1.5, armL: 0.1, armR: 0.5 }); lexo(ctx, { x: 360, y: 840, s: 0.7, eyes: 'flat', t, look: 1 }); }, { in: 'cut', cam: Shots.pan(0, -40) });
  // k13 sneaked ashore at midnight
  E.add(13, 0, (ctx, t, s) => {
    F.sky2(ctx, t, 'night'); F.seaBy(ctx, t, 'night', 560);
    const bx = lerp(300, 1250, ease.inOutQuad(s.u)); F.boat(ctx, bx, 760, 1.1, t);
    rook(ctx, { x: bx - 100, y: 790, s: 0.8, face: 'smug', shovel: true, armR: 0.9 }); crew(ctx, { x: bx + 70, y: 790, s: 0.7, face: 'neutral', shovel: true, armR: 0.9 }); barn(ctx, { x: bx - 10, y: 800, s: 0.9, face: 'grin' });
    G.poly(ctx, [[1400, 640], [W + 50, 600], [W + 50, H + 50], [1280, H + 50]], { fill: '#C9B27A', lw: 6, seed: 311 });
  }, { in: 'cut', cam: Shots.push(1, 1.08) });
  // k14 Barnaby lantern / k15 Rook map / k16 Pip trips / k17 Lexo sandwich
  E.add(14, 0, (ctx, t) => { beachNight(ctx, t); barn(ctx, { x: 960, y: 1030, s: 1.9, face: 'grin', armL: 0.9, armR: 0.2 }); F.lantern(ctx, 1190, 640 + bob(t, 6, 2), 1.4, t); }, { in: 'cut', cam: Shots.push(1, 1.08) });
  E.add(15, 0, (ctx, t) => { beachNight(ctx, t); rook(ctx, { x: 860, y: 1060, s: 1.6, face: 'smug', armL: 0.9, armR: 0.9 }); F.map(ctx, 1230, 650 + bob(t, 8, 2), 1.3, -0.1, 1); F.lantern(ctx, 300, 700, 1, t); }, { in: 'cut', cam: Shots.push(1.05, 1) });
  E.add(16, 0, (ctx, t, s) => {
    beachNight(ctx, t); F.rock(ctx, 1000, 930, 0.8, '#6A6772');
    const x = lerp(300, 1500, ease.inOutQuad(s.u)); const fall = s.u > 0.55 ? clamp((s.u - 0.55) / 0.2) : 0;
    pip(ctx, { x, y: 1000 + fall * 30, s: 1.4, face: fall ? 'shock' : 'neutral', walk: t * 1.4, rot: fall * 1.3, armL: 0.7, armR: 0.7 });
    F.bucket(ctx, x - 80, 700 + fall * 280, 0.9, fall * 2);
  }, { in: 'cut', cam: Shots.pan(0, -30) });
  E.add(17, 0, (ctx, t) => { beachNight(ctx, t); lexo(ctx, { x: 960, y: 1020, s: 1.7, eyes: 'open', worried: true, t, armL: 0.5, armR: 1.1, look: -0.5 }); sandwich(ctx, 1130, 700, 1.2); F.lantern(ctx, 1500, 740, 0.9, t); }, { in: 'cut', cam: Shots.push(1, 1.07) });
  // k18-19 digging all night
  E.add(18, 0, (ctx, t, s) => {
    beachNight(ctx, t); holes(ctx, 3, 860);
    [[500, 1010, 'rook'], [960, 1030, 'crew'], [1400, 1010, 'barnaby']].forEach(([x, y, kind], i) => F.pirate(ctx, { x, y, s: kind === 'barnaby' ? 1.4 : 1.2, kind, face: 'neutral', shovel: true, armR: 0.8, dig: 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7), sweat: s.u > 0.5 }));
  }, { in: 'cut', cam: Shots.push(1, 1.05) });
  E.add(19, 0, (ctx, t) => { beachNight(ctx, t); holes(ctx, 5, 880); crew(ctx, { x: 560, y: 1040, s: 1.3, face: 'sleepy', shovel: true, armR: 0.5, dig: 0.2 }); rook(ctx, { x: 1380, y: 1040, s: 1.3, face: 'sleepy', shovel: true, armR: 0.5, dig: 0.2, sweat: true }); }, { in: 'cut', cam: Shots.pan(20, -20) });
  // k20-21 shovel hits something hard — Clunk!
  E.add(20, 0, (ctx, t) => { F.sky2(ctx, t, 'night', false); G.rrect(ctx, 0, 620, W, 500, 0, { fill: '#8C6A43', lw: 0, seed: 940, hatch: { color: 'rgba(0,0,0,0.2)', gap: 12 } }); G.poly(ctx, [[560, 620], [1360, 620], [1220, 1000], [700, 1000]], { fill: '#2A1B12', lw: 6, seed: 941 }); const dip = Math.sin(t * 5) * 30; ctx.save(); ctx.translate(960, 400 + dip); G.limb(ctx, [[0, -200], [0, 220]], { color: '#8A5A2B', lw: 18, outline: 0, seed: 95 }); G.poly(ctx, [[-44, 220], [44, 220], [36, 330], [0, 360], [-36, 330]], { fill: '#9AA3AD', lw: 5, seed: 96 }); ctx.restore(); }, { in: 'cut', cam: Shots.push(1, 1.1) });
  E.add(21, 0, (ctx, t) => { F.sky2(ctx, t, 'night', false); G.rrect(ctx, 0, 620, W, 500, 0, { fill: '#8C6A43', lw: 0, seed: 940 }); G.poly(ctx, [[560, 620], [1360, 620], [1220, 1000], [700, 1000]], { fill: '#2A1B12', lw: 6, seed: 941 }); F.chest(ctx, 960, 980, 1.3, 0, 0); E.sfx(ctx, t, 21, 960, 400, 190); }, { in: 'flash', cam: Shots.shake(12, A(21, 0), 5) });
  // k22 "A chest!"
  E.add(22, 0, (ctx, t) => { beachNight(ctx, t); F.chest(ctx, 1180, 960, 1.3, 0, 0.25); rook(ctx, { x: 640, y: 1040, s: 1.7, face: 'shock', armL: 1.3, armR: 1.3 }); E.say(ctx, t, 22, 700, 280, 640, 460, 70); }, { in: 'cut', cam: Shots.push(1, 1.08) });
  // k23-24 inside: a single piece of paper -> map to a second island
  E.add(23, 0, (ctx, t, s) => { beachNight(ctx, t); F.chest(ctx, 960, 1000, 1.7, ease.outCubic(clamp(s.u * 3)), 0.5); rook(ctx, { x: 360, y: 1050, s: 1.4, face: 'shock', armL: 1, armR: 1 }); crew(ctx, { x: 1580, y: 1050, s: 1.2, flip: -1, face: 'shock' }); }, { in: 'cut', cam: Shots.push(1, 1.08) });
  E.add(24, 0, (ctx, t, s) => { F.sky2(ctx, t, 'night'); F.seaBy(ctx, t, 'night', 500); F.island(ctx, 1380, 560, 330, '#2E5A3C'); G.rrect(ctx, 0, 0, W, H, 0, { fill: 'rgba(10,8,30,0.35)', lw: 0, seed: 1 }); F.map(ctx, 760, 700, 2.0, -0.06, ease.outQuad(clamp(s.u * 3))); G.line(ctx, [[1000, 700], [1250, 600]], { color: '#B23A2E', lw: 10, seed: 950 }); }, { in: 'cut', cam: Shots.push(1, 1.07) });
  // k25 sailed there, dug again, crew should not make a sound
  E.add(25, 0, (ctx, t, s) => { F.sky2(ctx, t, 'night'); F.seaBy(ctx, t, 'night', 640); F.island(ctx, 1500, 650, 380, '#2E5A3C'); F.ship(ctx, lerp(400, 900, ease.inOutQuad(s.u)), 780, 0.9, t); }, { in: 'dip', cam: Shots.pan(-30, 30) });
  E.add(25, 0.55, (ctx, t) => { beachNight(ctx, t); rook(ctx, { x: 960, y: 1050, s: 1.6, face: 'smug', armL: 1.3, armR: 0.2 }); G.line(ctx, [[1070, 700], [1010, 780]], { color: '#F4EBDD', lw: 6, seed: 960 }); crew(ctx, { x: 460, y: 1030, s: 1.2, face: 'neutral', shovel: true, armR: 0.8, dig: 0.4 }); barn(ctx, { x: 1500, y: 1030, s: 1.4, flip: -1, face: 'neutral', shovel: true, armR: 0.8 }); }, { in: 'cut', cam: Shots.push(1, 1.05) });
  // k26 another chest / k27 another map
  E.add(26, 0, (ctx, t, s) => { beachNight(ctx, t); holes(ctx, 4, 860); F.chest(ctx, 960, 980, 1.8, ease.outCubic(clamp(s.u * 2)), 0.3); }, { in: 'cut', cam: Shots.push(1, 1.07) });
  E.add(27, 0, (ctx, t, s) => { F.sky2(ctx, t, 'night'); F.seaBy(ctx, t, 'night', 560); F.island(ctx, 1450, 600, 300, '#2E5A3C'); F.map(ctx, 800, 640, 2.0, 0.05, ease.outQuad(clamp(s.u * 3))); }, { in: 'cut', cam: Shots.push(1, 1.07) });
  // k28 crew suspicious but Rook would not stop
  E.add(28, 0, (ctx, t, s) => { beachNight(ctx, t); [[300, 'crew'], [620, 'barnaby'], [940, 'crew']].forEach(([x, kind], i) => F.pirate(ctx, { x, y: 1030, s: kind === 'barnaby' ? 1.5 : 1.25, kind, face: 'angry', armL: 0.2, armR: 0.2, hatCol: i === 0 ? '#7A8CA8' : undefined })); rook(ctx, { x: 1500, y: 1040, s: 1.5, flip: -1, face: 'smug', walk: t * 0.0, armL: 1.2, armR: 0.2 }); for (let i = 0; i < 3; i++) G.text(ctx, '?', 300 + i * 320, 560 - bob(t + i, 10, 6), { size: 120, fam: 'Bungee', color: '#FFD23F', stroke: '#0A0716', strokeW: 12, align: 'center' }); }, { in: 'cut', cam: Shots.pan(30, -30) });
  // k29 "The next one is the real treasure" k30 eleven times
  E.add(29, 0, (ctx, t) => { beachNight(ctx, t); rook(ctx, { x: 760, y: 1070, s: 1.9, face: 'smug', armL: 1.3, armR: 0.3, mouth: 0 }); E.say(ctx, t, 29, 1330, 330, 900, 520); }, { in: 'cut', cam: Shots.push(1, 1.07) });
  E.add(30, 0, (ctx, t, s) => { beachNight(ctx, t); rook(ctx, { x: 760, y: 1070, s: 1.9, face: 'smug', armL: 1.3, armR: 0.3 }); const n = Math.min(11, 1 + Math.floor(s.u * 11)); F.txt(ctx, '× ' + n, 1400, 480, 190); }, { in: 'cut', cam: Shots.push(1.07, 1.12) });
  // k31 third island, Lexo hungry; k32 ate the map; k33 burped "Pool."
  E.add(31, 0, (ctx, t) => { beachNight(ctx, t); holes(ctx, 6, 880); lexo(ctx, { x: 960, y: 1030, s: 1.7, eyes: 'flat', t, armL: 0.3, armR: 0.3, belly: 0.8 }); G.ellipse(ctx, 960, 880, 30 + 6 * Math.sin(t * 8), 14 + 4 * Math.sin(t * 8), { fill: 'rgba(0,0,0,0)', lw: 0, seed: 1 }); G.text(ctx, '3', 1500, 400, { size: 220, fam: 'Bungee', color: '#FFD23F', stroke: '#0A0716', strokeW: 16, align: 'center' }); }, { in: 'cut', cam: Shots.push(1, 1.06) });
  E.add(32, 0, (ctx, t, s) => { beachNight(ctx, t); const e = clamp(s.u * 1.6); lexo(ctx, { x: 860, y: 1030, s: 1.8, eyes: 'happy', t, armL: 0.5, armR: 1.4, mouth: 0.3 + 0.3 * Math.abs(Math.sin(t * 10)) }); F.map(ctx, 1330 - 330 * ease.inOutQuad(e), 760 - 120 * e, 1.0 - 0.6 * e, -0.2, 1); }, { in: 'cut', cam: Shots.push(1, 1.08) });
  E.add(33, 0, (ctx, t) => { beachNight(ctx, t); lexo(ctx, { x: 800, y: 1030, s: 1.8, eyes: 'closed', t, armL: 0.3, armR: 0.3, belly: 1, mouth: 0.9 }); E.sfx(ctx, t, 33, 1380, 480, 160); }, { in: 'cut', cam: Shots.shake(6, A(33, 0.4), 6) });
  // k34 Nobody listened
  E.add(34, 0, (ctx, t) => { beachNight(ctx, t); holes(ctx, 3, 880); [[420, 'rook'], [1040, 'crew'], [1560, 'barnaby']].forEach(([x, kind], i) => F.pirate(ctx, { x, y: 1040, s: kind === 'barnaby' ? 1.4 : 1.2, kind, face: 'neutral', shovel: true, armR: 0.8, dig: 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7) })); lexo(ctx, { x: 760, y: 1000, s: 0.9, eyes: 'flat', t, look: 1 }); }, { in: 'cut', cam: Shots.pan(-20, 20) });
  // k35-36 sunrise: every island dug; hands hurt, hat full of sand, crew not speaking
  E.add(35, 0, (ctx, t) => { F.sky2(ctx, t, 'dusk'); F.seaBy(ctx, t, 'day', 560); G.poly(ctx, [[-50, 700], [W + 50, 680], [W + 50, H + 50], [-50, H + 50]], { fill: '#D9C48E', lw: 6, seed: 312 }); holes(ctx, 7, 840); G.ellipse(ctx, 1500, 420, 90, 90, { fill: '#FFD27A', lw: 5, seed: 970 }); }, { in: 'dip', cam: Shots.push(1, 1.08) });
  E.add(36, 0, (ctx, t, s) => { F.sky2(ctx, t, 'dusk'); G.poly(ctx, [[-50, 700], [W + 50, 680], [W + 50, H + 50], [-50, H + 50]], { fill: '#D9C48E', lw: 6, seed: 312 }); rook(ctx, { x: 960, y: 1060, s: 1.9, face: 'sleepy', armL: 0.2, armR: 0.2, sweat: true }); for (let i = 0; i < 14; i++) { const u = (t * 1.2 + i * 0.13) % 1; ctx.fillStyle = '#D9C48E'; ctx.beginPath(); ctx.arc(960 + (i % 5 - 2) * 26, 300 + u * 360, 7, 0, 7); ctx.fill(); } crew(ctx, { x: 360, y: 1020, s: 1.1, face: 'angry', flip: -1 }); barn(ctx, { x: 1560, y: 1020, s: 1.3, face: 'angry' }); }, { in: 'cut', cam: Shots.push(1, 1.06) });
  // k37 last chest held a note / k38-39 note text
  E.add(37, 0, (ctx, t, s) => { F.sky2(ctx, t, 'dusk'); G.poly(ctx, [[-50, 700], [W + 50, 680], [W + 50, H + 50], [-50, H + 50]], { fill: '#D9C48E', lw: 6, seed: 312 }); F.chest(ctx, 960, 960, 1.8, ease.outCubic(clamp(s.u * 2)), 0.2); F.note(ctx, 960, 520 - 50 * ease.outCubic(clamp(s.u * 2)), 1.0, 0.04); }, { in: 'cut', cam: Shots.push(1, 1.08) });
  E.add(38, 0, (ctx, t, s) => { F.sky2(ctx, t, 'dusk'); G.rrect(ctx, 0, 0, W, H, 0, { fill: 'rgba(40,20,10,0.35)', lw: 0, seed: 1 }); F.note(ctx, 960, 540, 3.0, 0.02); const q = S.quote(E.ch.i0 + 38); if (q) G.text(ctx, q, 960, 470, { size: 58, fam: 'Caveat', weight: 700, color: '#3B2A7A', align: 'center' }); const q2 = S.quote(E.ch.i0 + 39); if (q2 && t > A(39, 0)) G.text(ctx, q2, 960, 640, { size: 58, fam: 'Caveat', weight: 700, color: '#3B2A7A', align: 'center' }); }, { in: 'cut', cam: Shots.push(1, 1.06) });
  // k40 the crew turned around; k41 pool reveal; k42 holes filled with seawater, tickets
  E.add(40, 0, (ctx, t, s) => { F.sky2(ctx, t, 'dusk'); G.poly(ctx, [[-50, 700], [W + 50, 680], [W + 50, H + 50], [-50, H + 50]], { fill: '#D9C48E', lw: 6, seed: 312 }); const f = ease.inOutQuad(clamp(s.u * 1.6)); rook(ctx, { x: 560, y: 1060, s: 1.6, flip: f < 0.5 ? 1 : -1, face: f > 0.6 ? 'shock' : 'sleepy' }); crew(ctx, { x: 1000, y: 1040, s: 1.2, flip: f < 0.5 ? 1 : -1, face: f > 0.6 ? 'shock' : 'angry' }); }, { in: 'cut', cam: Shots.push(1, 1.05) });
  const poolScene = (ctx, t, zoom = 1) => { F.sky2(ctx, t, 'day'); F.seaBy(ctx, t, 'day', 520); G.poly(ctx, [[-50, 640], [W + 50, 620], [W + 50, H + 50], [-50, H + 50]], { fill: '#D9C48E', lw: 6, seed: 313 }); for (let i = 0; i < 5; i++) { G.ellipse(ctx, 140 + i * 400, 900 + (i % 2) * 40, 160, 44, { fill: '#4FC3E8', lw: 5, seed: 980 + i }); } F.pool(ctx, 960, 740, 760, t); barn(ctx, { x: 960, y: 800 + bob(t, 6, 2), s: 1.0, face: 'sunglasses', armL: 0.9, armR: 0.2 }); };
  E.add(41, 0, (ctx, t) => { poolScene(ctx, t); rook(ctx, { x: 360, y: 1070, s: 1.5, face: 'shock', flip: 1 }); crew(ctx, { x: 1640, y: 1050, s: 1.2, face: 'shock', flip: -1 }); }, { in: 'cut', cam: Shots.push(1, 1.1) });
  E.add(42, 0, (ctx, t, s) => { poolScene(ctx, t); F.ticket(ctx, 560 + 780 * ease.inOutQuad(clamp(s.u * 1.5)), 600 - 60 * Math.sin(s.u * 3), 1.2, s.u * 3); F.ticket(ctx, 1500 - 420 * clamp(s.u * 1.3), 560, 1.0, -s.u * 2); }, { in: 'cut', cam: Shots.pan(30, -30) });
  // k43 "What a bargain" k44 two gold coins a ticket
  E.add(43, 0, (ctx, t) => { poolScene(ctx, t); E.say(ctx, t, 43, 1380, 330, 1050, 640); }, { in: 'cut', cam: Shots.push(1, 1.14) });
  E.add(44, 0, (ctx, t, s) => { poolScene(ctx, t); E.say(ctx, t, 44, 1180, 300, 1050, 640, 50); for (let i = 0; i < 3; i++) F.coin(ctx, 640 + i * 80, 560 + bob(t + i, 10, 4), 1.4); F.coin(ctx, 1500, 700, 1.0); }, { in: 'cut', cam: Shots.push(1.1, 1.14) });
  // k45 Lexo looked at the captain; k46 "I did say pool."
  E.add(45, 0, (ctx, t) => { F.sky2(ctx, t, 'day'); G.poly(ctx, [[-50, 700], [W + 50, 680], [W + 50, H + 50], [-50, H + 50]], { fill: '#D9C48E', lw: 6, seed: 312 }); lexo(ctx, { x: 560, y: 1040, s: 1.7, eyes: 'flat', t, look: 1 }); rook(ctx, { x: 1400, y: 1070, s: 1.7, flip: -1, face: 'sleepy' }); }, { in: 'cut', cam: Shots.pan(30, -30) });
  E.add(46, 0, (ctx, t) => { F.sky2(ctx, t, 'day'); G.poly(ctx, [[-50, 700], [W + 50, 680], [W + 50, H + 50], [-50, H + 50]], { fill: '#D9C48E', lw: 6, seed: 312 }); lexo(ctx, { x: 960, y: 1050, s: 2.0, eyes: 'flat', t, mouth: talk(t, A(46, 0.1), A(46, 0.8)) }); E.say(ctx, t, 46, 1380, 330, 1060, 600); }, { in: 'cut', cam: Shots.push(1, 1.08) });
  // k47-51 Lexa pops out of the water
  E.add(47, 0, (ctx, t, s) => { poolScene(ctx, t); const u = ease.outBack(clamp(s.u * 2), 2); lexa(ctx, { x: 460, y: 800 + (1 - u) * 260, s: 0.9, eyes: 'happy', t, armL: 0.8, armR: 0.2, mouth: 0.3 }); G.ellipse(ctx, 460, 750 + (1 - u) * 240, 150, 40, { fill: 'rgba(79,195,232,0.0)', lw: 0, seed: 1 }); }, { in: 'cut', cam: Shots.push(1, 1.1) });
  E.add(48, 0, (ctx, t) => { F.sky2(ctx, t, 'day'); F.seaBy(ctx, t, 'day', 500); G.rrect(ctx, 0, 640, W, 440, 0, { fill: '#4FC3E8', lw: 0, seed: 1 }); lexa(ctx, { x: 960, y: 1020, s: 1.8, eyes: 'happy', t, armL: 0.5, armR: 0.8, mouth: talk(t, A(48, 0.1), A(48, 1)) }); G.ellipse(ctx, 960, 760, 74, 52, { fill: 'rgba(160,220,255,0.55)', lw: 6, seed: 990 }); }, { in: 'cut', cam: Shots.push(1, 1.08) });
  E.add(49, 0, (ctx, t) => { F.sky2(ctx, t, 'day'); F.seaBy(ctx, t, 'day', 500); G.rrect(ctx, 0, 640, W, 440, 0, { fill: '#4FC3E8', lw: 0, seed: 1 }); lexa(ctx, { x: 960, y: 1020, s: 1.8, eyes: 'happy', t, armL: 0.5, armR: 1.2, mouth: talk(t, A(49, 0.1), A(49, 1)) }); E.say(ctx, t, 49, 1400, 330, 1100, 560); }, { in: 'cut', cam: Shots.push(1, 1.1) });
  E.add(50, 0, (ctx, t) => { poolScene(ctx, t); lexa(ctx, { x: 460, y: 1000, s: 1.3, eyes: 'open', t, armL: 0.6, armR: 0.3, mouth: talk(t, A(50, 0.1), A(51, 1)) }); E.say(ctx, t, 50, 560, 300, 460, 620); E.say(ctx, t, 51, 560, 300, 460, 620); }, { in: 'cut', cam: Shots.pan(30, -20) });
  // k52-54 Rook sat down in the sand and said nothing / the best bargain of his life / the smartest thing
  E.add(52, 0, (ctx, t) => { F.sky2(ctx, t, 'dusk'); G.poly(ctx, [[-50, 700], [W + 50, 680], [W + 50, H + 50], [-50, H + 50]], { fill: '#D9C48E', lw: 6, seed: 312 }); rook(ctx, { x: 960, y: 1080, s: 1.8, face: 'sleepy', armL: 0.1, armR: 0.1, sy: 0.92 }); }, { in: 'cut', cam: Shots.push(1, 1.07) });
  E.add(53, 0, (ctx, t) => { F.sky2(ctx, t, 'dusk'); G.poly(ctx, [[-50, 700], [W + 50, 680], [W + 50, H + 50], [-50, H + 50]], { fill: '#D9C48E', lw: 6, seed: 312 }); holes(ctx, 9, 840); rook(ctx, { x: 960, y: 1080, s: 1.5, face: 'sleepy', sy: 0.92 }); F.txt(ctx, '1000', 1500, 460, 140); }, { in: 'cut', cam: Shots.pan(30, -30) });
  E.add(54, 0, (ctx, t) => { poolScene(ctx, t); rook(ctx, { x: 360, y: 1070, s: 1.5, face: 'smug' }); lexo(ctx, { x: 1560, y: 1050, s: 1.3, eyes: 'happy', t, mouth: 0.3 }); lexa(ctx, { x: 1750, y: 1050, s: 1.0, eyes: 'happy', t, mouth: 0.3 }); }, { in: 'cut', cam: Shots.push(1, 1.06) });
})();
