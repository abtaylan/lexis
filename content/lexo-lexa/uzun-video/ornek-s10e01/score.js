// THE SCORE — Kutsal Yolculuk S10E01 "The Blue Box" (YATAY 16:9 ornek). Ses = s10e01.mp3 (baslik + anlatim).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const VT = node ? require('./timing.js') : globalThis.VT;
  const { m, makeClock } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('16:9');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 100, offset: 0 });
  const { T, BEAT } = clock;

  const L = VT.lines;
  const at = (i, f = 0) => L[i].t0 + f * (L[i].t1 - L[i].t0);
  const SPEECH_END = L[L.length - 1].t1;
  const CARD = SPEECH_END + 0.8;
  const DURATION = CARD + 8.0;
  const TITLE_END = L[0].t0 - 0.3;

  const TARGET = { box: 'box', boxes: 'box', old: 'old', open: 'open', opens: 'open', opened: 'open', opening: 'open', grandfather: 'grandfather', page: 'page', pages: 'page' };
  const KEYS = ['box', 'old', 'open', 'grandfather', 'page'];

  const words = [];
  L.forEach((l, i) => {
    const toks = l.text.split(/\s+/).filter(Boolean);
    const wt = toks.map((w) => w.replace(/[^\w']/g, '').length + 1.5);
    const tot = wt.reduce((a, b) => a + b, 0);
    let t = l.t0;
    toks.forEach((w, k) => {
      const d = (wt[k] / tot) * (l.t1 - l.t0);
      const clean = w.toLowerCase().replace(/[^a-z']/g, '').replace(/'s$/, '');
      words.push({ line: i, w, t0: t, t1: t + d, key: TARGET[clean] || null });
      t += d;
    });
  });
  const chunks = [];
  let cur = [];
  const flush = () => { if (cur.length) { chunks.push({ words: cur, t0: cur[0].t0, t1: cur[cur.length - 1].t1, line: cur[0].line }); cur = []; } };
  words.forEach((w) => {
    if (cur.length && cur[0].line !== w.line) flush();
    cur.push(w);
    if (cur.length >= 4 || /[.,!?…:"]$/.test(w.w)) flush();
  });
  flush();
  chunks.forEach((c, i) => { c.hold = i + 1 < chunks.length && chunks[i + 1].line === c.line ? chunks[i + 1].t0 : c.t1 + 0.3; });

  const ev = { card: CARD, open: at(7, 0.3), yes: at(27, 0.55) };
  const markers = { card: CARD, open: ev.open };

  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, m, L, at, words, chunks, TARGET, KEYS, ev, markers, SPEECH_END, CARD, TITLE_END };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
