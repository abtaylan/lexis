// lib/teachLandingStrings.ts — lexiswords.com/teach metinleri, 13 dil.
import type { Locale } from '@/lib/i18n';

interface TeachLandingStrings { title: string; sub: string; contact: string; login: string; how: string; price: string; features: string[][]; steps: string[] }

const S: Record<Locale, TeachLandingStrings> = {
  "tr": {
    "title": "Sınıfınızı Lexis’te yönetin",
    "sub": "Dershane, okul, kurs ve öğretmenler için: ödev verin, programı hazırlayın, ilerlemeyi görün.",
    "contact": "Kurumunuz için yazın",
    "login": "Öğretmen Girişi",
    "how": "Nasıl başlanır?",
    "price": "Fiyat, kurumunuzun ihtiyacına göre birlikte belirlenir.",
    "features": [
      [
        "Sınıf ve davet",
        "Sınıf açın; öğrenciler davet koduyla kendi Lexis hesabından katılır."
      ],
      [
        "Ödev",
        "Kelime seti, sınav çalışması, oyun, gramer, essay ve dijital kitap ödevi. Kelime seti testi otomatik puanlanır."
      ],
      [
        "Ders programı",
        "Haftalık programı düzenleyin; öğrenci kendi takviminde görür."
      ],
      [
        "Çalışma programı",
        "Sınav tarihine göre haftalık görevler belirleyin; kalan gün sayılır."
      ],
      [
        "Sınıf raporu",
        "Teslim, gecikme ve ortalama puan; CSV olarak indirilir."
      ],
      [
        "Onay ve gizlilik",
        "Öğrenci paylaşımı onaylar; çocuk modunda ebeveyn şifresi istenir."
      ]
    ],
    "steps": [
      "Bize yazın; kurumunuz için Teach açılsın.",
      "Sınıfınızı oluşturup davet bağlantısını paylaşın.",
      "İlk ödevi verin ve sonuçları izleyin."
    ]
  },
  "en": {
    "title": "Run your class on Lexis",
    "sub": "For tutoring centres, schools, courses and teachers: set homework, plan lessons, follow progress.",
    "contact": "Contact us for your institution",
    "login": "Teacher Login",
    "how": "How to start",
    "price": "Pricing is agreed with each institution according to its needs.",
    "features": [
      [
        "Classes and invites",
        "Create a class; students join with an invite code from their own Lexis account."
      ],
      [
        "Homework",
        "Word sets, exam practice, games, grammar, essay and digital book tasks. Word set quizzes are scored automatically."
      ],
      [
        "Timetable",
        "Arrange the weekly timetable; students see it in their calendar."
      ],
      [
        "Study plan",
        "Set weekly tasks towards an exam date, with a countdown."
      ],
      [
        "Class report",
        "Completion, late work and average score, downloadable as CSV."
      ],
      [
        "Consent and privacy",
        "Students agree to sharing; in kids mode a parent PIN is required."
      ]
    ],
    "steps": [
      "Write to us and we enable Teach for your institution.",
      "Create your class and share the invite link.",
      "Set the first assignment and follow the results."
    ]
  },
  "ar": {
    "title": "أدِر صفك على Lexis",
    "sub": "لمراكز الدروس والمدارس والدورات والمعلمين: كلّف بالواجبات، ونظّم البرنامج، وتابع التقدم.",
    "contact": "راسلنا من أجل مؤسستك",
    "login": "دخول المعلمين",
    "how": "كيف تبدأ؟",
    "price": "يُحدَّد السعر مع كل مؤسسة حسب احتياجها.",
    "features": [
      [
        "الصفوف والدعوات",
        "أنشئ صفاً؛ ينضم الطلاب برمز الدعوة من حساباتهم في Lexis."
      ],
      [
        "الواجبات",
        "مجموعات كلمات وتدريبات امتحان وألعاب وقواعد ومقالات وكتاب رقمي. يُصحَّح اختبار الكلمات تلقائياً."
      ],
      [
        "الجدول الدراسي",
        "رتّب الجدول الأسبوعي ليراه الطالب في تقويمه."
      ],
      [
        "خطة الدراسة",
        "حدّد مهام أسبوعية حتى موعد الامتحان مع العدّ التنازلي."
      ],
      [
        "تقرير الصف",
        "التسليم والتأخير ومتوسط الدرجات، مع تنزيل CSV."
      ],
      [
        "الموافقة والخصوصية",
        "يوافق الطالب على المشاركة؛ ويُطلب رمز الوالدين في وضع الأطفال."
      ]
    ],
    "steps": [
      "راسلنا لنفعّل Teach لمؤسستك.",
      "أنشئ صفك وشارك رابط الدعوة.",
      "أرسل أول واجب وتابع النتائج."
    ]
  },
  "ru": {
    "title": "Ведите свой класс в Lexis",
    "sub": "Для учебных центров, школ, курсов и преподавателей: задавайте, планируйте, следите за успехами.",
    "contact": "Напишите нам о вашей организации",
    "login": "Вход для учителей",
    "how": "Как начать",
    "price": "Стоимость согласуется с каждой организацией.",
    "features": [
      [
        "Классы и приглашения",
        "Создайте класс; ученики вступают по коду из своего аккаунта Lexis."
      ],
      [
        "Домашние задания",
        "Наборы слов, подготовка к экзаменам, игры, грамматика, эссе и цифровая книга. Тест по словам проверяется автоматически."
      ],
      [
        "Расписание",
        "Составьте недельное расписание — ученик увидит его в календаре."
      ],
      [
        "План подготовки",
        "Задачи по неделям до даты экзамена с обратным отсчётом."
      ],
      [
        "Отчёт по классу",
        "Сдачи, просрочки и средний балл, выгрузка в CSV."
      ],
      [
        "Согласие и приватность",
        "Ученик подтверждает передачу данных; в детском режиме нужен родительский PIN."
      ]
    ],
    "steps": [
      "Напишите нам, и мы включим Teach для вашей организации.",
      "Создайте класс и поделитесь ссылкой-приглашением.",
      "Дайте первое задание и следите за результатами."
    ]
  },
  "de": {
    "title": "Führe deine Klasse mit Lexis",
    "sub": "Für Nachhilfezentren, Schulen, Kurse und Lehrkräfte: Aufgaben geben, planen, Fortschritt verfolgen.",
    "contact": "Kontakt für deine Einrichtung",
    "login": "Lehrer-Login",
    "how": "So geht der Start",
    "price": "Der Preis wird mit jeder Einrichtung nach Bedarf vereinbart.",
    "features": [
      [
        "Klassen und Einladungen",
        "Klasse anlegen; Lernende treten mit einem Code über ihr Lexis-Konto bei."
      ],
      [
        "Hausaufgaben",
        "Wortsets, Prüfungstraining, Spiele, Grammatik, Essay und digitales Buch. Wortset-Tests werden automatisch bewertet."
      ],
      [
        "Stundenplan",
        "Wochenplan anlegen; er erscheint im Kalender der Lernenden."
      ],
      [
        "Lernplan",
        "Wochenaufgaben bis zum Prüfungstermin mit Countdown."
      ],
      [
        "Klassenbericht",
        "Abgaben, Verspätungen und Durchschnitt, als CSV ladbar."
      ],
      [
        "Zustimmung und Datenschutz",
        "Lernende stimmen der Freigabe zu; im Kindermodus ist die Eltern-PIN nötig."
      ]
    ],
    "steps": [
      "Schreib uns, wir aktivieren Teach für deine Einrichtung.",
      "Lege die Klasse an und teile den Einladungslink.",
      "Gib die erste Aufgabe und verfolge die Ergebnisse."
    ]
  },
  "fr": {
    "title": "Gérez votre classe avec Lexis",
    "sub": "Pour les centres de soutien, écoles, cours et enseignants : donnez des devoirs, planifiez, suivez les progrès.",
    "contact": "Écrivez-nous pour votre établissement",
    "login": "Espace enseignant",
    "how": "Comment commencer",
    "price": "Le tarif est convenu avec chaque établissement selon ses besoins.",
    "features": [
      [
        "Classes et invitations",
        "Créez une classe ; les élèves la rejoignent avec un code depuis leur compte Lexis."
      ],
      [
        "Devoirs",
        "Listes de mots, entraînement aux examens, jeux, grammaire, essay et livre numérique. Les quiz de mots sont notés automatiquement."
      ],
      [
        "Emploi du temps",
        "Organisez la semaine ; l’élève le voit dans son calendrier."
      ],
      [
        "Programme de révision",
        "Des tâches hebdomadaires jusqu’à la date de l’examen, avec compte à rebours."
      ],
      [
        "Rapport de classe",
        "Rendus, retards et moyenne, exportables en CSV."
      ],
      [
        "Accord et confidentialité",
        "L’élève accepte le partage ; en mode enfant, le code parental est demandé."
      ]
    ],
    "steps": [
      "Écrivez-nous et nous activons Teach pour votre établissement.",
      "Créez votre classe et partagez le lien d’invitation.",
      "Donnez le premier devoir et suivez les résultats."
    ]
  },
  "es": {
    "title": "Gestiona tu clase en Lexis",
    "sub": "Para academias, colegios, cursos y docentes: pon tareas, planifica y sigue el progreso.",
    "contact": "Escríbenos para tu centro",
    "login": "Acceso docentes",
    "how": "Cómo empezar",
    "price": "El precio se acuerda con cada centro según sus necesidades.",
    "features": [
      [
        "Clases e invitaciones",
        "Crea una clase; el alumnado se une con un código desde su cuenta de Lexis."
      ],
      [
        "Tareas",
        "Listas de palabras, práctica de exámenes, juegos, gramática, redacción y libro digital. Los tests de palabras se corrigen solos."
      ],
      [
        "Horario",
        "Organiza la semana; el alumno lo ve en su calendario."
      ],
      [
        "Plan de estudio",
        "Tareas semanales hasta la fecha del examen, con cuenta atrás."
      ],
      [
        "Informe de clase",
        "Entregas, retrasos y nota media, descargable en CSV."
      ],
      [
        "Consentimiento y privacidad",
        "El alumno acepta compartir; en modo infantil se pide el PIN parental."
      ]
    ],
    "steps": [
      "Escríbenos y activamos Teach para tu centro.",
      "Crea tu clase y comparte el enlace de invitación.",
      "Pon la primera tarea y sigue los resultados."
    ]
  },
  "it": {
    "title": "Gestisci la tua classe con Lexis",
    "sub": "Per centri studio, scuole, corsi e docenti: assegna compiti, pianifica, segui i progressi.",
    "contact": "Scrivici per la tua struttura",
    "login": "Accesso docenti",
    "how": "Come iniziare",
    "price": "Il prezzo si concorda con ogni struttura in base alle esigenze.",
    "features": [
      [
        "Classi e inviti",
        "Crea una classe; gli studenti entrano con un codice dal proprio account Lexis."
      ],
      [
        "Compiti",
        "Set di parole, preparazione esami, giochi, grammatica, essay e libro digitale. I quiz sulle parole si correggono da soli."
      ],
      [
        "Orario",
        "Organizza la settimana; lo studente la vede nel calendario."
      ],
      [
        "Piano di studio",
        "Attività settimanali fino alla data d’esame, con conto alla rovescia."
      ],
      [
        "Report di classe",
        "Consegne, ritardi e punteggio medio, scaricabili in CSV."
      ],
      [
        "Consenso e privacy",
        "Lo studente accetta la condivisione; in modalità bambini serve il PIN genitori."
      ]
    ],
    "steps": [
      "Scrivici e attiviamo Teach per la tua struttura.",
      "Crea la classe e condividi il link d’invito.",
      "Assegna il primo compito e segui i risultati."
    ]
  },
  "ja": {
    "title": "Lexisでクラスを運営",
    "sub": "塾・学校・講座・先生向け。宿題を出し、予定を組み、進み具合を確認できます。",
    "contact": "団体での利用を問い合わせる",
    "login": "先生ログイン",
    "how": "始め方",
    "price": "料金は団体ごとのご要望に合わせて相談して決めます。",
    "features": [
      [
        "クラスと招待",
        "クラスを作成。生徒は招待コードで自分のLexisアカウントから参加します。"
      ],
      [
        "宿題",
        "単語セット、試験対策、ゲーム、文法、エッセイ、デジタルブック。単語テストは自動採点です。"
      ],
      [
        "時間割",
        "週の時間割を作ると、生徒のカレンダーに表示されます。"
      ],
      [
        "学習計画",
        "試験日までの週ごとの課題と残り日数を表示します。"
      ],
      [
        "クラスレポート",
        "提出、遅れ、平均点を確認し、CSVで保存できます。"
      ],
      [
        "同意とプライバシー",
        "生徒は共有に同意して参加。こどもモードでは保護者用PINが必要です。"
      ]
    ],
    "steps": [
      "お問い合わせいただくとTeachを有効にします。",
      "クラスを作り、招待リンクを共有します。",
      "最初の宿題を出して結果を確認します。"
    ]
  },
  "pt": {
    "title": "Gerencie sua turma no Lexis",
    "sub": "Para cursinhos, escolas, cursos e professores: passe tarefas, planeje e acompanhe o progresso.",
    "contact": "Fale conosco sobre sua instituição",
    "login": "Acesso do professor",
    "how": "Como começar",
    "price": "O preço é combinado com cada instituição conforme a necessidade.",
    "features": [
      [
        "Turmas e convites",
        "Crie uma turma; os alunos entram com um código pela própria conta Lexis."
      ],
      [
        "Tarefas",
        "Listas de palavras, treino para exames, jogos, gramática, redação e livro digital. Os testes de palavras são corrigidos automaticamente."
      ],
      [
        "Horário",
        "Monte a semana; o aluno vê no calendário."
      ],
      [
        "Plano de estudos",
        "Tarefas semanais até a data do exame, com contagem regressiva."
      ],
      [
        "Relatório da turma",
        "Entregas, atrasos e média, com download em CSV."
      ],
      [
        "Consentimento e privacidade",
        "O aluno aceita compartilhar; no modo infantil é pedido o PIN dos pais."
      ]
    ],
    "steps": [
      "Fale conosco e ativamos o Teach para sua instituição.",
      "Crie a turma e compartilhe o link de convite.",
      "Passe a primeira tarefa e acompanhe os resultados."
    ]
  },
  "zh": {
    "title": "在 Lexis 管理你的班级",
    "sub": "适用于培训机构、学校、课程和教师：布置作业、安排课程、查看进度。",
    "contact": "联系我们开通机构账号",
    "login": "教师登录",
    "how": "如何开始",
    "price": "价格根据各机构需求协商确定。",
    "features": [
      [
        "班级与邀请",
        "创建班级；学生用邀请码以自己的 Lexis 账号加入。"
      ],
      [
        "作业",
        "词汇集、考试练习、游戏、语法、写作和电子书。词汇测验自动评分。"
      ],
      [
        "课程表",
        "安排每周课表，学生可在日历中查看。"
      ],
      [
        "学习计划",
        "按考试日期布置每周任务，并显示倒计时。"
      ],
      [
        "班级报告",
        "提交、逾期和平均分，可下载 CSV。"
      ],
      [
        "同意与隐私",
        "学生同意共享数据；儿童模式下需要家长密码。"
      ]
    ],
    "steps": [
      "联系我们，为你的机构开通 Teach。",
      "创建班级并分享邀请链接。",
      "布置第一份作业并查看结果。"
    ]
  },
  "ko": {
    "title": "Lexis에서 학급을 운영하세요",
    "sub": "학원, 학교, 강좌, 교사를 위해: 과제를 내고, 시간표를 짜고, 진도를 확인하세요.",
    "contact": "기관 도입 문의",
    "login": "교사 로그인",
    "how": "시작 방법",
    "price": "요금은 기관의 필요에 맞춰 협의해 정합니다.",
    "features": [
      [
        "학급과 초대",
        "학급을 만들면 학생은 초대 코드로 자신의 Lexis 계정에서 참여합니다."
      ],
      [
        "과제",
        "단어 세트, 시험 대비, 게임, 문법, 에세이, 디지털 북. 단어 시험은 자동 채점됩니다."
      ],
      [
        "시간표",
        "주간 시간표를 만들면 학생 달력에 표시됩니다."
      ],
      [
        "학습 계획",
        "시험일까지의 주간 과제와 남은 날짜를 보여 줍니다."
      ],
      [
        "학급 보고서",
        "제출, 지각, 평균 점수를 CSV로 내려받습니다."
      ],
      [
        "동의와 개인정보",
        "학생이 공유에 동의하며, 어린이 모드에서는 부모 PIN이 필요합니다."
      ]
    ],
    "steps": [
      "문의하시면 기관에 Teach를 열어 드립니다.",
      "학급을 만들고 초대 링크를 공유하세요.",
      "첫 과제를 내고 결과를 확인하세요."
    ]
  },
  "nl": {
    "title": "Beheer je klas met Lexis",
    "sub": "Voor bijlescentra, scholen, cursussen en docenten: huiswerk geven, plannen en voortgang volgen.",
    "contact": "Neem contact op voor je instelling",
    "login": "Docentenlogin",
    "how": "Zo begin je",
    "price": "De prijs spreken we per instelling af op basis van de behoefte.",
    "features": [
      [
        "Klassen en uitnodigingen",
        "Maak een klas; leerlingen doen mee met een code via hun eigen Lexis-account."
      ],
      [
        "Huiswerk",
        "Woordsets, examentraining, spellen, grammatica, essay en digitaal boek. Woordtoetsen worden automatisch nagekeken."
      ],
      [
        "Lesrooster",
        "Stel de week samen; de leerling ziet hem in de agenda."
      ],
      [
        "Studieplan",
        "Weektaken tot de examendatum, met aftelling."
      ],
      [
        "Klassenrapport",
        "Inleveringen, te laat en gemiddelde, te downloaden als CSV."
      ],
      [
        "Toestemming en privacy",
        "De leerling stemt in met delen; in de kindermodus is de ouderpincode nodig."
      ]
    ],
    "steps": [
      "Schrijf ons en we zetten Teach aan voor je instelling.",
      "Maak je klas en deel de uitnodigingslink.",
      "Geef de eerste opdracht en volg de resultaten."
    ]
  }
};

export const teachLanding = (locale: Locale): TeachLandingStrings => S[locale] ?? S.en;
