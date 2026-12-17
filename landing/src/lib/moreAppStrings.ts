// moreAppStrings.ts — landing "Uygulamada daha neler var" şeridi (17 Aralık 2026).
// 6 özellik, sıra sabit: Dijital Kitap, Lexo Oyunları, Sticker & Atölye, Rol Yapma (Diyalog), Görsel Tara, Lig.
// Sadece 13 dilin tamamında çalışan özellikler burada; Makaleler / Hata Atölyesi gibi bazı dillerde "yakında"
// olanlar bilerek eklenmedi (kural: bir özellik tüm dillerde olmalı, yoksa gizle/"yakında").
import type { Locale } from './i18n';

export interface MoreAppStrings {
  kicker: string;
  title: string;
  subtitle: string;
  items: { t: string; d: string }[]; // 6 öğe
}

export const MORE_APP: Record<Locale, MoreAppStrings> = {
  tr: {
    kicker: 'UYGULAMADA DAHA NELER VAR',
    title: 'Kelime listesinin ötesinde, keşfedecek çok şey var',
    subtitle: 'Hikâye kitapları, mini oyunlar, yazdırılabilir stickerlar ve daha fazlası.',
    items: [
      { t: 'Dijital Kitap', d: 'Lexo & Lexa hikâyelerini sezon sezon, bölüm bölüm oku; saklı kelimeleri metnin içinde yakala.' },
      { t: 'Lexo Oyunları', d: 'Hazine avı, Lexa’nın mutfağı, hafıza kartları, balon patlatma ve daha fazlası: hikâyedeki kelimelerle mini oyunlar.' },
      { t: 'Sticker & Atölye', d: 'Yazdır, kes, yapıştır, boya: her hikâye için ücretsiz sticker mağazası.' },
      { t: 'Diyalog Pratiği', d: 'Bir kategori ve senaryo seç, günlük hayattaki konuşmaları adım adım çalış.' },
      { t: 'Görsel Tara', d: 'Fotoğraftaki metni oku, anında çevir, kelimeleri tek dokunuşla listene ekle.' },
      { t: 'Ligler', d: 'Bronzdan Efsane’ye uzanan liglerde sıralamaya gir, yukarı tırman.' },
    ],
  },
  en: {
    kicker: 'MORE INSIDE THE APP',
    title: 'Beyond the word list, there’s plenty to explore',
    subtitle: 'Story books, mini games, printable stickers and more.',
    items: [
      { t: 'Digital Book', d: 'Read the Lexo & Lexa stories season by season, episode by episode, and spot the hidden words in the text.' },
      { t: 'Lexo Games', d: 'Treasure hunt, Lexa’s kitchen, memory cards, balloon pop and more: mini games built from the story words.' },
      { t: 'Sticker Workshop', d: 'Print, cut, stick, color: a free sticker shop for every story.' },
      { t: 'Dialogue Practice', d: 'Pick a category and a scenario and practise everyday conversations step by step.' },
      { t: 'Scan Image', d: 'Read text from a photo, translate it instantly, and add words to your list in one tap.' },
      { t: 'Leagues', d: 'Climb the ranking in leagues that run from Bronze all the way to Legend.' },
    ],
  },
  de: {
    kicker: 'NOCH MEHR IN DER APP',
    title: 'Mehr als eine Wortliste: Es gibt viel zu entdecken',
    subtitle: 'Geschichtenbücher, Minispiele, druckbare Sticker und mehr.',
    items: [
      { t: 'Digitales Buch', d: 'Lies die Geschichten von Lexo & Lexa Staffel für Staffel, Folge für Folge und finde die versteckten Wörter im Text.' },
      { t: 'Lexo-Spiele', d: 'Schatzsuche, Lexas Küche, Memory-Karten, Ballons platzen lassen und mehr: Minispiele mit den Wörtern der Geschichten.' },
      { t: 'Sticker-Werkstatt', d: 'Drucken, ausschneiden, aufkleben, ausmalen: ein kostenloser Sticker-Shop für jede Geschichte.' },
      { t: 'Dialogtraining', d: 'Wähle eine Kategorie und ein Szenario und übe Alltagsgespräche Schritt für Schritt.' },
      { t: 'Bild scannen', d: 'Lies Text aus einem Foto, übersetze ihn sofort und füge Wörter mit einem Tipp deiner Liste hinzu.' },
      { t: 'Ligen', d: 'Steige in Ligen von Bronze bis Legende in der Rangliste auf.' },
    ],
  },
  fr: {
    kicker: 'ET ENCORE DANS L’APPLI',
    title: 'Au-delà de la liste de mots, il y a beaucoup à découvrir',
    subtitle: 'Livres d’histoires, mini-jeux, stickers imprimables et plus encore.',
    items: [
      { t: 'Livre numérique', d: 'Lis les histoires de Lexo & Lexa saison après saison, épisode après épisode, et repère les mots cachés dans le texte.' },
      { t: 'Jeux de Lexo', d: 'Chasse au trésor, cuisine de Lexa, cartes mémoire, ballons à éclater et plus : des mini-jeux avec les mots des histoires.' },
      { t: 'Atelier de stickers', d: 'Imprime, découpe, colle, colorie : une boutique de stickers gratuite pour chaque histoire.' },
      { t: 'Pratique du dialogue', d: 'Choisis une catégorie et un scénario, et entraîne-toi aux conversations du quotidien pas à pas.' },
      { t: 'Scanner une image', d: 'Lis le texte d’une photo, traduis-le instantanément et ajoute des mots à ta liste en un geste.' },
      { t: 'Ligues', d: 'Grimpe au classement dans des ligues allant de Bronze à Légende.' },
    ],
  },
  es: {
    kicker: 'MÁS DENTRO DE LA APP',
    title: 'Más allá de la lista de palabras, hay mucho por descubrir',
    subtitle: 'Libros de historias, minijuegos, pegatinas imprimibles y más.',
    items: [
      { t: 'Libro digital', d: 'Lee las historias de Lexo y Lexa temporada a temporada, episodio a episodio, y encuentra las palabras escondidas en el texto.' },
      { t: 'Juegos de Lexo', d: 'Búsqueda del tesoro, la cocina de Lexa, tarjetas de memoria, globos y más: minijuegos con las palabras de las historias.' },
      { t: 'Taller de pegatinas', d: 'Imprime, recorta, pega y colorea: una tienda de pegatinas gratuita para cada historia.' },
      { t: 'Práctica de diálogos', d: 'Elige una categoría y un escenario y practica conversaciones cotidianas paso a paso.' },
      { t: 'Escanear imagen', d: 'Lee el texto de una foto, tradúcelo al instante y añade palabras a tu lista con un toque.' },
      { t: 'Ligas', d: 'Sube en la clasificación en ligas que van de Bronce a Leyenda.' },
    ],
  },
  it: {
    kicker: 'ALTRO DENTRO L’APP',
    title: 'Oltre la lista di parole, c’è molto da scoprire',
    subtitle: 'Libri di storie, minigiochi, sticker stampabili e altro.',
    items: [
      { t: 'Libro digitale', d: 'Leggi le storie di Lexo e Lexa stagione dopo stagione, episodio dopo episodio, e trova le parole nascoste nel testo.' },
      { t: 'Giochi di Lexo', d: 'Caccia al tesoro, la cucina di Lexa, carte della memoria, palloncini da scoppiare e altro: minigiochi con le parole delle storie.' },
      { t: 'Laboratorio di sticker', d: 'Stampa, ritaglia, incolla, colora: un negozio di sticker gratuito per ogni storia.' },
      { t: 'Pratica del dialogo', d: 'Scegli una categoria e uno scenario ed esercitati con le conversazioni di tutti i giorni, passo dopo passo.' },
      { t: 'Scansiona immagine', d: 'Leggi il testo di una foto, traducilo subito e aggiungi parole alla tua lista con un tocco.' },
      { t: 'Leghe', d: 'Scala la classifica in leghe che vanno da Bronzo a Leggenda.' },
    ],
  },
  pt: {
    kicker: 'MAIS DENTRO DO APP',
    title: 'Além da lista de palavras, há muito para descobrir',
    subtitle: 'Livros de histórias, minijogos, adesivos imprimíveis e mais.',
    items: [
      { t: 'Livro digital', d: 'Leia as histórias de Lexo e Lexa temporada por temporada, episódio por episódio, e encontre as palavras escondidas no texto.' },
      { t: 'Jogos do Lexo', d: 'Caça ao tesouro, a cozinha da Lexa, cartas de memória, balões e mais: minijogos com as palavras das histórias.' },
      { t: 'Oficina de adesivos', d: 'Imprima, recorte, cole e pinte: uma loja de adesivos gratuita para cada história.' },
      { t: 'Prática de diálogo', d: 'Escolha uma categoria e um cenário e pratique conversas do dia a dia passo a passo.' },
      { t: 'Escanear imagem', d: 'Leia o texto de uma foto, traduza na hora e adicione palavras à sua lista com um toque.' },
      { t: 'Ligas', d: 'Suba no ranking em ligas que vão de Bronze a Lenda.' },
    ],
  },
  nl: {
    kicker: 'MEER IN DE APP',
    title: 'Meer dan een woordenlijst: er valt veel te ontdekken',
    subtitle: 'Verhalenboeken, minigames, printbare stickers en meer.',
    items: [
      { t: 'Digitaal boek', d: 'Lees de verhalen van Lexo & Lexa seizoen voor seizoen, aflevering voor aflevering, en vind de verborgen woorden in de tekst.' },
      { t: 'Lexo-spellen', d: 'Schattenjacht, Lexa’s keuken, memorykaarten, ballonnen knallen en meer: minigames met de woorden uit de verhalen.' },
      { t: 'Stickerwerkplaats', d: 'Printen, knippen, plakken, kleuren: een gratis stickershop bij elk verhaal.' },
      { t: 'Dialoogoefening', d: 'Kies een categorie en een scenario en oefen alledaagse gesprekken stap voor stap.' },
      { t: 'Afbeelding scannen', d: 'Lees tekst uit een foto, vertaal hem meteen en voeg woorden met één tik toe aan je lijst.' },
      { t: 'Competities', d: 'Klim in de ranglijst in competities van Brons tot Legende.' },
    ],
  },
  ru: {
    kicker: 'ЕЩЁ В ПРИЛОЖЕНИИ',
    title: 'Больше, чем список слов: здесь есть что открыть',
    subtitle: 'Книги с историями, мини-игры, стикеры для печати и многое другое.',
    items: [
      { t: 'Цифровая книга', d: 'Читай истории Lexo и Lexa сезон за сезоном, серия за серией, и находи спрятанные слова в тексте.' },
      { t: 'Игры Lexo', d: 'Охота за сокровищами, кухня Lexa, карточки на память, лопание шаров и другое: мини-игры со словами из историй.' },
      { t: 'Мастерская стикеров', d: 'Распечатай, вырежи, наклей, раскрась: бесплатный магазин стикеров для каждой истории.' },
      { t: 'Практика диалогов', d: 'Выбери категорию и сценарий и шаг за шагом отрабатывай повседневные разговоры.' },
      { t: 'Скан изображения', d: 'Считай текст с фотографии, мгновенно переведи его и добавь слова в список одним касанием.' },
      { t: 'Лиги', d: 'Поднимайся в рейтинге в лигах от Бронзы до Легенды.' },
    ],
  },
  ar: {
    kicker: 'المزيد داخل التطبيق',
    title: 'أبعد من قائمة الكلمات: الكثير لتكتشفه',
    subtitle: 'كتب قصص، وألعاب صغيرة، وملصقات قابلة للطباعة والمزيد.',
    items: [
      { t: 'الكتاب الرقمي', d: 'اقرأ قصص Lexo وLexa موسمًا بعد موسم وحلقة بعد حلقة، واكتشف الكلمات المخبأة في النص.' },
      { t: 'ألعاب Lexo', d: 'البحث عن الكنز، ومطبخ Lexa، وبطاقات الذاكرة، وفرقعة البالونات والمزيد: ألعاب صغيرة بكلمات القصص.' },
      { t: 'ورشة الملصقات', d: 'اطبع، قصّ، الصق، ولوّن: متجر ملصقات مجاني لكل قصة.' },
      { t: 'تدريب الحوار', d: 'اختر فئة وسيناريو وتدرّب على محادثات الحياة اليومية خطوة بخطوة.' },
      { t: 'مسح الصور', d: 'اقرأ النص من صورة، وترجمه فورًا، وأضف الكلمات إلى قائمتك بلمسة واحدة.' },
      { t: 'الدوريات', d: 'تسلّق الترتيب في دوريات تمتد من البرونزي حتى الأسطورة.' },
    ],
  },
  ja: {
    kicker: 'アプリのその他の機能',
    title: '単語リストだけじゃない、楽しめることがたくさん',
    subtitle: 'ストーリーブック、ミニゲーム、印刷できるステッカーなど。',
    items: [
      { t: 'デジタルブック', d: 'LexoとLexaの物語をシーズンごと、エピソードごとに読んで、文中に隠れた単語を見つけよう。' },
      { t: 'Lexoゲーム', d: '宝探し、Lexaのキッチン、神経衰弱、風船割りなど、物語の単語で遊べるミニゲーム。' },
      { t: 'ステッカー工房', d: '印刷して、切って、貼って、色をぬる。物語ごとの無料ステッカーショップ。' },
      { t: '会話練習', d: 'カテゴリとシナリオを選んで、日常会話を一歩ずつ練習しよう。' },
      { t: '画像スキャン', d: '写真の文字を読み取り、すぐに翻訳して、ワンタップで単語リストに追加。' },
      { t: 'リーグ', d: 'ブロンズからレジェンドまでのリーグでランキングを駆け上がろう。' },
    ],
  },
  ko: {
    kicker: '앱 속 더 많은 기능',
    title: '단어 목록 그 이상, 즐길 거리가 가득해요',
    subtitle: '이야기책, 미니 게임, 인쇄할 수 있는 스티커 등.',
    items: [
      { t: '디지털 북', d: 'Lexo & Lexa 이야기를 시즌별, 에피소드별로 읽으며 글 속에 숨은 단어를 찾아보세요.' },
      { t: 'Lexo 게임', d: '보물찾기, Lexa의 주방, 기억력 카드, 풍선 터뜨리기 등 이야기 속 단어로 만든 미니 게임.' },
      { t: '스티커 공방', d: '인쇄하고, 자르고, 붙이고, 색칠하세요. 모든 이야기마다 무료 스티커 샵이 있어요.' },
      { t: '대화 연습', d: '카테고리와 시나리오를 고르고 일상 대화를 차근차근 연습하세요.' },
      { t: '이미지 스캔', d: '사진 속 글자를 읽고 바로 번역한 뒤 한 번의 터치로 단어를 목록에 추가하세요.' },
      { t: '리그', d: '브론즈부터 레전드까지 이어지는 리그에서 순위를 올려 보세요.' },
    ],
  },
  zh: {
    kicker: '应用里还有更多',
    title: '不止单词表，还有很多可以探索',
    subtitle: '故事书、迷你游戏、可打印的贴纸等等。',
    items: [
      { t: '电子书', d: '按季、按集阅读 Lexo 和 Lexa 的故事，在文字中找出藏起来的单词。' },
      { t: 'Lexo 游戏', d: '寻宝、Lexa 的厨房、记忆卡片、戳气球等：用故事里的单词做成的迷你游戏。' },
      { t: '贴纸工坊', d: '打印、剪下、粘贴、涂色：每个故事都有免费的贴纸商店。' },
      { t: '对话练习', d: '选择一个分类和场景，一步步练习日常对话。' },
      { t: '图片扫描', d: '读取照片中的文字，立即翻译，一键把单词加入你的列表。' },
      { t: '联赛', d: '在从青铜到传奇的联赛中不断攀升排名。' },
    ],
  },
};
