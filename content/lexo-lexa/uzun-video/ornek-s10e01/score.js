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


  // dil: ANIM_LANG (render.js --lang) veya ?lang= (sayfa); varsayilan en. Dile duyarli kelime/chunk: ortak/chunker.js
  const LANG = (node ? process.env.ANIM_LANG : new URLSearchParams(location.search).get('lang')) || 'en';
  const DL = node ? require('./ortak/diller.js') : globalThis.DILLER;
  const CH = node ? require('./ortak/chunker.js') : globalThis.CHUNKER;
  const CFG = DL.DILLER[LANG];
  // hedef kelimeler (dile ozel yuzey bicimleri). Baska dillerde lang/<kod>.js (VT.hedef) bunu gecersiz kilar.
  const HEDEF = VT.hedef || { box: ['box', 'boxes'], old: ['old'], open: ['open', 'opens', 'opened', 'opening'], grandfather: ['grandfather'], page: ['page', 'pages'] };
  const KEYS = Object.keys(HEDEF);
  const TARGET = {}; KEYS.forEach((k) => HEDEF[k].forEach((f) => { TARGET[f] = k; }));
  const { words, chunks } = CH.chunkla(L, LANG, HEDEF);

  const ev = { card: CARD, open: at(7, 0.3), yes: at(27, 0.55) };
  const markers = { card: CARD, open: ev.open };

  const SCORE = { LANG, RTL: CFG.rtl, CJK: CFG.cjk && !CFG.spaced, FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, m, L, at, words, chunks, TARGET, KEYS, ev, markers, SPEECH_END, CARD, TITLE_END };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
