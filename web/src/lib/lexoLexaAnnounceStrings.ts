// lexoLexaAnnounceStrings.ts — Lexo & Lexa animasyon dizisi uygulama-içi
// (web) duyuru penceresi içeriği (2 Aralık 2026 kullanıcı talebi: "mobil de
// web de alert gönderelim, Sizleri Lexo ve Lexa'nın eğlenceli hayatına davet
// ediyoruz diyerek, YouTube sayfasına yönlendirelim"). featureAnnounceStrings.ts
// ile AYNI 13 dil / aynı desen: kullanıcının ana dilinde (locale) gösterilir.

export type LexoLexaLocale = 'tr' | 'en' | 'ar' | 'ru' | 'de' | 'fr' | 'es' | 'it' | 'ja' | 'pt' | 'nl' | 'ko' | 'zh';

export interface LexoLexaStrings {
  kicker: string;
  headline: string;
  subtitle: string;
  cta: string;
  dismiss: string;
}

export const LEXO_LEXA_YOUTUBE_URL = 'https://www.youtube.com/@lexiswordsapp';

export const LEXO_LEXA_STRINGS: Record<LexoLexaLocale, LexoLexaStrings> = {
  tr: { kicker: 'YENİ DİZİ', headline: 'Lexo & Lexa', subtitle: "Sizleri Lexo ve Lexa'nın eğlenceli hayatına davet ediyoruz!", cta: "YouTube'da İzle", dismiss: 'Şimdi değil' },
  en: { kicker: 'NEW SERIES', headline: 'Lexo & Lexa', subtitle: 'We invite you to the fun, funny life of Lexo and Lexa!', cta: 'Watch on YouTube', dismiss: 'Not now' },
  nl: { kicker: 'NIEUWE SERIE', headline: 'Lexo & Lexa', subtitle: 'We nodigen je uit in het grappige leven van Lexo en Lexa!', cta: 'Bekijk op YouTube', dismiss: 'Niet nu' },
  ko: { kicker: '새 시리즈', headline: 'Lexo & Lexa', subtitle: 'Lexo와 Lexa의 재미있는 일상에 여러분을 초대합니다!', cta: 'YouTube에서 보기', dismiss: '나중에' },
  zh: { kicker: '全新系列', headline: 'Lexo & Lexa', subtitle: '诚邀你走进 Lexo 和 Lexa 的欢乐生活！', cta: '在 YouTube 观看', dismiss: '以后再说' },
  ar: { kicker: 'سلسلة جديدة', headline: 'Lexo & Lexa', subtitle: 'ندعوكم إلى عالم Lexo وLexa الممتع!', cta: 'شاهد على يوتيوب', dismiss: 'ليس الآن' },
  ru: { kicker: 'НОВЫЙ СЕРИАЛ', headline: 'Lexo & Lexa', subtitle: 'Приглашаем вас в весёлую жизнь Lexo и Lexa!', cta: 'Смотреть на YouTube', dismiss: 'Не сейчас' },
  de: { kicker: 'NEUE SERIE', headline: 'Lexo & Lexa', subtitle: 'Wir laden dich ein in das lustige Leben von Lexo und Lexa!', cta: 'Auf YouTube ansehen', dismiss: 'Nicht jetzt' },
  fr: { kicker: 'NOUVELLE SÉRIE', headline: 'Lexo & Lexa', subtitle: 'Nous vous invitons dans la vie drôle de Lexo et Lexa !', cta: 'Regarder sur YouTube', dismiss: 'Pas maintenant' },
  es: { kicker: 'NUEVA SERIE', headline: 'Lexo & Lexa', subtitle: '¡Te invitamos a la divertida vida de Lexo y Lexa!', cta: 'Ver en YouTube', dismiss: 'Ahora no' },
  it: { kicker: 'NUOVA SERIE', headline: 'Lexo & Lexa', subtitle: 'Ti invitiamo nella divertente vita di Lexo e Lexa!', cta: 'Guarda su YouTube', dismiss: 'Non ora' },
  ja: { kicker: '新シリーズ', headline: 'Lexo & Lexa', subtitle: 'LexoとLexaの楽しい毎日へ、ご招待します！', cta: 'YouTubeで見る', dismiss: '今はしない' },
  pt: { kicker: 'NOVA SÉRIE', headline: 'Lexo & Lexa', subtitle: 'Convidamos você para a divertida vida de Lexo e Lexa!', cta: 'Assistir no YouTube', dismiss: 'Agora não' },
};
