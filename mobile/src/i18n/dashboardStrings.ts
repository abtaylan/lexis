// src/i18n/dashboardStrings.ts — web'deki XPBar.tsx (XP_LABELS) ve
// Leaderboard.tsx (LB_LABELS) yerel sözlüklerinden birebir taşındı.
import type { Locale } from './locales';

export const XP_LABELS: Record<Locale, { level: string; toNextLevel: string }> = {
  tr: { level: 'Seviye', toNextLevel: 'sonraki seviyeye' },
  en: { level: 'Level', toNextLevel: 'to next level' },
  ko: { level: '레벨', toNextLevel: '다음 레벨까지' },
  zh: { level: '等级', toNextLevel: '距下一级' },
  nl: { level: "Niveau", toNextLevel: "tot volgend niveau" },
  de: { level: 'Level', toNextLevel: 'bis zum nächsten Level' },
  fr: { level: 'Niveau', toNextLevel: "jusqu'au niveau suivant" },
  es: { level: 'Nivel', toNextLevel: 'para el siguiente nivel' },
  it: { level: 'Livello', toNextLevel: 'al prossimo livello' },
  ar: { level: 'المستوى', toNextLevel: 'للمستوى التالي' },
  ru: { level: 'Уровень', toNextLevel: 'до следующего уровня' },
  ja: { level: 'レベル', toNextLevel: '次のレベルまで' },
  pt: { level: 'Nível', toNextLevel: 'para o próximo nível' },
};

export const LB_LABELS: Record<
  Locale,
  { title: string; tabAll: string; tabWeekly: string; tabMonthly: string; you: string; points: string; empty: string; loading: string; error: string }
> = {
  tr: { title: 'Sıralama', tabAll: 'Genel', tabWeekly: 'Haftalık', tabMonthly: 'Aylık', you: 'Sen', points: 'puan', empty: 'Bu dönemde henüz kimse puan kazanmamış.', loading: 'Yükleniyor…', error: 'Sıralama yüklenemedi.' },
  en: { title: 'Leaderboard', tabAll: 'Overall', tabWeekly: 'Weekly', tabMonthly: 'Monthly', you: 'You', points: 'pts', empty: 'No one has scored yet this period.', loading: 'Loading…', error: 'Could not load the leaderboard.' },
  ko: { title: '리더보드', tabAll: '전체', tabWeekly: '주간', tabMonthly: '월간', you: '나', points: '점', empty: '이 기간에는 아직 점수를 얻은 사람이 없습니다.', loading: '불러오는 중…', error: '리더보드를 불러오지 못했습니다.' },
  zh: { title: '排行榜', tabAll: '总榜', tabWeekly: '周榜', tabMonthly: '月榜', you: '你', points: '分', empty: '本期还没有人得分。', loading: '加载中…', error: '无法加载排行榜。' },
  nl: { title: "Ranglijst", tabAll: "Totaal", tabWeekly: "Wekelijks", tabMonthly: "Maandelijks", you: "Jij", points: "ptn", empty: "Niemand heeft in deze periode nog gescoord.", loading: "Laden…", error: "De ranglijst kon niet worden geladen." },
  de: { title: 'Bestenliste', tabAll: 'Gesamt', tabWeekly: 'Wöchentlich', tabMonthly: 'Monatlich', you: 'Du', points: 'Pkt.', empty: 'In diesem Zeitraum hat noch niemand Punkte erzielt.', loading: 'Lädt…', error: 'Bestenliste konnte nicht geladen werden.' },
  fr: { title: 'Classement', tabAll: 'Général', tabWeekly: 'Hebdomadaire', tabMonthly: 'Mensuel', you: 'Toi', points: 'pts', empty: "Personne n'a encore marqué de points cette période.", loading: 'Chargement…', error: "Le classement n'a pas pu être chargé." },
  es: { title: 'Clasificación', tabAll: 'General', tabWeekly: 'Semanal', tabMonthly: 'Mensual', you: 'Tú', points: 'pts', empty: 'Nadie ha sumado puntos todavía en este período.', loading: 'Cargando…', error: 'No se pudo cargar la clasificación.' },
  it: { title: 'Classifica', tabAll: 'Generale', tabWeekly: 'Settimanale', tabMonthly: 'Mensile', you: 'Tu', points: 'pt', empty: 'Nessuno ha ancora ottenuto punti in questo periodo.', loading: 'Caricamento…', error: 'Impossibile caricare la classifica.' },
  ar: { title: 'لوحة المتصدرين', tabAll: 'عام', tabWeekly: 'أسبوعي', tabMonthly: 'شهري', you: 'أنت', points: 'نقطة', empty: 'لم يسجّل أحد نقاطًا بعد في هذه الفترة.', loading: 'جارٍ التحميل…', error: 'تعذّر تحميل لوحة المتصدرين.' },
  ru: { title: 'Рейтинг', tabAll: 'Общий', tabWeekly: 'Неделя', tabMonthly: 'Месяц', you: 'Вы', points: 'очк.', empty: 'В этом периоде пока никто не набрал очков.', loading: 'Загрузка…', error: 'Не удалось загрузить рейтинг.' },
  ja: { title: 'ランキング', tabAll: '総合', tabWeekly: '週間', tabMonthly: '月間', you: 'あなた', points: 'pt', empty: 'この期間はまだ誰もポイントを獲得していません。', loading: '読み込み中…', error: 'ランキングを読み込めませんでした。' },
  pt: { title: 'Classificação', tabAll: 'Geral', tabWeekly: 'Semanal', tabMonthly: 'Mensal', you: 'Tu', points: 'pts', empty: 'Ainda ninguém pontuou neste período.', loading: 'A carregar…', error: 'Não foi possível carregar a classificação.' },
};

// web'deki components/layout/BadgeShowcase.tsx BADGE_LABELS ile birebir aynı.
export const BADGE_LABELS: Record<Locale, { title: string; empty: string; loading: string; seeAll: string }> = {
  tr: { title: 'Rozetlerim', empty: 'Henüz rozet kazanmadın — çalışmaya devam!', loading: 'Yükleniyor…', seeAll: 'Tümünü Gör' },
  en: { title: 'My Badges', empty: "You haven't earned a badge yet — keep going!", loading: 'Loading…', seeAll: 'See All' },
  ko: { title: '내 배지', empty: "아직 배지를 얻지 못했습니다 — 계속 힘내세요!", loading: '불러오는 중…', seeAll: '모두 보기' },
  zh: { title: '我的徽章', empty: "你还没有获得徽章——继续加油！", loading: '加载中…', seeAll: '查看全部' },
  nl: { title: "Mijn badges", empty: "Je hebt nog geen badge verdiend — ga zo door!", loading: "Laden…", seeAll: "Alles bekijken" },
  de: { title: 'Meine Abzeichen', empty: 'Du hast noch kein Abzeichen verdient — mach weiter!', loading: 'Lädt…', seeAll: 'Alle ansehen' },
  fr: { title: 'Mes badges', empty: "Tu n'as pas encore gagné de badge — continue !", loading: 'Chargement…', seeAll: 'Tout voir' },
  es: { title: 'Mis insignias', empty: 'Aún no has ganado ninguna insignia — ¡sigue así!', loading: 'Cargando…', seeAll: 'Ver todas' },
  it: { title: 'I miei badge', empty: 'Non hai ancora guadagnato un badge — continua così!', loading: 'Caricamento…', seeAll: 'Vedi tutti' },
  ar: { title: 'أوسمتي', empty: 'لم تحصل على وسام بعد — واصل التقدم!', loading: 'جارٍ التحميل…', seeAll: 'عرض الكل' },
  ru: { title: 'Мои значки', empty: 'Вы ещё не заработали значок — продолжайте!', loading: 'Загрузка…', seeAll: 'Смотреть все' },
  ja: { title: 'マイバッジ', empty: 'まだバッジを獲得していません — がんばって!', loading: '読み込み中…', seeAll: 'すべて見る' },
  pt: { title: 'As Minhas Insígnias', empty: 'Ainda não ganhaste nenhuma insígnia — continua!', loading: 'A carregar…', seeAll: 'Ver Tudo' },
};
