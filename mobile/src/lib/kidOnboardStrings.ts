// mobile/src/lib/kidOnboardStrings.ts — Çocuk tanıtım turu metinleri (13 dil). Adımlar: karşılama, 5 sekme, Ebeveyn kilidi, bitiş.
export interface KidOnboardStrings { wt: string; wl: string; l: string[]; ft: string; fl: string; ok: string; back: string; skip: string; start: string; done: string }
const S: Record<string, KidOnboardStrings> = {
 "tr": {
  "wt": "Merhaba kâşif!",
  "wl": "Ben Lexo, bu da kardeşim Lexa. Sana alt menüyü tek tek gezdireceğiz.",
  "l": [
   "Dünya Turu'nda yolu takip edip yeni kelime ve kurallar öğrenirsin. Yıldız topla, 🏆 ve 👗 butonlarını dene!",
   "Çizgi filmimizi izle. Bölümler sırayla açılır.",
   "Oyunlarla öğrendiklerini pekiştir.",
   "Şarkı söyle, kelimeleri kap.",
   "İlerlemeni ve rozetlerini burada gör.",
   "Bu kilit ebeveynler için; PIN ister."
  ],
  "ft": "Hazırsın!",
  "fl": "Hadi macerayı başlatalım!",
  "ok": "Anladım",
  "back": "Geri",
  "skip": "Atla",
  "start": "Başla",
  "done": "Bitir"
 },
 "en": {
  "wt": "Hello, explorer!",
  "wl": "I'm Lexo and this is my sister Lexa. We'll show you the bottom menu, one by one.",
  "l": [
   "On the World Tour you follow the path and learn new words and rules. Collect stars, try the 🏆 and 👗 buttons!",
   "Watch our cartoon. Episodes unlock in order.",
   "Practise what you learned with games.",
   "Sing songs and catch the words.",
   "See your progress and badges here.",
   "This lock is for parents and asks for a PIN."
  ],
  "ft": "You're ready!",
  "fl": "Let's start the adventure!",
  "ok": "Got it",
  "back": "Back",
  "skip": "Skip",
  "start": "Start",
  "done": "Finish"
 },
 "ar": {
  "wt": "مرحبًا أيها المستكشف!",
  "wl": "أنا ليكسو وهذه أختي ليكسا. سنعرّفك على القائمة السفلية واحدة تلو الأخرى.",
  "l": [
   "في جولة العالم تتبع الطريق وتتعلم كلمات وقواعد جديدة. اجمع النجوم وجرّب زرّي 🏆 و 👗!",
   "شاهد فيلمنا الكرتوني. تُفتح الحلقات بالترتيب.",
   "ثبّت ما تعلمته بالألعاب.",
   "غنِّ الأغاني والتقط الكلمات.",
   "شاهد تقدمك وشاراتك هنا.",
   "هذا القفل للوالدين ويطلب رمزًا سريًا."
  ],
  "ft": "أنت جاهز!",
  "fl": "هيا نبدأ المغامرة!",
  "ok": "فهمت",
  "back": "رجوع",
  "skip": "تخطٍّ",
  "start": "ابدأ",
  "done": "إنهاء"
 },
 "ru": {
  "wt": "Привет, исследователь!",
  "wl": "Я Лексо, а это моя сестра Лекса. Мы покажем тебе нижнее меню по порядку.",
  "l": [
   "В «Туре по миру» ты идёшь по дороге и учишь новые слова и правила. Собирай звёзды, нажми 🏆 и 👗!",
   "Смотри наш мультфильм. Серии открываются по порядку.",
   "Закрепляй выученное в играх.",
   "Пой песни и лови слова.",
   "Здесь твой прогресс и значки.",
   "Этот замок для родителей, нужен PIN-код."
  ],
  "ft": "Ты готов!",
  "fl": "Начнём приключение!",
  "ok": "Понятно",
  "back": "Назад",
  "skip": "Пропустить",
  "start": "Начать",
  "done": "Готово"
 },
 "de": {
  "wt": "Hallo, Entdecker!",
  "wl": "Ich bin Lexo und das ist meine Schwester Lexa. Wir zeigen dir das untere Menü, eins nach dem anderen.",
  "l": [
   "Auf der Weltreise folgst du dem Weg und lernst neue Wörter und Regeln. Sammle Sterne und probiere 🏆 und 👗 aus!",
   "Schau unseren Zeichentrickfilm. Die Folgen schalten sich der Reihe nach frei.",
   "Übe das Gelernte mit Spielen.",
   "Sing Lieder und fang die Wörter.",
   "Hier siehst du Fortschritt und Abzeichen.",
   "Das Schloss ist für Eltern und fragt nach einer PIN."
  ],
  "ft": "Du bist bereit!",
  "fl": "Los geht das Abenteuer!",
  "ok": "Verstanden",
  "back": "Zurück",
  "skip": "Überspringen",
  "start": "Los",
  "done": "Fertig"
 },
 "fr": {
  "wt": "Bonjour, explorateur !",
  "wl": "Je suis Lexo et voici ma sœur Lexa. On va te montrer le menu du bas, un par un.",
  "l": [
   "Dans le Tour du monde, tu suis le chemin et tu apprends des mots et des règles. Collecte des étoiles et essaie 🏆 et 👗 !",
   "Regarde notre dessin animé. Les épisodes s'ouvrent dans l'ordre.",
   "Révise avec des jeux.",
   "Chante et attrape les mots.",
   "Vois ta progression et tes badges ici.",
   "Ce cadenas est pour les parents et demande un code PIN."
  ],
  "ft": "Tu es prêt !",
  "fl": "Commençons l'aventure !",
  "ok": "Compris",
  "back": "Retour",
  "skip": "Passer",
  "start": "Commencer",
  "done": "Terminer"
 },
 "es": {
  "wt": "¡Hola, explorador!",
  "wl": "Soy Lexo y ella es mi hermana Lexa. Te enseñaremos el menú de abajo, uno por uno.",
  "l": [
   "En la Vuelta al mundo sigues el camino y aprendes palabras y reglas nuevas. ¡Reúne estrellas y prueba 🏆 y 👗!",
   "Mira nuestros dibujos animados. Los episodios se abren en orden.",
   "Practica lo aprendido con juegos.",
   "Canta canciones y atrapa las palabras.",
   "Mira aquí tu progreso y tus insignias.",
   "Este candado es para los padres y pide un PIN."
  ],
  "ft": "¡Estás listo!",
  "fl": "¡Empecemos la aventura!",
  "ok": "Entendido",
  "back": "Atrás",
  "skip": "Saltar",
  "start": "Empezar",
  "done": "Terminar"
 },
 "it": {
  "wt": "Ciao, esploratore!",
  "wl": "Io sono Lexo e lei è mia sorella Lexa. Ti mostreremo il menu in basso, uno alla volta.",
  "l": [
   "Nel Giro del mondo segui il sentiero e impari parole e regole nuove. Raccogli stelle e prova 🏆 e 👗!",
   "Guarda il nostro cartone. Gli episodi si sbloccano in ordine.",
   "Ripassa con i giochi.",
   "Canta le canzoni e cattura le parole.",
   "Qui vedi i tuoi progressi e i tuoi badge.",
   "Questo lucchetto è per i genitori e chiede un PIN."
  ],
  "ft": "Sei pronto!",
  "fl": "Iniziamo l'avventura!",
  "ok": "Capito",
  "back": "Indietro",
  "skip": "Salta",
  "start": "Inizia",
  "done": "Fine"
 },
 "pt": {
  "wt": "Olá, explorador!",
  "wl": "Eu sou o Lexo e esta é minha irmã Lexa. Vamos mostrar o menu de baixo, um por um.",
  "l": [
   "Na Volta ao mundo você segue o caminho e aprende palavras e regras novas. Junte estrelas e experimente 🏆 e 👗!",
   "Assista ao nosso desenho. Os episódios abrem em ordem.",
   "Pratique o que aprendeu com jogos.",
   "Cante as músicas e pegue as palavras.",
   "Veja aqui seu progresso e suas medalhas.",
   "Este cadeado é para os pais e pede um PIN."
  ],
  "ft": "Você está pronto!",
  "fl": "Vamos começar a aventura!",
  "ok": "Entendi",
  "back": "Voltar",
  "skip": "Pular",
  "start": "Começar",
  "done": "Concluir"
 },
 "nl": {
  "wt": "Hallo, ontdekker!",
  "wl": "Ik ben Lexo en dit is mijn zus Lexa. We laten je het menu onderaan één voor één zien.",
  "l": [
   "In de Wereldreis volg je het pad en leer je nieuwe woorden en regels. Verzamel sterren en probeer 🏆 en 👗!",
   "Kijk naar onze tekenfilm. De afleveringen gaan na elkaar open.",
   "Oefen wat je leerde met spelletjes.",
   "Zing liedjes en vang de woorden.",
   "Zie hier je voortgang en badges.",
   "Dit slot is voor ouders en vraagt om een pincode."
  ],
  "ft": "Je bent klaar!",
  "fl": "Laten we het avontuur beginnen!",
  "ok": "Begrepen",
  "back": "Terug",
  "skip": "Overslaan",
  "start": "Start",
  "done": "Klaar"
 },
 "ja": {
  "wt": "こんにちは、たんけんか！",
  "wl": "ぼくはレクソ、こっちはいもうとのレクサ。下のメニューをひとつずつしょうかいするよ。",
  "l": [
   "ワールドツアーでは、みちをすすんで新しいことばやルールをまなぶよ。星をあつめて、🏆と👗をおしてみよう！",
   "アニメをみよう。おはなしは じゅんばんにひらくよ。",
   "ゲームでおぼえたことをふくしゅう。",
   "うたをうたって、ことばをゲット。",
   "ここでしんちょくとバッジがみられるよ。",
   "このかぎはおうちのひと用。PINがひつようだよ。"
  ],
  "ft": "じゅんびOK！",
  "fl": "ぼうけんをはじめよう！",
  "ok": "わかった",
  "back": "もどる",
  "skip": "スキップ",
  "start": "はじめる",
  "done": "おわり"
 },
 "ko": {
  "wt": "안녕, 탐험가!",
  "wl": "나는 렉소, 얘는 내 동생 렉사야. 아래 메뉴를 하나씩 보여 줄게.",
  "l": [
   "월드 투어에서는 길을 따라가며 새 단어와 규칙을 배워요. 별을 모으고 🏆와 👗도 눌러 보세요!",
   "우리 만화를 보세요. 에피소드는 차례대로 열려요.",
   "게임으로 배운 것을 복습해요.",
   "노래를 부르며 단어를 잡아요.",
   "여기에서 진행 상황과 배지를 볼 수 있어요.",
   "이 자물쇠는 부모님용이며 PIN이 필요해요."
  ],
  "ft": "준비 완료!",
  "fl": "모험을 시작해요!",
  "ok": "알겠어요",
  "back": "뒤로",
  "skip": "건너뛰기",
  "start": "시작",
  "done": "완료"
 },
 "zh": {
  "wt": "你好，小探险家！",
  "wl": "我是莱克索，这是我的妹妹莱克萨。我们来一个一个介绍下面的菜单。",
  "l": [
   "在世界之旅里沿着小路学习新单词和规则。收集星星，试试🏆和👗按钮！",
   "来看我们的动画片，剧集会按顺序解锁。",
   "用游戏巩固所学。",
   "唱歌，抓住单词。",
   "在这里查看你的进度和徽章。",
   "这把锁是给家长的，需要输入PIN码。"
  ],
  "ft": "准备好啦！",
  "fl": "让我们开始冒险吧！",
  "ok": "明白了",
  "back": "返回",
  "skip": "跳过",
  "start": "开始",
  "done": "完成"
 }
};
export const kidOnboardT = (locale: string): KidOnboardStrings => S[locale] ?? S.en;
