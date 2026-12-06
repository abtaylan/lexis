const { chunkla } = require('./chunker');
const mk = (arr) => arr.map((text, i) => ({ text, t0: i * 3, t1: i * 3 + 2.5 }));
const cases = {
  en: [['Lexo opens the old box.', 'It is a very old notebook, says Grandfather.'], { box: ['box'], old: ['old'] }],
  es: [['Lexo abre la caja azul.', 'Es un cuaderno muy viejo.'], { box: ['caja'], old: ['viejo'] }],
  ar: [['يفتح ليكسو الصندوق القديم.', 'هذا دفتر قديم جدا.'], { box: ['الصندوق'], old: ['القديم', 'قديم'] }],
  ja: [['レクソは古い箱を開けます。', 'これはとても古いノートです。'], { box: ['箱'], old: ['古い'] }],
  zh: [['莱克索打开了旧盒子。', '这是一本很旧的笔记本。'], { box: ['盒子'], old: ['旧'] }],
  ko: [['렉소는 낡은 상자를 엽니다.', '이것은 아주 오래된 공책입니다.'], { box: ['상자를'], old: ['낡은'] }],
};
for (const [l, [s, h]] of Object.entries(cases)) {
  const r = chunkla(mk(s), l, h);
  console.log(l, 'rtl=' + r.rtl, r.chunks.map((c) => c.words.map((w) => w.w + (w.key ? '*' + w.key : '')).join(r.join)).join(' | '));
}
