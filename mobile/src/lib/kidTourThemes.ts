// Dünya Turu tema adlarının 13 dilde karşılıkları (MEB temaları + CEFR temaları).
// Anahtar: tema İngilizce adının küçük harfli hâli. tr ve en kaynak veride (th.tr / th.en) bulunur.
const KEYS = [
  'school life', 'classroom life', 'personal life', 'family life', 'homes & houses & neighbourhoods', 'homes & houses & the neighbourhood',
  'life in the city & the world', 'life in the neighbourhood & city', 'life in the world', 'life in nature', 'life in the universe & future',
  'life in the world & culture', 'life in nature & global problems', 'school life & education', 'classroom life & learning',
  'personal life & well-being', 'family life & home', 'life in the neighbourhood & city & social life',
  'hello!', 'my family', 'food & drink', 'places & things', 'my day', 'now & soon', 'yesterday', 'describing', 'experiences', 'rules & advice',
  'wishes', 'connecting ideas',
  'in the news', 'my opinion', 'what if?', 'before and after', 'precision', 'making connections', 'emphasis', 'ideas and society',
  'shades of meaning', 'formal language', 'story craft', 'big ideas',
];

const NAMES: Record<string, string[]> = {
  ar: [
    'الحياة المدرسية', 'حياة الصف', 'حياتي الشخصية', 'حياة الأسرة', 'البيت والحي', 'البيت والحي', 'الحياة في المدينة والعالم', 'الحي والمدينة',
    'الحياة في العالم', 'الحياة في الطبيعة', 'الكون والمستقبل', 'العالم والثقافة', 'الطبيعة والمشكلات العالمية', 'المدرسة والتعليم', 'الصف والتعلّم',
    'الحياة الشخصية والعافية', 'الأسرة والبيت', 'الحي والمدينة والحياة الاجتماعية',
    'مرحباً!', 'عائلتي', 'الطعام والشراب', 'أماكن وأشياء', 'يومي', 'الآن وقريباً', 'أمس', 'أصف', 'تجارب', 'قواعد ونصائح', 'أمنيات', 'ربط الأفكار',
    'في الأخبار', 'رأيي', 'ماذا لو؟', 'قبل وبعد', 'الدقة', 'بناء الروابط', 'التأكيد', 'أفكار ومجتمع', 'درجات المعنى', 'اللغة الرسمية', 'فن الحكاية', 'أفكار كبيرة',
  ],
  ru: [
    'Школьная жизнь', 'Жизнь в классе', 'Личная жизнь', 'Семья', 'Дом и район', 'Дом и район', 'Жизнь в городе и мире', 'Район и город',
    'Жизнь в мире', 'Жизнь в природе', 'Вселенная и будущее', 'Мир и культура', 'Природа и глобальные проблемы', 'Школа и образование', 'Класс и учёба',
    'Личная жизнь и самочувствие', 'Семья и дом', 'Район, город и общество',
    'Привет!', 'Моя семья', 'Еда и напитки', 'Места и вещи', 'Мой день', 'Сейчас и скоро', 'Вчера', 'Описываю', 'Опыт', 'Правила и советы', 'Желания', 'Связываем мысли',
    'В новостях', 'Моё мнение', 'А что, если?', 'До и после', 'Точность', 'Устанавливаем связи', 'Акценты', 'Идеи и общество', 'Оттенки смысла', 'Официальная речь', 'Искусство рассказа', 'Большие идеи',
  ],
  de: [
    'Schulleben', 'Klassenzimmer', 'Persönliches Leben', 'Familienleben', 'Zuhause und Nachbarschaft', 'Zuhause und Nachbarschaft', 'Leben in Stadt und Welt',
    'Nachbarschaft und Stadt', 'Leben in der Welt', 'Leben in der Natur', 'Universum und Zukunft', 'Welt und Kultur', 'Natur und globale Probleme',
    'Schule und Bildung', 'Klassenzimmer und Lernen', 'Persönliches und Wohlbefinden', 'Familie und Zuhause', 'Nachbarschaft, Stadt und Gesellschaft',
    'Hallo!', 'Meine Familie', 'Essen und Trinken', 'Orte und Dinge', 'Mein Tag', 'Jetzt und bald', 'Gestern', 'Beschreiben', 'Erfahrungen', 'Regeln und Ratschläge', 'Wünsche', 'Ideen verbinden',
    'In den Nachrichten', 'Meine Meinung', 'Was wäre, wenn?', 'Davor und danach', 'Genauigkeit', 'Verbindungen herstellen', 'Betonung', 'Ideen und Gesellschaft', 'Bedeutungsnuancen', 'Formelle Sprache', 'Erzählkunst', 'Große Ideen',
  ],
  fr: [
    'La vie à l’école', 'La vie en classe', 'La vie personnelle', 'La vie de famille', 'La maison et le quartier', 'La maison et le quartier', 'La vie en ville et dans le monde',
    'Le quartier et la ville', 'La vie dans le monde', 'La vie dans la nature', 'L’univers et l’avenir', 'Le monde et la culture', 'La nature et les problèmes mondiaux',
    'L’école et l’éducation', 'La classe et l’apprentissage', 'La vie personnelle et le bien-être', 'La famille et la maison', 'Le quartier, la ville et la société',
    'Bonjour !', 'Ma famille', 'Manger et boire', 'Lieux et objets', 'Ma journée', 'Maintenant et bientôt', 'Hier', 'Je décris', 'Expériences', 'Règles et conseils', 'Souhaits', 'Relier les idées',
    'Dans l’actualité', 'Mon avis', 'Et si… ?', 'Avant et après', 'La précision', 'Créer des liens', 'L’insistance', 'Idées et société', 'Nuances de sens', 'Langage formel', 'L’art du récit', 'Grandes idées',
  ],
  es: [
    'La vida escolar', 'La vida en el aula', 'La vida personal', 'La vida familiar', 'La casa y el barrio', 'La casa y el barrio', 'La vida en la ciudad y el mundo',
    'El barrio y la ciudad', 'La vida en el mundo', 'La vida en la naturaleza', 'El universo y el futuro', 'El mundo y la cultura', 'La naturaleza y los problemas globales',
    'La escuela y la educación', 'El aula y el aprendizaje', 'La vida personal y el bienestar', 'La familia y el hogar', 'El barrio, la ciudad y la sociedad',
    '¡Hola!', 'Mi familia', 'Comida y bebida', 'Lugares y cosas', 'Mi día', 'Ahora y pronto', 'Ayer', 'Describo', 'Experiencias', 'Reglas y consejos', 'Deseos', 'Conectar ideas',
    'En las noticias', 'Mi opinión', '¿Y si…?', 'Antes y después', 'Precisión', 'Crear conexiones', 'Énfasis', 'Ideas y sociedad', 'Matices de significado', 'Lenguaje formal', 'El arte de contar', 'Grandes ideas',
  ],
  it: [
    'La vita a scuola', 'La vita in classe', 'La vita personale', 'La vita in famiglia', 'La casa e il quartiere', 'La casa e il quartiere', 'La vita in città e nel mondo',
    'Il quartiere e la città', 'La vita nel mondo', 'La vita nella natura', 'L’universo e il futuro', 'Il mondo e la cultura', 'La natura e i problemi globali',
    'La scuola e l’istruzione', 'La classe e l’apprendimento', 'La vita personale e il benessere', 'La famiglia e la casa', 'Il quartiere, la città e la società',
    'Ciao!', 'La mia famiglia', 'Cibo e bevande', 'Luoghi e cose', 'La mia giornata', 'Adesso e presto', 'Ieri', 'Descrivo', 'Esperienze', 'Regole e consigli', 'Desideri', 'Collegare le idee',
    'Nelle notizie', 'La mia opinione', 'E se…?', 'Prima e dopo', 'Precisione', 'Creare collegamenti', 'Enfasi', 'Idee e società', 'Sfumature di significato', 'Linguaggio formale', 'L’arte del racconto', 'Grandi idee',
  ],
  ja: [
    '学校生活', '教室での生活', '自分のこと', '家族の生活', '家と近所', '家と近所', '町と世界での生活', '近所と町', '世界での生活', '自然の中の生活', '宇宙と未来',
    '世界と文化', '自然と地球の問題', '学校と教育', '教室と学び', '自分のことと健康', '家族と家', '近所・町・社会',
    'こんにちは！', '私の家族', '食べ物と飲み物', '場所ともの', '私の一日', 'いまと近いうち', 'きのう', '説明する', '経験', 'ルールとアドバイス', '願い', 'アイデアをつなぐ',
    'ニュースで', '私の意見', 'もしも？', '前と後', '正確さ', 'つながりをつくる', '強調', 'アイデアと社会', '意味のニュアンス', 'あらたまった言葉', '物語の技', '大きなアイデア',
  ],
  pt: [
    'A vida escolar', 'A vida na sala de aula', 'A vida pessoal', 'A vida em família', 'A casa e o bairro', 'A casa e o bairro', 'A vida na cidade e no mundo',
    'O bairro e a cidade', 'A vida no mundo', 'A vida na natureza', 'O universo e o futuro', 'O mundo e a cultura', 'A natureza e os problemas globais',
    'A escola e a educação', 'A sala de aula e a aprendizagem', 'A vida pessoal e o bem-estar', 'A família e a casa', 'O bairro, a cidade e a sociedade',
    'Olá!', 'A minha família', 'Comida e bebida', 'Lugares e coisas', 'O meu dia', 'Agora e em breve', 'Ontem', 'Descrevo', 'Experiências', 'Regras e conselhos', 'Desejos', 'Ligar ideias',
    'Nas notícias', 'A minha opinião', 'E se…?', 'Antes e depois', 'Precisão', 'Criar ligações', 'Ênfase', 'Ideias e sociedade', 'Nuances de significado', 'Linguagem formal', 'A arte de contar', 'Grandes ideias',
  ],
  nl: [
    'Schoolleven', 'Leven in de klas', 'Persoonlijk leven', 'Gezinsleven', 'Thuis en de buurt', 'Thuis en de buurt', 'Leven in de stad en de wereld',
    'De buurt en de stad', 'Leven in de wereld', 'Leven in de natuur', 'Het heelal en de toekomst', 'De wereld en cultuur', 'Natuur en wereldproblemen',
    'School en onderwijs', 'De klas en leren', 'Persoonlijk leven en welzijn', 'Familie en thuis', 'Buurt, stad en samenleving',
    'Hallo!', 'Mijn familie', 'Eten en drinken', 'Plaatsen en dingen', 'Mijn dag', 'Nu en straks', 'Gisteren', 'Beschrijven', 'Ervaringen', 'Regels en adviezen', 'Wensen', 'Ideeën verbinden',
    'In het nieuws', 'Mijn mening', 'Wat als?', 'Voor en na', 'Precisie', 'Verbanden leggen', 'Nadruk', 'Ideeën en samenleving', 'Nuances in betekenis', 'Formele taal', 'De kunst van het vertellen', 'Grote ideeën',
  ],
  ko: [
    '학교생활', '교실 생활', '나의 생활', '가족 생활', '집과 동네', '집과 동네', '도시와 세계의 생활', '동네와 도시', '세계의 생활', '자연 속 생활', '우주와 미래',
    '세계와 문화', '자연과 지구의 문제', '학교와 교육', '교실과 배움', '나의 생활과 건강', '가족과 집', '동네, 도시, 사회',
    '안녕하세요!', '우리 가족', '음식과 음료', '장소와 물건', '나의 하루', '지금과 곧', '어제', '설명하기', '경험', '규칙과 조언', '소원', '생각 연결하기',
    '뉴스 속으로', '나의 의견', '만약에?', '전과 후', '정확성', '연결 짓기', '강조', '생각과 사회', '뜻의 미묘한 차이', '격식 있는 말', '이야기 솜씨', '큰 생각',
  ],
  zh: [
    '校园生活', '课堂生活', '个人生活', '家庭生活', '家和社区', '家和社区', '城市与世界的生活', '社区与城市', '世界中的生活', '大自然中的生活', '宇宙与未来',
    '世界与文化', '自然与全球问题', '学校与教育', '课堂与学习', '个人生活与健康', '家人与家', '社区、城市与社会',
    '你好！', '我的家人', '饮食', '地方和东西', '我的一天', '现在和不久以后', '昨天', '描述', '经历', '规则与建议', '愿望', '连接想法',
    '新闻里', '我的看法', '如果…会怎样？', '之前和之后', '准确', '建立联系', '强调', '想法与社会', '意思的细微差别', '正式用语', '讲故事的技巧', '大想法',
  ],
};

/** Tema adını arayüz diline göre verir. tr ve en kaynak veriden gelir; eksik çeviri İngilizceye düşer. */
export function themeName(th: { en: string; tr: string }, locale: string): string {
  if (locale === 'tr') return th.tr;
  if (locale === 'en') return th.en;
  const i = KEYS.indexOf(th.en.trim().toLowerCase());
  return (i >= 0 ? NAMES[locale]?.[i] : undefined) ?? th.en;
}

/** Tema kartındaki ikinci (küçük) satır: ana dilin dışındaki referans ad. */
export function themeSub(th: { en: string; tr: string }, locale: string): string {
  return locale === 'tr' ? th.en : locale === 'en' ? th.tr : th.en;
}
