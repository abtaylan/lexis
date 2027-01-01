import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { ScrollView } from 'react-native';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Globe, BookOpen, Plus, Clock, Play, Zap, Layers, BarChart3, Users, GraduationCap, ChevronRight, CalendarDays, Swords, Trophy, Map, FileBarChart2, MessagesSquare, NotebookPen, ScanText, Lightbulb, Printer, Newspaper, Share2, Music, Award, BookMarked, Gamepad2, Sticker, Timer, UserRound, GraduationCap as GradCap, Radio, Wrench, ClipboardList, Link2, FileText } from 'lucide-react-native';
import { TeachEntry } from '@/components/teacher/TeachEntry';
import { teachApi } from '@/api/teach';
import { teachT } from '@/i18n/teachStrings';
import { socialT } from '@/constants/socialLinks';
import { DashboardMenu, type MenuGroup } from '@/components/DashboardMenu';
import { clipT } from '@/i18n/clipStrings';
import { wordLabT } from '@/i18n/wordLabStrings';
import { wordSetT } from '@/i18n/wordSetStrings';
import { collocLabel } from '@/lib/collocLabel';
import { WLCardIcon, WLGhostIcon, WLGroupIcon, WLMapIcon, WLRadioIcon, WLTeachIcon } from '@/components/wordlab/WLIcons';
import { REWARDS_STRINGS } from '@/i18n/rewardsStrings';
import { examSoon } from '@/i18n/examSoon';
import { useLocale } from '@/i18n';
import { essayT } from '@/i18n/essayStrings';
import type { Locale } from '@/i18n/locales';
import { FRIENDS_STRINGS } from '@/i18n/friendsStrings';
import { DUELS_STRINGS } from '@/i18n/duelsStrings';
import { FOCUS_STRINGS } from '@/i18n/focusStrings';
import { CHARACTER_STRINGS } from '@/i18n/characterStrings';
import { LEAGUE_STRINGS } from '@/i18n/leagueStrings';
import { QUESTS_STRINGS } from '@/i18n/questsStrings';
import { REPORT_STRINGS } from '@/i18n/reportStrings';
import { statsApi } from '@/api/stats';
import { scheduleApi } from '@/api/schedule';
import { examsApi } from '@/api/exams';
import { studyProgramApi } from '@/api/studyProgram';
import { levelGoalApi } from '@/api/levelGoal';
import { gamesApi } from '@/api/games';
import { useAuth } from '@/store/auth';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Card } from '@/components/ui/Card';
import { DashboardHeader } from '@/components/DashboardHeader';
import { StudyProgramCard } from '@/components/StudyProgramCard';
import { LevelGoalCard } from '@/components/LevelGoalCard';
import { DailyWordCard } from '@/components/DailyWordCard';
import { MascotGreeting } from '@/components/MascotGreeting';
import { KidModeEntryCard } from '@/components/kids/KidModeEntryCard';
import { LexoTileIcon } from '@/components/LexoLexaMascot';
import { cartoonT } from '@/api/cartoon';
import { OnboardingTour } from '@/components/OnboardingTour';
import { registerTourScroller } from '@/lib/tourRegistry';
import { FeatureAnnounceModal } from '@/components/FeatureAnnounceModal';
import { ReviewPromptModal } from '@/components/ReviewPromptModal';
import { AdBanner } from '@/components/ads/AdBanner';
import { bulkStorage } from '@/utils/storage';

const ASKED_KEY = 'lexis_notif_permission_asked';

type ThemeColors = ReturnType<typeof useThemeColors>;
type ColorKey = keyof ThemeColors;

// Saatin dilimine göre karşılama metni anahtarını seçer (cihaz saatine göre):
// 05:00–11:59 Günaydın, 12:00–17:59 İyi günler, 18:00–21:59 İyi akşamlar,
// 22:00–04:59 İyi geceler.
function greetingKeyForHour(hour: number): 'greeting' | 'greetingAfternoon' | 'greetingEvening' | 'greetingNight' {
  if (hour >= 5 && hour < 12) return 'greeting';
  if (hour >= 12 && hour < 18) return 'greetingAfternoon';
  if (hour >= 18 && hour < 22) return 'greetingEvening';
  return 'greetingNight';
}

interface QuickAction {
  key: string;
  icon: React.ComponentType<{ color?: string; size?: number }>;
  label: string;
  route: Parameters<typeof router.push>[0];
  bg: ColorKey;
  fg: ColorKey;
}


// V2 madde #6 (Faz 2) -- oyun tarafi zayif alan ozeti. Web'deki
// WEAK_DIFFICULTY_STRINGS ile birebir ayni tr/en metinler (bkz.
// web/src/app/(app)/dashboard/page.tsx).
const WEAK_DIFFICULTY_STRINGS: Partial<Record<Locale, { title: string; subtitle: string; cta: string; levelLabels: Record<string, string> }>> = {
  tr: {
    title: 'Zayıf Zorluk Seviyen',
    subtitle: 'Oyunlarda en çok yanlış yaptığın zorluk seviyeleri',
    cta: 'Oyun Oyna',
    levelLabels: { beginner: 'Başlangıç', intermediate: 'Orta', advanced: 'İleri' },
  },
  en: {
    title: 'Your Weak Difficulty Level',
    subtitle: 'Difficulty levels you miss most in games',
    cta: 'Play a Game',
    levelLabels: { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' },
  },
  nl: {
    title: 'Je zwakke moeilijkheidsniveau',
    subtitle: 'Moeilijkheidsniveaus die je in spellen het vaakst mist',
    cta: 'Een spel spelen',
    levelLabels: { beginner: 'Beginner', intermediate: 'Gemiddeld', advanced: 'Gevorderd' },
  },
  ko: {
    title: '취약한 난이도',
    subtitle: '게임에서 가장 많이 틀리는 난이도',
    cta: '게임 하기',
    levelLabels: { beginner: '입문', intermediate: '중급', advanced: '고급' },
  },
  zh: {
    title: '你的薄弱难度等级',
    subtitle: '你在游戏中最常答错的难度等级',
    cta: '玩游戏',
    levelLabels: { beginner: '入门', intermediate: '中级', advanced: '高级' },
  },
  ar: {
    title: 'مستوى الصعوبة الأضعف لديك',
    subtitle: 'مستويات الصعوبة التي تخطئ فيها أكثر في الألعاب',
    cta: 'العب لعبة',
    levelLabels: { beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' },
  },
  ru: {
    title: 'Ваш слабый уровень сложности',
    subtitle: 'Уровни сложности, на которых вы чаще всего ошибаетесь в играх',
    cta: 'Играть',
    levelLabels: { beginner: 'Начальный', intermediate: 'Средний', advanced: 'Продвинутый' },
  },
  de: {
    title: 'Dein schwaches Schwierigkeitslevel',
    subtitle: 'Schwierigkeitsstufen, bei denen du in Spielen am häufigsten danebenliegst',
    cta: 'Spiel spielen',
    levelLabels: { beginner: 'Anfänger', intermediate: 'Mittel', advanced: 'Fortgeschritten' },
  },
  fr: {
    title: 'Votre niveau de difficulté faible',
    subtitle: 'Les niveaux de difficulté que vous ratez le plus dans les jeux',
    cta: 'Jouer',
    levelLabels: { beginner: 'Débutant', intermediate: 'Intermédiaire', advanced: 'Avancé' },
  },
  es: {
    title: 'Tu nivel de dificultad débil',
    subtitle: 'Los niveles de dificultad que más fallas en los juegos',
    cta: 'Jugar',
    levelLabels: { beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Avanzado' },
  },
  it: {
    title: 'Il tuo livello di difficoltà debole',
    subtitle: 'I livelli di difficoltà che sbagli di più nei giochi',
    cta: 'Gioca',
    levelLabels: { beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Avanzato' },
  },
  ja: {
    title: '苦手な難易度',
    subtitle: 'ゲームで最も間違いが多い難易度',
    cta: 'ゲームで遊ぶ',
    levelLabels: { beginner: '初級', intermediate: '中級', advanced: '上級' },
  },
  pt: {
    title: 'Seu nível de dificuldade fraco',
    subtitle: 'Os níveis de dificuldade que você mais erra nos jogos',
    cta: 'Jogar',
    levelLabels: { beginner: 'Iniciante', intermediate: 'Intermediário', advanced: 'Avançado' },
  },
};

// Kullanıcı isteği (19 Eylül 2026): "sisteme girerken Alert olarak ekrana
// kutucuk çıkacak. Orada sınava yönlendirecez" -- önceki davranış (18 Eylül)
// needs_placement=true olduğunda hiç uyarı göstermeden sessizce router.replace
// ile sınava atıyordu; artık önce RN Alert.alert() ile bu kutucuk gösterilip
// CTA'ya basılınca yönlendiriliyor. Tek butonlu, cancelable:false -- sınav
// zorunlu akışın bir parçası olmaya devam ediyor, sadece artık kullanıcıya
// önce haber veriliyor. WEAK_DIFFICULTY_STRINGS ile aynı desen: tr/en dolu,
// diğer diller tr'ye düşer.
const PLACEMENT_ALERT_STRINGS: Partial<Record<Locale, { title: string; message: string; cta: string }>> = {
  tr: {
    title: 'Seviye Tespit Sınavı',
    message: 'Sana en uygun kelimeleri gösterebilmemiz için önce kısa bir seviye tespit sınavı çözmen gerekiyor.',
    cta: 'Sınava Başla',
  },
  en: {
    title: 'Placement Exam',
    message: 'To show you the right words for your level, you need to complete a short placement exam first.',
    cta: 'Start Exam',
  },
  nl: {
    title: 'Niveaubepaling',
    message: 'Om je de juiste woorden voor jouw niveau te tonen, moet je eerst een korte niveautest doen.',
    cta: 'Test starten',
  },
  ko: {
    title: '배치 시험',
    message: '수준에 맞는 단어를 보여 드리려면 먼저 짧은 배치 시험을 완료해야 합니다.',
    cta: '시험 시작',
  },
  zh: {
    title: '分级考试',
    message: '为了向你展示适合你水平的单词，你需要先完成一次简短的分级考试。',
    cta: '开始考试',
  },
  ar: {
    title: 'اختبار تحديد المستوى',
    message: 'لنعرض لك الكلمات المناسبة لمستواك، عليك أولاً إجراء اختبار قصير لتحديد المستوى.',
    cta: 'ابدأ الاختبار',
  },
  ru: {
    title: 'Тест на определение уровня',
    message: 'Чтобы показывать слова вашего уровня, сначала нужно пройти короткий тест.',
    cta: 'Начать тест',
  },
  de: {
    title: 'Einstufungstest',
    message: 'Damit wir dir passende Wörter für dein Niveau zeigen können, mach zuerst einen kurzen Einstufungstest.',
    cta: 'Test starten',
  },
  fr: {
    title: 'Test de niveau',
    message: 'Pour vous proposer des mots adaptés à votre niveau, faites d’abord un court test de niveau.',
    cta: 'Commencer le test',
  },
  es: {
    title: 'Prueba de nivel',
    message: 'Para mostrarte las palabras adecuadas a tu nivel, primero tienes que hacer una breve prueba de nivel.',
    cta: 'Empezar la prueba',
  },
  it: {
    title: 'Test di livello',
    message: 'Per mostrarti le parole adatte al tuo livello, devi prima completare un breve test di livello.',
    cta: 'Inizia il test',
  },
  ja: {
    title: 'レベル判定テスト',
    message: 'あなたのレベルに合った単語を表示するため、まず短いレベル判定テストを受けてください。',
    cta: 'テストを始める',
  },
  pt: {
    title: 'Teste de nivelamento',
    message: 'Para mostrar as palavras certas para o seu nível, primeiro faça um breve teste de nivelamento.',
    cta: 'Começar o teste',
  },
};

// 3 Aralik 2026 -- seviye tespiti artik atlanabilir: 'Simdilik Atla (A1)'
// secenegi + 3 gun sure; sure dolunca can_skip=false ve sinav zorunlu.
const PLACEMENT_SKIP_STRINGS: Partial<Record<Locale, { chooseMessage: string; mustMessage: string; skip: string }>> = {
  tr: {
    chooseMessage: 'Sana en uygun kelimeleri gösterebilmemiz için kısa bir seviye tespit sınavı çözebilirsin. İstersen şimdilik atlayıp A1 seviyesinden başlayabilirsin; 3 gün sonra sınav karşına çıkacak.',
    mustMessage: 'Seviye tespit sınavını atlama süren doldu. Sana en uygun kelimeleri gösterebilmemiz için kısa sınavı çözmen gerekiyor.',
    skip: 'Şimdilik Atla (A1)',
  },
  en: {
    chooseMessage: 'Take a short placement exam so we can show you the right words. Or skip for now and start at A1; the exam will come up again in 3 days.',
    mustMessage: 'Your 3 days are up. To show you the right words for your level, please complete the short placement exam.',
    skip: 'Skip for now (A1)',
  },
  nl: {
    chooseMessage: 'Doe een korte niveautest zodat we de juiste woorden kunnen tonen. Of sla over en begin op A1; over 3 dagen verschijnt de test opnieuw.',
    mustMessage: 'Je 3 dagen zijn voorbij. Doe de korte niveautest om de juiste woorden voor jouw niveau te zien.',
    skip: 'Nu overslaan (A1)',
  },
  ko: {
    chooseMessage: '짧은 배치 시험을 보면 수준에 맞는 단어를 보여 드립니다. 지금은 건너뛰고 A1부터 시작할 수도 있으며, 3일 후 시험이 다시 안내됩니다.',
    mustMessage: '3일이 지났습니다. 수준에 맞는 단어를 보여 드리려면 짧은 배치 시험을 완료해 주세요.',
    skip: '나중에 하기 (A1)',
  },
  zh: {
    chooseMessage: '参加简短的分级考试，我们就能为你展示合适的单词。你也可以先跳过，从 A1 开始；3 天后考试会再次出现。',
    mustMessage: '3 天期限已到。为了向你展示适合你水平的单词，请完成简短的分级考试。',
    skip: '暂时跳过 (A1)',
  },
  ar: {
    chooseMessage: 'يمكنك إجراء اختبار قصير لتحديد المستوى لنعرض لك الكلمات المناسبة. أو تخطَّه الآن وابدأ من A1، وسيظهر الاختبار مرة أخرى بعد 3 أيام.',
    mustMessage: 'انتهت مهلة الأيام الثلاثة. لنعرض لك الكلمات المناسبة لمستواك، يرجى إكمال الاختبار القصير.',
    skip: 'تخطَّ الآن (A1)',
  },
  ru: {
    chooseMessage: 'Пройдите короткий тест, чтобы мы показывали подходящие слова. Или пропустите и начните с A1; тест появится снова через 3 дня.',
    mustMessage: '3 дня истекли. Чтобы показывать слова вашего уровня, пожалуйста, пройдите короткий тест.',
    skip: 'Пропустить (A1)',
  },
  de: {
    chooseMessage: 'Mach einen kurzen Einstufungstest, damit wir dir die passenden Wörter zeigen. Oder überspringe ihn und starte bei A1; in 3 Tagen erscheint er wieder.',
    mustMessage: 'Deine 3 Tage sind um. Bitte mach den kurzen Einstufungstest, damit wir dir Wörter auf deinem Niveau zeigen können.',
    skip: 'Jetzt überspringen (A1)',
  },
  fr: {
    chooseMessage: 'Faites un court test de niveau pour voir les bons mots. Ou passez pour l’instant et commencez en A1 ; le test reviendra dans 3 jours.',
    mustMessage: 'Vos 3 jours sont écoulés. Pour voir des mots adaptés à votre niveau, veuillez faire le court test.',
    skip: 'Passer pour l’instant (A1)',
  },
  es: {
    chooseMessage: 'Haz una breve prueba de nivel para que te mostremos las palabras adecuadas. O sáltala por ahora y empieza en A1; volverá a aparecer en 3 días.',
    mustMessage: 'Se han acabado tus 3 días. Para mostrarte palabras de tu nivel, completa la breve prueba de nivel.',
    skip: 'Saltar por ahora (A1)',
  },
  it: {
    chooseMessage: 'Fai un breve test di livello per vedere le parole giuste. Oppure saltalo per ora e inizia da A1; il test ricomparirà tra 3 giorni.',
    mustMessage: 'I tuoi 3 giorni sono scaduti. Per mostrarti parole del tuo livello, completa il breve test.',
    skip: 'Salta per ora (A1)',
  },
  ja: {
    chooseMessage: '短いレベル判定テストを受けると、合った単語が表示されます。今はスキップしてA1から始めることもできます。3日後にテストがもう一度表示されます。',
    mustMessage: '3日間が過ぎました。レベルに合った単語を表示するため、短いレベル判定テストを受けてください。',
    skip: '今はスキップ (A1)',
  },
  pt: {
    chooseMessage: 'Faça um breve teste de nivelamento para vermos as palavras certas. Ou pule por enquanto e comece no A1; o teste volta a aparecer em 3 dias.',
    mustMessage: 'Os seus 3 dias acabaram. Para mostrar palavras do seu nível, faça o breve teste de nivelamento.',
    skip: 'Pular por enquanto (A1)',
  },
};

// 24 Eylul 2026 -- Adaptif Ogrenme Motoru Madde 3: periyodik yeniden
// seviye tespiti onerisi. PLACEMENT_ALERT_STRINGS'in aksine ZORUNLU DEGIL
// -- kapatilabilir kart (Alert.alert degil), backend needs_recheck=true
// dondugunde gosterilir (bkz. web/dashboard/page.tsx RECHECK_BANNER_STRINGS
// ile birebir ayni tr/en metinler).
const RECHECK_BANNER_STRINGS: Partial<Record<Locale, { title: string; message: string; cta: string; dismiss: string }>> = {
  tr: {
    title: 'Seviyeni Yeniden Kontrol Et',
    message: 'Son dönemki performansına göre seviyen değişmiş olabilir. Kısa bir sınavla seviyeni güncelleyebilirsin.',
    cta: 'Kısa Sınavı Başlat',
    dismiss: 'Daha sonra',
  },
  en: {
    title: 'Recheck Your Level',
    message: 'Your level may have shifted based on your recent performance. A short exam can update it.',
    cta: 'Start Short Exam',
    dismiss: 'Later',
  },
  nl: {
    title: 'Controleer je niveau opnieuw',
    message: 'Je niveau is mogelijk veranderd door je recente prestaties. Een korte test kan het bijwerken.',
    cta: 'Korte test starten',
    dismiss: 'Later',
  },
  ko: {
    title: '수준 다시 확인',
    message: '최근 성적에 따라 수준이 바뀌었을 수 있습니다. 짧은 시험으로 업데이트할 수 있습니다.',
    cta: '짧은 시험 시작',
    dismiss: '나중에',
  },
  zh: {
    title: '重新检测你的水平',
    message: '根据你最近的表现，你的水平可能已经变化。一次简短的考试可以更新它。',
    cta: '开始简短考试',
    dismiss: '以后再说',
  },
  ar: {
    title: 'أعد التحقق من مستواك',
    message: 'ربما تغيّر مستواك حسب أدائك الأخير. يمكنك تحديثه باختبار قصير.',
    cta: 'ابدأ الاختبار القصير',
    dismiss: 'لاحقاً',
  },
  ru: {
    title: 'Проверьте уровень ещё раз',
    message: 'Судя по последним результатам, ваш уровень мог измениться. Обновите его коротким тестом.',
    cta: 'Начать короткий тест',
    dismiss: 'Позже',
  },
  de: {
    title: 'Prüfe dein Niveau erneut',
    message: 'Dein Niveau hat sich vielleicht durch deine letzten Ergebnisse verändert. Ein kurzer Test aktualisiert es.',
    cta: 'Kurzen Test starten',
    dismiss: 'Später',
  },
  fr: {
    title: 'Revérifiez votre niveau',
    message: 'Votre niveau a peut-être changé d’après vos résultats récents. Un court test permet de le mettre à jour.',
    cta: 'Commencer le test court',
    dismiss: 'Plus tard',
  },
  es: {
    title: 'Vuelve a comprobar tu nivel',
    message: 'Tu nivel puede haber cambiado según tus últimos resultados. Una prueba corta lo actualiza.',
    cta: 'Empezar prueba corta',
    dismiss: 'Más tarde',
  },
  it: {
    title: 'Ricontrolla il tuo livello',
    message: 'Il tuo livello potrebbe essere cambiato in base ai risultati recenti. Un breve test lo aggiorna.',
    cta: 'Inizia il test breve',
    dismiss: 'Più tardi',
  },
  ja: {
    title: 'レベルを再確認',
    message: '最近の成績から、レベルが変わった可能性があります。短いテストで更新できます。',
    cta: '短いテストを始める',
    dismiss: 'あとで',
  },
  pt: {
    title: 'Verifique o seu nível novamente',
    message: 'O seu nível pode ter mudado com o seu desempenho recente. Um teste curto o atualiza.',
    cta: 'Começar o teste curto',
    dismiss: 'Mais tarde',
  },
};

const RECHECK_DISMISSED_KEY = 'lexis_recheck_dismissed_at';

export default function DashboardScreen() {
  // Tanıtım turu (12 Aralık 2026): hedef menü grubunu ekrana kaydırabilsin diye ScrollView ref'i kaydedilir
  const tourScrollRef = useRef<ScrollView>(null);
  useEffect(() => {
    registerTourScroller(tourScrollRef);
    return () => registerTourScroller(null);
  }, []);
  const { t, mt, locale, uiLocale, et } = useLocale();
  const c = useThemeColors();
  const { user } = useAuth();
  const fs = FRIENDS_STRINGS[locale] ?? FRIENDS_STRINGS.tr;
  const ds = DUELS_STRINGS[locale] ?? DUELS_STRINGS.tr;
  const lgs = LEAGUE_STRINGS[locale] ?? LEAGUE_STRINGS.tr;
  const qs = QUESTS_STRINGS[locale] ?? QUESTS_STRINGS.tr;
  const pas = (PLACEMENT_ALERT_STRINGS[locale] ?? PLACEMENT_ALERT_STRINGS.tr)!;
  const pss = (PLACEMENT_SKIP_STRINGS[locale] ?? PLACEMENT_SKIP_STRINGS.tr)!;
  const rs = REPORT_STRINGS[locale] ?? REPORT_STRINGS.tr;
  const rbs = (RECHECK_BANNER_STRINGS[locale] ?? RECHECK_BANNER_STRINGS.tr)!;
  // Madde 3: dismissible recheck onerisi -- zorunlu placement Alert'inin
  // aksine kullanici kapatabilir, kapatilirsa bugun icin bir daha gosterilmez.
  const [showRecheckBanner, setShowRecheckBanner] = useState(false);

  const { data: stats, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['stats-summary'],
    queryFn: statsApi.getSummary,
  });

  // Kullanıcı isteği (3 Kasım 2026) — hedef seviyeye ilerleme kartı.
  const qc = useQueryClient();
  const { data: levelGoal } = useQuery({
    queryKey: ['level-goal'],
    queryFn: levelGoalApi.get,
  });
  const [settingLevelGoal, setSettingLevelGoal] = useState(false);
  const handleSetLevelGoalTarget = (target: string) => {
    setSettingLevelGoal(true);
    levelGoalApi
      .setTarget(target)
      .then(() => qc.invalidateQueries({ queryKey: ['level-goal'] }))
      .catch(() => {
        /* sessizce yoksay -- kart eski durumda kalır, kullanıcı tekrar deneyebilir */
      })
      .finally(() => setSettingLevelGoal(false));
  };

  // Adaptif Öğrenme Motoru Madde 2 — haftalık çalışma programı kartı.
  const { data: studyProgram } = useQuery({
    queryKey: ['study-program-current'],
    queryFn: studyProgramApi.current,
  });

  // V2 madde #6 (Faz 2) -- kelime/oyun tarafi zayif alan widget'lari.
  const { data: weakDifficulty } = useQuery({
    queryKey: ['games-weak-difficulty'],
    queryFn: () => gamesApi.weakDifficulty(30, 3),
  });

  // 18 Eylül 2026 — kullanıcı isteği: "sisteme girer girmez hemen seviye
  // tespit sınavına yönlendirilsin" (mevcut + yeni kullanıcılar, tüm
  // platformlar). Her dashboard odağında backend'e sorulur; needs_placement
  // true ise tür/mod seçimi atlanıp doğrudan placement oturumuna yönlendirilir
  // (bkz. exam-prep.tsx deep-link mantığı, backend exams.py::get_placement_status).
  const { data: placementStatus } = useQuery({
    queryKey: ['exam-placement-status'],
    queryFn: examsApi.placementStatus,
  });

  useFocusEffect(
    useCallback(() => {
      if (placementStatus?.needs_placement) {
        const goExam = () =>
          router.replace({ pathname: '/(app)/exam-prep', params: { examType: 'placement', sessionMode: 'timed_mock' } });
        if (placementStatus.can_skip) {
          // 3 Aralik 2026 -- ilk giriste iki secenek: sinavi coz / simdilik atla (A1).
          Alert.alert(
            pas.title,
            pss.chooseMessage,
            [
              {
                text: pss.skip,
                style: 'cancel',
                onPress: () => {
                  examsApi
                    .skipPlacement()
                    .then(() => qc.invalidateQueries({ queryKey: ['exam-placement-status'] }))
                    .catch(() => {
                      /* sessizce yoksay -- bir sonraki odakta secenek tekrar sunulur */
                    });
                },
              },
              { text: pas.cta, onPress: goExam },
            ],
            { cancelable: false }
          );
        } else {
          // Atlama suresi dolmus (ya da atlama hic sunulmamis eski durum): zorunlu.
          Alert.alert(
            pas.title,
            placementStatus.skipped === false && placementStatus.completed_at == null ? pss.mustMessage : pas.message,
            [{ text: pas.cta, onPress: goExam }],
            { cancelable: false }
          );
        }
      }
    }, [placementStatus, pas, pss, qc])
  );

  useFocusEffect(
    useCallback(() => {
      if (placementStatus?.needs_placement) {
        // Zorunlu placement akisiyla cakismasin diye recheck sadece
        // placement zaten tamamlanmissa kontrol edilir.
        setShowRecheckBanner(false);
        return;
      }
      if (!placementStatus?.needs_recheck) {
        setShowRecheckBanner(false);
        return;
      }
      let cancelled = false;
      bulkStorage.getItem(RECHECK_DISMISSED_KEY).then((dismissedAt) => {
        if (cancelled) return;
        const today = new Date().toDateString();
        setShowRecheckBanner(dismissedAt !== today);
      });
      return () => {
        cancelled = true;
      };
    }, [placementStatus])
  );

  // Kullanıcı isteği (9 Eylül 2026): "ana ekrana bu sınav programı için bir
  // bölüm eklenecek mi" — Çalışma Programı zaten kendi alt-sekmesinde
  // (CalendarDays ikonu) her zaman erişilebilir durumda, ama dashboard'da
  // "bugün ne çalışmalıyım" sorusuna tek bakışta cevap veren bir özet yoktu.
  // day_of_week backend şemasında 0=Pazar..6=Cumartesi — JS Date.getDay() ile
  // birebir aynı, dönüşüm gerekmiyor (bkz. schedule.tsx DISPLAY_ORDER yorumu).
  const { data: scheduleItems } = useQuery({
    queryKey: ['schedule'],
    queryFn: scheduleApi.getAll,
  });
  const todayItems = (scheduleItems ?? [])
    .filter((it) => it.day_of_week === new Date().getDay())
    .sort((a, b) => a.time_slot.localeCompare(b.time_slot));

  // Kullanıcı geri bildirimi: kelime ekleyip/tekrar edip Dashboard'a geri
  // dönünce "Tekrar Bekleyen"/"Bugün Eklenen" sayıları güncellenmiyordu —
  // sadece uygulamadan tamamen çıkıp tekrar girince düzeliyordu. Sebep: bu
  // sekme, sekmeler arası geçişte unmount OLMUYOR, bu yüzden useQuery yalnızca
  // İLK açılışta veri çekiyor; Kelime Ekle/Flashcards gibi başka ekranlardan
  // dönüşte bu ekran odağı tekrar kazandığında hiçbir şey bu veriyi tazelemiyordu.
  // useFocusEffect ile sekme her odaklandığında (geri dönüldüğünde) istatistikleri
  // yeniden çekiyoruz — artık uygulamayı kapatıp açmaya gerek kalmıyor.
  // Kullanıcı geri bildirimi (4 Kasım 2026): "oyun puanım arttı ama Hedefine
  // Giden Yol'da ilerleme görünmedi" -- kök neden bug değildi, backend
  // hesaplaması doğruydu (canlıda doğrulandı); levelGoal React Query ile
  // çekiliyor ama bu ekran odağa her geldiğinde yeniden doğrulanmıyordu
  // (sadece hedef değiştirilince invalidate ediliyordu). Artık stats ile
  // AYNI odaklanma anında level-goal de invalidate edilip tazeleniyor.
  useFocusEffect(
    useCallback(() => {
      refetch();
      qc.invalidateQueries({ queryKey: ['level-goal'] });
    }, [refetch, qc])
  );

  useEffect(() => {
    // NOT (8 Eylül 2026): Eksik/kayıp push token'ı sessizce onarma işi artık
    // üst katmandaki (app)/_layout.tsx'e taşındı — orası sadece ilk açılışta
    // değil, uygulama HER ön plana gelişinde (AppState 'active') tekrar
    // deniyor, burasından çok daha güvenilir. Bu ekran sadece "hiç izin
    // sorulmadıysa soft-ask ekranını göster" görevini koruyor.
    (async () => {
      const asked = await bulkStorage.getItem(ASKED_KEY);
      if (!asked) {
        const timer = setTimeout(() => router.push('/(app)/notification-permission'), 1200);
        return () => clearTimeout(timer);
      }
    })();
  }, []);

  // Lexis Teach: öğretmen rolü olan hesaba ayrı giriş.
  const teachMe = useQuery({ queryKey: ['teach-me'], queryFn: teachApi.me, retry: false, staleTime: 5 * 60_000 });
  const isTeacher = !!teachMe.data?.organizations.some((o) => ['owner', 'admin', 'teacher'].includes(o.role));
  // Gruplu menü (8 Aralık 2026): taç = premium kilitli, ölçer = günlük sınırlı.
  const tr = locale === 'tr';
  const L = (trT: string, enT: string) => (tr ? trT : enT);
  const soonTag = locale === 'tr' || locale === 'en' ? '' : ` · ${examSoon(locale).soon}`;
  const mk = (key: string, icon: MenuGroup['items'][number]['icon'], label: string, route: string, bg: ColorKey, fg: ColorKey, badge?: 'crown' | 'gauge') =>
    ({ key, icon, label, route, bg: c[bg] as string, fg: c[fg] as string, badge });
  const otherExamsLabel = (l: string) => ({ tr: 'Diğer Sınavlar', en: 'Other Exams', ko: '기타 시험', zh: '其他考试', nl: 'Andere examens', ar: 'امتحانات أخرى', ru: 'Другие экзамены', de: 'Weitere Prüfungen', fr: 'Autres examens', es: 'Otros exámenes', it: 'Altri esami', ja: 'その他の試験', pt: 'Outros exames' } as Record<string, string>)[l] ?? 'Other Exams';
  const menuGroups: MenuGroup[] = [
    { key: 'start', title: L('Hızlı başlat', 'Quick start'), mascots: [{ who: 'lexo', pose: 'merhaba' }], items: [
      mk('addWord', Plus, t('addWordBtn'), '/(app)/words', 'primarySoft', 'primary'),
      mk('game', Play, t('startBtn'), '/(app)/game', 'accentSoft', 'accent', 'gauge'),
      mk('quiz', Zap, t('quiz'), '/(app)/quiz', 'warningSoft', 'warning', 'gauge'),
      mk('flashcards', Layers, t('flashcards'), '/(app)/flashcards', 'successSoft', 'success'),
    ] },
    { key: 'learn', title: L('Öğren', 'Learn'), mascots: [{ who: 'lexa', pose: 'dusunuyor' }], items: [
      mk('roleplay', MessagesSquare, L('Diyalog', 'Roleplay'), '/(app)/roleplay', 'primarySoft', 'primary', 'crown'),
      mk('articles', Newspaper, L('Makaleler', 'Articles'), '/(app)/articles', 'primarySoft', 'primary', 'crown'),
      mk('readingLab', FileText, L('Makale Çalışması', 'Article Study'), '/(app)/reading-lab', 'accentSoft', 'accent'),
      mk('news', Globe, 'News in Lexis', 'https://www.lexiswords.com/news', 'primarySoft', 'primary'),
      mk('clip', Music, clipT(locale).title, '/(app)/clip', 'accentSoft', 'accent', 'gauge'),
      mk('scan', ScanText, L('Görsel Tara', 'Scan Image'), '/(app)/image-scan', 'warningSoft', 'warning', 'crown'),
      mk('notes', NotebookPen, L('Çalışma Notlarım', 'Study Notes'), '/(app)/study-notes', 'accentSoft', 'accent', 'gauge'),
      mk('wordCards', Printer, L('Kelime Kartları', 'Word Cards'), '/(app)/word-cards', 'warningSoft', 'warning'),
      mk('homework', ClipboardList, teachT(locale).homework, '/(app)/homework', 'successSoft', 'success'),
    ] },
    { key: 'wordlab', title: wordLabT(locale).group, mascots: [], icon: WLGroupIcon, iconBg: c.primarySoft as string, iconFg: c.primary as string, items: [
      mk('wordSets', BookMarked, wordSetT(locale).title, '/(app)/word-sets', 'warningSoft', 'warning'),
      mk('collocations', Link2, collocLabel(locale), '/(app)/word-collocations', 'primarySoft', 'primary'),
      mk('wlTeach', WLTeachIcon, wordLabT(locale).teachTitle, '/(app)/word-lab-teach', 'primarySoft', 'primary'),
      mk('wlMap', WLMapIcon, wordLabT(locale).mapTitle, '/(app)/word-lab-map', 'accentSoft', 'accent'),
      mk('wlGhost', WLGhostIcon, wordLabT(locale).ghostTitle, '/(app)/word-lab-ghost', 'warningSoft', 'warning'),
      mk('wlRadio', WLRadioIcon, wordLabT(locale).radioTitle, '/(app)/word-lab-radio', 'successSoft', 'success'),
      mk('wlCard', WLCardIcon, wordLabT(locale).cardTitle, '/(app)/word-lab-card', 'primarySoft', 'primary'),
      mk('focus', Timer, (FOCUS_STRINGS[locale] ?? FOCUS_STRINGS.en).nav, '/(app)/focus', 'successSoft', 'success'),
      mk('character', UserRound, (CHARACTER_STRINGS[locale] ?? CHARACTER_STRINGS.en).nav, '/(app)/character', 'successSoft', 'success'),
    ] },
    { key: 'compete', title: L('Yarış ve arkadaşlar', 'Compete & friends'), mascots: [{ who: 'lexa', pose: 'mutlu' }], items: [
      mk('duels', Swords, ds.title, '/(app)/duels', 'primarySoft', 'primary', 'gauge'),
      mk('league', Trophy, lgs.title, '/(app)/league', 'warningSoft', 'warning', 'crown'),
      mk('quests', Map, qs.title, '/(app)/quests', 'accentSoft', 'accent'),
      mk('friends', Users, fs.title, '/(app)/friends', 'accentSoft', 'accent'),
    ] },
    { key: 'exam', title: L('Sınava hazırlan', 'Exam prep'), mascots: [{ who: 'lexo', pose: 'bekliyor' }], items: [
      mk('examPrep', GradCap, L('Sınav Hazırlık', 'Exam Prep'), '/(app)/exam-prep', 'primarySoft', 'primary'),
      mk('examProgram', CalendarDays, L('Program', 'Schedule'), '/(app)/schedule', 'dangerSoft', 'danger'),
      mk('essay', NotebookPen, essayT(uiLocale).title, '/(app)/essay-home', 'accentSoft', 'accent'),
      mk('tactics', Lightbulb, et.examTacticsPageTitle, '/(app)/exam-tactics', 'successSoft', 'success'),
    ] },
    { key: 'exams', title: L('Sınavlar', 'Exams'), mascots: [{ who: 'lexa', pose: 'dusunuyor' }], items: [
      mk('liveExams', Radio, L('Canlı Sınavlar', `Live Exams${soonTag}`), '/(app)/live-exams', 'dangerSoft', 'danger'),
      mk('mockYds', GradCap, L('YDS Deneme', `YDS Mock${soonTag}`), '/(app)/mock?type=yds', 'primarySoft', 'primary'),
      mk('mockYokdil', GradCap, L('YÖKDİL Deneme', `YÖKDİL Mock${soonTag}`), '/(app)/mock?type=yokdil', 'accentSoft', 'accent'),
      mk('otherExams', GradCap, otherExamsLabel(locale), '/(app)/exams', 'warningSoft', 'warning'),
      mk('examResults', BarChart3, L('Sınav Sonuç Analizi', `Exam Result Analysis${soonTag}`), '/(app)/exam-results', 'successSoft', 'success'),
      mk('errorWorkshop', Wrench, L('Hata Atölyesi', `Mistake Workshop${soonTag}`), '/(app)/error-workshop', 'dangerSoft', 'danger'),
    ] },
    { key: 'progress', title: L('İlerleme', 'Progress'), mascots: [{ who: 'lexo', pose: 'mutlu' }], items: [
      mk('stats', BarChart3, t('stats'), '/(app)/stats', 'primarySoft', 'primary'),
      mk('report', FileBarChart2, rs.title, '/(app)/report', 'successSoft', 'success'),
      mk('rewards', Award, (REWARDS_STRINGS[locale] ?? REWARDS_STRINGS.en ?? REWARDS_STRINGS.tr).title, '/(app)/rewards', 'warningSoft', 'warning'),
    ] },
    { key: 'lexolexa', title: 'Lexo & Lexa', mascots: [{ who: 'lexo', pose: 'merhaba' }, { who: 'lexa', pose: 'merhaba' }], items: [
      mk('hub', LexoTileIcon, cartoonT(locale).tile, '/(app)/lexo-lexa-hub', 'primarySoft', 'primary'),
      mk('book', BookMarked, L('Dijital Kitap', 'Digital Book'), '/(app)/digital-book', 'accentSoft', 'accent'),
      mk('lexoGames', Gamepad2, L('Lexo Oyunları', 'Lexo Games'), '/(app)/lexo-games', 'successSoft', 'success'),
      mk('stickers', Sticker, L('Çıkartmalar', 'Stickers'), '/(app)/lexo-stickers', 'warningSoft', 'warning'),
    ] },
  ];
  const menuSocial = {
    title: socialT(locale).title,
    all: L('Tümü', 'All'),
    legendCrown: L('Premium özellik', 'Premium feature'),
    legendGauge: L('Günlük sınırlı', 'Daily limit'),
  };

  const greetingText = t(greetingKeyForHour(new Date().getHours()));

  return (
    <ScreenContainer refreshing={isRefetching} onRefresh={refetch} padded={false} scrollRef={tourScrollRef}>
      {/* Kullanıcı geri bildirimi (24 Eylül 2026): dashboard zaten ana
          ekran olduğu için üstteki Geri/Ana Menü satırı (ScreenNavBar)
          ve tanıtım turu "?" ikonu buraya yakışmıyordu — ikisi de
          kaldırıldı. Onboarding turu ilk ziyarette hâlâ otomatik açılıyor
          (showTrigger={false} sadece görünür ikonu gizliyor, bkz.
          OnboardingTour.tsx), sadece elle yeniden açma yolu şimdilik yok. */}
      <OnboardingTour showTrigger={false} groups={menuGroups.map((g) => ({ key: g.key, title: g.title }))} />
      <FeatureAnnounceModal />
      <ReviewPromptModal />
      <DashboardHeader
        greeting={`${greetingText}${user?.display_name ? `, ${user.display_name}` : ''} 👋`}
        subtitle={t('dailySummarySubtitle')}
      />

      <View style={styles.content}>
        {/* Maskot karşılama (24 Eylül 2026, Madde 3c) — günün durumuna göre
            ruh hali değişen bir maskot + konuşma balonu. Kendi veri
            çekmiyor, bu ekranın zaten sahip olduğu `stats`'ı kullanıyor. */}
        <KidModeEntryCard />

        {!isLoading && stats && (
          <MascotGreeting
            streak={stats.current_streak}
            todayAdded={stats.today_added}
            dailyGoal={stats.daily_goal}
          />
        )}

        {/* Günlük Kelime Avı (24 Eylül 2026, Madde 2 seçimi) — kendi sorgusunu
            kendi yapan soft-disable kart, bugünün kelimesi yoksa hiç render
            edilmez. */}
        <TeachEntry enabled={isTeacher} />
        <DailyWordCard />

        {/* Kullanıcı isteği (3 Kasım 2026): ana seviye -> hedef seviye
            ilerleme kartı. Kullanıcı isteğiyle (aynı gün) DashboardHeader
            (Seviye durumu) ve Günlük Kelime Avı kartının HEMEN ALTINA taşındı. */}
        {!!levelGoal?.available && (
          <LevelGoalCard
            goal={levelGoal}
            locale={locale}
            settingTarget={settingLevelGoal}
            onSetTarget={handleSetLevelGoalTarget}
          />
        )}


        {/* Günün Kelimesi, Referans/Davet Programı (zaten profile.tsx'te
            var), Çalışma Takvimi, zayıf konu özeti (zaten report.tsx'te var)
            ve zayıf kelime türü özeti (zaten stats.tsx'te var) 25 Kasım 2026
            ana sayfa sadeleştirmesinde kaldırıldı -- bileşen dosyaları
            duruyor ama bazıları artık hiçbir yerden kullanılmıyor. */}

        <DashboardMenu groups={menuGroups} social={menuSocial} />

        <AdBanner style={{ marginTop: spacing.sm }} />
      </View>
    </ScreenContainer>
  );
}

function StatTile({
  icon: Icon,
  label,
  value,
  bg,
  fg,
  color: c,
}: {
  icon: React.ComponentType<{ color?: string; size?: number }>;
  label: string;
  value: string;
  bg: ColorKey;
  fg: ColorKey;
  color: ThemeColors;
}) {
  return (
    <Card style={styles.tile}>
      <View style={[styles.tileIcon, { backgroundColor: c[bg] }]}>
        <Icon color={c[fg]} size={16} />
      </View>
      <Text style={{ fontSize: 17, fontWeight: '700', color: c.text }}>{value}</Text>
      <Text style={{ fontSize: 11, color: c.textMuted, marginTop: 2, textAlign: 'center' }}>{label}</Text>
    </Card>
  );
}

// 25 Eylül 2026 -- Bento Modern/Gamified canvas'ı canlıya alınırken bulunan
// gerçek bug: bu karo daha önce arka plan/kenarlık/etiket rengini SABİT
// (#FFFFFF/#F1F1F4/#374151) veriyordu -- koyu temada bu, koyu arka plan
// üzerinde beyaz kutular olarak görünüyordu. Artık Card ile aynı desende
// (bkz. components/ui/Card.tsx) useThemeColors()'tan geliyor, iki temada
// da doğru.
function ActionTile({
  icon: Icon,
  label,
  onPress,
  bg,
  fg,
}: {
  icon: React.ComponentType<{ color?: string; size?: number }>;
  label: string;
  onPress: () => void;
  bg: string;
  fg: string;
}) {
  const c = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionTile,
        { backgroundColor: c.surface, borderColor: c.border, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={[styles.tileIcon, { backgroundColor: bg }]}>
        <Icon color={fg} size={17} />
      </View>
      <Text style={[styles.actionLabel, { color: c.text }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  weakTopicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  weakTopicBtn: {
    borderWidth: 1.5,
    borderRadius: radius.sm,
    paddingVertical: 6,
    paddingHorizontal: spacing.sm,
  },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
  grid: { flexDirection: 'row', gap: spacing.sm },
  tile: { flex: 1, alignItems: 'center', paddingVertical: spacing.md, gap: spacing.xs },
  tileIcon: { width: 38, height: 38, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: spacing.sm },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  actionTile: {
    width: '31%',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: 4,
  },
  actionLabel: { fontSize: 11.5, fontWeight: '600', textAlign: 'center' },
  examBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  examBannerIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  examBannerTitle: { fontSize: 14.5, fontWeight: '700' },
  examBannerSubtitle: { fontSize: 12, marginTop: 2, lineHeight: 16 },
  examBannerCtaRow: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: spacing.xs },
  examBannerCta: { fontSize: 12.5, fontWeight: '700' },
  todayHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  todayHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  todayTitle: { fontSize: 14, fontWeight: '700' },
  todayViewAll: { fontSize: 11.5, fontWeight: '600' },
  todayEmpty: { fontSize: 12.5, marginTop: spacing.sm },
  todayItemRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  todayItemTime: { fontSize: 12, fontWeight: '700', width: 42 },
  todayItemActivity: { fontSize: 12.5, fontWeight: '500', flex: 1 },
});
