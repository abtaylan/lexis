import React, { useEffect, useRef } from 'react';
import { AppState, Linking } from 'react-native';
import { Tabs, useSegments } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { CalendarDays, Trophy, User } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { WordsTabIcon, GameTabIcon, DashboardTabIcon } from '@/components/icons/TabIcons';
import { useNotificationsSetup } from '@/hooks/useNotificationsSetup';
import { openStoreReview } from '@/components/ReviewPromptModal';
import { router } from 'expo-router';
import { PremiumLimitModal } from '@/components/PremiumLimitModal';
import { KidTabBar } from '@/components/kids/KidTabBar';
import { KidPremiumModal } from '@/components/kids/KidPremiumModal';
import { isKidAllowedScreen, useKidMode } from '@/store/kidMode';
import { FocusSessionProvider } from '@/store/focusSession';
import { OfflineManager } from '@/components/OfflineManager';

// Alt sekme çubuğu — telefon ekranlarında 5 sekmenin metin etiketiyle sığmaması
// (tablet için tasarlanmış "Dashboard" gibi uzun etiketler dar ekranlarda
// kırpılıyor/taşıyordu) üzerine sadece ikon gösterilecek şekilde değiştirildi.
// Emoji yerine web'deki Sidebar.tsx ile birebir aynı lucide ikon seti
// kullanılıyor (lucide-react-native) — iki platform arasında görsel tutarlılık.
// Birlikte Çalış oturumu ekranlar arasında kopmasın diye sağlayıcı layout seviyesinde (14 Aralık 2026).
export default function AppTabsLayout() {
  return (
    <FocusSessionProvider>
      <AppTabsLayoutInner />
    </FocusSessionProvider>
  );
}

function AppTabsLayoutInner() {
  const { t, mt, lbLabels } = useLocale();
  const c = useThemeColors();
  const { requestPermissionAndRegister } = useNotificationsSetup();

  // Çocuk modu (12 Aralık 2026): açıkken yalnızca izinli ekranlar (isKidAllowedScreen) açılır; diğerleri
  // 'kids' ana ekranına döner. Alt sekme çubuğu KidTabBar ile değişir, premium penceresi gösterilmez.
  const { kidMode, kidReady } = useKidMode();
  const segments = useSegments();
  const screenName = segments[segments.length - 1];
  useEffect(() => {
    if (kidReady && kidMode && !isKidAllowedScreen(screenName)) router.replace('/(app)/kids' as Parameters<typeof router.replace>[0]);
  }, [kidReady, kidMode, screenName]);

  // KULLANICI İSTEĞİ (8 Eylül 2026): "bu kullanıcıların tamamına bildirim
  // gitmeli, her seferinde ben sana ios kullanıcı geldikçe bildirmeme gerek
  // yok, bunu çözmen lazım" — dashboard.tsx'teki tek seferlik (sadece ilk
  // mount'ta çalışan) self-heal yeterli değildi: bir kullanıcı OS izni
  // ekranını görmeden/atlayarak dashboard'u ilk açtığı anda kaçırırsa, ya da
  // izni DAHA SONRA telefon ayarlarından elle açarsa, uygulama bunu bir daha
  // asla yakalamıyordu — push_tokens'a hiç düşmüyordu.
  //
  // Artık bu kontrol, oturum açıkken kalıcı olan sekme katmanında (bu layout,
  // (app) grubuna her girişte bir kez mount olur ve tab değişiminde
  // UNMOUNT OLMAZ) hem ilk açılışta hem de her uygulama ön plana her
  // geldiğinde (AppState 'active') sessizce tekrar deneniyor: OS izni zaten
  // "granted" ise kullanıcıya hiçbir prompt çıkmadan token yeniden alınıp
  // backend'e kaydediliyor. Böylece kayıp/eksik push_tokens satırı, hangi
  // kullanıcı olursa olsun, elle takip etmeye gerek kalmadan kendi kendine
  // onarılıyor.
  const registeringRef = useRef(false);
  const ensureTokenRegistered = React.useCallback(async () => {
    if (registeringRef.current) return;
    registeringRef.current = true;
    try {
      const current = await Notifications.getPermissionsAsync();
      if (current.status === 'granted') {
        await requestPermissionAndRegister();
      }
    } catch {
      /* sessiz — kritik yol değil, bir sonraki ön plana gelişte tekrar denenir */
    } finally {
      registeringRef.current = false;
    }
  }, [requestPermissionAndRegister]);

  useEffect(() => {
    ensureTokenRegistered();
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        ensureTokenRegistered();
      }
    });
    return () => sub.remove();
  }, [ensureTokenRegistered]);

  // Duello daveti bildirimi (24 Eylul 2026) -- backend zaten notify_user()
  // ile hem uygulama-ici bildirim hem gercek push gonderiyordu (bkz.
  // duels.py::invite_friend_to_duel), ama bildirime DOKUNUNCA hicbir yere
  // yonlendirme yoktu -- kullanici sadece uygulamayi acmis oluyordu, davet
  // ekranini kendisi bulmasi gerekiyordu. Bu listener push'in `data` alanina
  // (bkz. push_service.py::send_push_batch data parametresi) gore doğru
  // ekrana yonlendiriyor. Bu layout (app) grubuna girildiginde bir kez
  // mount olup sekme degisiminde unmount olmadigi icin global bir yer.
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as
        | { type?: string; duelId?: string; route?: string; url?: string }
        | undefined;
      if (data?.type === 'duel_invite') {
        // Davet edilen kisi: bekleyen davetler listesi Düello ekraninda.
        router.push('/(app)/duels');
      } else if (data?.type === 'duel_invite_accept' && data.duelId) {
        // Daveti gonderen kisi: arkadasi kabul etti, oda hazir -- direkt
        // odaya gotur.
        router.push({ pathname: '/(app)/duel-room', params: { id: data.duelId } });
      } else if (data?.type === 'feature_announcement' && data.route) {
        // Genel ozellik duyurusu bildirimi (10 Kasim 2026, "Gorsel Tara"
        // duyurusuyla eklendi) -- backend'in gonderdigi data.route'a
        // dogrudan yonlendiriyor, ilerideki her yeni duyuru icin tekrar
        // kullanilabilir (bkz. send_feature_image_scan_notification.py).
        router.push(data.route as Parameters<typeof router.push>[0]);
      } else if (data?.type === 'store_review') {
        // Puan/yorum isteme duyurusu (2 Aralik 2026) -- bildirime dokununca
        // platformun magaza "yorum yaz" sayfasi aciliyor (iOS: App Store,
        // Android: Play Store). Bkz. backend/send_app_review_notification.py.
        openStoreReview().catch(() => {});
      } else if (data?.type === 'external_link' && data.url) {
        // Lexo & Lexa duyurusu (2 Aralik 2026) -- bildirime dokununca
        // YouTube kanalina yonlendirme. Guvenlik: sadece https ve YouTube
        // alan adlarina izin veriliyor (backend'den gelen data'ya kor
        // guvenmemek icin).
        if (/^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(data.url)) {
          Linking.openURL(data.url).catch(() => {});
        }
      }
    });
    return () => sub.remove();
  }, []);

  return (
    <>
    {kidMode ? <KidPremiumModal /> : <PremiumLimitModal />}
    <OfflineManager />
    <Tabs
      tabBar={kidMode ? () => <KidTabBar /> : undefined}
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textMuted,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{ title: t('dashboard'), tabBarIcon: ({ color, size }) => <DashboardTabIcon color={color} size={size ?? 22} /> }}
      />
      <Tabs.Screen
        name="words"
        options={{ title: t('words'), tabBarIcon: ({ color, size }) => <WordsTabIcon color={color} size={size ?? 21} /> }}
      />
      <Tabs.Screen
        name="game"
        options={{ title: mt('gameTabLabel'), tabBarIcon: ({ color, size }) => <GameTabIcon color={color} size={size ?? 23} /> }}
      />
      {/* Sıralama (leaderboard) — önceden dashboard'un içinde gömülüydü, artık
          kendi sekmesi (6 ikon toplamı). 31 Ağustos 2026 kullanıcı talebi. */}
      <Tabs.Screen
        name="leaderboard"
        options={{ title: lbLabels.title, tabBarIcon: ({ color, size }) => <Trophy color={color} size={size ?? 22} /> }}
      />
      <Tabs.Screen
        name="schedule"
        options={{ title: t('schedule'), tabBarIcon: ({ color, size }) => <CalendarDays color={color} size={size ?? 24} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: t('profile'), tabBarIcon: ({ color, size }) => <User color={color} size={size ?? 24} /> }}
      />
      <Tabs.Screen name="kids" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="kids-reinforce" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="kids-cartoon" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="kids-songs" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="kids-play" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="kids-wardrobe" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="kids-me" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="kids-board" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="offline-content" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="notifications" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="quiz" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="flashcards" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="stats" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="notification-permission" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="friends" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="messages" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="message-thread" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="user-profile" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="premium" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="exam-prep" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="exams" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="mock" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="cert-mock" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="live-exams" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="exam-results" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="error-workshop" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="exam-suggest" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="exam-grammar" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="exam-grammar-detail" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="essay-home" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="essay-lesson" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="essay-templates" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="essay-write" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="essay-phrases" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="essay-drafts" options={{ href: null, headerShown: false }} />
      {/* 11 Eylül 2026 düzeltmesi: exam-topic-practice.tsx eklendiğinde bu
          listeye href:null olarak eklenmeyi unutmuştuk — Expo Router,
          (app) grubundaki listelenmeyen her ekran dosyası için otomatik
          olarak alt sekme çubuğuna varsayılan ikonlu bir sekme EKLİYOR.
          Sonuç: kullanıcı sekme çubuğunun sonunda beklenmeyen/çirkin bir
          ikon gördü, tıklayınca da topic_tag parametresi olmadan boş/yarım
          kalan bir "Konu Pratiği" ekranı açılıyordu. Bu ekran zaten kendi
          başına bir giriş noktası değil — tek bir konuyu (topic_tag ile)
          pratik etmek için dashboard'daki "Zayıf Konuların" kartından
          (bkz. aşağıda dashboard.tsx) veya exam-grammar-detail/exam-prep
          içindeki "Bu Konuyu Pratik Et" CTA'larından açılıyor. Bu yüzden
          burada da diğerleri gibi sekme çubuğundan gizleniyor. */}
      <Tabs.Screen name="exam-topic-practice" options={{ href: null, headerShown: false }} />
      {/* V2 §6.3 Faz 3 (10 Eylül 2026) — Düello/Lig/Görev Haritası, friends
          ile aynı desen: kendi sekmesi yok, dashboard'daki kısayoldan
          açılıyor (bkz. dashboard.tsx). */}
      <Tabs.Screen name="duels" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="duel-room" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="fishing" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="bluff" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="arena" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="babel" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="phone" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="gold" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="team-live" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lava" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="escape" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="match" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="focus" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="character" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="harf" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="league" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="league-detail" options={{ href: null, headerShown: false }} />
      {/* V2 Faz 3 devami (10 Eylul 2026 -- "kendi arkadaslarimdan olusan
          ozel lig kurup kendi aramizda yarisabilmeliyim") */}
      <Tabs.Screen name="custom-leagues" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="custom-league-detail" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="quests" options={{ href: null, headerShown: false }} />
      {/* V2 öncelik #2 (11 Eylül 2026) — Rozetler ve Ödüller tam katalog
          ekranı, quests/duels ile aynı desen: kendi sekmesi yok, profildeki
          BadgeShowcase'teki "Tümünü Gör" kısayolundan açılıyor. */}
      <Tabs.Screen name="rewards" options={{ href: null, headerShown: false }} />
      {/* İstatistik & Raporlama V2 öncelik #3, madde A (11 Eylül 2026) —
          "Raporum" ekranı, rewards/quests ile aynı desen: kendi sekmesi yok,
          dashboard'daki Faz 3 kısayol grid'inden açılıyor. */}
      <Tabs.Screen name="report" options={{ href: null, headerShown: false }} />
      {/* Günlük Kelime Avı (24 Eylül 2026, Madde 2 seçimi) — rewards/report
          ile AYNI desen: kendi sekmesi yok, dashboard'daki DailyWordCard
          kısayolundan açılıyor. exam-topic-practice'teki 11 Eylül 2026
          düzeltmesinin AYNI uyarısı: burada listelenmezse Expo Router
          sekme çubuğuna varsayılan ikonlu, istenmeyen bir sekme ekler. */}
      <Tabs.Screen name="daily-word" options={{ href: null, headerShown: false }} />
      {/* Roleplay/diyalog botu (24 Eylül 2026, Madde 2 -- ikinci seçim) --
          daily-word ile AYNI desen: kendi sekmesi yok, dashboard'daki
          kısayoldan açılıyor. */}
      <Tabs.Screen name="roleplay" options={{ href: null, headerShown: false }} />
      {/* Kullanıcı isteği (25 Eylül 2026): "Odak konular"/"Zayıf Zorluk
          Seviyen" artık dashboard'da küçük, tıklanabilir özet karoları —
          tam liste bu iki ayrı ekranda. daily-word/roleplay ile AYNI
          desen: kendi sekmeleri yok, dashboard'daki özet karolarından
          açılıyorlar; exam-topic-practice'teki 11 Eylül 2026 düzeltmesinin
          AYNI uyarısı geçerli — burada listelenmezlerse Expo Router sekme
          çubuğuna varsayılan ikonlu, istenmeyen bir sekme ekler. */}
      <Tabs.Screen name="study-focus-topics" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="weak-difficulty" options={{ href: null, headerShown: false }} />
      {/* Canlı "Program Haritası" (15 Ekim 2026) — schedule.tsx'teki
          "Program Haritası" çipinden açılıyor, kendi sekmesi yok. */}
      <Tabs.Screen name="roadmap" options={{ href: null, headerShown: false }} />
      {/* "Çalışma Notlarım" (16 Ekim 2026 kullanıcı isteği) — roadmap ile
          AYNI desen: kendi sekmesi yok, dashboard'daki "Sosyal & Rekabet"
          kısayol grid'inden açılıyor (bkz. dashboard.tsx). */}
      <Tabs.Screen name="study-notes" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="study-notes-detail" options={{ href: null, headerShown: false }} />
      {/* "Görsel Tara" — premium özellik (10 Kasım 2026 kullanıcı isteği) —
          study-notes ile AYNI desen: kendi sekmesi yok, dashboard'daki
          "Sosyal & Rekabet" kısayol grid'inden açılıyor (bkz. dashboard.tsx). */}
      <Tabs.Screen name="image-scan" options={{ href: null, headerShown: false }} />
      {/* "Çengel Bulmaca" (18 Kasım 2026 kullanıcı isteği) — image-scan ile
          AYNI desen: kendi sekmesi yok, dashboard'daki kısayoldan açılıyor
          (bkz. dashboard.tsx). exam-topic-practice'teki 11 Eylül 2026
          düzeltmesinin AYNI uyarısı geçerli -- burada listelenmezse Expo
          Router sekme çubuğuna varsayılan ikonlu, istenmeyen bir sekme ekler. */}
      <Tabs.Screen name="crossword" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="clip" options={{ href: null, headerShown: false }} />
      {/* Listelenmeyen her (app) ekranı alt çubuğa kendiliğinden sekme ekler; telaffuz unutulduğu için 7. (üçgen ikonlu) sekme çıkıyordu. CI: mobile/scripts/check-tabs.js */}
      <Tabs.Screen name="telaffuz" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="word-lab-teach" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="word-lab-map" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="word-lab-ghost" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="word-lab-radio" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="word-lab-card" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="homework" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="homework-detail" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="word-sets" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="reading-lab" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="reading-lab-library" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="word-collocations" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="word-set-new" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="word-set" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="word-set-plan" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="word-set-study" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="crossword-puzzle" options={{ href: null, headerShown: false }} />
      {/* "Sınav Taktikleri" (2 Aralık 2026): exam-tactics.tsx listelenmediği için
          Expo Router alt çubuğa varsayılan (kırık ikonlu) 7. bir sekme ekliyordu.
          Artık sekme yok; dashboard'daki "Görsel Tara"nın yanındaki kutucuktan
          açılıyor (bkz. dashboard.tsx) ve exam-prep.tsx'teki bağlantıdan. */}
      <Tabs.Screen name="exam-tactics" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-lexa" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-lexa-hub" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="digital-book" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="digital-book-reader" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="word-cards" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="articles" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="articles-archive" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-games" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-roadmap" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-stickers" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="social" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-daily" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-treasure" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-kitchen" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-memory" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-balloon" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-train" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-hat" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-harf" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-search" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-spell" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-rain" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-sort" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-meteor" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-lang" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-groups" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-loan" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-wheel" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-summit" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-shop" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-cards" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-script" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-defense" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-tabu" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-cloze" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-story" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="lexo-listen" options={{ href: null, headerShown: false }} />
    </Tabs>
    </>
  );
}
