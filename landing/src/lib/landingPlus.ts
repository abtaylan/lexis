// landingPlus.ts — yetişkin landing'e (13 Aralık 2026) eklenen "Pekiştir" menü kartı metinleri. 13 dil.
// Kelime Atölyesi artık ayrı tanıtım bölümü değil; Pekiştir menüsünün içinde anılıyor.
import type { Locale } from './i18n';

export const PEKISTIR_TITLE: Record<Locale, string> = {
  "tr": "Pekiştir",
  "en": "Reinforce",
  "ar": "تثبيت",
  "ru": "Закрепление",
  "de": "Festigen",
  "fr": "Consolider",
  "es": "Reforzar",
  "it": "Consolida",
  "ja": "定着",
  "pt": "Reforçar",
  "nl": "Versterken",
  "ko": "다지기",
  "zh": "巩固"
};

export const PEKISTIR_DESC: Record<Locale, string> = {
  "tr": "Oyunlar, flashcard ve Kelime Atölyesi tek menüde. Yanlış yaptığın kelimeler artık bir oyun.",
  "en": "Games, flashcards and the Word Lab in one menu. The words you miss become a game.",
  "ar": "الألعاب والبطاقات ومعمل الكلمات في قائمة واحدة. الكلمات التي تخطئ فيها تصبح لعبة.",
  "ru": "Игры, карточки и Словесная лаборатория в одном меню. Слова с ошибками превращаются в игру.",
  "de": "Spiele, Karteikarten und das Wortlabor in einem Menü. Falsche Wörter werden zum Spiel.",
  "fr": "Jeux, cartes et Atelier des mots dans un seul menu. Les mots ratés deviennent un jeu.",
  "es": "Juegos, tarjetas y el Taller de palabras en un solo menú. Las palabras que fallas se vuelven un juego.",
  "it": "Giochi, flashcard e Laboratorio delle parole in un unico menu. Le parole sbagliate diventano un gioco.",
  "ja": "ゲーム、フラッシュカード、ことばラボを1つのメニューに。間違えた単語がゲームになります。",
  "pt": "Jogos, cartões e a Oficina de palavras em um só menu. As palavras que você erra viram um jogo.",
  "nl": "Spellen, flashcards en het Woordenlab in één menu. Woorden die je mist worden een spel.",
  "ko": "게임, 플래시카드, 단어 연구소를 한 메뉴에. 틀린 단어가 게임이 됩니다.",
  "zh": "游戏、单词卡和单词实验室尽在一个菜单。答错的单词变成游戏。"
};

// Birlikte Çalış + Karakterim (14 Aralık 2026) — yetişkin landing kartı, 13 dil.
export const FOCUS_TITLE: Record<Locale, string> = {
  tr: 'Birlikte Çalış', en: 'Study Together', ar: 'ندرس معًا', ru: 'Учиться вместе', de: 'Gemeinsam lernen', fr: 'Étudier ensemble', es: 'Estudiar juntos',
  it: 'Studiare insieme', ja: 'いっしょに勉強', pt: 'Estudar juntos', nl: 'Samen studeren', ko: '함께 공부', zh: '一起学习',
};
export const FOCUS_DESC: Record<Locale, string> = {
  tr: 'Sessiz bir 3B sınıfta gerçek insanlarla birlikte odaklan. Süreni ve oda boyutunu sen seç, karakterini tasarla, çalışarak XP kazan.',
  en: 'Focus alongside real people in a quiet 3D classroom. Pick your time and room size, design your character and earn XP as you study.',
  ar: 'ركّز مع أشخاص حقيقيين في فصل ثلاثي الأبعاد هادئ. اختر مدّتك وحجم الغرفة، وصمّم شخصيتك، واكسب نقاط XP أثناء الدراسة.',
  ru: 'Занимайтесь вместе с реальными людьми в тихом 3D-классе. Выбирайте время и размер комнаты, создайте персонажа и получайте XP.',
  de: 'Lerne gemeinsam mit echten Menschen in einem ruhigen 3D-Klassenzimmer. Wähle Dauer und Raumgröße, gestalte deine Figur und sammle XP.',
  fr: 'Concentre-toi avec de vraies personnes dans une classe 3D calme. Choisis la durée et la taille de la salle, crée ton personnage et gagne des XP.',
  es: 'Concéntrate con personas reales en un aula 3D tranquila. Elige tu tiempo y el tamaño de la sala, diseña tu personaje y gana XP.',
  it: 'Concentrati con persone reali in un’aula 3D tranquilla. Scegli durata e dimensione della stanza, crea il tuo personaggio e guadagna XP.',
  ja: '静かな3D教室で、実在の仲間といっしょに集中。時間と人数を選び、キャラクターを作って、勉強しながらXPを獲得。',
  pt: 'Concentre-se com pessoas reais em uma sala 3D tranquila. Escolha o tempo e o tamanho da sala, crie seu personagem e ganhe XP.',
  nl: 'Focus samen met echte mensen in een rustig 3D-klaslokaal. Kies je tijd en kamergrootte, ontwerp je personage en verdien XP.',
  ko: '조용한 3D 교실에서 실제 사람들과 함께 집중하세요. 시간과 방 크기를 고르고 캐릭터를 꾸미며 XP를 모으세요.',
  zh: '在安静的3D教室里与真实的人一起专注。自选时长和房间人数，设计你的角色，学习即可赚取XP。',
};

// Çocuk landing — "Birlikte Çalış" maddesi (14 Aralık 2026). Çocuk modunda yalnızca takma ad görünür, sohbet yoktur.
export const KIDS_FOCUS_T: Record<Locale, string> = FOCUS_TITLE;
export const KIDS_FOCUS_D: Record<Locale, string> = {
  tr: 'Sessiz bir sınıfta arkadaşlarla birlikte çalış. Sohbet yok, sadece takma ad görünür; çalıştıkça XP kazanırsın.',
  en: 'Study with friends in a quiet classroom. There is no chat and only nicknames are shown; you earn XP as you work.',
  ar: 'ادرس مع أصدقائك في فصل هادئ. لا توجد محادثة ولا تظهر سوى الأسماء المستعارة، وتكسب نقاط XP أثناء الدراسة.',
  ru: 'Занимайся с друзьями в тихом классе. Чата нет, видны только никнеймы; за занятия получаешь XP.',
  de: 'Lerne mit Freunden in einem ruhigen Klassenzimmer. Es gibt keinen Chat, nur Spitznamen sind sichtbar; beim Lernen sammelst du XP.',
  fr: 'Travaille avec des amis dans une classe calme. Pas de chat, seuls les pseudos sont visibles ; tu gagnes des XP en travaillant.',
  es: 'Estudia con amigos en un aula tranquila. No hay chat y solo se ven los apodos; ganas XP mientras trabajas.',
  it: 'Studia con gli amici in un’aula tranquilla. Niente chat, si vedono solo i soprannomi; guadagni XP mentre lavori.',
  ja: '静かな教室でみんなといっしょに勉強。チャットはなく、ニックネームだけが表示されます。勉強するとXPがもらえます。',
  pt: 'Estude com amigos em uma sala tranquila. Não há chat e só os apelidos aparecem; você ganha XP enquanto estuda.',
  nl: 'Studeer met vrienden in een rustig klaslokaal. Er is geen chat en alleen bijnamen zijn zichtbaar; je verdient XP terwijl je werkt.',
  ko: '조용한 교실에서 친구들과 함께 공부해요. 채팅은 없고 닉네임만 보이며, 공부하면 XP를 얻어요.',
  zh: '在安静的教室里和朋友一起学习。没有聊天，只显示昵称；学习就能获得XP。',
};

// Çocuk landing — Harf Çemberi (14 Aralık 2026): Lexo oyunlarındaki çocuk sürümü (seçenekli, süresiz). 13 dil.
export const KIDS_HARF: Record<Locale, { n: string; d: string }> = {
  tr: { n: "Harf Çemberi", d: "Çemberdeki harfle başlayan kelimeyi bul." },
  en: { n: "Letter Wheel", d: "Find the word that starts with the letter on the wheel." },
  ar: { n: "دائرة الحروف", d: "اعثر على الكلمة التي تبدأ بالحرف الظاهر على الدائرة." },
  ru: { n: "Круг букв", d: "Найди слово, которое начинается на букву с круга." },
  de: { n: "Buchstabenrad", d: "Finde das Wort, das mit dem Buchstaben auf dem Rad beginnt." },
  fr: { n: "Roue des lettres", d: "Trouve le mot qui commence par la lettre de la roue." },
  es: { n: "Rueda de letras", d: "Encuentra la palabra que empieza por la letra de la rueda." },
  it: { n: "Ruota delle lettere", d: "Trova la parola che inizia con la lettera sulla ruota." },
  ja: { n: "文字のわ", d: "わの上の文字で始まる言葉を見つけよう。" },
  pt: { n: "Roda das letras", d: "Encontre a palavra que começa com a letra da roda." },
  nl: { n: "Letterwiel", d: "Vind het woord dat begint met de letter op het wiel." },
  ko: { n: "글자 바퀴", d: "바퀴에 있는 글자로 시작하는 단어를 찾아요." },
  zh: { n: "字母转盘", d: "找出以转盘上字母开头的单词。" },
};

// Sınav kelime listeleri bölümü (15 Aralık 2026) — sistemde 50.000+ kelime, 4.000+ sınav kartı (12 dil), 20 sınav. 13 dil.
export const EXAMWORDS: Record<Locale, { t: string; d: string; l: [string, string, string] }> = {
  tr: { t: "Sistemde 50.000+ kelime, 4.000+ sınav kartı", d: "Lexis'te 50.000'den fazla kelime var. Bunların 4.000'den fazlası YDS, YÖKDİL, IELTS, TOEFL ve diğer dillerin sınavlarına özel kelime kartı. Kartları Kelime Kartları bölümünde seç, istersen yazdırılabilir PDF indir; tüm oyunlarda \"Sınav Listesi\" olarak oyna, Harf Çemberi'nde süreye karşı çalış.", l: ["sistemdeki kelime", "sınav kelime kartı", "sınav listesi"] },
  en: { t: "50,000+ words in the system, 4,000+ exam cards", d: "Lexis holds more than 50,000 words, including over 4,000 exam word cards for YDS, YÖKDİL, IELTS, TOEFL and the exams of other languages. Pick them in Word Cards and download printable PDFs, play them in every game as the Exam List, and race the clock in Letter Wheel.", l: ["words in the system", "exam word cards", "exam lists"] },
  ar: { t: "أكثر من 50,000 كلمة في النظام، وأكثر من 4,000 بطاقة امتحان", d: "يضم Lexis أكثر من 50,000 كلمة، منها أكثر من 4,000 بطاقة كلمات لامتحانات YDS وYÖKDİL وIELTS وTOEFL وامتحانات اللغات الأخرى. اخترها في قسم بطاقات الكلمات ونزّلها بصيغة PDF للطباعة، والعب بها في كل الألعاب كقائمة امتحان، وتحدَّ الوقت في دائرة الحروف.", l: ["كلمة في النظام", "بطاقة كلمات امتحان", "قوائم امتحان"] },
  ru: { t: "50 000+ слов в системе, 4 000+ экзаменационных карточек", d: "В Lexis больше 50 000 слов, из них более 4 000 — экзаменационные карточки для YDS, YÖKDİL, IELTS, TOEFL и экзаменов других языков. Выбирайте их в разделе «Карточки слов» и скачивайте печатный PDF, играйте с ними во всех играх как «Экзаменационный список» и соревнуйтесь со временем в «Круге букв».", l: ["слов в системе", "экзаменационных карточек", "экзаменационных списков"] },
  de: { t: "50.000+ Wörter im System, 4.000+ Prüfungskarten", d: "Lexis enthält über 50.000 Wörter, davon mehr als 4.000 Prüfungs-Wortkarten für YDS, YÖKDİL, IELTS, TOEFL und die Prüfungen anderer Sprachen. Wähle sie unter Wortkarten und lade druckbare PDFs herunter, spiele sie in allen Spielen als Prüfungsliste und tritt im Buchstabenrad gegen die Uhr an.", l: ["Wörter im System", "Prüfungs-Wortkarten", "Prüfungslisten"] },
  fr: { t: "50 000+ mots dans le système, 4 000+ cartes d'examen", d: "Lexis compte plus de 50 000 mots, dont plus de 4 000 cartes de vocabulaire pour le YDS, YÖKDİL, IELTS, TOEFL et les examens des autres langues. Choisis-les dans Cartes de mots et télécharge des PDF imprimables, joue-les dans tous les jeux avec la Liste d'examen et affronte la montre dans la Roue des lettres.", l: ["mots dans le système", "cartes d'examen", "listes d'examen"] },
  es: { t: "50.000+ palabras en el sistema, 4.000+ tarjetas de examen", d: "Lexis tiene más de 50.000 palabras, entre ellas más de 4.000 tarjetas de vocabulario para YDS, YÖKDİL, IELTS, TOEFL y los exámenes de otros idiomas. Elígelas en Tarjetas de palabras y descarga PDF imprimibles, juégalas en todos los juegos como Lista de examen y compite contra el reloj en la Rueda de letras.", l: ["palabras en el sistema", "tarjetas de examen", "listas de examen"] },
  it: { t: "50.000+ parole nel sistema, 4.000+ carte d'esame", d: "Lexis contiene oltre 50.000 parole, di cui più di 4.000 carte di vocaboli per YDS, YÖKDİL, IELTS, TOEFL e gli esami delle altre lingue. Sceglile in Carte delle parole e scarica PDF stampabili, giocale in tutti i giochi come Lista d'esame e sfida il tempo nella Ruota delle lettere.", l: ["parole nel sistema", "carte d'esame", "liste d'esame"] },
  ja: { t: "システムに5万語以上、試験カード4千枚以上", d: "Lexisには5万語以上の単語があり、YDS・YÖKDİL・IELTS・TOEFL、ほかの言語の試験向け単語カードが4,000枚以上あります。「単語カード」で選んで印刷用PDFをダウンロードでき、すべてのゲームで「試験リスト」として遊べ、文字のわで時間に挑戦できます。", l: ["システム内の単語", "試験単語カード", "試験リスト"] },
  pt: { t: "50.000+ palavras no sistema, 4.000+ cartões de exame", d: "O Lexis tem mais de 50.000 palavras, incluindo mais de 4.000 cartões de vocabulário para YDS, YÖKDİL, IELTS, TOEFL e os exames de outros idiomas. Escolha-os em Cartões de palavras e baixe PDFs imprimíveis, jogue-os em todos os jogos como Lista de exames e corra contra o relógio na Roda das letras.", l: ["palavras no sistema", "cartões de exame", "listas de exame"] },
  nl: { t: "50.000+ woorden in het systeem, 4.000+ examenkaarten", d: "Lexis bevat meer dan 50.000 woorden, waaronder ruim 4.000 woordkaarten voor YDS, YÖKDİL, IELTS, TOEFL en de examens van andere talen. Kies ze bij Woordkaarten en download afdrukbare pdf's, speel ze in alle spellen als Examenlijst en race tegen de klok in het Letterwiel.", l: ["woorden in het systeem", "examenwoordkaarten", "examenlijsten"] },
  ko: { t: "시스템에 5만 개 이상의 단어, 시험 카드 4천 장 이상", d: "Lexis에는 5만 개가 넘는 단어가 있으며, 그중 4,000장 이상이 YDS, YÖKDİL, IELTS, TOEFL과 다른 언어 시험용 단어 카드입니다. 단어 카드에서 고르고 인쇄용 PDF로 내려받고, 모든 게임에서 '시험 단어장'으로 즐기고, 글자 바퀴로 시간과 겨루세요.", l: ["시스템 내 단어", "시험 단어 카드", "시험 단어장"] },
  zh: { t: "系统内5万+单词，4千+考试卡片", d: "Lexis 收录超过5万个单词，其中4,000多张是 YDS、YÖKDİL、IELTS、TOEFL 及其他语言考试的单词卡。在“单词卡”中选择并下载可打印的 PDF，在所有游戏中以“考试词表”游玩，并用字母转盘挑战时间。", l: ["系统内单词", "考试单词卡", "考试词表"] },
};
