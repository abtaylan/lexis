// whichLang.ts — "Hangi Dil?" (D3, 26 Aralık 2026): ortak tipler, dil adları ve ekran metinleri.
// mobile/src/lib ve web/src/lib kopyaları birebir aynıdır.

export type WhichMode = 'normal' | 'hard';
export interface WhichRound { id: string; lang: string; text: string; options: string[]; meaning: string | null }

const CODES = ['tr', 'en', 'ar', 'ru', 'de', 'fr', 'es', 'it', 'ja', 'pt', 'nl', 'ko', 'zh'];

export const NATIVE_NAMES: Record<string, string> = {
  tr: 'Türkçe', en: 'English', ar: 'العربية', ru: 'Русский', de: 'Deutsch', fr: 'Français', es: 'Español', it: 'Italiano', ja: '日本語', pt: 'Português', nl: 'Nederlands', ko: '한국어', zh: '中文',
};

// Her satır CODES sırasındadır; '|' ile ayrılır.
const NAMES: Record<string, string> = {
  tr: 'Türkçe|İngilizce|Arapça|Rusça|Almanca|Fransızca|İspanyolca|İtalyanca|Japonca|Portekizce|Felemenkçe|Korece|Çince',
  en: 'Turkish|English|Arabic|Russian|German|French|Spanish|Italian|Japanese|Portuguese|Dutch|Korean|Chinese',
  ar: 'التركية|الإنجليزية|العربية|الروسية|الألمانية|الفرنسية|الإسبانية|الإيطالية|اليابانية|البرتغالية|الهولندية|الكورية|الصينية',
  ru: 'Турецкий|Английский|Арабский|Русский|Немецкий|Французский|Испанский|Итальянский|Японский|Португальский|Нидерландский|Корейский|Китайский',
  de: 'Türkisch|Englisch|Arabisch|Russisch|Deutsch|Französisch|Spanisch|Italienisch|Japanisch|Portugiesisch|Niederländisch|Koreanisch|Chinesisch',
  fr: 'Turc|Anglais|Arabe|Russe|Allemand|Français|Espagnol|Italien|Japonais|Portugais|Néerlandais|Coréen|Chinois',
  es: 'Turco|Inglés|Árabe|Ruso|Alemán|Francés|Español|Italiano|Japonés|Portugués|Neerlandés|Coreano|Chino',
  it: 'Turco|Inglese|Arabo|Russo|Tedesco|Francese|Spagnolo|Italiano|Giapponese|Portoghese|Olandese|Coreano|Cinese',
  ja: 'トルコ語|英語|アラビア語|ロシア語|ドイツ語|フランス語|スペイン語|イタリア語|日本語|ポルトガル語|オランダ語|韓国語|中国語',
  pt: 'Turco|Inglês|Árabe|Russo|Alemão|Francês|Espanhol|Italiano|Japonês|Português|Neerlandês|Coreano|Chinês',
  nl: 'Turks|Engels|Arabisch|Russisch|Duits|Frans|Spaans|Italiaans|Japans|Portugees|Nederlands|Koreaans|Chinees',
  ko: '튀르키예어|영어|아랍어|러시아어|독일어|프랑스어|스페인어|이탈리아어|일본어|포르투갈어|네덜란드어|한국어|중국어',
  zh: '土耳其语|英语|阿拉伯语|俄语|德语|法语|西班牙语|意大利语|日语|葡萄牙语|荷兰语|韩语|中文',
};

export function langName(code: string, ui: string): string {
  const row = (NAMES[ui] ?? NAMES.en).split('|');
  return row[CODES.indexOf(code)] ?? NATIVE_NAMES[code] ?? code;
}

interface Strings { normal: string; hard: string; intro: string; question: string; listen: string; slow: string; noVoice: string; right: string; answer: string; meaning: string; }
const UI: Record<string, Strings> = {
  tr: { normal: 'Normal', hard: 'Zor: yakın diller', intro: 'Cümleyi dinle, hangi dil olduğunu bul. 10 tur.', question: 'Bu hangi dil?', listen: 'Dinle', slow: 'Yavaş dinle', noVoice: 'Cihazında bu dilin sesi yok; yazıdan bul.', right: 'Bildin!', answer: 'Doğru cevap', meaning: 'Anlamı' },
  en: { normal: 'Normal', hard: 'Hard: close languages', intro: 'Listen to the sentence and find the language. 10 rounds.', question: 'Which language is this?', listen: 'Listen', slow: 'Listen slowly', noVoice: 'Your device has no voice for this language; read it instead.', right: 'You got it!', answer: 'The answer', meaning: 'Meaning' },
  ar: { normal: 'عادي', hard: 'صعب: لغات متقاربة', intro: 'استمع إلى الجملة واعرف لغتها. 10 جولات.', question: 'ما هذه اللغة؟', listen: 'استمع', slow: 'استمع ببطء', noVoice: 'لا يوجد في جهازك صوت لهذه اللغة، فاقرأها.', right: 'أحسنت!', answer: 'الإجابة الصحيحة', meaning: 'المعنى' },
  ru: { normal: 'Обычный', hard: 'Сложный: близкие языки', intro: 'Прослушайте предложение и определите язык. 10 раундов.', question: 'Какой это язык?', listen: 'Слушать', slow: 'Слушать медленно', noVoice: 'На устройстве нет голоса для этого языка — прочитайте.', right: 'Верно!', answer: 'Правильный ответ', meaning: 'Значение' },
  de: { normal: 'Normal', hard: 'Schwer: verwandte Sprachen', intro: 'Höre den Satz und erkenne die Sprache. 10 Runden.', question: 'Welche Sprache ist das?', listen: 'Anhören', slow: 'Langsam anhören', noVoice: 'Dein Gerät hat keine Stimme für diese Sprache – lies den Satz.', right: 'Richtig!', answer: 'Die Antwort', meaning: 'Bedeutung' },
  fr: { normal: 'Normal', hard: 'Difficile : langues proches', intro: 'Écoute la phrase et trouve la langue. 10 manches.', question: 'Quelle est cette langue ?', listen: 'Écouter', slow: 'Écouter lentement', noVoice: 'Ton appareil n\'a pas de voix pour cette langue : lis la phrase.', right: 'Bravo !', answer: 'La réponse', meaning: 'Sens' },
  es: { normal: 'Normal', hard: 'Difícil: idiomas cercanos', intro: 'Escucha la frase y descubre el idioma. 10 rondas.', question: '¿Qué idioma es?', listen: 'Escuchar', slow: 'Escuchar despacio', noVoice: 'Tu dispositivo no tiene voz para este idioma; léelo.', right: '¡Acertaste!', answer: 'La respuesta', meaning: 'Significado' },
  it: { normal: 'Normale', hard: 'Difficile: lingue vicine', intro: 'Ascolta la frase e scopri la lingua. 10 turni.', question: 'Che lingua è?', listen: 'Ascolta', slow: 'Ascolta lentamente', noVoice: 'Il tuo dispositivo non ha una voce per questa lingua: leggila.', right: 'Esatto!', answer: 'La risposta', meaning: 'Significato' },
  ja: { normal: 'ふつう', hard: 'むずかしい：似た言語', intro: '文を聞いて、何語かを当てよう。全10問。', question: 'これは何語？', listen: '聞く', slow: 'ゆっくり聞く', noVoice: 'この端末にはこの言語の音声がありません。読んで当ててください。', right: '正解！', answer: '正しい答え', meaning: '意味' },
  pt: { normal: 'Normal', hard: 'Difícil: línguas próximas', intro: 'Ouça a frase e descubra a língua. 10 rodadas.', question: 'Que língua é esta?', listen: 'Ouvir', slow: 'Ouvir devagar', noVoice: 'Seu aparelho não tem voz para esta língua; leia a frase.', right: 'Acertou!', answer: 'A resposta', meaning: 'Significado' },
  nl: { normal: 'Normaal', hard: 'Moeilijk: verwante talen', intro: 'Luister naar de zin en raad de taal. 10 rondes.', question: 'Welke taal is dit?', listen: 'Luisteren', slow: 'Langzaam luisteren', noVoice: 'Je apparaat heeft geen stem voor deze taal; lees de zin.', right: 'Goed!', answer: 'Het antwoord', meaning: 'Betekenis' },
  ko: { normal: '보통', hard: '어려움: 비슷한 언어', intro: '문장을 듣고 어느 언어인지 맞혀 보세요. 총 10문제.', question: '어느 언어일까요?', listen: '듣기', slow: '천천히 듣기', noVoice: '기기에 이 언어의 음성이 없어요. 읽고 맞혀 보세요.', right: '정답!', answer: '정답', meaning: '뜻' },
  zh: { normal: '普通', hard: '困难：相近语言', intro: '听句子，猜是哪种语言。共10轮。', question: '这是什么语言？', listen: '听', slow: '慢速听', noVoice: '你的设备没有这种语言的语音，请阅读句子。', right: '答对了！', answer: '正确答案', meaning: '意思' },
};

export function whichT(locale: string): Strings {
  return UI[locale] ?? UI.en;
}

/** Cihazın ses listesinde bu dil var mı? Liste boşsa (henüz yüklenmedi) var sayılır. */
export function hasVoice(voices: string[], lang: string): boolean {
  if (voices.length === 0) return true;
  const prefixes = lang === 'zh' ? ['zh', 'cmn'] : [lang];
  return voices.some((v) => prefixes.includes(v.toLowerCase().split(/[-_]/)[0]));
}
