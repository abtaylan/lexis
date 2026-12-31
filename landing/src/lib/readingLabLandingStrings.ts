// readingLabLandingStrings.ts — "Makale Çalışması" (reading-lab) + Kalıplar landing metinleri, 13 dil. 31 Aralık 2026.
// Not: uygulamadaki 6 adımlı çalışma bir İngilizce haber/makale üzerinden yürür; ilk sürüm Türkçe arayüzlüdür.
import type { Locale } from './i18n';

export interface ReadingLabLandingStrings {
  badge: string;
  title: string;
  sub: string;
  /** Sırayla: okuma, kelime avı, kalıplar, gramer avı, özet, görüş */
  steps: [string, string, string, string, string, string];
  /** Sırayla: 6 adımlı çalışma, kartlara aktarım, Kalıplar + Öğrendiklerim */
  points: [{ t: string; d: string }, { t: string; d: string }, { t: string; d: string }];
  note: string;
  cta: string;
}

export const READING_LAB_LANDING: Record<Locale, ReadingLabLandingStrings> = {
  tr: {
    badge: 'Yeni · Makale Çalışması', title: 'Bir haberden 30 dakikada kelime, kalıp ve gramer topla',
    sub: 'Güncel bir haber ya da haftalık Lexis makalesini 6 adımda çalış; topladıkların otomatik kartlara ve oyunlara dönüşsün.',
    steps: ['5 dk okuma', 'Kelime avı', 'Kalıplar', 'Gramer avı', 'Özet', 'Kendi görüşün'],
    points: [
      { t: '6 adımlı 30 dakikalık yöntem', d: 'Okuma, 10 kelime, 5 kalıp, 3 gramer yapısı, özet ve kendi görüşün. Her adımda süre sayacı, ilerleme otomatik kaydedilir.' },
      { t: 'Topladıkların kartlara dönüşür', d: 'Kelimeler, kalıplar ve gramer yapıları tek dokunuşla Kelime Setlerim’e aktarılır; kart, test, yazma ve oyunlarla çalışılır.' },
      { t: 'Kalıplar ve Öğrendiklerim', d: 'Kalıplar makale klasörlerinde tarih ve kaynağıyla durur; arama, filtre ve sıralamayla aradığını anında bulursun.' },
    ],
    note: 'Gazete, haber sitesi ya da kendi metnini yapıştır; 37 hazır kaynak arasından seçebilirsin.',
    cta: 'Çalışmaya başla',
  },
  en: {
    badge: 'New · Article Study', title: 'Turn one news story into words, phrases and grammar in 30 minutes',
    sub: 'Work through a current news story or the weekly Lexis article in 6 steps; what you collect becomes flashcards and games automatically.',
    steps: ['5-min read', 'Word hunt', 'Phrases', 'Grammar hunt', 'Summary', 'Your opinion'],
    points: [
      { t: 'A 6-step, 30-minute method', d: 'Read, collect 10 words, 5 phrases and 3 grammar patterns, summarise, then give your opinion. Each step has a timer and progress saves itself.' },
      { t: 'Everything becomes flashcards', d: 'Words, phrases and grammar patterns move into My Word Sets with one tap, ready for cards, tests, typing and games.' },
      { t: 'Phrases and My Learning', d: 'Phrases are filed in article folders with date and source; search, filter and sort to find any of them instantly.' },
    ],
    note: 'Paste any article or news text, or pick from 37 ready-made sources.',
    cta: 'Start studying',
  },
  de: {
    badge: 'Neu · Artikelarbeit', title: 'Aus einer Nachricht in 30 Minuten Wörter, Wendungen und Grammatik sammeln',
    sub: 'Arbeite eine aktuelle Nachricht oder den wöchentlichen Lexis-Artikel in 6 Schritten durch; das Gesammelte wird automatisch zu Karten und Spielen.',
    steps: ['5 Min. Lesen', 'Wörterjagd', 'Wendungen', 'Grammatikjagd', 'Zusammenfassung', 'Deine Meinung'],
    points: [
      { t: '6 Schritte, 30 Minuten', d: 'Lesen, 10 Wörter, 5 Wendungen, 3 Grammatikmuster, Zusammenfassung und eigene Meinung. Jeder Schritt hat einen Timer, der Fortschritt wird gespeichert.' },
      { t: 'Alles wird zu Lernkarten', d: 'Wörter, Wendungen und Grammatikmuster wandern mit einem Tipp in „Meine Wortsets“ und stehen für Karten, Tests, Tippen und Spiele bereit.' },
      { t: 'Wendungen und Gelerntes', d: 'Wendungen liegen in Artikelordnern mit Datum und Quelle; mit Suche, Filter und Sortierung findest du alles sofort.' },
    ],
    note: 'Füge einen beliebigen Artikel ein oder wähle aus 37 fertigen Quellen.',
    cta: 'Jetzt lernen',
  },
  fr: {
    badge: 'Nouveau · Étude d’article', title: 'Tirez mots, expressions et grammaire d’une actualité en 30 minutes',
    sub: 'Travaillez une actualité ou l’article hebdomadaire de Lexis en 6 étapes ; ce que vous relevez devient automatiquement des cartes et des jeux.',
    steps: ['5 min de lecture', 'Chasse aux mots', 'Expressions', 'Chasse grammaire', 'Résumé', 'Votre avis'],
    points: [
      { t: '6 étapes, 30 minutes', d: 'Lecture, 10 mots, 5 expressions, 3 structures de grammaire, résumé et avis personnel. Chaque étape a un minuteur et la progression est enregistrée.' },
      { t: 'Tout devient des cartes', d: 'Mots, expressions et structures passent en un geste dans Mes listes de mots, prêts pour les cartes, tests, saisie et jeux.' },
      { t: 'Expressions et acquis', d: 'Les expressions sont rangées par article avec date et source ; recherche, filtres et tri pour tout retrouver aussitôt.' },
    ],
    note: 'Collez n’importe quel article ou choisissez parmi 37 sources prêtes.',
    cta: 'Commencer',
  },
  es: {
    badge: 'Nuevo · Estudio de artículos', title: 'Saca palabras, expresiones y gramática de una noticia en 30 minutos',
    sub: 'Trabaja una noticia actual o el artículo semanal de Lexis en 6 pasos; lo que recojas se convierte solo en tarjetas y juegos.',
    steps: ['5 min de lectura', 'Caza de palabras', 'Expresiones', 'Caza gramatical', 'Resumen', 'Tu opinión'],
    points: [
      { t: '6 pasos, 30 minutos', d: 'Lee, reúne 10 palabras, 5 expresiones y 3 estructuras gramaticales, resume y da tu opinión. Cada paso tiene temporizador y el progreso se guarda solo.' },
      { t: 'Todo se vuelve tarjetas', d: 'Palabras, expresiones y estructuras pasan con un toque a Mis sets de palabras, listas para tarjetas, tests, escritura y juegos.' },
      { t: 'Expresiones y lo aprendido', d: 'Las expresiones se guardan en carpetas por artículo con fecha y fuente; busca, filtra y ordena para encontrar cualquiera al instante.' },
    ],
    note: 'Pega cualquier artículo o elige entre 37 fuentes listas.',
    cta: 'Empezar a estudiar',
  },
  it: {
    badge: 'Novità · Studio di articoli', title: 'Ricava parole, espressioni e grammatica da una notizia in 30 minuti',
    sub: 'Lavora su una notizia attuale o sull’articolo settimanale di Lexis in 6 passi; ciò che raccogli diventa in automatico schede e giochi.',
    steps: ['5 min di lettura', 'Caccia alle parole', 'Espressioni', 'Caccia alla grammatica', 'Riassunto', 'La tua opinione'],
    points: [
      { t: '6 passi, 30 minuti', d: 'Leggi, raccogli 10 parole, 5 espressioni e 3 strutture grammaticali, riassumi e dai la tua opinione. Ogni passo ha un timer e i progressi si salvano da soli.' },
      { t: 'Tutto diventa schede', d: 'Parole, espressioni e strutture passano con un tocco in I miei set di parole, pronte per schede, test, scrittura e giochi.' },
      { t: 'Espressioni e appreso', d: 'Le espressioni stanno in cartelle per articolo con data e fonte; cerca, filtra e ordina per trovare tutto subito.' },
    ],
    note: 'Incolla un articolo qualsiasi o scegli tra 37 fonti pronte.',
    cta: 'Inizia a studiare',
  },
  ru: {
    badge: 'Новое · Работа со статьёй', title: 'Соберите слова, выражения и грамматику из новости за 30 минут',
    sub: 'Разберите свежую новость или еженедельную статью Lexis за 6 шагов; всё собранное автоматически превращается в карточки и игры.',
    steps: ['5 мин чтения', 'Охота за словами', 'Выражения', 'Охота за грамматикой', 'Краткое изложение', 'Ваше мнение'],
    points: [
      { t: '6 шагов, 30 минут', d: 'Чтение, 10 слов, 5 выражений, 3 грамматические конструкции, пересказ и своё мнение. На каждом шаге есть таймер, прогресс сохраняется сам.' },
      { t: 'Всё становится карточками', d: 'Слова, выражения и конструкции одним касанием попадают в «Мои наборы слов» и доступны для карточек, тестов, письма и игр.' },
      { t: 'Выражения и изученное', d: 'Выражения лежат в папках по статьям с датой и источником; поиск, фильтры и сортировка помогут найти любое сразу.' },
    ],
    note: 'Вставьте любую статью или выберите из 37 готовых источников.',
    cta: 'Начать',
  },
  ar: {
    badge: 'جديد · دراسة المقالات', title: 'استخرج الكلمات والعبارات والقواعد من خبر واحد في 30 دقيقة',
    sub: 'اشتغل على خبر حديث أو مقال Lexis الأسبوعي في 6 خطوات؛ وما تجمعه يتحول تلقائيًا إلى بطاقات وألعاب.',
    steps: ['قراءة 5 دقائق', 'صيد الكلمات', 'العبارات', 'صيد القواعد', 'الملخص', 'رأيك'],
    points: [
      { t: '6 خطوات في 30 دقيقة', d: 'اقرأ، ثم اجمع 10 كلمات و5 عبارات و3 تراكيب نحوية، ولخّص، وأعطِ رأيك. لكل خطوة مؤقّت ويُحفظ تقدّمك تلقائيًا.' },
      { t: 'كل شيء يصبح بطاقات', d: 'تنتقل الكلمات والعبارات والتراكيب بلمسة واحدة إلى «مجموعات كلماتي» لتدرسها بالبطاقات والاختبارات والكتابة والألعاب.' },
      { t: 'العبارات وما تعلمته', d: 'تُحفظ العبارات في مجلدات حسب المقال مع التاريخ والمصدر؛ ابحث وصفِّ ورتّب لتجد أي عبارة فورًا.' },
    ],
    note: 'الصق أي مقال أو اختر من 37 مصدرًا جاهزًا.',
    cta: 'ابدأ الدراسة',
  },
  ja: {
    badge: '新機能 · 記事学習', title: 'ニュース1本から30分で単語・表現・文法を集める',
    sub: '最新ニュースや毎週のLexis記事を6ステップで学習。集めた内容は自動でカードとゲームになります。',
    steps: ['5分読解', '単語ハント', '表現', '文法ハント', '要約', '自分の意見'],
    points: [
      { t: '6ステップ・30分のメソッド', d: '読解、単語10個、表現5個、文法3つ、要約、意見。各ステップにタイマーがあり、進捗は自動保存されます。' },
      { t: '集めたものがカードに', d: '単語・表現・文法をワンタップで「マイ単語セット」へ。カード、テスト、タイピング、ゲームで学べます。' },
      { t: '表現と学習履歴', d: '表現は記事ごとのフォルダに日付と出典つきで保存。検索・絞り込み・並べ替えですぐ見つかります。' },
    ],
    note: '好きな記事を貼り付けるか、37の用意済みソースから選べます。',
    cta: '学習を始める',
  },
  pt: {
    badge: 'Novo · Estudo de artigos', title: 'Tire palavras, expressões e gramática de uma notícia em 30 minutos',
    sub: 'Trabalhe uma notícia atual ou o artigo semanal do Lexis em 6 passos; o que você coleta vira cartões e jogos automaticamente.',
    steps: ['5 min de leitura', 'Caça às palavras', 'Expressões', 'Caça à gramática', 'Resumo', 'Sua opinião'],
    points: [
      { t: '6 passos, 30 minutos', d: 'Leia, colete 10 palavras, 5 expressões e 3 estruturas gramaticais, resuma e dê sua opinião. Cada passo tem cronômetro e o progresso é salvo sozinho.' },
      { t: 'Tudo vira cartões', d: 'Palavras, expressões e estruturas vão com um toque para Meus conjuntos de palavras, prontas para cartões, testes, digitação e jogos.' },
      { t: 'Expressões e aprendizado', d: 'As expressões ficam em pastas por artigo com data e fonte; pesquise, filtre e ordene para achar qualquer uma na hora.' },
    ],
    note: 'Cole qualquer artigo ou escolha entre 37 fontes prontas.',
    cta: 'Começar a estudar',
  },
  zh: {
    badge: '新功能 · 文章学习', title: '30分钟，从一条新闻里收集单词、搭配和语法',
    sub: '用6个步骤学习一条最新新闻或每周的Lexis文章；收集的内容会自动变成卡片和游戏。',
    steps: ['5分钟阅读', '找单词', '固定搭配', '找语法', '摘要', '你的观点'],
    points: [
      { t: '6步30分钟学习法', d: '阅读、10个单词、5个搭配、3个语法结构、摘要和个人观点。每一步都有计时器，进度自动保存。' },
      { t: '收集的内容变成卡片', d: '单词、搭配和语法一键导入“我的单词集”，可用卡片、测验、拼写和游戏学习。' },
      { t: '搭配与学习记录', d: '搭配按文章归入文件夹，附日期和来源；搜索、筛选、排序，立刻找到想要的。' },
    ],
    note: '可粘贴任意文章，或从37个现成来源中选择。',
    cta: '开始学习',
  },
  ko: {
    badge: '신규 · 기사 학습', title: '뉴스 한 편으로 30분 만에 단어·표현·문법 모으기',
    sub: '최신 뉴스나 주간 Lexis 기사를 6단계로 학습하세요. 모은 내용은 자동으로 카드와 게임이 됩니다.',
    steps: ['5분 읽기', '단어 사냥', '표현', '문법 사냥', '요약', '내 의견'],
    points: [
      { t: '6단계, 30분 학습법', d: '읽기, 단어 10개, 표현 5개, 문법 3개, 요약, 의견. 단계마다 타이머가 있고 진행 상황은 자동 저장됩니다.' },
      { t: '모은 것이 카드로', d: '단어·표현·문법을 한 번의 터치로 ‘내 단어 세트’에 담아 카드, 테스트, 타이핑, 게임으로 학습합니다.' },
      { t: '표현과 학습 기록', d: '표현은 기사별 폴더에 날짜와 출처와 함께 보관됩니다. 검색·필터·정렬로 바로 찾을 수 있습니다.' },
    ],
    note: '원하는 기사를 붙여 넣거나 37개의 준비된 출처 중에서 고르세요.',
    cta: '학습 시작',
  },
  nl: {
    badge: 'Nieuw · Artikel studeren', title: 'Haal in 30 minuten woorden, zinnen en grammatica uit één nieuwsbericht',
    sub: 'Werk een actueel bericht of het wekelijkse Lexis-artikel door in 6 stappen; wat je verzamelt wordt automatisch kaarten en spelletjes.',
    steps: ['5 min lezen', 'Woordenjacht', 'Vaste combinaties', 'Grammaticajacht', 'Samenvatting', 'Jouw mening'],
    points: [
      { t: '6 stappen, 30 minuten', d: 'Lees, verzamel 10 woorden, 5 combinaties en 3 grammaticastructuren, vat samen en geef je mening. Elke stap heeft een timer en je voortgang wordt bewaard.' },
      { t: 'Alles wordt kaarten', d: 'Woorden, combinaties en structuren gaan met één tik naar Mijn woordsets, klaar voor kaarten, toetsen, typen en spelletjes.' },
      { t: 'Combinaties en geleerde stof', d: 'Combinaties staan in artikelmappen met datum en bron; zoek, filter en sorteer om alles meteen te vinden.' },
    ],
    note: 'Plak elk artikel of kies uit 37 kant-en-klare bronnen.',
    cta: 'Begin met studeren',
  },
};
