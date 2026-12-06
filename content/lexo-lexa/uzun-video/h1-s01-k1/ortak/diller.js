// DILLER — uzun video 12 dil kaydi. Node ve tarayici (globalThis.DILLER) icin ortak.
// voice: edge-tts ses adayi (PC'de dogrulanacak, bkz. PROJE.md §6). say: okunus sozlugu (ses uretiminde metne uygulanir; ekranda ORIJINAL ad gorunur).
(function () {
  const DILLER = {
    en: { ad: 'English', bolum: 'Season {s} · Chapter {e}',    yerel: 'English',    voice: 'en-US-JennyNeural',     rtl: false, cjk: false, font: 'Inter',        say: {} },
    es: { ad: 'Spanish', bolum: 'Temporada {s} · Capítulo {e}',    yerel: 'Español',    voice: 'es-MX-DaliaNeural',     rtl: false, cjk: false, font: 'Inter',        say: { Lexo: 'Lekso', Lexa: 'Leksa' } },
    de: { ad: 'German', bolum: 'Staffel {s} · Kapitel {e}',     yerel: 'Deutsch',    voice: 'de-DE-TanjaNeural',     rtl: false, cjk: false, font: 'Inter',        say: { Lexo: 'Lexo', Lexa: 'Lexa' } },
    fr: { ad: 'French', bolum: 'Saison {s} · Chapitre {e}',     yerel: 'Français',   voice: 'fr-FR-YvetteNeural',    rtl: false, cjk: false, font: 'Inter',        say: { Lexo: 'Lexo', Lexa: 'Lexa' } },
    it: { ad: 'Italian', bolum: 'Stagione {s} · Capitolo {e}',    yerel: 'Italiano',   voice: 'it-IT-ElsaNeural',      rtl: false, cjk: false, font: 'Inter',        say: { Lexo: 'Lexo', Lexa: 'Lexa' } },
    pt: { ad: 'Portuguese', bolum: 'Temporada {s} · Capítulo {e}', yerel: 'Português',  voice: 'pt-BR-FranciscaNeural', rtl: false, cjk: false, font: 'Inter',        say: { Lexo: 'Lexo', Lexa: 'Lexa' } },
    ru: { ad: 'Russian', bolum: 'Сезон {s} · Глава {e}',    yerel: 'Русский',    voice: 'ru-RU-SvetlanaNeural',  rtl: false, cjk: false, font: 'Inter',        say: { Lexo: 'Лексо', Lexa: 'Лекса' } },
    ar: { ad: 'Arabic', bolum: 'الموسم {s} · الفصل {e}',     yerel: 'العربية',    voice: 'ar-SA-ZariyahNeural',   rtl: true,  cjk: false, font: 'NotoNaskhArabic', say: { Lexo: 'ليكسو', Lexa: 'ليكسا' } },
    nl: { ad: 'Dutch', bolum: 'Seizoen {s} · Hoofdstuk {e}',      yerel: 'Nederlands', voice: 'nl-NL-ColetteNeural',   rtl: false, cjk: false, font: 'Inter',        say: { Lexo: 'Lexo', Lexa: 'Lexa' } },
    ja: { ad: 'Japanese', bolum: 'シーズン{s} · 第{e}章',   yerel: '日本語',      voice: 'ja-JP-NanamiNeural',    rtl: false, cjk: true,  font: 'NotoSansJP',   say: { Lexo: 'レクソ', Lexa: 'レクサ' }, seg: 'ja' },
    ko: { ad: 'Korean', bolum: '시즌 {s} · {e}장',     yerel: '한국어',      voice: 'ko-KR-SunHiNeural',     rtl: false, cjk: true,  font: 'NotoSansKR',   say: { Lexo: '렉소', Lexa: '렉사' }, seg: 'ko', spaced: true },
    zh: { ad: 'Chinese', bolum: '第{s}季 · 第{e}章',    yerel: '中文',        voice: 'zh-CN-XiaoxiaoNeural',  rtl: false, cjk: true,  font: 'NotoSansSC',   say: { Lexo: '莱克索', Lexa: '莱克萨' }, seg: 'zh' },
  };
  const SIRA = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ru', 'ar', 'nl', 'ja', 'ko', 'zh'];
  const out = { DILLER, SIRA };
  if (typeof module !== 'undefined') module.exports = out; else globalThis.DILLER = out;
})();
