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
      { t: 'Sınav essay yolu', d: '12 ders: soruyu anlama, tez cümlesi, paragraf kurma, karşı görüş ve sonuç.' },
      { t: '19 şablon, 150 kalıp', d: 'IELTS, TOEFL, Cambridge ve daha fazlası için iskeletler; renklerine göre ayrılmış kalıp kütüphanesi.' },
      { t: 'Kendini kontrol et', d: 'Kelime sayısı, paragraf yapısı, bağlaçlar ve tekrarlar anında işaretlenir; taslakların saklanır.' },
    ],
    note: 'Dersler Türkçe anlatımlıdır ve İngilizce yazma içindir. İş, akademik ve günlük yazma dersleri yakında.',
    cta: 'Yazmaya başla',
  },
  en: {
    badge: 'New · Writing Workshop', title: 'Learn IELTS and TOEFL essay writing step by step',
    sub: 'Read the rule, study a colour-coded example, spot the common mistake, then write your own with a ready outline.',
    blocks: ['Introduction', 'Linker', 'Counter-argument', 'Recommendation', 'Conclusion'],
    points: [
      { t: 'Exam essay path', d: '12 lessons: reading the task, thesis statements, building paragraphs, counter-arguments and conclusions.' },
      { t: '19 templates, 150 phrases', d: 'Outlines for IELTS, TOEFL, Cambridge and more, plus a phrase library sorted by colour.' },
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
      { t: 'Prüfungs-Essay-Pfad', d: '12 Lektionen: Aufgabe verstehen, These, Absätze, Gegenargumente und Schluss.' },
      { t: '19 Vorlagen, 150 Wendungen', d: 'Gliederungen für IELTS, TOEFL, Cambridge und mehr sowie eine nach Farben sortierte Phrasensammlung.' },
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
      { t: 'Parcours essay d’examen', d: '12 leçons : comprendre le sujet, la thèse, les paragraphes, le contre-argument et la conclusion.' },
      { t: '19 modèles, 150 expressions', d: 'Des plans pour IELTS, TOEFL, Cambridge et plus, avec une bibliothèque d’expressions classées par couleur.' },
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
      { t: 'Ruta de essay de examen', d: '12 lecciones: entender el enunciado, la tesis, los párrafos, el contraargumento y la conclusión.' },
      { t: '19 plantillas, 150 expresiones', d: 'Esquemas para IELTS, TOEFL, Cambridge y más, con una biblioteca de expresiones ordenada por colores.' },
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
      { t: 'Percorso essay d’esame', d: '12 lezioni: capire la traccia, la tesi, i paragrafi, il controargomento e la conclusione.' },
      { t: '19 modelli, 150 espressioni', d: 'Schemi per IELTS, TOEFL, Cambridge e altro, con una raccolta di espressioni divisa per colori.' },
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
      { t: 'Percurso de essay de exame', d: '12 lições: compreender o enunciado, a tese, os parágrafos, o contra-argumento e a conclusão.' },
      { t: '19 modelos, 150 expressões', d: 'Esquemas para IELTS, TOEFL, Cambridge e mais, com uma biblioteca de expressões organizada por cores.' },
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
      { t: 'Examen-essayroute', d: '12 lessen: de opdracht begrijpen, de stelling, alinea’s, tegenargumenten en de conclusie.' },
      { t: '19 sjablonen, 150 zinsdelen', d: 'Opzetten voor IELTS, TOEFL, Cambridge en meer, plus een op kleur gesorteerde zinnenbibliotheek.' },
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
      { t: 'Путь экзаменационного эссе', d: '12 уроков: разбор задания, тезис, абзацы, контраргументы и заключение.' },
      { t: '19 шаблонов, 150 выражений', d: 'Планы для IELTS, TOEFL, Cambridge и не только, а также библиотека выражений по цветам.' },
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
      { t: 'مسار مقال الامتحان', d: '12 درساً: فهم السؤال، وجملة الأطروحة، وبناء الفقرات، والرأي المخالف، والخاتمة.' },
      { t: '19 قالباً و150 عبارة', d: 'هياكل لامتحانات IELTS وTOEFL وCambridge وغيرها، ومكتبة عبارات مرتبة حسب اللون.' },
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
      { t: '試験エッセイコース', d: '全12レッスン：設問の理解、主張文、段落構成、反対意見、結論。' },
      { t: '19のテンプレートと150の表現', d: 'IELTS・TOEFL・Cambridgeなどの構成と、色で分類した表現集。' },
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
      { t: '시험 에세이 코스', d: '12개 레슨: 문제 이해, 주제문, 단락 구성, 반론, 결론.' },
      { t: '템플릿 19개, 표현 150개', d: 'IELTS, TOEFL, Cambridge 등의 개요와 색상별로 정리한 표현 모음.' },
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
      { t: '考试作文路径', d: '12 节课：审题、论点句、段落展开、反方观点和结论。' },
      { t: '19 个模板，150 条句型', d: '适用于 IELTS、TOEFL、Cambridge 等的提纲，以及按颜色分类的句型库。' },
      { t: '自我检查', d: '字数、段落结构、衔接语和重复用词即时标出；草稿会保存。' },
    ],
    note: '课程目前面向学习英语的土耳其语用户开放，其他语言即将推出。',
    cta: '开始写作',
  },
};
