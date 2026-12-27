// essayLandingStrings.ts — "Yazma Atölyesi" (essay dersleri) landing metinleri, 13 dil. 27 Aralık 2026.
// Not: ders içeriği şimdilik yalnızca ana dili Türkçe olup İngilizce öğrenenlere açık; `note` bunu söyler.
import type { Locale } from './i18n';

export interface EssayLandingStrings {
  badge: string;
  title: string;
  sub: string;
  /** Sırayla: giriş, bağlaç, karşı görüş, öneri, sonuç */
  blocks: [string, string, string, string, string];
  /** Sırayla: dersler, şablon + kalıp, kontrol + taslak */
  points: [{ t: string; d: string }, { t: string; d: string }, { t: string; d: string }];
  note: string;
  cta: string;
}

export const ESSAY_LANDING: Record<Locale, EssayLandingStrings> = {
  tr: {
    badge: 'Yeni · Yazma Atölyesi', title: 'IELTS ve TOEFL essay yazmayı adım adım öğren',
    sub: 'Kuralı oku, renkli örneği incele, sık yapılan hatayı gör, sonra hazır iskeletle kendin yaz.',
    blocks: ['Giriş', 'Bağlaç', 'Karşı görüş', 'Öneri', 'Sonuç'],
    points: [
      { t: '61 ders, 4 yazma yolu', d: 'Sınav essay’i, iş yazışması, akademik makale ve günlük yazı. Paragraftan sınava 5 aşamalı hazırlık yolu.' },
      { t: '26 şablon, 318 kalıp', d: 'IELTS, TOEFL, Cambridge, iş, akademik ve günlük yazılar için iskeletler; renklerine göre ayrılmış kalıp kütüphanesi.' },
      { t: 'Kendini kontrol et', d: 'Kelime sayısı, paragraf yapısı, bağlaçlar ve tekrarlar anında işaretlenir; taslakların saklanır.' },
    ],
    note: 'Dersler Türkçe anlatımlıdır ve İngilizce yazma içindir. Diğer diller yakında.',
    cta: 'Yazmaya başla',
  },
  en: {
    badge: 'New · Writing Workshop', title: 'Learn IELTS and TOEFL essay writing step by step',
    sub: 'Read the rule, study a colour-coded example, spot the common mistake, then write your own with a ready outline.',
    blocks: ['Introduction', 'Linker', 'Counter-argument', 'Recommendation', 'Conclusion'],
    points: [
      { t: '61 lessons, 4 writing paths', d: 'Exam essays, business writing, academic papers and everyday writing. A five-stage path takes you from paragraph to exam.' },
      { t: '26 templates, 318 phrases', d: 'Outlines for IELTS, TOEFL, Cambridge, business, academic and everyday texts, plus a phrase library sorted by colour.' },
      { t: 'Check yourself', d: 'Word count, paragraph structure, linkers and repetition are flagged instantly; your drafts are saved.' },
    ],
    note: 'Lessons are currently available to Turkish speakers learning English. Other languages are coming soon.',
    cta: 'Start writing',
  },
  de: {
    badge: 'Neu · Schreibwerkstatt', title: 'IELTS- und TOEFL-Essays Schritt für Schritt schreiben',
    sub: 'Regel lesen, farbig markiertes Beispiel ansehen, typischen Fehler erkennen und dann mit fertiger Gliederung selbst schreiben.',
    blocks: ['Einleitung', 'Überleitung', 'Gegenargument', 'Empfehlung', 'Schluss'],
    points: [
      { t: '61 Lektionen, 4 Schreibpfade', d: 'Prüfungsessays, Geschäftskorrespondenz, wissenschaftliche Texte und Alltagstexte. Fünf Stufen führen vom Absatz zur Prüfung.' },
      { t: '26 Vorlagen, 318 Wendungen', d: 'Gliederungen für IELTS, TOEFL, Cambridge, Beruf, Studium und Alltag sowie eine nach Farben sortierte Phrasensammlung.' },
      { t: 'Selbst prüfen', d: 'Wortzahl, Absatzaufbau, Konnektoren und Wiederholungen werden sofort markiert; Entwürfe werden gespeichert.' },
    ],
    note: 'Die Lektionen gibt es derzeit für Türkischsprachige, die Englisch lernen. Weitere Sprachen folgen bald.',
    cta: 'Jetzt schreiben',
  },
  fr: {
    badge: 'Nouveau · Atelier d’écriture', title: 'Apprends à rédiger les essays IELTS et TOEFL pas à pas',
    sub: 'Lis la règle, étudie un exemple en couleurs, repère l’erreur fréquente, puis écris avec un plan prêt à l’emploi.',
    blocks: ['Introduction', 'Connecteur', 'Contre-argument', 'Recommandation', 'Conclusion'],
    points: [
      { t: '61 leçons, 4 parcours', d: 'Essays d’examen, écrits professionnels, articles universitaires et textes du quotidien. Cinq étapes mènent du paragraphe à l’examen.' },
      { t: '26 modèles, 318 expressions', d: 'Des plans pour IELTS, TOEFL, Cambridge, le travail, l’université et le quotidien, avec des expressions classées par couleur.' },
      { t: 'Vérifie-toi', d: 'Nombre de mots, structure, connecteurs et répétitions signalés instantanément ; tes brouillons sont conservés.' },
    ],
    note: 'Les leçons sont pour l’instant réservées aux turcophones qui apprennent l’anglais. D’autres langues arrivent bientôt.',
    cta: 'Commencer à écrire',
  },
  es: {
    badge: 'Nuevo · Taller de escritura', title: 'Aprende a escribir essays de IELTS y TOEFL paso a paso',
    sub: 'Lee la regla, estudia un ejemplo por colores, detecta el error típico y escribe el tuyo con un esquema listo.',
    blocks: ['Introducción', 'Conector', 'Contraargumento', 'Recomendación', 'Conclusión'],
    points: [
      { t: '61 lecciones, 4 rutas', d: 'Essays de examen, redacción profesional, artículos académicos y textos cotidianos. Cinco etapas llevan del párrafo al examen.' },
      { t: '26 plantillas, 318 expresiones', d: 'Esquemas para IELTS, TOEFL, Cambridge, trabajo, universidad y vida diaria, con expresiones ordenadas por colores.' },
      { t: 'Revísate', d: 'Número de palabras, estructura, conectores y repeticiones se marcan al instante; tus borradores se guardan.' },
    ],
    note: 'Las lecciones están disponibles por ahora para hablantes de turco que aprenden inglés. Pronto habrá más idiomas.',
    cta: 'Empezar a escribir',
  },
  it: {
    badge: 'Novità · Laboratorio di scrittura', title: 'Impara a scrivere essay IELTS e TOEFL passo dopo passo',
    sub: 'Leggi la regola, studia un esempio a colori, riconosci l’errore tipico e poi scrivi con uno schema pronto.',
    blocks: ['Introduzione', 'Connettivo', 'Controargomento', 'Proposta', 'Conclusione'],
    points: [
      { t: '61 lezioni, 4 percorsi', d: 'Essay d’esame, scrittura professionale, articoli accademici e testi quotidiani. Cinque tappe portano dal paragrafo all’esame.' },
      { t: '26 modelli, 318 espressioni', d: 'Schemi per IELTS, TOEFL, Cambridge, lavoro, università e vita quotidiana, con espressioni divise per colori.' },
      { t: 'Controllati', d: 'Numero di parole, struttura, connettivi e ripetizioni segnalati subito; le bozze vengono salvate.' },
    ],
    note: 'Le lezioni sono per ora disponibili a chi parla turco e studia inglese. Altre lingue in arrivo.',
    cta: 'Inizia a scrivere',
  },
  pt: {
    badge: 'Novo · Oficina de escrita', title: 'Aprende a escrever essays de IELTS e TOEFL passo a passo',
    sub: 'Lê a regra, analisa um exemplo por cores, identifica o erro comum e escreve o teu com um esquema pronto.',
    blocks: ['Introdução', 'Conector', 'Contra-argumento', 'Recomendação', 'Conclusão'],
    points: [
      { t: '61 lições, 4 percursos', d: 'Essays de exame, escrita profissional, artigos académicos e textos do dia a dia. Cinco etapas levam do parágrafo ao exame.' },
      { t: '26 modelos, 318 expressões', d: 'Esquemas para IELTS, TOEFL, Cambridge, trabalho, universidade e dia a dia, com expressões organizadas por cores.' },
      { t: 'Verifica o teu texto', d: 'Número de palavras, estrutura, conectores e repetições assinalados de imediato; os rascunhos ficam guardados.' },
    ],
    note: 'As lições estão, para já, disponíveis para falantes de turco que aprendem inglês. Mais idiomas em breve.',
    cta: 'Começar a escrever',
  },
  nl: {
    badge: 'Nieuw · Schrijfatelier', title: 'Leer stap voor stap IELTS- en TOEFL-essays schrijven',
    sub: 'Lees de regel, bekijk een voorbeeld in kleur, herken de veelgemaakte fout en schrijf daarna zelf met een kant-en-klare opzet.',
    blocks: ['Inleiding', 'Verbindingswoord', 'Tegenargument', 'Aanbeveling', 'Conclusie'],
    points: [
      { t: '61 lessen, 4 schrijfroutes', d: 'Examenessays, zakelijk schrijven, academische teksten en alledaagse teksten. Vijf fasen brengen je van alinea tot examen.' },
      { t: '26 sjablonen, 318 zinsdelen', d: 'Opzetten voor IELTS, TOEFL, Cambridge, werk, studie en dagelijks leven, plus een op kleur gesorteerde zinnenbibliotheek.' },
      { t: 'Controleer jezelf', d: 'Woordenaantal, alinea-opbouw, verbindingswoorden en herhaling worden direct gemarkeerd; concepten blijven bewaard.' },
    ],
    note: 'De lessen zijn nu beschikbaar voor Turkstaligen die Engels leren. Andere talen volgen binnenkort.',
    cta: 'Begin met schrijven',
  },
  ru: {
    badge: 'Новое · Мастерская письма', title: 'Учись писать эссе IELTS и TOEFL шаг за шагом',
    sub: 'Прочитай правило, разбери пример с цветовой разметкой, найди типичную ошибку и напиши своё по готовому плану.',
    blocks: ['Вступление', 'Связка', 'Контраргумент', 'Рекомендация', 'Заключение'],
    points: [
      { t: '61 урок, 4 направления', d: 'Экзаменационные эссе, деловая переписка, академические статьи и повседневные тексты. Пять этапов — от абзаца до экзамена.' },
      { t: '26 шаблонов, 318 выражений', d: 'Планы для IELTS, TOEFL, Cambridge, деловых, академических и повседневных текстов и библиотека выражений по цветам.' },
      { t: 'Проверь себя', d: 'Число слов, структура, связки и повторы отмечаются сразу; черновики сохраняются.' },
    ],
    note: 'Пока уроки доступны носителям турецкого, изучающим английский. Другие языки появятся позже.',
    cta: 'Начать писать',
  },
  ar: {
    badge: 'جديد · ورشة الكتابة', title: 'تعلّم كتابة مقالات IELTS وTOEFL خطوة بخطوة',
    sub: 'اقرأ القاعدة، وادرس مثالاً ملوّناً، وتعرّف على الخطأ الشائع، ثم اكتب بنفسك باستخدام هيكل جاهز.',
    blocks: ['المقدمة', 'أداة الربط', 'الرأي المخالف', 'التوصية', 'الخاتمة'],
    points: [
      { t: '61 درساً و4 مسارات للكتابة', d: 'مقالات الامتحان والمراسلات المهنية والأبحاث الأكاديمية والكتابة اليومية، ومسار من 5 مراحل يقودك من الفقرة إلى الامتحان.' },
      { t: '26 قالباً و318 عبارة', d: 'هياكل لامتحانات IELTS وTOEFL وCambridge وللعمل والدراسة والحياة اليومية، ومكتبة عبارات مرتبة حسب اللون.' },
      { t: 'راجع كتابتك', d: 'يظهر فوراً عدد الكلمات وبنية الفقرات وأدوات الربط والتكرار، وتُحفظ مسوداتك.' },
    ],
    note: 'الدروس متاحة حالياً للناطقين بالتركية الذين يتعلمون الإنجليزية. لغات أخرى قريباً.',
    cta: 'ابدأ الكتابة',
  },
  ja: {
    badge: '新機能 · ライティング工房', title: 'IELTS・TOEFLのエッセイを一歩ずつ学ぶ',
    sub: 'ルールを読み、色分けされた例文を確認し、よくある間違いを知ってから、用意された構成で自分で書いてみましょう。',
    blocks: ['導入', 'つなぎ語', '反対意見', '提案', '結論'],
    points: [
      { t: '61レッスン、4つのコース', d: '試験エッセイ、ビジネス文書、学術論文、日常の文章。段落から試験まで5段階で進みます。' },
      { t: '26のテンプレートと318の表現', d: 'IELTS・TOEFL・Cambridge、仕事、学術、日常向けの構成と、色で分類した表現集。' },
      { t: 'セルフチェック', d: '語数、段落構成、つなぎ語、繰り返しをすぐに指摘。下書きは保存されます。' },
    ],
    note: '現在のレッスンは、英語を学ぶトルコ語話者向けです。ほかの言語は近日公開予定です。',
    cta: '書き始める',
  },
  ko: {
    badge: '신규 · 글쓰기 공방', title: 'IELTS·TOEFL 에세이를 단계별로 배우기',
    sub: '규칙을 읽고 색으로 구분된 예문을 살핀 뒤 흔한 실수를 확인하고, 준비된 개요로 직접 써 보세요.',
    blocks: ['도입', '연결어', '반론', '제안', '결론'],
    points: [
      { t: '레슨 61개, 글쓰기 코스 4개', d: '시험 에세이, 업무 글쓰기, 학술 논문, 일상 글쓰기. 단락에서 시험까지 5단계로 진행합니다.' },
      { t: '템플릿 26개, 표현 318개', d: 'IELTS, TOEFL, Cambridge, 업무, 학술, 일상 글의 개요와 색상별로 정리한 표현 모음.' },
      { t: '스스로 점검', d: '단어 수, 단락 구조, 연결어, 반복을 바로 표시하며 초안은 저장됩니다.' },
    ],
    note: '현재 레슨은 영어를 배우는 튀르키예어 사용자에게 제공됩니다. 다른 언어는 곧 추가됩니다.',
    cta: '글쓰기 시작',
  },
  zh: {
    badge: '全新 · 写作工坊', title: '一步步学写 IELTS 和 TOEFL 作文',
    sub: '阅读规则，研究彩色标注的范例，认清常见错误，然后按现成提纲自己动笔。',
    blocks: ['引言', '衔接语', '反方观点', '建议', '结论'],
    points: [
      { t: '61 节课，4 条写作路径', d: '考试作文、商务写作、学术论文和日常写作。从段落到考试分 5 个阶段。' },
      { t: '26 个模板，318 条句型', d: '适用于 IELTS、TOEFL、Cambridge 以及商务、学术和日常写作的提纲，并有按颜色分类的句型库。' },
      { t: '自我检查', d: '字数、段落结构、衔接语和重复用词即时标出；草稿会保存。' },
    ],
    note: '课程目前面向学习英语的土耳其语用户开放，其他语言即将推出。',
    cta: '开始写作',
  },
};
