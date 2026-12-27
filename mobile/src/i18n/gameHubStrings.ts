// Oyun ekranı (raf düzeni) metinleri — 13 dil. Mobil ve web kopyası birebir aynıdır.
export type GameHubStr = Record<'today' | 'all' | 'play' | 'crossword' | 'harf' | 'telaffuz' | 'clip', string>;
const S: Record<string, GameHubStr> = {
  tr: {"today": "Bugünün oyunu", "all": "Tümü", "play": "Oyna", "crossword": "İpuçlarına bakarak bulmacayı tamamla", "harf": "A'dan Z'ye çemberdeki harflerle kelimeleri bul", "telaffuz": "Dinle, tekrar et, telaffuzunu geliştir", "clip": "Şarkılarla ve klip sözleriyle kelime öğren"},
  en: {"today": "Game of the day", "all": "See all", "play": "Play", "crossword": "Solve the puzzle using the clues", "harf": "Find words for every letter on the A–Z wheel", "telaffuz": "Listen, repeat and sharpen your pronunciation", "clip": "Learn vocabulary through songs and clips"},
  de: {"today": "Spiel des Tages", "all": "Alle", "play": "Spielen", "crossword": "Löse das Rätsel mithilfe der Hinweise", "harf": "Finde Wörter zu jedem Buchstaben des A–Z-Rads", "telaffuz": "Hören, nachsprechen, Aussprache verbessern", "clip": "Lerne Wörter mit Songs und Clips"},
  fr: {"today": "Jeu du jour", "all": "Tout voir", "play": "Jouer", "crossword": "Résous la grille à l’aide des indices", "harf": "Trouve un mot pour chaque lettre de la roue A–Z", "telaffuz": "Écoute, répète, perfectionne ta prononciation", "clip": "Apprends du vocabulaire avec des chansons et clips"},
  es: {"today": "Juego del día", "all": "Ver todo", "play": "Jugar", "crossword": "Resuelve el crucigrama usando las pistas", "harf": "Encuentra palabras para cada letra de la rueda A–Z", "telaffuz": "Escucha, repite y mejora tu pronunciación", "clip": "Aprende vocabulario con canciones y clips"},
  it: {"today": "Gioco del giorno", "all": "Vedi tutti", "play": "Gioca", "crossword": "Risolvi il cruciverba usando gli indizi", "harf": "Trova le parole per ogni lettera della ruota A–Z", "telaffuz": "Ascolta, ripeti e migliora la pronuncia", "clip": "Impara il lessico con canzoni e clip"},
  pt: {"today": "Jogo do dia", "all": "Ver tudo", "play": "Jogar", "crossword": "Resolve as palavras cruzadas usando as dicas", "harf": "Encontra palavras para cada letra da roda A–Z", "telaffuz": "Ouve, repete e melhora a pronúncia", "clip": "Aprende vocabulário com músicas e clips"},
  nl: {"today": "Spel van de dag", "all": "Alles", "play": "Spelen", "crossword": "Los de puzzel op aan de hand van de aanwijzingen", "harf": "Vind woorden voor elke letter van het A–Z-wiel", "telaffuz": "Luister, herhaal en verbeter je uitspraak", "clip": "Leer woorden met liedjes en clips"},
  ru: {"today": "Игра дня", "all": "Все", "play": "Играть", "crossword": "Реши кроссворд, используя подсказки", "harf": "Найди слова на каждую букву круга A–Z", "telaffuz": "Слушай, повторяй, улучшай произношение", "clip": "Учи слова с помощью песен и клипов"},
  ar: {"today": "لعبة اليوم", "all": "عرض الكل", "play": "العب", "crossword": "أكمل الكلمات المتقاطعة باستخدام الأدلة", "harf": "اعثر على كلمة لكل حرف في دائرة الحروف", "telaffuz": "استمع وكرّر وحسّن نطقك", "clip": "تعلّم المفردات عبر الأغاني والمقاطع"},
  ja: {"today": "今日のゲーム", "all": "すべて見る", "play": "プレイ", "crossword": "ヒントを見てクロスワードを完成させよう", "harf": "A〜Zの輪の文字ごとに単語を探そう", "telaffuz": "聞いて、繰り返して、発音を磨こう", "clip": "歌とクリップで語彙を学ぼう"},
  zh: {"today": "今日游戏", "all": "全部", "play": "开始玩", "crossword": "根据线索解开谜题", "harf": "为A–Z转盘上的每个字母找出单词", "telaffuz": "听、跟读，提升发音", "clip": "通过歌曲和短片学词汇"},
  ko: {"today": "오늘의 게임", "all": "전체 보기", "play": "플레이", "crossword": "단서를 보고 퍼즐을 푸세요", "harf": "A–Z 바퀴의 글자마다 단어를 찾아요", "telaffuz": "듣고 따라 말하며 발음을 다듬어요", "clip": "노래와 클립으로 어휘를 익혀요"},
};
export function gameHubT(locale: string): GameHubStr {
  return S[locale] ?? S.en;
}

// Günün oyunu: yerel güne göre sırayla değişir (mobil ve web aynı hesap).
export function dailyIndex(count: number): number {
  const local = Date.now() - new Date().getTimezoneOffset() * 60000;
  return Math.floor(local / 86400000) % count;
}
