// mobile/src/lib/kidTourStrings.ts — Çocuk modu "Dünya Turu" arayüz metinleri (13 Aralık 2026).
// 13 dilin hepsi dolu. Yeni anahtar eklerken 13 dili birden güncelle.
import type { Locale } from '@/i18n/locales';

export interface KidTourStrings {
  menuTour: string;
  menuCartoon: string;
  menuPark: string;
  menuSongs: string;
  menuMe: string;
  subMeb: string;
  subCefr: string;
  themeQuiz: string;
  topicsDone: string;
  rule: string;
  example: string;
  correct: string;
  tryAgain: string;
  gotIt: string;
  next: string;
  backToTour: string;
  langSoon: string;
  songsTitle: string;
  songsSoon: string;
  quizDone: string;
  cont: string;
  questions: string;
}

const T: Record<Locale, KidTourStrings> = {
  tr: {
    menuTour: 'Dünya Turu', menuCartoon: 'Çizgi Film', menuPark: 'Oyun Parkı', menuSongs: 'Şarkılar', menuMe: 'Ben',
    subMeb: 'MEB İngilizce programı temaları; her temanın gramer konuları sırayla açılır.',
    subCefr: 'Aynı temalar, bu dilin A1–B1 gramer konularıyla açılır.',
    themeQuiz: 'Tema sınavı', topicsDone: 'konu tamamlandı', rule: 'Kural', example: 'Örnek',
    correct: 'Doğru! +10 puan', tryAgain: 'Tekrar dene', gotIt: 'Anladım', next: 'Devam', backToTour: 'Tura dön',
    langSoon: 'Bu dilin turu hazırlanıyor. Yakında gelecek.', songsTitle: 'Şarkılar', songsSoon: 'İlahiler ve şarkılar çok yakında!',
    quizDone: 'Tema tamamlandı!', cont: 'Devam et', questions: 'soru',
  },
  en: {
    menuTour: 'World Tour', menuCartoon: 'Cartoons', menuPark: 'Play Park', menuSongs: 'Songs', menuMe: 'Me',
    subMeb: 'Themes from the Turkish national English curriculum; each theme’s grammar topics unlock in order.',
    subCefr: 'Same themes, unlocked with this language’s A1–B1 grammar topics.',
    themeQuiz: 'Theme quiz', topicsDone: 'topics done', rule: 'Rule', example: 'Example',
    correct: 'Correct! +10 points', tryAgain: 'Try again', gotIt: 'Got it', next: 'Next', backToTour: 'Back to the tour',
    langSoon: 'This language’s tour is being prepared. Coming soon.', songsTitle: 'Songs', songsSoon: 'Hymns and songs are coming very soon!',
    quizDone: 'Theme complete!', cont: 'Continue', questions: 'questions',
  },
  ar: {
    menuTour: 'جولة العالم', menuCartoon: 'الرسوم المتحركة', menuPark: 'حديقة الألعاب', menuSongs: 'الأغاني', menuMe: 'أنا',
    subMeb: 'مواضيع من منهج اللغة الإنجليزية التركي؛ تُفتح قواعد كل موضوع بالترتيب.',
    subCefr: 'المواضيع نفسها، تُفتح بقواعد هذه اللغة من A1 إلى B1.',
    themeQuiz: 'اختبار الموضوع', topicsDone: 'دروس مكتملة', rule: 'القاعدة', example: 'مثال',
    correct: 'صحيح! +10 نقاط', tryAgain: 'حاول مرة أخرى', gotIt: 'فهمت', next: 'التالي', backToTour: 'العودة إلى الجولة',
    langSoon: 'جولة هذه اللغة قيد الإعداد. قريبًا.', songsTitle: 'الأغاني', songsSoon: 'الأناشيد والأغاني قريبًا جدًا!',
    quizDone: 'اكتمل الموضوع!', cont: 'تابع', questions: 'أسئلة',
  },
  ru: {
    menuTour: 'Кругосветка', menuCartoon: 'Мультфильмы', menuPark: 'Парк игр', menuSongs: 'Песни', menuMe: 'Я',
    subMeb: 'Темы турецкой школьной программы по английскому; темы грамматики открываются по порядку.',
    subCefr: 'Те же темы, но с грамматикой этого языка уровней A1–B1.',
    themeQuiz: 'Тест по теме', topicsDone: 'тем пройдено', rule: 'Правило', example: 'Пример',
    correct: 'Верно! +10 баллов', tryAgain: 'Попробуй ещё', gotIt: 'Понял', next: 'Далее', backToTour: 'Назад к туру',
    langSoon: 'Тур по этому языку готовится. Скоро.', songsTitle: 'Песни', songsSoon: 'Иляхи и песни совсем скоро!',
    quizDone: 'Тема пройдена!', cont: 'Продолжить', questions: 'вопросов',
  },
  de: {
    menuTour: 'Weltreise', menuCartoon: 'Zeichentrick', menuPark: 'Spielpark', menuSongs: 'Lieder', menuMe: 'Ich',
    subMeb: 'Themen aus dem türkischen Englisch-Lehrplan; die Grammatikthemen werden der Reihe nach freigeschaltet.',
    subCefr: 'Gleiche Themen, freigeschaltet mit den A1–B1-Grammatikthemen dieser Sprache.',
    themeQuiz: 'Themen-Quiz', topicsDone: 'Themen geschafft', rule: 'Regel', example: 'Beispiel',
    correct: 'Richtig! +10 Punkte', tryAgain: 'Nochmal versuchen', gotIt: 'Verstanden', next: 'Weiter', backToTour: 'Zurück zur Reise',
    langSoon: 'Die Reise für diese Sprache wird vorbereitet. Bald verfügbar.', songsTitle: 'Lieder', songsSoon: 'Hymnen und Lieder kommen ganz bald!',
    quizDone: 'Thema geschafft!', cont: 'Weiter', questions: 'Fragen',
  },
  fr: {
    menuTour: 'Tour du monde', menuCartoon: 'Dessins animés', menuPark: 'Parc de jeux', menuSongs: 'Chansons', menuMe: 'Moi',
    subMeb: 'Thèmes du programme turc d’anglais ; les sujets de grammaire s’ouvrent dans l’ordre.',
    subCefr: 'Mêmes thèmes, avec les sujets de grammaire A1–B1 de cette langue.',
    themeQuiz: 'Quiz du thème', topicsDone: 'sujets terminés', rule: 'Règle', example: 'Exemple',
    correct: 'Bravo ! +10 points', tryAgain: 'Réessaie', gotIt: 'Compris', next: 'Suivant', backToTour: 'Retour au tour',
    langSoon: 'Le tour de cette langue est en préparation. Bientôt disponible.', songsTitle: 'Chansons', songsSoon: 'Les hymnes et les chansons arrivent très bientôt !',
    quizDone: 'Thème terminé !', cont: 'Continuer', questions: 'questions',
  },
  es: {
    menuTour: 'Vuelta al mundo', menuCartoon: 'Dibujos', menuPark: 'Parque de juegos', menuSongs: 'Canciones', menuMe: 'Yo',
    subMeb: 'Temas del programa turco de inglés; los temas de gramática se abren en orden.',
    subCefr: 'Los mismos temas, con la gramática A1–B1 de este idioma.',
    themeQuiz: 'Examen del tema', topicsDone: 'temas completados', rule: 'Regla', example: 'Ejemplo',
    correct: '¡Correcto! +10 puntos', tryAgain: 'Inténtalo de nuevo', gotIt: 'Entendido', next: 'Siguiente', backToTour: 'Volver al recorrido',
    langSoon: 'El recorrido de este idioma se está preparando. Muy pronto.', songsTitle: 'Canciones', songsSoon: '¡Los himnos y canciones llegan muy pronto!',
    quizDone: '¡Tema completado!', cont: 'Continuar', questions: 'preguntas',
  },
  it: {
    menuTour: 'Giro del mondo', menuCartoon: 'Cartoni', menuPark: 'Parco giochi', menuSongs: 'Canzoni', menuMe: 'Io',
    subMeb: 'Temi del programma turco di inglese; gli argomenti di grammatica si aprono in ordine.',
    subCefr: 'Stessi temi, con la grammatica A1–B1 di questa lingua.',
    themeQuiz: 'Quiz del tema', topicsDone: 'argomenti completati', rule: 'Regola', example: 'Esempio',
    correct: 'Giusto! +10 punti', tryAgain: 'Riprova', gotIt: 'Ho capito', next: 'Avanti', backToTour: 'Torna al giro',
    langSoon: 'Il giro di questa lingua è in preparazione. In arrivo.', songsTitle: 'Canzoni', songsSoon: 'Inni e canzoni arrivano presto!',
    quizDone: 'Tema completato!', cont: 'Continua', questions: 'domande',
  },
  ja: {
    menuTour: '世界一周', menuCartoon: 'アニメ', menuPark: 'あそび広場', menuSongs: 'うた', menuMe: 'ぼく・わたし',
    subMeb: 'トルコの英語カリキュラムのテーマです。文法は順番に開きます。',
    subCefr: '同じテーマで、この言語のA1〜B1文法を学びます。',
    themeQuiz: 'テーマテスト', topicsDone: 'レッスン完了', rule: 'ルール', example: 'れい',
    correct: 'せいかい！ +10ポイント', tryAgain: 'もういちど', gotIt: 'わかった', next: 'つぎへ', backToTour: 'ツアーにもどる',
    langSoon: 'この言語のツアーは準備中です。もうすぐ。', songsTitle: 'うた', songsSoon: 'イラーヒーとうたはもうすぐ！',
    quizDone: 'テーマ完了！', cont: 'つづける', questions: '問',
  },
  pt: {
    menuTour: 'Volta ao mundo', menuCartoon: 'Desenhos', menuPark: 'Parque de jogos', menuSongs: 'Músicas', menuMe: 'Eu',
    subMeb: 'Temas do currículo turco de inglês; os tópicos de gramática abrem em ordem.',
    subCefr: 'Os mesmos temas, com a gramática A1–B1 deste idioma.',
    themeQuiz: 'Quiz do tema', topicsDone: 'tópicos concluídos', rule: 'Regra', example: 'Exemplo',
    correct: 'Certo! +10 pontos', tryAgain: 'Tente de novo', gotIt: 'Entendi', next: 'Continuar', backToTour: 'Voltar ao percurso',
    langSoon: 'O percurso deste idioma está em preparação. Em breve.', songsTitle: 'Músicas', songsSoon: 'Hinos e músicas chegam em breve!',
    quizDone: 'Tema concluído!', cont: 'Continuar', questions: 'perguntas',
  },
  nl: {
    menuTour: 'Wereldreis', menuCartoon: 'Tekenfilms', menuPark: 'Speelpark', menuSongs: 'Liedjes', menuMe: 'Ik',
    subMeb: 'Thema’s uit het Turkse Engelse lesprogramma; de grammaticaonderwerpen openen op volgorde.',
    subCefr: 'Dezelfde thema’s, met de A1–B1-grammatica van deze taal.',
    themeQuiz: 'Themaquiz', topicsDone: 'onderwerpen klaar', rule: 'Regel', example: 'Voorbeeld',
    correct: 'Goed! +10 punten', tryAgain: 'Probeer opnieuw', gotIt: 'Begrepen', next: 'Volgende', backToTour: 'Terug naar de reis',
    langSoon: 'De reis voor deze taal wordt voorbereid. Binnenkort.', songsTitle: 'Liedjes', songsSoon: 'Hymnes en liedjes komen heel binnenkort!',
    quizDone: 'Thema klaar!', cont: 'Verder', questions: 'vragen',
  },
  ko: {
    menuTour: '세계 여행', menuCartoon: '만화', menuPark: '놀이터', menuSongs: '노래', menuMe: '나',
    subMeb: '튀르키예 영어 교육과정의 주제예요. 문법 주제가 순서대로 열려요.',
    subCefr: '같은 주제, 이 언어의 A1–B1 문법으로 열려요.',
    themeQuiz: '주제 퀴즈', topicsDone: '개 완료', rule: '규칙', example: '예문',
    correct: '정답! +10점', tryAgain: '다시 해 봐요', gotIt: '알겠어요', next: '다음', backToTour: '여행으로 돌아가기',
    langSoon: '이 언어의 여행을 준비 중이에요. 곧 만나요.', songsTitle: '노래', songsSoon: '찬가와 노래가 곧 와요!',
    quizDone: '주제 완료!', cont: '계속', questions: '문제',
  },
  zh: {
    menuTour: '环游世界', menuCartoon: '动画片', menuPark: '游戏乐园', menuSongs: '歌曲', menuMe: '我',
    subMeb: '土耳其英语课程的主题；语法按顺序解锁。',
    subCefr: '相同主题，用这门语言的 A1–B1 语法解锁。',
    themeQuiz: '主题测验', topicsDone: '个知识点完成', rule: '规则', example: '例句',
    correct: '答对了！+10 分', tryAgain: '再试一次', gotIt: '明白了', next: '下一步', backToTour: '返回旅程',
    langSoon: '这门语言的旅程正在准备中，敬请期待。', songsTitle: '歌曲', songsSoon: '赞歌和歌曲马上就来！',
    quizDone: '主题完成！', cont: '继续', questions: '题',
  },
};

export function kidTourT(locale: string): KidTourStrings {
  return T[locale as Locale] ?? T.en;
}
