// src/i18n/leagueStrings.ts — web'deki app/(app)/league/page.tsx +
// app/(app)/league/[id]/page.tsx içindeki yerel sözlüklerden taşındı
// (10 dilin hepsi, web'deki profesyonel çeviriler birebir).
import type { Locale } from './locales';

export type LeagueStrings = {
  title: string;
  error: string;
  youLabel: string;
  xpLabel: string;
  rankLabel: string;
  userLabel: string;
  empty: string;
  emptySub: string;
  promoteHint: string;
  demoteHint: string;
  allLeaguesTitle: string;
  membersSuffix: string;
  groupLabel: string;
  yourGroupBadge: string;
  backBtn: string;
  detailError: string;
  prevLeagueLabel: string;
  nextLeagueLabel: string;
  gamesWonLabel: string;
  duelsWonLabel: string;
  flashcardsLabel: string;
  customLeaguesBtn: string;
};

export const LEAGUE_STRINGS: Record<Locale, LeagueStrings> = {
  tr: {
    title: 'Lig', error: 'Bir şeyler ters gitti.',
    youLabel: 'sen', xpLabel: 'XP', rankLabel: 'Sıra', userLabel: 'Kullanıcı',
    empty: 'Henüz bir lig grubuna atanmadın.', emptySub: 'XP kazanmaya başladığında otomatik olarak eklenirsin.',
    promoteHint: 'Terfi bölgesi', demoteHint: 'Düşme bölgesi',
    allLeaguesTitle: 'Tüm Ligler', membersSuffix: 'üye', groupLabel: 'Grup', yourGroupBadge: 'Senin Ligin',
    backBtn: 'Lige Dön', detailError: 'Bu lig grubu bulunamadı.', prevLeagueLabel: 'Alt Lig', nextLeagueLabel: 'Üst Lig',
    gamesWonLabel: 'Oyun', duelsWonLabel: 'Düello', flashcardsLabel: 'Kartlar',
    customLeaguesBtn: 'Özel Ligler',
  },
  en: {
    title: 'League', error: 'Something went wrong.',
    youLabel: 'you', xpLabel: 'XP', rankLabel: 'Rank', userLabel: 'User',
    empty: "You haven't been placed in a league group yet.", emptySub: "You'll be added automatically once you start earning XP.",
    promoteHint: 'Promotion zone', demoteHint: 'Relegation zone',
    allLeaguesTitle: 'All Leagues', membersSuffix: 'members', groupLabel: 'Group', yourGroupBadge: 'Your League',
    backBtn: 'Back to League', detailError: 'This league group could not be found.', prevLeagueLabel: 'Lower League', nextLeagueLabel: 'Upper League',
    gamesWonLabel: 'Games', duelsWonLabel: 'Duels', flashcardsLabel: 'Cards',
    customLeaguesBtn: 'Custom Leagues',
  },
  ko: {
    title: '리그', error: '문제가 발생했습니다.',
    youLabel: '나', xpLabel: 'XP', rankLabel: '순위', userLabel: '사용자',
    empty: "아직 리그 그룹에 배정되지 않았습니다.", emptySub: "XP를 얻기 시작하면 자동으로 추가됩니다.",
    promoteHint: '승급 구간', demoteHint: '강등 구간',
    allLeaguesTitle: '모든 리그', membersSuffix: '멤버', groupLabel: '그룹', yourGroupBadge: '내 리그',
    backBtn: '리그로 돌아가기', detailError: '이 리그 그룹을 찾을 수 없습니다.', prevLeagueLabel: '하위 리그', nextLeagueLabel: '상위 리그',
    gamesWonLabel: '게임', duelsWonLabel: '듀얼', flashcardsLabel: '카드',
    customLeaguesBtn: '커스텀 리그',
  },
  zh: {
    title: '联赛', error: '出了点问题。',
    youLabel: '你', xpLabel: 'XP', rankLabel: '排名', userLabel: '用户',
    empty: "你还没有被分配到联赛小组。", emptySub: "开始获得 XP 后会自动加入。",
    promoteHint: '晋级区', demoteHint: '降级区',
    allLeaguesTitle: '所有联赛', membersSuffix: '成员', groupLabel: '小组', yourGroupBadge: '你的联赛',
    backBtn: '返回联赛', detailError: '找不到这个联赛小组。', prevLeagueLabel: '下级联赛', nextLeagueLabel: '上级联赛',
    gamesWonLabel: '游戏', duelsWonLabel: '对决', flashcardsLabel: '卡片',
    customLeaguesBtn: '自定义联赛',
  },
  nl: { title: "Competitie", error: "Er is iets misgegaan.", youLabel: "jij", xpLabel: "XP", rankLabel: "Rang", userLabel: "Gebruiker", empty: "Je bent nog niet in een competitiegroep geplaatst.", emptySub: "Je wordt automatisch toegevoegd zodra je XP begint te verdienen.", promoteHint: "Promotiezone", demoteHint: "Degradatiezone", allLeaguesTitle: "Alle competities", membersSuffix: "leden", groupLabel: "Groep", yourGroupBadge: "Jouw competitie", backBtn: "Terug naar competitie", detailError: "Deze competitiegroep is niet gevonden.", prevLeagueLabel: "Lagere divisie", nextLeagueLabel: "Hogere divisie", gamesWonLabel: "Spellen", duelsWonLabel: "Duels", flashcardsLabel: "Kaarten", customLeaguesBtn: "Eigen competities" },
  de: {
    title: 'Liga', error: 'Etwas ist schiefgelaufen.',
    youLabel: 'du', xpLabel: 'XP', rankLabel: 'Rang', userLabel: 'Benutzer',
    empty: 'Du wurdest noch keiner Ligagruppe zugewiesen.', emptySub: 'Du wirst automatisch hinzugefügt, sobald du XP sammelst.',
    promoteHint: 'Aufstiegszone', demoteHint: 'Abstiegszone',
    allLeaguesTitle: 'Alle Ligen', membersSuffix: 'Mitglieder', groupLabel: 'Gruppe', yourGroupBadge: 'Deine Liga',
    backBtn: 'Zurück zur Liga', detailError: 'Diese Ligagruppe wurde nicht gefunden.', prevLeagueLabel: 'Niedrigere Liga', nextLeagueLabel: 'Höhere Liga',
    gamesWonLabel: 'Spiele', duelsWonLabel: 'Duelle', flashcardsLabel: 'Karten',
    customLeaguesBtn: 'Eigene Ligen',
  },
  fr: {
    title: 'Ligue', error: "Une erreur s'est produite.",
    youLabel: 'toi', xpLabel: 'XP', rankLabel: 'Rang', userLabel: 'Utilisateur',
    empty: "Tu n'as pas encore été placé dans un groupe de ligue.", emptySub: 'Tu seras ajouté automatiquement dès que tu gagneras des XP.',
    promoteHint: 'Zone de promotion', demoteHint: 'Zone de relégation',
    allLeaguesTitle: 'Toutes les Ligues', membersSuffix: 'membres', groupLabel: 'Groupe', yourGroupBadge: 'Ta Ligue',
    backBtn: 'Retour à la ligue', detailError: 'Ce groupe de ligue est introuvable.', prevLeagueLabel: 'Ligue inférieure', nextLeagueLabel: 'Ligue supérieure',
    gamesWonLabel: 'Jeux', duelsWonLabel: 'Duels', flashcardsLabel: 'Cartes',
    customLeaguesBtn: 'Ligues personnalisées',
  },
  es: {
    title: 'Liga', error: 'Algo salió mal.',
    youLabel: 'tú', xpLabel: 'XP', rankLabel: 'Puesto', userLabel: 'Usuario',
    empty: 'Todavía no te han asignado a un grupo de liga.', emptySub: 'Se te añadirá automáticamente en cuanto empieces a ganar XP.',
    promoteHint: 'Zona de ascenso', demoteHint: 'Zona de descenso',
    allLeaguesTitle: 'Todas las Ligas', membersSuffix: 'miembros', groupLabel: 'Grupo', yourGroupBadge: 'Tu Liga',
    backBtn: 'Volver a la liga', detailError: 'No se encontró este grupo de liga.', prevLeagueLabel: 'Liga inferior', nextLeagueLabel: 'Liga superior',
    gamesWonLabel: 'Juegos', duelsWonLabel: 'Duelos', flashcardsLabel: 'Tarjetas',
    customLeaguesBtn: 'Ligas personalizadas',
  },
  it: {
    title: 'Lega', error: 'Qualcosa è andato storto.',
    youLabel: 'tu', xpLabel: 'XP', rankLabel: 'Posizione', userLabel: 'Utente',
    empty: 'Non sei ancora stato assegnato a un gruppo di lega.', emptySub: 'Sarai aggiunto automaticamente non appena inizierai a guadagnare XP.',
    promoteHint: 'Zona promozione', demoteHint: 'Zona retrocessione',
    allLeaguesTitle: 'Tutte le Leghe', membersSuffix: 'membri', groupLabel: 'Gruppo', yourGroupBadge: 'La Tua Lega',
    backBtn: 'Torna alla lega', detailError: 'Questo gruppo di lega non è stato trovato.', prevLeagueLabel: 'Lega inferiore', nextLeagueLabel: 'Lega superiore',
    gamesWonLabel: 'Giochi', duelsWonLabel: 'Duelli', flashcardsLabel: 'Schede',
    customLeaguesBtn: 'Leghe personalizzate',
  },
  ar: {
    title: 'الدوري', error: 'حدث خطأ ما.',
    youLabel: 'أنت', xpLabel: 'XP', rankLabel: 'الترتيب', userLabel: 'المستخدم',
    empty: 'لم يتم تعيينك بعد إلى مجموعة دوري.', emptySub: 'سيتم إضافتك تلقائياً بمجرد أن تبدأ بكسب نقاط الخبرة.',
    promoteHint: 'منطقة الترقية', demoteHint: 'منطقة الهبوط',
    allLeaguesTitle: 'كل الدوريات', membersSuffix: 'عضو', groupLabel: 'مجموعة', yourGroupBadge: 'دوريك',
    backBtn: 'العودة إلى الدوري', detailError: 'لم يتم العثور على مجموعة الدوري هذه.', prevLeagueLabel: 'الدوري الأدنى', nextLeagueLabel: 'الدوري الأعلى',
    gamesWonLabel: 'الألعاب', duelsWonLabel: 'المبارزات', flashcardsLabel: 'البطاقات',
    customLeaguesBtn: 'دوريات خاصة',
  },
  ru: {
    title: 'Лига', error: 'Что-то пошло не так.',
    youLabel: 'ты', xpLabel: 'XP', rankLabel: 'Место', userLabel: 'Пользователь',
    empty: 'Ты ещё не попал в группу лиги.', emptySub: 'Ты будешь добавлен автоматически, как только начнёшь получать XP.',
    promoteHint: 'Зона повышения', demoteHint: 'Зона понижения',
    allLeaguesTitle: 'Все Лиги', membersSuffix: 'участников', groupLabel: 'Группа', yourGroupBadge: 'Твоя Лига',
    backBtn: 'Назад к лиге', detailError: 'Эта группа лиги не найдена.', prevLeagueLabel: 'Лига ниже', nextLeagueLabel: 'Лига выше',
    gamesWonLabel: 'Игры', duelsWonLabel: 'Дуэли', flashcardsLabel: 'Карточки',
    customLeaguesBtn: 'Свои лиги',
  },
  ja: {
    title: 'リーグ', error: '問題が発生しました。',
    youLabel: 'あなた', xpLabel: 'XP', rankLabel: '順位', userLabel: 'ユーザー',
    empty: 'まだリーググループに配属されていません。', emptySub: 'XPを獲得し始めると自動的に追加されます。',
    promoteHint: '昇格ゾーン', demoteHint: '降格ゾーン',
    allLeaguesTitle: 'すべてのリーグ', membersSuffix: '人', groupLabel: 'グループ', yourGroupBadge: 'あなたのリーグ',
    backBtn: 'リーグに戻る', detailError: 'このリーググループは見つかりませんでした。', prevLeagueLabel: '下位リーグ', nextLeagueLabel: '上位リーグ',
    gamesWonLabel: 'ゲーム', duelsWonLabel: 'デュエル', flashcardsLabel: 'カード',
    customLeaguesBtn: 'カスタムリーグ',
  },
  pt: {
    title: 'Liga', error: 'Algo deu errado.',
    youLabel: 'você', xpLabel: 'XP', rankLabel: 'Posição', userLabel: 'Usuário',
    empty: 'Você ainda não foi colocado em um grupo de liga.', emptySub: 'Você será adicionado automaticamente assim que começar a ganhar XP.',
    promoteHint: 'Zona de promoção', demoteHint: 'Zona de rebaixamento',
    allLeaguesTitle: 'Todas as Ligas', membersSuffix: 'membros', groupLabel: 'Grupo', yourGroupBadge: 'Sua Liga',
    backBtn: 'Voltar à liga', detailError: 'Este grupo de liga não foi encontrado.', prevLeagueLabel: 'Liga inferior', nextLeagueLabel: 'Liga superior',
    gamesWonLabel: 'Jogos', duelsWonLabel: 'Duelos', flashcardsLabel: 'Cartões',
    customLeaguesBtn: 'Ligas personalizadas',
  },
};

// Faz 3 devamı (10 Eylül 2026 — "ligden çıkma ve düşme sıralaması...
// süre mi ölçüt olacak"): haftanın ne kadar süre sonra kapanacağını
// lokalize, insan-okunur şekilde gösterir. Hermes (RN 0.86 / Expo 57)
// tam ICU ile geliyor, Intl.RelativeTimeFormat ek kütüphane gerektirmez.
// Gerçek kapanış mantığı bkz. backend/league_weekly_rollover.py.
// web'deki leagueLocale.ts formatDateRange ile AYNI -- eskiden league.tsx
// VE league-detail.tsx'te AYRI AYRI local fonksiyon olarak tanimliydi,
// tekilleştirildi (Faz 3 devami, 10 Eylul 2026 -- "tabloda baslangic
// bitis tarihleri gorulmeli" ile LeagueTable'a da tasinmasi gerekince).
export function formatDateRange(startIso: string, endIso: string, locale: Locale): string {
  try {
    const start = new Date(startIso);
    const end = new Date(endIso);
    const fmt = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
    return `${fmt.format(start)} \u2013 ${fmt.format(end)}`;
  } catch {
    return '';
  }
}

export function formatTimeRemaining(endIso: string, locale: Locale): string {
  try {
    const diffMs = new Date(endIso).getTime() - Date.now();
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    if (diffMs <= 0) return rtf.format(0, 'hour');
    const diffMinutes = Math.round(diffMs / 60000);
    if (diffMinutes < 60) return rtf.format(diffMinutes, 'minute');
    const diffHours = Math.round(diffMs / 3600000);
    if (diffHours < 24) return rtf.format(diffHours, 'hour');
    const diffDays = Math.round(diffMs / 86400000);
    return rtf.format(diffDays, 'day');
  } catch {
    return '';
  }
}

// migration 041_leagues_schema.sql'deki 6 sabit kademeyle birebir eşleşir
// (slug -> tier_index: bronze=0 ... master=5). Yeni bir kademe eklenirse
// HEM o migration'a HEM buraya (HEM web'deki aynı adlı tabloya) eklenmeli.
export const LEAGUE_TIER_NAMES: Record<Locale, Record<string, string>> = {
  tr: { bronze: 'Bronz', silver: 'Gümüş', gold: 'Altın', platinum: 'Platin', diamond: 'Elmas', master: 'Usta', iron: 'Demir', emerald: 'Zümrüt', ruby: 'Yakut', grandmaster: 'Üstat', champion: 'Şampiyon', legend: 'Efsane' },
  en: { bronze: 'Bronze', silver: 'Silver', gold: 'Gold', platinum: 'Platinum', diamond: 'Diamond', master: 'Master', iron: 'Iron', emerald: 'Emerald', ruby: 'Ruby', grandmaster: 'Grandmaster', champion: 'Champion', legend: 'Legend' },
  ko: { bronze: '브론즈', silver: '실버', gold: '골드', platinum: '플래티넘', diamond: '다이아몬드', master: '마스터', iron: '아이언', emerald: '에메랄드', ruby: '루비', grandmaster: '그랜드마스터', champion: '챔피언', legend: '레전드' },
  zh: { bronze: '青铜', silver: '白银', gold: '黄金', platinum: '铂金', diamond: '钻石', master: '大师', iron: '黑铁', emerald: '翡翠', ruby: '红宝石', grandmaster: '宗师', champion: '冠军', legend: '传奇' },
  nl: { bronze: "Brons", silver: "Zilver", gold: "Goud", platinum: "Platina", diamond: "Diamant", master: "Meester", iron: "IJzer", emerald: "Smaragd", ruby: "Robijn", grandmaster: "Grootmeester", champion: "Kampioen", legend: "Legende" },
  de: { bronze: 'Bronze', silver: 'Silber', gold: 'Gold', platinum: 'Platin', diamond: 'Diamant', master: 'Meister', iron: 'Eisen', emerald: 'Smaragd', ruby: 'Rubin', grandmaster: 'Großmeister', champion: 'Champion', legend: 'Legende' },
  fr: { bronze: 'Bronze', silver: 'Argent', gold: 'Or', platinum: 'Platine', diamond: 'Diamant', master: 'Maître', iron: 'Fer', emerald: 'Émeraude', ruby: 'Rubis', grandmaster: 'Grand Maître', champion: 'Champion', legend: 'Légende' },
  es: { bronze: 'Bronce', silver: 'Plata', gold: 'Oro', platinum: 'Platino', diamond: 'Diamante', master: 'Maestro', iron: 'Hierro', emerald: 'Esmeralda', ruby: 'Rubí', grandmaster: 'Gran Maestro', champion: 'Campeón', legend: 'Leyenda' },
  it: { bronze: 'Bronzo', silver: 'Argento', gold: 'Oro', platinum: 'Platino', diamond: 'Diamante', master: 'Maestro', iron: 'Ferro', emerald: 'Smeraldo', ruby: 'Rubino', grandmaster: 'Gran Maestro', champion: 'Campione', legend: 'Leggenda' },
  ar: { bronze: 'برونزي', silver: 'فضي', gold: 'ذهبي', platinum: 'بلاتيني', diamond: 'ماسي', master: 'أستاذ', iron: 'حديدي', emerald: 'زمردي', ruby: 'ياقوتي', grandmaster: 'أستاذ كبير', champion: 'بطل', legend: 'أسطورة' },
  ru: { bronze: 'Бронза', silver: 'Серебро', gold: 'Золото', platinum: 'Платина', diamond: 'Алмаз', master: 'Мастер', iron: 'Железо', emerald: 'Изумруд', ruby: 'Рубин', grandmaster: 'Грандмастер', champion: 'Чемпион', legend: 'Легенда' },
  ja: { bronze: 'ブロンズ', silver: 'シルバー', gold: 'ゴールド', platinum: 'プラチナ', diamond: 'ダイヤモンド', master: 'マスター', iron: 'アイアン', emerald: 'エメラルド', ruby: 'ルビー', grandmaster: 'グランドマスター', champion: 'チャンピオン', legend: 'レジェンド' },
  pt: { bronze: 'Bronze', silver: 'Prata', gold: 'Ouro', platinum: 'Platina', diamond: 'Diamante', master: 'Mestre', iron: 'Ferro', emerald: 'Esmeralda', ruby: 'Rubi', grandmaster: 'Grão-Mestre', champion: 'Campeão', legend: 'Lenda' },
};
