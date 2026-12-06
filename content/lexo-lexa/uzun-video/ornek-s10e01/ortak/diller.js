// DILLER — uzun video 12 dil kaydi. Node ve tarayici (globalThis.DILLER) icin ortak.
// voice: edge-tts ses adayi (PC'de dogrulanacak, bkz. PROJE.md §6). say: okunus sozlugu (ses uretiminde metne uygulanir; ekranda ORIJINAL ad gorunur).
(function () {
  const DILLER = {
    en: { ad: 'English',    yerel: 'English',    voice: 'en-US-JennyNeural',     rtl: false, cjk: false, font: 'Inter',        say: {} },
    es: { ad: 'Spanish',    yerel: 'Español',    voice: 'es-MX-DaliaNeural',     rtl: false, cjk: false, font: 'Inter',        say: { Lexo: 'Lekso', Lexa: 'Leksa' } },
    de: { ad: 'German',     yerel: 'Deutsch',    voice: 'de-DE-KatjaNeural',     rtl: false, cjk: false, font: 'Inter',        say: { Lexo: 'Lexo', Lexa: 'Lexa' } },
    fr: { ad: 'French',     yerel: 'Français',   voice: 'fr-FR-DeniseNeural',    rtl: false, cjk: false, font: 'Inter',        say: { Lexo: 'Lexo', Lexa: 'Lexa' } },
    it: { ad: 'Italian',    yerel: 'Italiano',   voice: 'it-IT-ElsaNeural',      rtl: false, cjk: false, font: 'Inter',        say: { Lexo: 'Lexo', Lexa: 'Lexa' } },
    pt: { ad: 'Portuguese', yerel: 'Português',  voice: 'pt-BR-FranciscaNeural', rtl: false, cjk: false, font: 'Inter',        say: { Lexo: 'Lexo', Lexa: 'Lexa' } },
    ru: { ad: 'Russian',    yerel: 'Русский',    voice: 'ru-RU-SvetlanaNeural',  rtl: false, cjk: false, font: 'Inter',        say: { Lexo: 'Лексо', Lexa: 'Лекса' } },
    ar: { ad: 'Arabic',     yerel: 'العربية',    voice: 'ar-SA-ZariyahNeural',   rtl: true,  cjk: false, font: 'NotoNaskhArabic', say: { Lexo: 'ليكسو', Lexa: 'ليكسا' } },
    nl: { ad: 'Dutch',      yerel: 'Nederlands', voice: 'nl-NL-ColetteNeural',   rtl: false, cjk: false, font: 'Inter',        say: { Lexo: 'Lexo', Lexa: 'Lexa' } },
    ja: { ad: 'Japanese',   yerel: '日本語',      voice: 'ja-JP-NanamiNeural',    rtl: false, cjk: true,  font: 'NotoSansJP',   say: { Lexo: 'レクソ', Lexa: 'レクサ' }, seg: 'ja' },
    ko: { ad: 'Korean',     yerel: '한국어',      voice: 'ko-KR-SunHiNeural',     rtl: false, cjk: true,  font: 'NotoSansKR',   say: { Lexo: '렉소', Lexa: '렉사' }, seg: 'ko', spaced: true },
    zh: { ad: 'Chinese',    yerel: '中文',        voice: 'zh-CN-XiaoxiaoNeural',  rtl: false, cjk: true,  font: 'NotoSansSC',   say: { Lexo: '莱克索', Lexa: '莱克萨' }, seg: 'zh' },
  };
  const SIRA = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ru', 'ar', 'nl', 'ja', 'ko', 'zh'];
  const out = { DILLER, SIRA };
  if (typeof module !== 'undefined') module.exports = out; else globalThis.DILLER = out;
})();
