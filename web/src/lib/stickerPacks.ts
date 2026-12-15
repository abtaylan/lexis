// Sticker & Atölye (7 Aralık 2026): yazdırılabilir sticker, ayraç, kart, boyama ve duvar kâğıtları.
// Dosyalar web/public/stickers/ altında; "<file>.jpg" önizleme, "<file>.<ext>" indirilen dosya.
// Yeni paket eklemek için: dosyaları web/public/stickers/'a koy, PACKS'e satır ekle (mobil kopyası: mobile/src/constants/stickerPacks.ts).
export type StickerKind = 'sticker' | 'words' | 'bookmark' | 'cards' | 'coloring' | 'stamps' | 'mosques' | 'wallpaper';
export interface StickerItem { kind: StickerKind; file: string; ext: 'pdf' | 'jpg'; tag?: string }
export interface StickerPack { id: string; en: string; tr: string; items: StickerItem[] }

export const STICKER_BASE_URL = 'https://lexiswords.com/stickers';

export const PACKS: StickerPack[] = [
  {
    "id": "pirate",
    "en": "Pirate Crew",
    "tr": "Korsan Mürettebatı",
    "items": [
      {
        "kind": "sticker",
        "file": "pirate-sticker-1",
        "ext": "pdf"
      },
      {
        "kind": "words",
        "file": "pirate-words",
        "ext": "pdf"
      },
      {
        "kind": "bookmark",
        "file": "pirate-bookmark",
        "ext": "pdf"
      },
      {
        "kind": "cards",
        "file": "pirate-cards",
        "ext": "pdf"
      },
      {
        "kind": "coloring",
        "file": "pirate-coloring",
        "ext": "pdf"
      },
      {
        "kind": "words",
        "file": "pirate-words-all",
        "ext": "pdf",
        "tag": "S1–S9"
      },
      {
        "kind": "bookmark",
        "file": "pirate-bookmarks-all",
        "ext": "pdf",
        "tag": "S1–S9"
      }
    ]
  },
  {
    "id": "holy",
    "en": "Holy Lands: Olive Branch Road",
    "tr": "Kutsal Topraklar'da: Zeytin Dallarının Yolu",
    "items": [
      {
        "kind": "sticker",
        "file": "holy-sticker",
        "ext": "pdf"
      },
      {
        "kind": "mosques",
        "file": "holy-mosques",
        "ext": "pdf"
      },
      {
        "kind": "stamps",
        "file": "holy-stamps",
        "ext": "pdf"
      },
      {
        "kind": "bookmark",
        "file": "holy-bookmark",
        "ext": "pdf"
      },
      {
        "kind": "coloring",
        "file": "holy-coloring",
        "ext": "pdf"
      },
      {
        "kind": "words",
        "file": "holy-words-all",
        "ext": "pdf",
        "tag": "S10–S18"
      },
      {
        "kind": "bookmark",
        "file": "holy-bookmarks-all",
        "ext": "pdf",
        "tag": "S10–S18"
      }
    ]
  },
  {
    "id": "andalusia",
    "en": "Andalusia",
    "tr": "Endülüs'te",
    "items": [
      {
        "kind": "sticker",
        "file": "andalusia-sticker",
        "ext": "pdf"
      },
      {
        "kind": "bookmark",
        "file": "andalusia-bookmark",
        "ext": "pdf"
      },
      {
        "kind": "coloring",
        "file": "andalusia-coloring",
        "ext": "pdf"
      },
      {
        "kind": "words",
        "file": "andalusia-words-all",
        "ext": "pdf",
        "tag": "S19–S27"
      },
      {
        "kind": "bookmark",
        "file": "andalusia-bookmarks-all",
        "ext": "pdf",
        "tag": "S19–S27"
      }
    ]
  },
  {
    "id": "balkans",
    "en": "Balkans",
    "tr": "Balkanlar",
    "items": [
      {
        "kind": "sticker",
        "file": "balkans-sticker",
        "ext": "pdf"
      },
      {
        "kind": "bookmark",
        "file": "balkans-bookmark",
        "ext": "pdf"
      },
      {
        "kind": "coloring",
        "file": "balkans-coloring",
        "ext": "pdf"
      },
      {
        "kind": "words",
        "file": "balkans-words-all",
        "ext": "pdf",
        "tag": "S28–S36"
      },
      {
        "kind": "bookmark",
        "file": "balkans-bookmarks-all",
        "ext": "pdf",
        "tag": "S28–S36"
      }
    ]
  },
  {
    "id": "uzbekistan",
    "en": "Uzbekistan",
    "tr": "Özbekistan",
    "items": [
      {
        "kind": "sticker",
        "file": "uzbekistan-sticker",
        "ext": "pdf"
      },
      {
        "kind": "bookmark",
        "file": "uzbekistan-bookmark",
        "ext": "pdf"
      },
      {
        "kind": "coloring",
        "file": "uzbekistan-coloring",
        "ext": "pdf"
      },
      {
        "kind": "words",
        "file": "uzbekistan-words-all",
        "ext": "pdf",
        "tag": "S37–S45"
      },
      {
        "kind": "bookmark",
        "file": "uzbekistan-bookmarks-all",
        "ext": "pdf",
        "tag": "S37–S45"
      }
    ]
  }
];

export const WALLPAPERS: StickerItem[] = [
  {
    "kind": "wallpaper",
    "file": "wallpaper-lexo",
    "ext": "jpg"
  },
  {
    "kind": "wallpaper",
    "file": "wallpaper-lexa",
    "ext": "jpg"
  },
  {
    "kind": "wallpaper",
    "file": "wallpaper-lexo-lexa",
    "ext": "jpg"
  }
];

export const STICKER_STRINGS: Record<string, Record<string, string>> = {
  "title": {
    "tr": "Sticker & Atölye",
    "en": "Stickers & Crafts",
    "ko": "스티커 & 공작",
    "zh": "贴纸与手工",
    "nl": "Stickers & Knutselen",
    "ar": "ملصقات وأشغال",
    "ru": "Стикеры и поделки",
    "de": "Sticker & Basteln",
    "fr": "Stickers & Bricolage",
    "es": "Stickers y manualidades",
    "it": "Sticker e Laboratorio",
    "ja": "ステッカー＆工作",
    "pt": "Adesivos e Artesanato"
  },
  "sub": {
    "tr": "Çıktı al, kes, boya, topla!",
    "en": "Print, cut, color, collect!",
    "ko": "인쇄하고, 오리고, 색칠하고, 모아요!",
    "zh": "打印、剪裁、涂色、收集！",
    "nl": "Print, knip, kleur, verzamel!",
    "ar": "اطبع، قص، لوّن، واجمع!",
    "ru": "Распечатай, вырежи, раскрась, собирай!",
    "de": "Drucken, ausschneiden, ausmalen, sammeln!",
    "fr": "Imprime, découpe, colorie, collectionne !",
    "es": "¡Imprime, recorta, colorea y colecciona!",
    "it": "Stampa, ritaglia, colora, colleziona!",
    "ja": "印刷して、切って、塗って、集めよう！",
    "pt": "Imprima, recorte, pinte, colecione!"
  },
  "download": {
    "tr": "İndir",
    "en": "Download",
    "ko": "다운로드",
    "zh": "下载",
    "nl": "Downloaden",
    "ar": "تنزيل",
    "ru": "Скачать",
    "de": "Herunterladen",
    "fr": "Télécharger",
    "es": "Descargar",
    "it": "Scarica",
    "ja": "ダウンロード",
    "pt": "Baixar"
  },
  "tip": {
    "tr": "A4 kâğıda, gerçek boyut (%100) ayarıyla yazdır.",
    "en": "Print on A4 paper at 100% scale.",
    "ko": "A4 용지에 100% 배율로 인쇄하세요.",
    "zh": "请以 100% 比例打印在 A4 纸上。",
    "nl": "Print op A4-papier op 100% schaal.",
    "ar": "اطبع على ورق A4 بمقياس 100٪.",
    "ru": "Печатай на A4 в масштабе 100%.",
    "de": "Auf A4 mit 100 % Skalierung drucken.",
    "fr": "Imprime sur du papier A4 à 100 %.",
    "es": "Imprime en papel A4 al 100 % de escala.",
    "it": "Stampa su carta A4 al 100%.",
    "ja": "A4用紙に100％の倍率で印刷してください。",
    "pt": "Imprima em papel A4 em escala de 100%."
  },
  "sticker": {
    "tr": "Sticker sayfası",
    "en": "Sticker sheet",
    "ko": "스티커 시트",
    "zh": "贴纸页",
    "nl": "Stickervel",
    "ar": "ورقة ملصقات",
    "ru": "Лист стикеров",
    "de": "Stickerbogen",
    "fr": "Planche de stickers",
    "es": "Hoja de stickers",
    "it": "Foglio di sticker",
    "ja": "ステッカーシート",
    "pt": "Cartela de adesivos"
  },
  "words": {
    "tr": "Kelime rozetleri",
    "en": "Word badges",
    "ko": "단어 배지",
    "zh": "单词徽章",
    "nl": "Woordbadges",
    "ar": "شارات الكلمات",
    "ru": "Значки слов",
    "de": "Wort-Abzeichen",
    "fr": "Badges de mots",
    "es": "Insignias de palabras",
    "it": "Badge delle parole",
    "ja": "単語バッジ",
    "pt": "Distintivos de palavras"
  },
  "bookmark": {
    "tr": "Kitap ayracı",
    "en": "Bookmarks",
    "ko": "책갈피",
    "zh": "书签",
    "nl": "Boekenleggers",
    "ar": "فواصل كتب",
    "ru": "Закладки",
    "de": "Lesezeichen",
    "fr": "Marque-pages",
    "es": "Marcapáginas",
    "it": "Segnalibri",
    "ja": "しおり",
    "pt": "Marcadores de página"
  },
  "cards": {
    "tr": "Koleksiyon kartları",
    "en": "Collector cards",
    "ko": "수집 카드",
    "zh": "收藏卡",
    "nl": "Verzamelkaarten",
    "ar": "بطاقات للجمع",
    "ru": "Коллекционные карточки",
    "de": "Sammelkarten",
    "fr": "Cartes à collectionner",
    "es": "Cartas coleccionables",
    "it": "Carte da collezione",
    "ja": "コレクションカード",
    "pt": "Cartas colecionáveis"
  },
  "coloring": {
    "tr": "Boyama sayfası",
    "en": "Coloring page",
    "ko": "색칠 공부",
    "zh": "涂色页",
    "nl": "Kleurplaat",
    "ar": "صفحة تلوين",
    "ru": "Раскраска",
    "de": "Ausmalbild",
    "fr": "Coloriage",
    "es": "Página para colorear",
    "it": "Pagina da colorare",
    "ja": "ぬりえ",
    "pt": "Página para colorir"
  },
  "stamps": {
    "tr": "Yolculuk damgaları",
    "en": "Journey stamps",
    "ko": "여행 도장",
    "zh": "旅行印章",
    "nl": "Reisstempels",
    "ar": "أختام الرحلة",
    "ru": "Штампы путешествия",
    "de": "Reisestempel",
    "fr": "Tampons de voyage",
    "es": "Sellos del viaje",
    "it": "Timbri del viaggio",
    "ja": "旅のスタンプ",
    "pt": "Carimbos da jornada"
  },
  "mosques": {
    "tr": "Mescitler & kutsal yerler",
    "en": "Mosques & holy places",
    "ko": "모스크와 성지",
    "zh": "清真寺与圣地",
    "nl": "Moskeeën & heilige plaatsen",
    "ar": "المساجد والأماكن المقدسة",
    "ru": "Мечети и святые места",
    "de": "Moscheen & heilige Orte",
    "fr": "Mosquées et lieux saints",
    "es": "Mezquitas y lugares santos",
    "it": "Moschee e luoghi santi",
    "ja": "モスクと聖地",
    "pt": "Mesquitas e lugares sagrados"
  },
  "wallpaper": {
    "tr": "Telefon duvar kâğıdı",
    "en": "Phone wallpaper",
    "ko": "휴대폰 배경화면",
    "zh": "手机壁纸",
    "nl": "Telefoonachtergrond",
    "ar": "خلفية الهاتف",
    "ru": "Обои для телефона",
    "de": "Handy-Hintergrund",
    "fr": "Fond d'écran",
    "es": "Fondo de pantalla",
    "it": "Sfondo per telefono",
    "ja": "スマホ壁紙",
    "pt": "Papel de parede"
  },
  "wallpapers": {
    "tr": "Duvar kâğıtları",
    "en": "Wallpapers",
    "ko": "배경화면",
    "zh": "壁纸",
    "nl": "Achtergronden",
    "ar": "خلفيات",
    "ru": "Обои",
    "de": "Hintergründe",
    "fr": "Fonds d'écran",
    "es": "Fondos de pantalla",
    "it": "Sfondi",
    "ja": "壁紙",
    "pt": "Papéis de parede"
  }
};

export function stickerT(locale: string) {
  const out: Record<string, string> = {};
  for (const k of Object.keys(STICKER_STRINGS)) out[k] = STICKER_STRINGS[k][locale] ?? STICKER_STRINGS[k].en;
  return out;
}

// ── Mağaza (15 Aralık 2026) ──────────────────────────────────────────────────
// Paket listesi çalışırken <STICKER_BASE_URL>/packs.json'dan okunur (build'de gen-sticker-packs.mjs üretir):
// yeni hikâyenin dosyaları klasöre girince paket, mobilde uygulama güncellemesi olmadan da otomatik görünür.
export interface StorePack extends StickerPack { isNew?: boolean; soon?: boolean; icon?: string }
export interface StoreData { packs: StorePack[]; wallpapers: StickerItem[]; upcoming?: number }

// Hikâye karoları: simge yoksa 📖; renk sırayla döner.
export const STORY_GRADS: [string, string][] = [['#F59E0B', '#EF4444'], ['#10B981', '#0EA5E9'], ['#EC4899', '#8B5CF6'], ['#14B8A6', '#4C6FFF'], ['#F97316', '#EC4899'], ['#6366F1', '#06B6D4'], ['#84CC16', '#10B981']];

export const KIND_ORDER: StickerKind[] = ['sticker', 'words', 'bookmark', 'cards', 'coloring', 'stamps', 'mosques', 'wallpaper'];
export const KIND_EMOJI: Record<string, string> = { sticker: '⭐', words: '🔤', bookmark: '🔖', cards: '🃏', coloring: '🎨', stamps: '🛂', mosques: '🕌', wallpaper: '📱' };
export const KIND_GRAD: Record<string, [string, string]> = {
  sticker: ['#F59E0B', '#EC4899'], words: ['#4C6FFF', '#7B5CFA'], bookmark: ['#10B981', '#06B6D4'], cards: ['#EF4444', '#F97316'],
  coloring: ['#EC4899', '#8B5CF6'], stamps: ['#0EA5E9', '#6366F1'], mosques: ['#14B8A6', '#22C55E'], wallpaper: ['#6366F1', '#EC4899'],
};

export async function loadStore(baseUrl: string): Promise<StoreData> {
  const fallback: StoreData = { packs: PACKS, wallpapers: WALLPAPERS };
  try {
    const r = await fetch(`${baseUrl}/packs.json`, { cache: 'no-store' });
    if (!r.ok) return fallback;
    const d = (await r.json()) as StoreData;
    return d.packs?.length ? d : fallback;
  } catch {
    return fallback;
  }
}

export const STORE_STRINGS: Record<string, Record<string, string>> = {
  all: { tr: 'Tümü', en: 'All', ko: '전체', zh: '全部', nl: 'Alles', ar: 'الكل', ru: 'Все', de: 'Alle', fr: 'Tout', es: 'Todo', it: 'Tutto', ja: 'すべて', pt: 'Tudo' },
  isNew: { tr: 'YENİ', en: 'NEW', ko: '신규', zh: '新', nl: 'NIEUW', ar: 'جديد', ru: 'НОВОЕ', de: 'NEU', fr: 'NOUVEAU', es: 'NUEVO', it: 'NUOVO', ja: 'NEW', pt: 'NOVO' },
  items: { tr: 'ürün', en: 'items', ko: '개', zh: '件', nl: 'items', ar: 'عنصر', ru: 'шт.', de: 'Artikel', fr: 'articles', es: 'artículos', it: 'articoli', ja: '点', pt: 'itens' },
  stories: { tr: 'hikâye', en: 'stories', ko: '이야기', zh: '故事', nl: 'verhalen', ar: 'قصص', ru: 'историй', de: 'Geschichten', fr: 'histoires', es: 'historias', it: 'storie', ja: 'ストーリー', pt: 'histórias' },
  seeAll: { tr: 'Tümünü gör', en: 'See all', ko: '모두 보기', zh: '查看全部', nl: 'Alles bekijken', ar: 'عرض الكل', ru: 'Показать все', de: 'Alle ansehen', fr: 'Tout voir', es: 'Ver todo', it: 'Vedi tutto', ja: 'すべて見る', pt: 'Ver tudo' },
  soon: { tr: 'Yakında', en: 'Soon', ko: '곧 출시', zh: '即将推出', nl: 'Binnenkort', ar: 'قريبًا', ru: 'Скоро', de: 'Bald', fr: 'Bientôt', es: 'Pronto', it: 'Presto', ja: '近日公開', pt: 'Em breve' },
  moreComing: { tr: 'hikâye daha yolda', en: 'more stories on the way', ko: '개 이야기가 더 옵니다', zh: '更多故事即将到来', nl: 'meer verhalen onderweg', ar: 'قصص أخرى قادمة', ru: 'историй уже в пути', de: 'weitere Geschichten unterwegs', fr: 'autres histoires en route', es: 'historias más en camino', it: 'altre storie in arrivo', ja: '話が近日追加', pt: 'histórias a caminho' },
  soonText: { tr: 'Bu hikâyenin sticker paketi hazırlanıyor. Çok yakında burada!', en: 'This story’s sticker pack is being prepared. Coming here very soon!', ko: '이 이야기의 스티커 팩을 준비 중입니다.', zh: '这个故事的贴纸包正在准备中，敬请期待！', nl: 'Het stickerpakket van dit verhaal is in de maak.', ar: 'حزمة ملصقات هذه القصة قيد التحضير.', ru: 'Набор стикеров этой истории готовится.', de: 'Das Sticker-Paket dieser Geschichte wird vorbereitet.', fr: 'Le pack de stickers de cette histoire est en préparation.', es: 'El pack de stickers de esta historia está en preparación.', it: 'Il pacchetto di sticker di questa storia è in preparazione.', ja: 'このお話のステッカーパックは準備中です。', pt: 'O pacote de stickers desta história está em preparação.' },
  free: { tr: 'Ücretsiz', en: 'Free', ko: '무료', zh: '免费', nl: 'Gratis', ar: 'مجاني', ru: 'Бесплатно', de: 'Gratis', fr: 'Gratuit', es: 'Gratis', it: 'Gratis', ja: '無料', pt: 'Grátis' },
  close: { tr: 'Kapat', en: 'Close', ko: '닫기', zh: '关闭', nl: 'Sluiten', ar: 'إغلاق', ru: 'Закрыть', de: 'Schließen', fr: 'Fermer', es: 'Cerrar', it: 'Chiudi', ja: '閉じる', pt: 'Fechar' },
  storeSub: { tr: 'Yazdır, kes, yapıştır, boya: her hikâyenin ücretsiz sticker mağazası', en: 'Print, cut, stick, color: a free sticker shop for every story', ko: '인쇄하고, 자르고, 붙이고, 색칠하세요', zh: '打印、剪下、粘贴、涂色', nl: 'Print, knip, plak, kleur', ar: 'اطبع وقصّ والصق ولوّن', ru: 'Печатай, вырезай, клей, раскрашивай', de: 'Drucken, schneiden, kleben, ausmalen', fr: 'Imprime, découpe, colle, colorie', es: 'Imprime, recorta, pega, colorea', it: 'Stampa, ritaglia, incolla, colora', ja: '印刷して、切って、貼って、ぬろう', pt: 'Imprima, recorte, cole, pinte' },
};
export function storeT(locale: string) {
  const out: Record<string, string> = {};
  for (const k of Object.keys(STORE_STRINGS)) out[k] = STORE_STRINGS[k][locale] ?? STORE_STRINGS[k].en;
  return out;
}
