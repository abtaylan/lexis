import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Plus, Clock, Play, Zap, Layers, BarChart3, Users, GraduationCap, ChevronRight, CalendarDays, Swords, Trophy, Map, FileBarChart2, MessagesSquare, NotebookPen, ScanText, Lightbulb, Printer, Newspaper, Share2 } from 'lucide-react-native';
import { socialT } from '@/constants/socialLinks';
import { useLocale } from '@/i18n';
import type { Locale } from '@/i18n/locales';
import { FRIENDS_STRINGS } from '@/i18n/friendsStrings';
import { DUELS_STRINGS } from '@/i18n/duelsStrings';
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
import { LexoTileIcon } from '@/components/LexoLexaMascot';
import { cartoonT } from '@/api/cartoon';
import { OnboardingTour } from '@/components/OnboardingTour';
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
const WEAK_DIFFICULTY_STRINGS: Record<'tr' | 'en' | 'nl' | 'ko' | 'zh', { title: string; subtitle: string; cta: string; levelLabels: Record<string, string> }> = {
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
};

// Kullanıcı isteği (19 Eylül 2026): "sisteme girerken Alert olarak ekrana
// kutucuk çıkacak. Orada sınava yönlendirecez" -- önceki davranış (18 Eylül)
// needs_placement=true olduğunda hiç uyarı göstermeden sessizce router.replace
// ile sınava atıyordu; artık önce RN Alert.alert() ile bu kutucuk gösterilip
// CTA'ya basılınca yönlendiriliyor. Tek butonlu, cancelable:false -- sınav
// zorunlu akışın bir parçası olmaya devam ediyor, sadece artık kullanıcıya
// önce haber veriliyor. WEAK_DIFFICULTY_STRINGS ile aynı desen: tr/en dolu,
// diğer diller tr'ye düşer.
const PLACEMENT_ALERT_STRINGS: Record<'tr' | 'en' | 'nl' | 'ko' | 'zh', { title: string; message: string; cta: string }> = {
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
};

// 3 Aralik 2026 -- seviye tespiti artik atlanabilir: 'Simdilik Atla (A1)'
// secenegi + 3 gun sure; sure dolunca can_skip=false ve sinav zorunlu.
const PLACEMENT_SKIP_STRINGS: Record<'tr' | 'en' | 'nl' | 'ko' | 'zh', { chooseMessage: string; mustMessage: string; skip: string }> = {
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
};

const RECHECK_DISMISSED_KEY = 'lexis_recheck_dismissed_at';

export default function DashboardScreen() {
  const { t, mt, locale, et } = useLocale();
  const c = useThemeColors();
  const { user } = useAuth();
  const fs = FRIENDS_STRINGS[locale] ?? FRIENDS_STRINGS.tr;
  const ds = DUELS_STRINGS[locale] ?? DUELS_STRINGS.tr;
  const lgs = LEAGUE_STRINGS[locale] ?? LEAGUE_STRINGS.tr;
  const qs = QUESTS_STRINGS[locale] ?? QUESTS_STRINGS.tr;
  const pas = PLACEMENT_ALERT_STRINGS[locale] ?? PLACEMENT_ALERT_STRINGS.tr;
  const pss =
    (PLACEMENT_SKIP_STRINGS as Record<string, (typeof PLACEMENT_SKIP_STRINGS)['tr']>)[locale] ??
    PLACEMENT_SKIP_STRINGS.tr;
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

  // Hızlı işlemler grid'i — onaylanan tasarım canvas'ındaki (Main.dc.html) 3
  // sütunlu, ikon-üstte/etiket-altta düzeniyle birebir aynı 6 kısayol.
  // Mesajlar ve Premium artık ayrı kart kısayolu değil — Mesajlar başlıktaki
  // (DashboardHeader) simgeden, Premium ise profil sekmesinden erişiliyor.
  const quickActions: QuickAction[] = [
    { key: 'addWord', icon: Plus, label: t('addWordBtn'), route: '/(app)/words', bg: 'primarySoft', fg: 'primary' },
    { key: 'game', icon: Play, label: t('startBtn'), route: '/(app)/game', bg: 'accentSoft', fg: 'accent' },
    { key: 'quiz', icon: Zap, label: t('quiz'), route: '/(app)/quiz', bg: 'warningSoft', fg: 'warning' },
    { key: 'flashcards', icon: Layers, label: t('flashcards'), route: '/(app)/flashcards', bg: 'successSoft', fg: 'success' },
    { key: 'stats', icon: BarChart3, label: t('stats'), route: '/(app)/stats', bg: 'primarySoft', fg: 'primary' },
    { key: 'friends', icon: Users, label: fs.title, route: '/(app)/friends', bg: 'accentSoft', fg: 'accent' },
    { key: 'articles', icon: Newspaper, label: locale === 'tr' ? 'Makaleler' : 'Articles', route: '/(app)/articles' as QuickAction['route'], bg: 'primarySoft', fg: 'primary' },
    { key: 'wordCards', icon: Printer, label: locale === 'tr' ? 'Kelime Kartları' : 'Word Cards', route: '/(app)/word-cards', bg: 'warningSoft', fg: 'warning' },
  ];

  const greetingText = t(greetingKeyForHour(new Date().getHours()));

  return (
    <ScreenContainer refreshing={isRefetching} onRefresh={refetch} padded={false}>
      {/* Kullanıcı geri bildirimi (24 Eylül 2026): dashboard zaten ana
          ekran olduğu için üstteki Geri/Ana Menü satırı (ScreenNavBar)
          ve tanıtım turu "?" ikonu buraya yakışmıyordu — ikisi de
          kaldırıldı. Onboarding turu ilk ziyarette hâlâ otomatik açılıyor
          (showTrigger={false} sadece görünür ikonu gizliyor, bkz.
          OnboardingTour.tsx), sadece elle yeniden açma yolu şimdilik yok. */}
      <OnboardingTour showTrigger={false} />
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
        {!isLoading && stats && (
          <MascotGreeting
            streak={stats.current_streak}
            todayAdded={stats.today_added}
            dailyGoal={stats.daily_goal}
          />
        )}

        {!isLoading && stats && (
          <View style={styles.grid}>
            <StatTile icon={BookOpen} label={t('totalWords')} value={String(stats.total_words)} bg="primarySoft" fg="primary" color={c} />
            <StatTile icon={Plus} label={t('addedToday')} value={String(stats.today_added)} bg="successSoft" fg="success" color={c} />
            <StatTile icon={Clock} label={t('dueReview')} value={String(stats.learning)} bg="accentSoft" fg="accent" color={c} />
          </View>
        )}

        <Pressable
          onPress={() => router.push('/(app)/schedule')}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <Card style={{ paddingVertical: spacing.md, paddingHorizontal: spacing.md, gap: 0 }}>
            <View style={styles.todayHeaderRow}>
              <View style={styles.todayHeaderLeft}>
                <CalendarDays color={c.primary} size={17} />
                <Text style={[styles.todayTitle, { color: c.text }]}>{t('todayScheduleTitle')}</Text>
              </View>
              <View style={styles.todayHeaderLeft}>
                <Text style={[styles.todayViewAll, { color: c.primary }]}>{t('todayScheduleViewAll')}</Text>
                <ChevronRight color={c.primary} size={13} />
              </View>
            </View>
            {todayItems.length === 0 ? (
              <Text style={[styles.todayEmpty, { color: c.textMuted }]}>{t('todayScheduleEmpty')}</Text>
            ) : (
              <View style={{ gap: 6, marginTop: spacing.sm }}>
                {todayItems.map((it) => (
                  <View key={it.id} style={styles.todayItemRow}>
                    <Text style={[styles.todayItemTime, { color: c.primary }]}>{it.time_slot}</Text>
                    <Text style={[styles.todayItemActivity, { color: c.text }]} numberOfLines={1}>
                      {it.activity}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </Card>
        </Pressable>

        {/* V2 Yol Haritası §1.1 (9 Eylül 2026) — Sınav Hazırlık Alanı artık ayrı,
            öne çıkan bir banner olarak gösteriliyor (kullanıcı isteği: küçük
            kısayol karosu yeterince görünür değildi, "Hızlı işlemler"
            bölümünün üstünde kendi alanı olsun istendi). Ekranın kendisi
            (exam-prep.tsx) native_lang=tr + learning_lang=en dışındaki
            kullanıcılara nazik bir "kullanılamıyor" mesajı gösteriyor, bu
            yüzden burada profile göre koşullu gizleme yapılmadı (basit/
            tutarlı: giriş noktası her zaman görünür). */}
        <Pressable
          onPress={() => router.push('/(app)/exam-prep')}
          style={({ pressed }) => [styles.examBanner, { backgroundColor: c.warningSoft, opacity: pressed ? 0.85 : 1 }]}
        >
          <View style={[styles.examBannerIcon, { backgroundColor: c.surface }]}>
            <GraduationCap color={c.warning} size={22} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.examBannerTitle, { color: c.text }]}>{et.pageTitle}</Text>
            <Text style={[styles.examBannerSubtitle, { color: c.textMuted }]} numberOfLines={2}>
              {et.pageSubtitle}
            </Text>
            <View style={styles.examBannerCtaRow}>
              <Text style={[styles.examBannerCta, { color: c.warning }]}>{et.bannerCta}</Text>
              <ChevronRight color={c.warning} size={14} />
            </View>
          </View>
        </Pressable>

        {/* Adaptif Öğrenme Motoru Madde 3: dismissible periyodik yeniden
            seviye tespiti önerisi. */}
        {showRecheckBanner && (
          <Card style={{ marginTop: spacing.sm }}>
            <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
              <View style={[styles.examBannerIcon, { backgroundColor: c.surface }]}>
                <GraduationCap color={c.warning} size={20} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: c.text }}>{rbs.title}</Text>
                <Text style={{ fontSize: 13, color: c.textMuted, marginTop: 2 }}>{rbs.message}</Text>
                <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
                  <Pressable
                    onPress={() =>
                      router.push({ pathname: '/(app)/exam-prep', params: { examType: 'placement', sessionMode: 'timed_mock' } })
                    }
                    style={({ pressed }) => [
                      { paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius.md, backgroundColor: c.warning, opacity: pressed ? 0.85 : 1 },
                    ]}
                  >
                    <Text style={{ fontSize: 13, fontWeight: '600', color: c.surface }}>{rbs.cta}</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setShowRecheckBanner(false);
                      bulkStorage.setItem(RECHECK_DISMISSED_KEY, new Date().toDateString());
                    }}
                    style={({ pressed }) => [{ paddingVertical: 8, paddingHorizontal: 14, opacity: pressed ? 0.6 : 1 }]}
                  >
                    <Text style={{ fontSize: 13, fontWeight: '600', color: c.textMuted }}>{rbs.dismiss}</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </Card>
        )}

        {/* Adaptif Öğrenme Motoru Madde 2: haftalık program kartı. Zayıf
            konuları zaten içerdiği için gösterildiğinde eski "Zayıf Konuların"
            kartı gizlenir. */}
        {!!studyProgram?.available && studyProgram.focus_topics.length > 0 && (
          <StudyProgramCard program={studyProgram} locale={locale} />
        )}

        {/* Günlük Kelime Avı (24 Eylül 2026, Madde 2 seçimi) — kendi sorgusunu
            kendi yapan soft-disable kart, bugünün kelimesi yoksa hiç render
            edilmez. */}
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

        {/* V2 madde #6 (Faz 2): zayıf zorluk seviyesi özeti — kullanıcı isteği
            (25 Eylül 2026): "Zayıf Zorluk Seviyen bölümünde Odak konular
            mantığına geçilsin, içine tıklayınca yeni bir ekran açılsın".
            StudyProgramCard'daki "Odak konular" özet karosuyla aynı desen:
            burada sadece küçük, tıklanabilir bir özet var; tam liste artık
            weak-difficulty.tsx'te (bkz. app/(app)/weak-difficulty.tsx) —
            ekran kendi sorgusunu aynı queryKey ile tekrar çekiyor. */}
        {!!weakDifficulty?.items?.length && (
          <Pressable
            onPress={() => router.push('/(app)/weak-difficulty')}
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          >
            <Card style={{ marginTop: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: c.text }}>
                  {(WEAK_DIFFICULTY_STRINGS[locale as 'tr' | 'en'] ?? WEAK_DIFFICULTY_STRINGS.tr).title}
                </Text>
                <Text style={{ fontSize: 12, color: c.textMuted, marginTop: 2 }} numberOfLines={1}>
                  {(WEAK_DIFFICULTY_STRINGS[locale as 'tr' | 'en'] ?? WEAK_DIFFICULTY_STRINGS.tr).subtitle}
                </Text>
              </View>
              <ChevronRight color={c.textMuted} size={18} />
            </Card>
          </Pressable>
        )}

        <View>
          <Text style={[styles.sectionLabel, { color: c.textMuted }]}>{t('quickActions')}</Text>
          <View style={styles.actionsGrid}>
            {quickActions.map((a) => (
              <ActionTile
                key={a.key}
                icon={a.icon}
                label={a.label}
                onPress={() => router.push(a.route)}
                bg={c[a.bg]}
                fg={c[a.fg]}
              />
            ))}
          </View>
        </View>

        {/* Sıralama (leaderboard) artık burada değil, kendi alt-sekmesinde
            (bkz. (app)/leaderboard.tsx, (app)/_layout.tsx) — 31 Ağustos 2026
            kullanıcı talebi. Burada açılan boşluk V2 §6.3 Faz 3'e (10 Eylül
            2026): Düello/Lig/Görev Haritası kısayolları — friends.tsx'teki
            gibi kendi alt-sekmeleri yok, buradan açılıyorlar. */}
        <View>
          <Text style={[styles.sectionLabel, { color: c.textMuted }]}>{mt('phase3SectionLabel')}</Text>
          <View style={styles.actionsGrid}>
            <ActionTile icon={Swords} label={ds.title} onPress={() => router.push('/(app)/duels')} bg={c.primarySoft} fg={c.primary} />
            <ActionTile icon={Trophy} label={lgs.title} onPress={() => router.push('/(app)/league')} bg={c.warningSoft} fg={c.warning} />
            <ActionTile icon={Map} label={qs.title} onPress={() => router.push('/(app)/quests')} bg={c.accentSoft} fg={c.accent} />
            <ActionTile icon={FileBarChart2} label={rs.title} onPress={() => router.push('/(app)/report')} bg={c.successSoft} fg={c.success} />
            {/* Roleplay/diyalog botu (24 Eylül 2026, Madde 2 -- ikinci
                seçim) -- diğerleriyle AYNI kısayol grid'i. */}
            <ActionTile
              icon={MessagesSquare}
              label={locale === 'tr' ? 'Diyalog' : 'Roleplay'}
              onPress={() => router.push('/(app)/roleplay')}
              bg={c.primarySoft}
              fg={c.primary}
            />
            {/* "Çalışma Notlarım" (16 Ekim 2026 kullanıcı isteği: "Çalışma
                notlarım bölümü mobile gelmeli, Sosyal rekabet bölümüne
                ekleyelim") — Diyalog ile AYNI desen: kendi sekmesi yok,
                buradan açılıyor (bkz. study-notes.tsx, _layout.tsx). */}
            <ActionTile
              icon={NotebookPen}
              label={locale === 'tr' ? 'Çalışma Notlarım' : 'Study Notes'}
              onPress={() => router.push('/(app)/study-notes')}
              bg={c.accentSoft}
              fg={c.accent}
            />
            {/* "Görsel Tara" — premium özellik (10 Kasım 2026 kullanıcı
                isteği, Behçet): bir görseldeki metni okur, çevirir, kelime
                listesi çıkarır. Çalışma Notlarım ile AYNI desen: kendi
                sekmesi yok, buradan açılıyor (bkz. image-scan.tsx). Premium
                kilidi ekranın kendisinde (is_premium=false ise upsell kartı
                gösteriliyor) — tile'ın kendisi her zaman görünür. */}
            <ActionTile
              icon={ScanText}
              label={locale === 'tr' ? 'Görsel Tara' : 'Scan Image'}
              onPress={() => router.push('/(app)/image-scan')}
              bg={c.warningSoft}
              fg={c.warning}
            />
            {/* "Sınav Taktikleri" (2 Aralık 2026 kullanıcı isteği): alt sekme
                çubuğundaki 7. (kırık ikonlu) sekme kaldırıldı, bölüm artık
                Görsel Tara'nın yanındaki bu kutucuktan açılıyor. */}
            <ActionTile
              icon={Lightbulb}
              label={et.examTacticsPageTitle}
              onPress={() => router.push('/(app)/exam-tactics')}
              bg={c.successSoft}
              fg={c.success}
            />
            {/* "Lexo & Lexa" çizgi film bölümü (3 Aralık 2026): bölüm listesi,
                bölüm kelimeleri + listeme ekle, mini quiz (bkz. lexo-lexa.tsx). */}
            <ActionTile
              icon={LexoTileIcon}
              label={cartoonT(locale).tile}
              onPress={() => router.push('/(app)/lexo-lexa-hub')}
              bg={c.primarySoft}
              fg={c.primary}
            />
            {/* "Sosyal Medya" (8 Aralık 2026): hesap ikonu + adı kutuları (bkz. social.tsx). */}
            <ActionTile
              icon={Share2}
              label={socialT(locale).title}
              onPress={() => router.push('/(app)/social')}
              bg={c.warningSoft}
              fg={c.warning}
            />
            {/* "Çengel Bulmaca" dashboard kısayolu 20 Kasım 2026'da
                kaldırıldı (kullanıcı isteği): ayrı bir özellikmiş gibi
                burada durmamalı, sadece Oyunlar sekmesindeki 11. mod
                olarak kalmalı (bkz. game.tsx). */}
          </View>
        </View>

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
