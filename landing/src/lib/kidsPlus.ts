// kidsPlus.ts — /cocuk sayfasına 13 Aralık 2026'da eklenen oyun alanı başlığı ve "Lexo & Lexa dünyasında neler var" bölümü. 13 dil.
import type { Locale } from './i18n';

export interface KidsPlus {
  playTitle: string;
  playHint: string;
  featTitle: string;
  f1t: string;
  f1d: string;
  f2t: string;
  f2d: string;
  f3t: string;
  f3d: string;
  f4t: string;
  f4d: string;
  f5t: string;
  f5d: string;
}

export const KIDS_PLUS: Record<Locale, KidsPlus> = {
  "tr": {
    "playTitle": "Dokun, duy, keşfet",
    "playHint": "Balona, yıldıza, gezegene ve roketlere dokun. Bir simgeye dokunursan menüsüne gidersin.",
    "featTitle": "Lexo & Lexa dünyasında neler var?",
    "f1t": "Dokuz sezonluk hikâyeler",
    "f1d": "Her hikâye 9 sezon sürer; her sezon yeni bir yer ve yeni kelimeler getirir.",
    "f2t": "A1'den C2'ye seviyeler",
    "f2d": "Kelimeler kolaydan zora sırayla gelir; çocuk kendi hızında ilerler.",
    "f3t": "Bölümün kelimeleri elinin altında",
    "f3d": "İzlediğin bölümün kelimelerini uygulamada kartlar ve oyunlarla çalışırsın.",
    "f4t": "YouTube kanalında izle",
    "f4d": "Fragmanı burada izle; bölümlerin hepsi Lexo & Lexa YouTube kanalında.",
    "f5t": "Yakında: Siyer ve İlahiler",
    "f5d": "Siyer Yolunda çizgi filmi ve Lexo & Lexa İlahi Grubu yola çıkıyor."
  },
  "en": {
    "playTitle": "Tap, listen, explore",
    "playHint": "Tap balloons, stars, planets and rockets. Tap an icon to jump to its menu.",
    "featTitle": "What's inside the world of Lexo & Lexa?",
    "f1t": "Stories with nine seasons",
    "f1d": "Every story runs for 9 seasons, and each season brings a new place and new words.",
    "f2t": "Levels from A1 to C2",
    "f2d": "Words come from easy to hard, so every child moves at their own pace.",
    "f3t": "Every episode’s words at hand",
    "f3d": "Practise the words from the episode you watched with cards and games in the app.",
    "f4t": "Watch on YouTube",
    "f4d": "Watch the trailer here; every episode lives on the Lexo & Lexa YouTube channel.",
    "f5t": "Coming soon: Seerah and Ilahi",
    "f5d": "The Seerah cartoon series and the Lexo & Lexa Ilahi Band are on their way."
  },
  "ar": {
    "playTitle": "المس واسمع واكتشف",
    "playHint": "المس البالونات والنجوم والكواكب والصواريخ. المس أيقونة لتنتقل إلى قائمتها.",
    "featTitle": "ماذا يوجد في عالم Lexo وLexa؟",
    "f1t": "حكايات من تسعة مواسم",
    "f1d": "كل حكاية تمتد 9 مواسم، وكل موسم يجلب مكانًا جديدًا وكلمات جديدة.",
    "f2t": "مستويات من A1 إلى C2",
    "f2d": "تأتي الكلمات من السهل إلى الصعب، فيتقدّم كل طفل بسرعته.",
    "f3t": "كلمات كل حلقة بين يديك",
    "f3d": "تتدرّب على كلمات الحلقة التي شاهدتها بالبطاقات والألعاب في التطبيق.",
    "f4t": "شاهد على يوتيوب",
    "f4d": "شاهد الإعلان هنا؛ كل الحلقات على قناة Lexo وLexa في يوتيوب.",
    "f5t": "قريبًا: السيرة والأناشيد",
    "f5d": "سلسلة السيرة الكرتونية وفرقة أناشيد Lexo وLexa في الطريق إليكم."
  },
  "ru": {
    "playTitle": "Нажимай, слушай, открывай",
    "playHint": "Нажимай на шарики, звёзды, планеты и ракеты. Нажми на значок, чтобы перейти в раздел.",
    "featTitle": "Что есть в мире Lexo и Lexa?",
    "f1t": "Истории из девяти сезонов",
    "f1d": "Каждая история длится 9 сезонов, и каждый сезон приносит новое место и новые слова.",
    "f2t": "Уровни от A1 до C2",
    "f2d": "Слова идут от простых к сложным, и каждый ребёнок учится в своём темпе.",
    "f3t": "Слова каждой серии под рукой",
    "f3d": "Слова просмотренной серии учатся в приложении с карточками и играми.",
    "f4t": "Смотри на YouTube",
    "f4d": "Трейлер здесь, а все серии — на YouTube-канале Lexo и Lexa.",
    "f5t": "Скоро: Сира и иляхи",
    "f5d": "Мультсериал о Сире и группа иляхи Lexo и Lexa уже в пути."
  },
  "de": {
    "playTitle": "Tippen, hören, entdecken",
    "playHint": "Tippe auf Ballons, Sterne, Planeten und Raketen. Ein Symbol bringt dich zum Menü.",
    "featTitle": "Was steckt in der Welt von Lexo und Lexa?",
    "f1t": "Geschichten mit neun Staffeln",
    "f1d": "Jede Geschichte dauert 9 Staffeln, und jede bringt einen neuen Ort und neue Wörter.",
    "f2t": "Niveaus von A1 bis C2",
    "f2d": "Die Wörter werden Schritt für Schritt schwerer, jedes Kind lernt im eigenen Tempo.",
    "f3t": "Die Wörter jeder Folge griffbereit",
    "f3d": "Die Wörter der gesehenen Folge übst du in der App mit Karten und Spielen.",
    "f4t": "Auf YouTube ansehen",
    "f4d": "Den Trailer siehst du hier, alle Folgen gibt es auf dem YouTube-Kanal von Lexo und Lexa.",
    "f5t": "Bald: Sira und Ilahi",
    "f5d": "Die Sira-Zeichentrickserie und die Ilahi-Band von Lexo und Lexa sind unterwegs."
  },
  "fr": {
    "playTitle": "Touche, écoute, découvre",
    "playHint": "Touche les ballons, étoiles, planètes et fusées. Touche une icône pour aller à son menu.",
    "featTitle": "Que trouve-t-on dans l'univers de Lexo et Lexa ?",
    "f1t": "Des histoires en neuf saisons",
    "f1d": "Chaque histoire dure 9 saisons, et chaque saison apporte un nouveau lieu et de nouveaux mots.",
    "f2t": "Des niveaux de A1 à C2",
    "f2d": "Les mots vont du plus simple au plus difficile, chaque enfant avance à son rythme.",
    "f3t": "Les mots de chaque épisode sous la main",
    "f3d": "Les mots de l'épisode vu se travaillent dans l'appli avec des cartes et des jeux.",
    "f4t": "Regarder sur YouTube",
    "f4d": "La bande-annonce est ici ; tous les épisodes sont sur la chaîne YouTube de Lexo et Lexa.",
    "f5t": "Bientôt : la Sira et les ilahi",
    "f5d": "La série animée sur la Sira et le groupe d’ilahi de Lexo et Lexa arrivent."
  },
  "es": {
    "playTitle": "Toca, escucha, descubre",
    "playHint": "Toca globos, estrellas, planetas y cohetes. Toca un icono para ir a su menú.",
    "featTitle": "¿Qué hay en el mundo de Lexo y Lexa?",
    "f1t": "Historias de nueve temporadas",
    "f1d": "Cada historia dura 9 temporadas y cada una trae un lugar nuevo y palabras nuevas.",
    "f2t": "Niveles de A1 a C2",
    "f2d": "Las palabras van de fáciles a difíciles y cada niño avanza a su ritmo.",
    "f3t": "Las palabras de cada episodio a mano",
    "f3d": "Practica las palabras del episodio que viste con tarjetas y juegos en la app.",
    "f4t": "Mira en YouTube",
    "f4d": "Mira el tráiler aquí; todos los episodios están en el canal de YouTube de Lexo y Lexa.",
    "f5t": "Próximamente: Sira e ilahi",
    "f5d": "La serie animada de la Sira y el grupo de ilahi de Lexo y Lexa están en camino."
  },
  "it": {
    "playTitle": "Tocca, ascolta, scopri",
    "playHint": "Tocca palloncini, stelle, pianeti e razzi. Tocca un'icona per andare al suo menu.",
    "featTitle": "Cosa c'è nel mondo di Lexo e Lexa?",
    "f1t": "Storie di nove stagioni",
    "f1d": "Ogni storia dura 9 stagioni e ognuna porta un posto nuovo e parole nuove.",
    "f2t": "Livelli da A1 a C2",
    "f2d": "Le parole vanno dalle più facili alle più difficili, ogni bambino va al suo ritmo.",
    "f3t": "Le parole di ogni episodio a portata di mano",
    "f3d": "Le parole dell’episodio visto si ripassano nell’app con carte e giochi.",
    "f4t": "Guarda su YouTube",
    "f4d": "Guarda il trailer qui; tutti gli episodi sono sul canale YouTube di Lexo e Lexa.",
    "f5t": "In arrivo: Sira e ilahi",
    "f5d": "La serie animata sulla Sira e il gruppo ilahi di Lexo e Lexa stanno arrivando."
  },
  "ja": {
    "playTitle": "タッチして、聞いて、発見！",
    "playHint": "ふうせん、星、わく星、ロケットにタッチ。アイコンにタッチするとメニューへ行けます。",
    "featTitle": "LexoとLexaの世界には何がある？",
    "f1t": "9シーズンの物語",
    "f1d": "どの物語も9シーズン。シーズンごとに新しい場所と新しい言葉に出会います。",
    "f2t": "A1からC2までのレベル",
    "f2d": "言葉はやさしいものから順番に。子どもは自分のペースで進めます。",
    "f3t": "エピソードの言葉がすぐ手元に",
    "f3d": "見たエピソードの言葉を、アプリのカードやゲームで練習できます。",
    "f4t": "YouTubeで見る",
    "f4d": "予告編はここで。全エピソードはLexo & LexaのYouTubeチャンネルにあります。",
    "f5t": "もうすぐ：スィーラとイラヒ",
    "f5d": "スィーラのアニメシリーズと、Lexo & Lexaのイラヒ・バンドがやってきます。"
  },
  "pt": {
    "playTitle": "Toque, ouça, descubra",
    "playHint": "Toque em balões, estrelas, planetas e foguetes. Toque num ícone para ir ao menu.",
    "featTitle": "O que há no mundo de Lexo e Lexa?",
    "f1t": "Histórias de nove temporadas",
    "f1d": "Cada história dura 9 temporadas, e cada uma traz um lugar novo e palavras novas.",
    "f2t": "Níveis de A1 a C2",
    "f2d": "As palavras vão do fácil ao difícil, e cada criança avança no seu ritmo.",
    "f3t": "As palavras de cada episódio à mão",
    "f3d": "Pratique as palavras do episódio assistido com cartões e jogos no app.",
    "f4t": "Assista no YouTube",
    "f4d": "Veja o trailer aqui; todos os episódios estão no canal de Lexo e Lexa no YouTube.",
    "f5t": "Em breve: Sira e ilahi",
    "f5d": "A série animada da Sira e o grupo de ilahi de Lexo e Lexa estão a caminho."
  },
  "nl": {
    "playTitle": "Tik, luister, ontdek",
    "playHint": "Tik op ballonnen, sterren, planeten en raketten. Tik op een icoon om naar het menu te gaan.",
    "featTitle": "Wat zit er in de wereld van Lexo en Lexa?",
    "f1t": "Verhalen met negen seizoenen",
    "f1d": "Elk verhaal duurt 9 seizoenen en elk seizoen brengt een nieuwe plek en nieuwe woorden.",
    "f2t": "Niveaus van A1 tot C2",
    "f2d": "De woorden gaan van makkelijk naar moeilijk, elk kind gaat in eigen tempo.",
    "f3t": "De woorden van elke aflevering bij de hand",
    "f3d": "Oefen de woorden van de aflevering die je zag met kaarten en spellen in de app.",
    "f4t": "Kijk op YouTube",
    "f4d": "Bekijk de trailer hier; alle afleveringen staan op het YouTube-kanaal van Lexo en Lexa.",
    "f5t": "Binnenkort: Sira en ilahi",
    "f5d": "De Sira-tekenfilmserie en de ilahi-groep van Lexo en Lexa komen eraan."
  },
  "ko": {
    "playTitle": "눌러서 듣고 발견해요",
    "playHint": "풍선, 별, 행성, 로켓을 눌러 보세요. 아이콘을 누르면 해당 메뉴로 이동해요.",
    "featTitle": "Lexo와 Lexa의 세계에는 무엇이 있을까요?",
    "f1t": "아홉 시즌의 이야기",
    "f1d": "이야기마다 9시즌이 이어지고, 시즌마다 새로운 장소와 새로운 단어가 나와요.",
    "f2t": "A1부터 C2까지 단계별",
    "f2d": "단어가 쉬운 것부터 차례로 나와서 아이가 자기 속도로 나아가요.",
    "f3t": "에피소드의 단어를 바로 확인",
    "f3d": "본 에피소드의 단어를 앱에서 카드와 게임으로 연습해요.",
    "f4t": "유튜브에서 보기",
    "f4d": "예고편은 여기서, 모든 에피소드는 Lexo & Lexa 유튜브 채널에 있어요.",
    "f5t": "곧 공개: 시라와 일라히",
    "f5d": "시라 만화 시리즈와 Lexo & Lexa 일라히 밴드가 곧 찾아와요."
  },
  "zh": {
    "playTitle": "点一点，听一听，探索吧",
    "playHint": "点点气球、星星、行星和火箭。点图标就能跳到对应菜单。",
    "featTitle": "Lexo 和 Lexa 的世界里有什么？",
    "f1t": "九个季度的故事",
    "f1d": "每个故事共九个季度，每个季度都有新地方和新单词。",
    "f2t": "从 A1 到 C2 的等级",
    "f2d": "单词由易到难，孩子按自己的节奏前进。",
    "f3t": "每一集的单词随手可学",
    "f3d": "在应用里用单词卡和游戏练习刚看过那一集的单词。",
    "f4t": "在 YouTube 观看",
    "f4d": "预告片在这里看，所有剧集都在 Lexo & Lexa 的 YouTube 频道。",
    "f5t": "即将推出：圣传与伊拉希",
    "f5d": "圣传动画系列和 Lexo & Lexa 伊拉希乐队正在路上。"
  }
};
