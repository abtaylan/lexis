// mobile/src/lib/kidMeStrings.ts — Çocuk modu "Ben" ekranı metinleri (13 dil).
export interface KidMeStrings { title: string; xp: string; stars: string; topics: string; streak: string; level: string; rank: string; dress: string; board: string; hint: string }
const S: Record<string, KidMeStrings> = {
 "tr": {
  "title": "Karakterlerim",
  "xp": "Toplam XP",
  "stars": "Yıldız",
  "topics": "Biten konu",
  "streak": "Gün serisi",
  "level": "Seviye",
  "rank": "Sıran",
  "dress": "Karakterini giydir",
  "board": "Liderlik tablosu",
  "hint": "Dünya Turu'ndan puan topla, yeni parçaların kilidini aç!"
 },
 "en": {
  "title": "My characters",
  "xp": "Total XP",
  "stars": "Stars",
  "topics": "Topics done",
  "streak": "Day streak",
  "level": "Level",
  "rank": "Rank",
  "dress": "Dress your character",
  "board": "Leaderboard",
  "hint": "Earn points on the World Tour to unlock new items!"
 },
 "ar": {
  "title": "شخصياتي",
  "xp": "مجموع النقاط",
  "stars": "النجوم",
  "topics": "المواضيع المنجزة",
  "streak": "أيام متتالية",
  "level": "المستوى",
  "rank": "ترتيبك",
  "dress": "ألبس شخصيتك",
  "board": "لوحة المتصدرين",
  "hint": "اجمع النقاط في جولة العالم لفتح قطع جديدة!"
 },
 "ru": {
  "title": "Мои герои",
  "xp": "Всего XP",
  "stars": "Звёзды",
  "topics": "Пройдено тем",
  "streak": "Дней подряд",
  "level": "Уровень",
  "rank": "Место",
  "dress": "Одень героя",
  "board": "Таблица лидеров",
  "hint": "Копи очки в «Туре по миру» и открывай новые вещи!"
 },
 "de": {
  "title": "Meine Figuren",
  "xp": "XP gesamt",
  "stars": "Sterne",
  "topics": "Themen fertig",
  "streak": "Tage in Folge",
  "level": "Stufe",
  "rank": "Platz",
  "dress": "Figur anziehen",
  "board": "Bestenliste",
  "hint": "Sammle Punkte auf der Weltreise und schalte neue Teile frei!"
 },
 "fr": {
  "title": "Mes personnages",
  "xp": "XP total",
  "stars": "Étoiles",
  "topics": "Thèmes finis",
  "streak": "Jours d'affilée",
  "level": "Niveau",
  "rank": "Rang",
  "dress": "Habille ton personnage",
  "board": "Classement",
  "hint": "Gagne des points dans le Tour du monde pour débloquer des objets !"
 },
 "es": {
  "title": "Mis personajes",
  "xp": "XP total",
  "stars": "Estrellas",
  "topics": "Temas hechos",
  "streak": "Días seguidos",
  "level": "Nivel",
  "rank": "Puesto",
  "dress": "Viste a tu personaje",
  "board": "Clasificación",
  "hint": "¡Gana puntos en la Vuelta al mundo y desbloquea prendas!"
 },
 "it": {
  "title": "I miei personaggi",
  "xp": "XP totali",
  "stars": "Stelle",
  "topics": "Temi finiti",
  "streak": "Giorni di fila",
  "level": "Livello",
  "rank": "Posto",
  "dress": "Vesti il tuo personaggio",
  "board": "Classifica",
  "hint": "Guadagna punti nel Giro del mondo e sblocca nuovi oggetti!"
 },
 "pt": {
  "title": "Meus personagens",
  "xp": "XP total",
  "stars": "Estrelas",
  "topics": "Temas feitos",
  "streak": "Dias seguidos",
  "level": "Nível",
  "rank": "Posição",
  "dress": "Vista seu personagem",
  "board": "Classificação",
  "hint": "Ganhe pontos na Volta ao mundo e desbloqueie itens!"
 },
 "nl": {
  "title": "Mijn figuren",
  "xp": "Totaal XP",
  "stars": "Sterren",
  "topics": "Thema's klaar",
  "streak": "Dagen op rij",
  "level": "Niveau",
  "rank": "Plek",
  "dress": "Kleed je figuur aan",
  "board": "Ranglijst",
  "hint": "Verdien punten in de Wereldreis en ontgrendel nieuwe items!"
 },
 "ja": {
  "title": "わたしのキャラクター",
  "xp": "ごうけいXP",
  "stars": "ほし",
  "topics": "おわったテーマ",
  "streak": "れんぞくにっすう",
  "level": "レベル",
  "rank": "じゅんい",
  "dress": "キャラクターをおきがえ",
  "board": "ランキング",
  "hint": "ワールドツアーでポイントをためて、あたらしいアイテムをひらこう！"
 },
 "ko": {
  "title": "내 캐릭터",
  "xp": "총 XP",
  "stars": "별",
  "topics": "끝낸 주제",
  "streak": "연속 일수",
  "level": "레벨",
  "rank": "순위",
  "dress": "캐릭터 꾸미기",
  "board": "순위표",
  "hint": "월드 투어에서 점수를 모아 새 아이템을 열어요!"
 },
 "zh": {
  "title": "我的角色",
  "xp": "总XP",
  "stars": "星星",
  "topics": "完成主题",
  "streak": "连续天数",
  "level": "等级",
  "rank": "名次",
  "dress": "给角色换装",
  "board": "排行榜",
  "hint": "在世界之旅中赚取积分，解锁新装扮！"
 }
};
export const kidMeT = (l: string): KidMeStrings => S[l] ?? S.en;
