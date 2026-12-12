// ReviewPromptModal.tsx — uygulama-içi "Lexis'i puanla" penceresi
// (1 Aralık 2026 kullanıcı talebi: kullanıcılar Google Play / App Store'da
// güzel yorum ve puan bıraksın — ne kadar çok yorum/puan, o kadar çok görünürlük).
//
// Native modül (expo-store-review) EKLENMEDİ: yeni native bağımlılık yeni
// store build'i gerektirir, OTA ile gitmez. Bunun yerine doğrudan mağaza
// "yorum yaz" bağlantısı açılır (iOS: ?action=write-review, Android: market://).
// web/src/components/layout/ReviewPromptModal.tsx ile AYNI mantık ve içerik
// kaynağı (i18n/reviewPromptStrings.ts).
//
// Gösterim kuralı (kullanıcıyı sıkmamak için):
//  - Onboarding turu VE "yeni özellik" duyurusu bitmiş olmalı (modaller üst üste binmez).
//  - İlk açılıştan en az 3 gün geçmiş VE en az 3 farklı günde uygulama açılmış olmalı.
//  - "Puan ver" → bir daha gösterilmez. "Tekrar gösterme" → bir daha gösterilmez.
//  - "Daha sonra" → 45 gün sonra tekrar sorulur.
import React, { useEffect, useState } from 'react';
import { Linking, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Star, X } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { REVIEW_PROMPT_STRINGS } from '@/i18n/reviewPromptStrings';
import { radius, spacing } from '@/constants/theme';
import { bulkStorage } from '@/utils/storage';

const STATE_KEY = 'lexis_review_prompt_v1';
const ONBOARDING_SEEN_KEY = 'lexis_onboarding_tour_v2_seen';
const FEATURE_ANNOUNCE_SEEN_KEY = 'lexis_feature_announce_lingo_update_v1_seen';

const MIN_AGE_MS = 3 * 24 * 3600 * 1000;
const MIN_ACTIVE_DAYS = 3;
const SNOOZE_MS = 45 * 24 * 3600 * 1000;
const SHOW_DELAY_MS = 4000;

const APP_STORE_ID = '6806612758';
const ANDROID_PACKAGE = 'app.lexis.mobile';
const IOS_REVIEW_URL = `itms-apps://itunes.apple.com/app/id${APP_STORE_ID}?action=write-review`;
const IOS_REVIEW_WEB_URL = `https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`;
const ANDROID_MARKET_URL = `market://details?id=${ANDROID_PACKAGE}`;
const ANDROID_WEB_URL = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;

const NAVY = '#0B1E46';
const PRIMARY = '#378ADD';
const GOLD = '#FFC845';

interface ReviewState {
  first: number;
  days: string[];
  status?: 'rated' | 'never';
  snoozeUntil?: number;
}

async function loadState(): Promise<ReviewState> {
  try {
    const raw = await bulkStorage.getItem(STATE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as ReviewState;
      if (p && typeof p.first === 'number' && Array.isArray(p.days)) return p;
    }
  } catch {
    /* bozuk kayıt — sıfırdan başla */
  }
  return { first: Date.now(), days: [] };
}

async function saveState(s: ReviewState): Promise<void> {
  try {
    await bulkStorage.setItem(STATE_KEY, JSON.stringify(s));
  } catch {
    /* yut */
  }
}

export async function openStoreReview(): Promise<void> {
  const primary = Platform.OS === 'ios' ? IOS_REVIEW_URL : Platform.OS === 'android' ? ANDROID_MARKET_URL : ANDROID_WEB_URL;
  const fallback = Platform.OS === 'ios' ? IOS_REVIEW_WEB_URL : ANDROID_WEB_URL;
  try {
    await Linking.openURL(primary);
  } catch {
    try {
      await Linking.openURL(fallback);
    } catch {
      /* yut */
    }
  }
}

export function ReviewPromptModal() {
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const stateRef = React.useRef<ReviewState | null>(null);
  const s = REVIEW_PROMPT_STRINGS[locale] ?? REVIEW_PROMPT_STRINGS.tr;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;
    (async () => {
      const state = await loadState();
      const today = new Date().toISOString().slice(0, 10);
      if (!state.days.includes(today)) state.days = [...state.days, today].slice(-30);
      stateRef.current = state;
      await saveState(state);
      if (cancelled) return;

      if (state.status) return;
      if (state.snoozeUntil && Date.now() < state.snoozeUntil) return;
      if (Date.now() - state.first < MIN_AGE_MS) return;
      if (state.days.length < MIN_ACTIVE_DAYS) return;
      const [onboardingSeen, announceSeen] = await Promise.all([
        bulkStorage.getItem(ONBOARDING_SEEN_KEY),
        bulkStorage.getItem(FEATURE_ANNOUNCE_SEEN_KEY),
      ]);
      if (!onboardingSeen || !announceSeen) return;
      timer = setTimeout(() => {
        if (!cancelled) setOpen(true);
      }, SHOW_DELAY_MS);
    })();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  const finish = async (patch: Partial<ReviewState>) => {
    setOpen(false);
    const next = { ...(stateRef.current ?? { first: Date.now(), days: [] }), ...patch };
    stateRef.current = next;
    await saveState(next);
  };

  const onRate = async () => {
    await finish({ status: 'rated' });
    await openStoreReview();
  };
  const onLater = () => finish({ snoozeUntil: Date.now() + SNOOZE_MS });
  const onNever = () => finish({ status: 'never' });

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onLater}>
      <Pressable style={styles.backdrop} onPress={onLater}>
        <Pressable style={styles.card} onPress={() => {}}>
          <Pressable style={styles.closeBtn} onPress={onLater} hitSlop={10}>
            <X color="#fff" size={16} />
          </Pressable>

          <View style={styles.stars}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} size={34} color={GOLD} fill={GOLD} />
            ))}
          </View>
          <View style={styles.kickerPill}>
            <Text style={styles.kickerText}>{s.kicker}</Text>
          </View>
          <Text style={styles.headline}>{s.headline}</Text>
          <Text style={styles.subtitle}>{s.subtitle}</Text>

          <Pressable style={styles.ctaBtn} onPress={onRate}>
            <Text style={styles.ctaText}>{s.cta}</Text>
          </Pressable>
          <Pressable onPress={onLater} hitSlop={8} style={styles.linkBtn}>
            <Text style={styles.linkText}>{s.later}</Text>
          </Pressable>
          <Pressable onPress={onNever} hitSlop={8}>
            <Text style={styles.neverText}>{s.never}</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: NAVY,
    borderRadius: radius.xl + 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: spacing.xl,
    paddingTop: spacing.xxl,
    alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: spacing.lg,
    right: spacing.lg,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stars: { flexDirection: 'row', gap: 6, marginBottom: spacing.md },
  kickerPill: {
    backgroundColor: `${PRIMARY}1f`,
    borderWidth: 1,
    borderColor: `${PRIMARY}59`,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    marginBottom: spacing.md,
  },
  kickerText: { color: PRIMARY, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  headline: { color: '#fff', fontSize: 22, fontWeight: '800', lineHeight: 28, textAlign: 'center', marginBottom: spacing.xs },
  subtitle: { color: '#AAB6CF', fontSize: 13, lineHeight: 19, textAlign: 'center', marginBottom: spacing.lg },
  ctaBtn: {
    alignSelf: 'stretch',
    backgroundColor: PRIMARY,
    borderRadius: radius.full,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  ctaText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  linkBtn: { paddingVertical: 6 },
  linkText: { color: '#C5CFE6', fontSize: 13, textAlign: 'center' },
  neverText: { color: '#8C9BBE', fontSize: 11, textAlign: 'center', marginTop: 2 },
});
