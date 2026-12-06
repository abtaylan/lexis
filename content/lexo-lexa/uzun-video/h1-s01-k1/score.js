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

  // dil + dil paketi (lang/<kod>.js): cumleler, hedef kelimeler, ekran yazilari (tx). Zamanlar VT'den (ses dosyasi).
  const LANG = (node ? process.env.ANIM_LANG : new URLSearchParams(location.search).get('lang')) || 'en';
  const PACK = node ? require('./lang/' + LANG + '.js') : globalThis.LANGPACK;
  // PACK.lines varsa (tek bolumluk ornek) metin paketten gelir; yoksa (uzun video kismi) cumleler VT'den (build_timing.py).
  if (PACK.lines && PACK.lines.length !== VT.lines.length) throw new Error('lang/' + LANG + ': cumle sayisi ' + PACK.lines.length + ' != ' + VT.lines.length);
  const L = VT.lines.map((l, i) => ({ c: 0, ...l, text: PACK.lines ? PACK.lines[i] : l.text }));
  const at = (i, f = 0) => L[i].t0 + f * (L[i].t1 - L[i].t0);
  const SPEECH_END = L[L.length - 1].t1;
  const CARD = SPEECH_END + 0.8;
  const DURATION = CARD + 8.0;
  const TITLE_END = L[0].t0 - 0.3;
  // Bolumler: VT.chapters varsa (build_timing.py) cok bolumlu kisim; yoksa tek bolum (ornek). MULTI=true iken baslik kartlarini F.chapterCard cizer.
  const MULTI = !!VT.chapters;
  const CHAPTERS = VT.chapters || [{ c: 0, season: null, episode: null, title: PACK.tx.title, t0: 0, cardEnd: TITLE_END, i0: 0, i1: L.length }];
  const atC = (c, k, f = 0) => at(CHAPTERS[c].i0 + k, f); // bolum c'nin k. cumlesi (bolum ici numara)
  const chapterAt = (t) => { let r = 0; CHAPTERS.forEach((ch, i) => { if (t >= ch.t0 - 1e-6) r = i; }); return r; };
  const inCard = (t) => CHAPTERS.some((ch) => t >= ch.t0 && t < ch.cardEnd);
  const captionsOn = (t) => t >= L[0].t0 - 0.2 && t < CARD && !(MULTI && inCard(t));


  // dil: ANIM_LANG (render.js --lang) veya ?lang= (sayfa); varsayilan en. Dile duyarli kelime/chunk: ortak/chunker.js
  const DL = node ? require('./ortak/diller.js') : globalThis.DILLER;
  const CH = node ? require('./ortak/chunker.js') : globalThis.CHUNKER;
  const CFG = DL.DILLER[LANG];
  // hedef kelimeler (dile ozel yuzey bicimleri). Baska dillerde lang/<kod>.js (VT.hedef) bunu gecersiz kilar.
  const HEDEF = PACK.hedef || { box: ['box', 'boxes'], old: ['old'], open: ['open', 'opens', 'opened', 'opening'], grandfather: ['grandfather'], page: ['page', 'pages'] };
  const KEYS = Object.keys(HEDEF);
  const TARGET = {}; KEYS.forEach((k) => HEDEF[k].forEach((f) => { TARGET[f] = k; }));
  const { words, chunks } = CH.chunkla(L, LANG, HEDEF);

  const ev = { card: CARD, open: L.length > 7 ? at(7, 0.3) : 0, yes: L.length > 27 ? at(27, 0.55) : 0 }; // ornege ozel olaylar
  const markers = { card: CARD, open: ev.open };

  const SCORE = { MULTI, CHAPTERS, atC, chapterAt, inCard, captionsOn, TX: PACK.tx, LANG, RTL: CFG.rtl, CJK: CFG.cjk && !CFG.spaced, FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, m, L, at, words, chunks, TARGET, KEYS, ev, markers, SPEECH_END, CARD, TITLE_END };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
