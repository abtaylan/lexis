// wordLabLandingStrings.ts — landing "Kelime Atölyesi" bölümünün ek metinleri (10 Aralık 2026).
// Bölümün asıl metinleri (grup adı, alt başlık, 5 özelliğin adı ve açıklaması) uygulamayla ORTAK:
// wordLabStrings.ts (web/mobil ile birebir aynı dosya). Burada yalnızca landing'e özel 3 metin var. 13 dil.
import type { Locale } from './i18n';

export interface WordLabLandingStrings {
  kicker: string;
  title: string;
  cta: string;
}

export const WORD_LAB_LANDING: Record<Locale, WordLabLandingStrings> = {
  tr: { kicker: 'YENİ', title: 'Yanlış yaptığın kelimeler artık bir oyun.', cta: 'Atölyeyi dene' },
  en: { kicker: 'NEW', title: 'The words you miss just became a game.', cta: 'Try the Word Lab' },
  de: { kicker: 'NEU', title: 'Die Wörter, die du verfehlst, werden zum Spiel.', cta: 'Jetzt ausprobieren' },
  fr: { kicker: 'NOUVEAU', title: 'Les mots que tu rates deviennent un jeu.', cta: 'Essayer maintenant' },
  es: { kicker: 'NUEVO', title: 'Las palabras que fallas ahora son un juego.', cta: 'Pruébalo ahora' },
  it: { kicker: 'NUOVO', title: 'Le parole che sbagli diventano un gioco.', cta: 'Provalo ora' },
  pt: { kicker: 'NOVO', title: 'As palavras que você erra viram um jogo.', cta: 'Experimente agora' },
  ru: { kicker: 'НОВОЕ', title: 'Слова, в которых ты ошибаешься, теперь игра.', cta: 'Попробовать' },
  ar: { kicker: 'جديد', title: 'الكلمات التي تخطئ فيها صارت لعبة.', cta: 'جرّب الآن' },
  ja: { kicker: 'NEW', title: '間違えた単語が、ゲームになる。', cta: '今すぐ試す' },
  zh: { kicker: '新功能', title: '答错的单词，现在变成了游戏。', cta: '立即体验' },
  ko: { kicker: '신규', title: '틀린 단어가 이제 게임이 됩니다.', cta: '지금 체험하기' },
  nl: { kicker: 'NIEUW', title: 'De woorden die je mist worden een spel.', cta: 'Probeer het nu' },
};
