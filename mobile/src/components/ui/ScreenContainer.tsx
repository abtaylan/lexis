import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { usePathname } from 'expo-router';
import { BackBar } from '@/components/lexo/BackBar';
import { AUTO_BACK_SCREENS, screenNameOf } from '@/lib/navParent';
import { useBackVisible } from '@/lib/navBack';
import { FocusBanner } from '@/components/focus/FocusBanner';

interface ScreenContainerProps {
  children: React.ReactNode;
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  padded?: boolean;
  /** Dışarıdan kaydırmaya erişim (ör. tanıtım turu hedefi ekrana getirmek için). */
  scrollRef?: React.Ref<ScrollView>;
}

export function ScreenContainer({ children, scroll = true, refreshing, onRefresh, padded = true, scrollRef }: ScreenContainerProps) {
  const c = useThemeColors();
  // Geri kuralı (12 Aralık 2026): listedeki ekranlarda (veya ekran useScreenBack({visible}) ile
  // isterse) en altta mavi, tam genişlik Geri çubuğu OTOMATİK eklenir; bir ÜST ekrana döner.
  const pathname = usePathname();
  const forced = useBackVisible();
  const showBack = AUTO_BACK_SCREENS.has(screenNameOf(pathname)) || forced;
  const body = (
    <>
      {children}
      {showBack ? <BackBar /> : null}
    </>
  );
  const content = padded ? <View style={styles.padded}>{body}</View> : body;

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: c.background }]} edges={['top']}>
      <FocusBanner />
      {scroll ? (
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined}
        >
          {content}
        </ScrollView>
      ) : (
        <View style={styles.flex}>{content}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  padded: { padding: spacing.lg },
});
