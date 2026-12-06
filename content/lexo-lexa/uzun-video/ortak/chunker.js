// CHUNKER — dile duyarli kelime/chunk uretimi (ornek-s10e01/score.js'teki EN-only mantigin genellemesi).
// chunkla(lines, lang, hedef) -> { words, chunks }
//  lines: [{text,t0,t1}]   hedef: { anahtar: ['yuzey','bicim',...] }  (dile ozel; lang/<kod>/<kisim>.json "hedef")
//  words: {line,w,t0,t1,key}   chunks: {words,t0,t1,line,hold}
(function () {
  const node = typeof require !== 'undefined';
  const D = node ? require('./diller.js') : globalThis.DILLER;
  const norm = (s) => s.toLowerCase().normalize('NFC').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[^\p{L}\p{M}\p{N}']/gu, '').replace(/'s$/, '');

  function tokenize(text, cfg) {
    if (cfg.cjk && !cfg.spaced) {
      const seg = new Intl.Segmenter(cfg.seg, { granularity: 'word' });
      return [...seg.segment(text)].map((x) => x.segment).filter((x) => /[\p{L}\p{N}]/u.test(x) || !/^\s+$/.test(x)).reduce((a, x) => {
        // noktalama onceki parcaya yapissin (chunk sinirini cumle sonu belirler)
        if (!/[\p{L}\p{N}]/u.test(x) && a.length) a[a.length - 1] += x; else a.push(x);
        return a;
      }, []);
    }
    return text.split(/\s+/).filter(Boolean);
  }

  function chunkla(lines, lang, hedef = {}) {
    const cfg = D.DILLER[lang];
    if (!cfg) throw new Error('bilinmeyen dil: ' + lang);
    const rev = {};
    Object.entries(hedef).forEach(([k, forms]) => forms.forEach((f) => { rev[norm(f)] = k; }));
    const maxW = cfg.cjk && !cfg.spaced ? 6 : 4; // CJK'de parca sayisi (kisa)
    const words = [];
    lines.forEach((l, i) => {
      const toks = tokenize(l.text, cfg);
      const wt = toks.map((w) => [...w.replace(/[^\p{L}\p{M}\p{N}']/gu, '')].length + 1.5);
      const tot = wt.reduce((a, b) => a + b, 0);
      let t = l.t0;
      toks.forEach((w, k) => {
        const d = (wt[k] / tot) * (l.t1 - l.t0);
        const n = norm(w);
        let key = rev[n] || null;
        if (!key && cfg.cjk && !cfg.spaced) key = Object.keys(rev).find((f) => f && n.includes(f)) ? rev[Object.keys(rev).find((f) => f && n.includes(f))] : null;
        words.push({ line: i, w, t0: t, t1: t + d, key });
        t += d;
      });
    });
    const chunks = []; let cur = [];
    const flush = () => { if (cur.length) { chunks.push({ words: cur, t0: cur[0].t0, t1: cur[cur.length - 1].t1, line: cur[0].line }); cur = []; } };
    words.forEach((w) => {
      if (cur.length && cur[0].line !== w.line) flush();
      cur.push(w);
      if (cur.length >= maxW || /[.,!?…:;"、。！？，：；」』）]$/.test(w.w)) flush();
    });
    flush();
    chunks.forEach((c, i) => { c.hold = i + 1 < chunks.length && chunks[i + 1].line === c.line ? chunks[i + 1].t0 : c.t1 + 0.3; });
    return { words, chunks, rtl: cfg.rtl, join: cfg.cjk && !cfg.spaced ? '' : ' ' };
  }
  const out = { chunkla, norm };
  if (node) module.exports = out; else globalThis.CHUNKER = out;
})();
