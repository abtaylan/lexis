// essayPath.ts — Hazırlık Yazma Yolu: aşama sırası ve arayüz metinleri (13 dil).
// BU DOSYA web ve mobilde BİREBİR AYNIDIR: web/src/lib/essayPath.ts <-> mobile/src/lib/essayPath.ts

export interface PathStrings { path: string; how: string; next: string; start: string; cont: string; at: string; tools: string; others: string; t1: string; d1: string; t2: string; d2: string; t3: string; d3: string; t4: string; d4: string; t5: string; d5: string; }

export const STAGES = [
  { key: 'paragraph', title: 't1', desc: 'd1', color: '#E0A21B', slugs: ["prep-sentences", "prep-punctuation", "prep-topic-sentence", "prep-supporting", "prep-unity", "prep-concluding"] },
  { key: 'structure', title: 't2', desc: 'd2', color: '#4C9BE8', slugs: ["prep-paragraph-to-essay", "prep-outline", "thesis-statement", "introduction-paragraph", "peel-paragraph", "conclusion-paragraph"] },
  { key: 'types', title: 't3', desc: 'd3', color: '#3DAE6B', slugs: ["prep-opinion", "prep-advantages", "prep-cause-effect", "prep-problem-solution", "prep-compare", "prep-classification", "prep-process"] },
  { key: 'argument', title: 't4', desc: 'd4', color: '#7B5CFA', slugs: ["exam-enter-the-debate", "exam-agree-disagree", "counter-argument", "exam-whose-voice", "academic-summary", "academic-paraphrase", "academic-quote-sandwich", "linking-and-coherence", "exam-why-it-matters"] },
  { key: 'exam', title: 't5', desc: 'd5', color: '#E8647A', slugs: ["exam-overview", "understand-the-question", "plan-in-five-minutes", "vocabulary-and-tone", "grammar-range", "exam-specific-tasks"] },
] as const;

const S: Record<string, PathStrings> = {
  tr: {"path": "Hazırlık Yazma Yolu", "how": "Sırayla ilerle: dersi oku, alıştırmayı çöz, yazını yaz ve kontrol et.", "next": "Sıradaki dersin", "start": "Derse başla", "cont": "Devam et", "at": "Aşama {s} · Ders {n}/{m}", "tools": "Araçlar", "others": "Diğer yazma alanları", "t1": "Paragraf", "d1": "Sağlam cümle ve sağlam paragraf", "t2": "Essay iskeleti", "d2": "Thesis, giriş, gelişme, sonuç", "t3": "Essay türleri", "d3": "Sınavda çıkan türler, model metinlerle", "t4": "Argümanı güçlendir", "d4": "İtiraz, alıntı, özet ve bağlama", "t5": "Sınava hazırlan", "d5": "Soru analizi, plan, süre ve doğruluk"},
  en: {"path": "Prep Writing Path", "how": "Go in order: read the lesson, do the practice, write and check your text.", "next": "Your next lesson", "start": "Start lesson", "cont": "Continue", "at": "Stage {s} · Lesson {n}/{m}", "tools": "Tools", "others": "Other writing areas", "t1": "Paragraph", "d1": "Solid sentences and paragraphs", "t2": "Essay structure", "d2": "Thesis, introduction, body, conclusion", "t3": "Essay types", "d3": "Exam essay types with model texts", "t4": "Strengthen your argument", "d4": "Objections, quoting, summary and linking", "t5": "Exam practice", "d5": "Question analysis, planning, timing and accuracy"},
  ar: {"path": "مسار الكتابة التحضيري", "how": "تقدّم بالترتيب: اقرأ الدرس، حلّ التمرين، اكتب نصك وراجعه.", "next": "درسك التالي", "start": "ابدأ الدرس", "cont": "تابع", "at": "المرحلة {s} · الدرس {n}/{m}", "tools": "الأدوات", "others": "مجالات كتابة أخرى", "t1": "الفقرة", "d1": "جملة سليمة وفقرة متماسكة", "t2": "هيكل المقال", "d2": "الأطروحة والمقدمة والعرض والخاتمة", "t3": "أنواع المقالات", "d3": "أنواع الامتحان مع نصوص نموذجية", "t4": "قوِّ حجتك", "d4": "الاعتراض والاقتباس والتلخيص والربط", "t5": "الاستعداد للامتحان", "d5": "تحليل السؤال والتخطيط والوقت والدقة"},
  ru: {"path": "Путь письма для подготовки", "how": "Идите по порядку: прочитайте урок, выполните упражнения, напишите и проверьте текст.", "next": "Следующий урок", "start": "Начать урок", "cont": "Продолжить", "at": "Этап {s} · Урок {n}/{m}", "tools": "Инструменты", "others": "Другие виды письма", "t1": "Абзац", "d1": "Грамотные предложения и абзацы", "t2": "Структура эссе", "d2": "Тезис, введение, основная часть, вывод", "t3": "Типы эссе", "d3": "Экзаменационные типы с образцами", "t4": "Усильте аргумент", "d4": "Возражения, цитаты, пересказ и связки", "t5": "Подготовка к экзамену", "d5": "Разбор вопроса, план, время и точность"},
  de: {"path": "Schreibweg zur Vorbereitung", "how": "Der Reihe nach: Lektion lesen, üben, Text schreiben und prüfen.", "next": "Deine nächste Lektion", "start": "Lektion starten", "cont": "Weiter", "at": "Stufe {s} · Lektion {n}/{m}", "tools": "Werkzeuge", "others": "Weitere Schreibbereiche", "t1": "Absatz", "d1": "Saubere Sätze und Absätze", "t2": "Essay-Aufbau", "d2": "These, Einleitung, Hauptteil, Schluss", "t3": "Essay-Typen", "d3": "Prüfungstypen mit Mustertexten", "t4": "Argument stärken", "d4": "Einwände, Zitate, Zusammenfassung, Verknüpfung", "t5": "Prüfungsvorbereitung", "d5": "Frage analysieren, planen, Zeit und Korrektheit"},
  fr: {"path": "Parcours d'écriture préparatoire", "how": "Avancez dans l'ordre : lisez la leçon, faites les exercices, rédigez et vérifiez.", "next": "Votre prochaine leçon", "start": "Commencer", "cont": "Continuer", "at": "Étape {s} · Leçon {n}/{m}", "tools": "Outils", "others": "Autres domaines d'écriture", "t1": "Paragraphe", "d1": "Phrases et paragraphes solides", "t2": "Structure de l'essai", "d2": "Thèse, introduction, développement, conclusion", "t3": "Types d'essais", "d3": "Types d'examen avec modèles", "t4": "Renforcer l'argument", "d4": "Objections, citations, résumé et liaisons", "t5": "Préparer l'examen", "d5": "Analyse du sujet, plan, temps et précision"},
  es: {"path": "Ruta de escritura preparatoria", "how": "Avanza en orden: lee la lección, practica, escribe y revisa tu texto.", "next": "Tu próxima lección", "start": "Empezar lección", "cont": "Continuar", "at": "Etapa {s} · Lección {n}/{m}", "tools": "Herramientas", "others": "Otras áreas de escritura", "t1": "Párrafo", "d1": "Oraciones y párrafos sólidos", "t2": "Estructura del ensayo", "d2": "Tesis, introducción, desarrollo, conclusión", "t3": "Tipos de ensayo", "d3": "Tipos de examen con modelos", "t4": "Refuerza tu argumento", "d4": "Objeciones, citas, resumen y conectores", "t5": "Prepara el examen", "d5": "Análisis de la pregunta, plan, tiempo y precisión"},
  it: {"path": "Percorso di scrittura preparatorio", "how": "Procedi in ordine: leggi la lezione, esercitati, scrivi e controlla il testo.", "next": "La tua prossima lezione", "start": "Inizia la lezione", "cont": "Continua", "at": "Fase {s} · Lezione {n}/{m}", "tools": "Strumenti", "others": "Altre aree di scrittura", "t1": "Paragrafo", "d1": "Frasi e paragrafi solidi", "t2": "Struttura del saggio", "d2": "Tesi, introduzione, sviluppo, conclusione", "t3": "Tipi di saggio", "d3": "Tipi d'esame con modelli", "t4": "Rafforza l'argomentazione", "d4": "Obiezioni, citazioni, sintesi e connettivi", "t5": "Preparati all'esame", "d5": "Analisi della traccia, piano, tempo e correttezza"},
  ja: {"path": "準備課程ライティングコース", "how": "順番に進みましょう：レッスンを読み、練習し、書いて確認します。", "next": "次のレッスン", "start": "レッスンを始める", "cont": "続ける", "at": "ステージ{s} · レッスン{n}/{m}", "tools": "ツール", "others": "その他のライティング", "t1": "段落", "d1": "正しい文としっかりした段落", "t2": "エッセイの構成", "d2": "主題文・序論・本論・結論", "t3": "エッセイの種類", "d3": "試験で出る形式と模範文", "t4": "議論を強くする", "d4": "反論・引用・要約・つなぎ", "t5": "試験対策", "d5": "設問分析・構成・時間・正確さ"},
  pt: {"path": "Trilha de escrita preparatória", "how": "Siga a ordem: leia a lição, pratique, escreva e revise o texto.", "next": "Sua próxima lição", "start": "Começar lição", "cont": "Continuar", "at": "Etapa {s} · Lição {n}/{m}", "tools": "Ferramentas", "others": "Outras áreas de escrita", "t1": "Parágrafo", "d1": "Frases e parágrafos sólidos", "t2": "Estrutura da redação", "d2": "Tese, introdução, desenvolvimento, conclusão", "t3": "Tipos de redação", "d3": "Tipos de prova com modelos", "t4": "Fortaleça o argumento", "d4": "Objeções, citações, resumo e conectivos", "t5": "Prepare-se para a prova", "d5": "Análise da questão, plano, tempo e correção"},
  nl: {"path": "Voorbereidend schrijfpad", "how": "Werk op volgorde: lees de les, oefen, schrijf en controleer je tekst.", "next": "Je volgende les", "start": "Les starten", "cont": "Doorgaan", "at": "Fase {s} · Les {n}/{m}", "tools": "Hulpmiddelen", "others": "Andere schrijfgebieden", "t1": "Alinea", "d1": "Goede zinnen en alinea's", "t2": "Opbouw van een essay", "d2": "Stelling, inleiding, kern, slot", "t3": "Essaytypen", "d3": "Examentypen met voorbeeldteksten", "t4": "Versterk je betoog", "d4": "Tegenargumenten, citaten, samenvatten en verbinden", "t5": "Examentraining", "d5": "Vraaganalyse, plan, tijd en nauwkeurigheid"},
  ko: {"path": "준비과정 글쓰기 로드맵", "how": "순서대로 진행하세요: 수업을 읽고, 연습하고, 글을 쓰고 점검하세요.", "next": "다음 수업", "start": "수업 시작", "cont": "계속하기", "at": "{s}단계 · {n}/{m}과", "tools": "도구", "others": "기타 글쓰기 영역", "t1": "문단", "d1": "탄탄한 문장과 문단", "t2": "에세이 구조", "d2": "주제문, 서론, 본론, 결론", "t3": "에세이 유형", "d3": "모범 글이 있는 시험 유형", "t4": "논증 강화", "d4": "반론, 인용, 요약, 연결", "t5": "시험 대비", "d5": "문제 분석, 개요, 시간, 정확성"},
  zh: {"path": "预科写作路线", "how": "按顺序学习：读课文、做练习、写作并检查。", "next": "你的下一课", "start": "开始学习", "cont": "继续", "at": "第{s}阶段 · 第{n}/{m}课", "tools": "工具", "others": "其他写作领域", "t1": "段落", "d1": "写好句子和段落", "t2": "文章结构", "d2": "论点、引言、主体、结论", "t3": "文章类型", "d3": "考试常见类型及范文", "t4": "强化论证", "d4": "反驳、引用、概括与衔接", "t5": "备考", "d5": "审题、提纲、时间与准确性"},
};

export const pathT = (locale: string): PathStrings => S[locale] ?? S.en;

/** Dersin yoldaki yeri; yolda değilse null. */
export function pathPosition(slug: string) {
  for (let s = 0; s < STAGES.length; s++) {
    const n = (STAGES[s].slugs as readonly string[]).indexOf(slug);
    if (n >= 0) return { s: s + 1, n: n + 1, m: STAGES[s].slugs.length };
  }
  return null;
}

export function pathNext(slug: string): string | null {
  const all: string[] = STAGES.flatMap((x) => [...x.slugs]);
  const i = all.indexOf(slug);
  return i >= 0 ? (all[i + 1] ?? null) : null;
}

/** Önce yarım kalan ders, yoksa yoldaki ilk bitmemiş ders. */
export function pathResume<T extends { slug: string; step: number; completed: boolean }>(lessons: T[]): T | undefined {
  const by = new Map(lessons.map((l) => [l.slug, l]));
  const ordered = STAGES.flatMap((x) => x.slugs.map((s) => by.get(s))).filter((l): l is T => !!l);
  return ordered.find((l) => !l.completed && l.step > 1) ?? ordered.find((l) => !l.completed);
}

// Yeni tema ve ayrıntılı ders etiketleri (13 dil).
export type ExtraStrings = Record<'lesson' | 'lessons' | 'stages' | 'done' | 'doing' | 'fresh' | 'open' | 'practice' | 'level' | 'vocab' | 'checklist' | 'moreTasks' | 'model', string>;
const EXTRA: Record<string, ExtraStrings> = {
  tr: { lesson: 'Ders', lessons: 'Ders', stages: 'Aşama', done: 'Tamamlanan', doing: 'Devam eden', fresh: 'Yeni', open: 'Dersi aç', practice: 'Alıştırma', level: 'Seviye', vocab: 'Kelime ve kalıplar', checklist: 'Teslimden önce kontrol et', moreTasks: 'Ek yazma konuları', model: 'Model essay' },
  en: { lesson: 'Lesson', lessons: 'Lessons', stages: 'Stages', done: 'Completed', doing: 'In progress', fresh: 'New', open: 'Open lesson', practice: 'Practice', level: 'Level', vocab: 'Words and phrases', checklist: 'Check before you submit', moreTasks: 'More writing topics', model: 'Model essay' },
  ar: { lesson: 'درس', lessons: 'الدروس', stages: 'المراحل', done: 'مكتملة', doing: 'قيد التقدم', fresh: 'جديد', open: 'افتح الدرس', practice: 'تمارين', level: 'المستوى', vocab: 'كلمات وعبارات', checklist: 'تحقق قبل التسليم', moreTasks: 'مواضيع كتابة إضافية', model: 'مقال نموذجي' },
  ru: { lesson: 'Урок', lessons: 'Уроки', stages: 'Этапы', done: 'Пройдено', doing: 'В процессе', fresh: 'Новый', open: 'Открыть урок', practice: 'Практика', level: 'Уровень', vocab: 'Слова и выражения', checklist: 'Проверьте перед сдачей', moreTasks: 'Ещё темы для письма', model: 'Образец эссе' },
  de: { lesson: 'Lektion', lessons: 'Lektionen', stages: 'Stufen', done: 'Abgeschlossen', doing: 'In Arbeit', fresh: 'Neu', open: 'Lektion öffnen', practice: 'Übungen', level: 'Niveau', vocab: 'Wörter und Wendungen', checklist: 'Vor der Abgabe prüfen', moreTasks: 'Weitere Schreibthemen', model: 'Musteraufsatz' },
  fr: { lesson: 'Leçon', lessons: 'Leçons', stages: 'Étapes', done: 'Terminées', doing: 'En cours', fresh: 'Nouveau', open: 'Ouvrir la leçon', practice: 'Exercices', level: 'Niveau', vocab: 'Mots et expressions', checklist: 'À vérifier avant de rendre', moreTasks: 'Autres sujets d’écriture', model: 'Rédaction modèle' },
  es: { lesson: 'Lección', lessons: 'Lecciones', stages: 'Etapas', done: 'Completadas', doing: 'En curso', fresh: 'Nuevo', open: 'Abrir lección', practice: 'Ejercicios', level: 'Nivel', vocab: 'Palabras y expresiones', checklist: 'Revisa antes de entregar', moreTasks: 'Más temas de redacción', model: 'Ensayo modelo' },
  it: { lesson: 'Lezione', lessons: 'Lezioni', stages: 'Tappe', done: 'Completate', doing: 'In corso', fresh: 'Nuovo', open: 'Apri la lezione', practice: 'Esercizi', level: 'Livello', vocab: 'Parole ed espressioni', checklist: 'Controlla prima di consegnare', moreTasks: 'Altri temi di scrittura', model: 'Saggio modello' },
  ja: { lesson: 'レッスン', lessons: 'レッスン', stages: 'ステージ', done: '完了', doing: '学習中', fresh: '新規', open: 'レッスンを開く', practice: '練習', level: 'レベル', vocab: '語彙と表現', checklist: '提出前の確認', moreTasks: '追加の作文テーマ', model: '模範エッセイ' },
  pt: { lesson: 'Lição', lessons: 'Lições', stages: 'Etapas', done: 'Concluídas', doing: 'Em andamento', fresh: 'Novo', open: 'Abrir lição', practice: 'Exercícios', level: 'Nível', vocab: 'Palavras e expressões', checklist: 'Verifique antes de entregar', moreTasks: 'Mais temas de redação', model: 'Redação modelo' },
  nl: { lesson: 'Les', lessons: 'Lessen', stages: 'Fases', done: 'Voltooid', doing: 'Bezig', fresh: 'Nieuw', open: 'Les openen', practice: 'Oefenen', level: 'Niveau', vocab: 'Woorden en uitdrukkingen', checklist: 'Controleer voor het inleveren', moreTasks: 'Meer schrijfonderwerpen', model: 'Voorbeeldessay' },
  ko: { lesson: '수업', lessons: '수업', stages: '단계', done: '완료', doing: '진행 중', fresh: '새 항목', open: '수업 열기', practice: '연습', level: '수준', vocab: '단어와 표현', checklist: '제출 전 확인', moreTasks: '추가 글쓰기 주제', model: '모범 에세이' },
  zh: { lesson: '课程', lessons: '课程', stages: '阶段', done: '已完成', doing: '进行中', fresh: '新', open: '打开课程', practice: '练习', level: '级别', vocab: '词汇与表达', checklist: '提交前检查', moreTasks: '更多写作题目', model: '范文' },
};
export const extraT = (locale: string): ExtraStrings => EXTRA[locale] ?? EXTRA.en;

// Ders bölümleri: her konu, kelime listesi, model metin, alıştırma grubu ve yazı görevi ayrı bölümdür.
export type UnitKind = 'topic' | 'vocab' | 'example' | 'model' | 'mistakes' | 'practice' | 'task';
export interface LessonUnit { kind: UnitKind; i: number; }
export const PRACTICE_SIZE = 8;

export function lessonUnits(s: { rule?: unknown; sections?: unknown[]; vocab?: unknown[]; example?: unknown; models?: unknown[]; mistake?: unknown; mistakes?: unknown[]; exercises?: unknown[] }, hasTask: boolean): LessonUnit[] {
  const out: LessonUnit[] = [];
  const add = (kind: UnitKind, n: number) => { for (let i = 0; i < n; i++) out.push({ kind, i }); };
  add('topic', (s.rule ? 1 : 0) + (s.sections?.length ?? 0));
  add('vocab', s.vocab?.length ? 1 : 0);
  add('example', s.example ? 1 : 0);
  add('model', s.models?.length ?? 0);
  add('mistakes', s.mistake || s.mistakes?.length ? 1 : 0);
  add('practice', Math.ceil((s.exercises?.length ?? 0) / PRACTICE_SIZE));
  add('task', hasTask ? 1 : 0);
  return out;
}

export type PartStrings = Record<'part' | 'parts' | 'contents' | 'prev', string>;
const PARTS: Record<string, PartStrings> = {
  tr: { part: 'Bölüm', parts: 'Bölüm', contents: 'İçindekiler', prev: 'Önceki' },
  en: { part: 'Part', parts: 'Parts', contents: 'Contents', prev: 'Previous' },
  ar: { part: 'القسم', parts: 'الأقسام', contents: 'المحتويات', prev: 'السابق' },
  ru: { part: 'Раздел', parts: 'Разделы', contents: 'Содержание', prev: 'Назад' },
  de: { part: 'Teil', parts: 'Teile', contents: 'Inhalt', prev: 'Vorheriger' },
  fr: { part: 'Partie', parts: 'Parties', contents: 'Sommaire', prev: 'Précédent' },
  es: { part: 'Parte', parts: 'Partes', contents: 'Contenido', prev: 'Anterior' },
  it: { part: 'Parte', parts: 'Parti', contents: 'Indice', prev: 'Precedente' },
  ja: { part: 'セクション', parts: 'セクション', contents: '目次', prev: '前へ' },
  pt: { part: 'Parte', parts: 'Partes', contents: 'Conteúdo', prev: 'Anterior' },
  nl: { part: 'Onderdeel', parts: 'Onderdelen', contents: 'Inhoud', prev: 'Vorige' },
  ko: { part: '부분', parts: '부분', contents: '목차', prev: '이전' },
  zh: { part: '部分', parts: '部分', contents: '目录', prev: '上一步' },
};
export const partT = (locale: string): PartStrings => PARTS[locale] ?? PARTS.en;
