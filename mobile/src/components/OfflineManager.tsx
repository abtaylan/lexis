// src/components/OfflineManager.tsx — çevrimdışı modun görünür yüzü (23 Aralık 2026).
//  - Ağ izleyicisini başlatır, bağlantı gelince yazma kuyruğunu + eski outbox'ı boşaltır, sorguları tazeler.
//  - Üstte ince "İnternet yok" şeridi gösterir (ekranların içeriğini itmez).
//  - İnternet ŞART olan ekranlarda (düello, lig, sohbet, odak odası…) "İnternet gerekli" ekranı gösterir;
//    altında standart mavi tam genişlik Geri çubuğu vardır.
import React, { useEffect, useState } from 'react';
import { AppState, DeviceEventEmitter, Text, View } from 'react-native';
import { usePathname } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WifiOff } from 'lucide-react-native';
import { api } from '@/api/client';
import { useLocale } from '@/i18n';
import { offlineT } from '@/i18n/offlineStrings';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { BackBar } from '@/components/lexo/BackBar';
import { screenNameOf } from '@/lib/navParent';
import { startNetworkWatcher, useOnlineStatus, isOnline } from '@/lib/offline/network';
import { flushQueue, queueCount } from '@/lib/offline/queue';
import { flushOfflineOutbox } from '@/utils/offlineOutbox';
import { autoRefresh } from '@/lib/offline/packs';

/** Canlı bağlantı şart olan ekranlar (rakip, sohbet, sıralama, kamera/AI vb.). */
const ONLINE_ONLY = new Set<string>([
  'duels', 'duel-room', 'league', 'league-detail', 'custom-leagues', 'custom-league-detail',
  'friends', 'social', 'messages', 'message-thread', 'user-profile', 'focus', 'roleplay',
  'image-scan', 'live-exams', 'premium',
]);

async function syncNow(qc: ReturnType<typeof useQueryClient>) {
  if (!isOnline()) return;
  let n = 0;
  try { n += await flushQueue(async (w) => { await api.request({ method: w.method, url: w.url, data: w.data, params: w.params, headers: { 'x-lexis-replay': '1' } }); }); } catch { /* yoksay */ }
  try { n += (await flushOfflineOutbox()).flushed; } catch { /* yoksay */ }
  if (n > 0) void qc.invalidateQueries();
}

export function OfflineManager() {
  const qc = useQueryClient();
  const online = useOnlineStatus();
  const pathname = usePathname();
  const { locale } = useLocale();
  const t = offlineT(locale);
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const [pending, setPending] = useState(0);

  useEffect(() => {
    startNetworkWatcher();
    void syncNow(qc).then(() => autoRefresh());
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') { void syncNow(qc); void autoRefresh(); } });
    const back = DeviceEventEmitter.addListener('lexis:back-online', () => { void syncNow(qc); });
    const ch = DeviceEventEmitter.addListener('lexis:queue-changed', () => { void queueCount().then(setPending); });
    void queueCount().then(setPending);
    return () => { sub.remove(); back.remove(); ch.remove(); };
  }, [qc]);

  const screen = screenNameOf(pathname);
  const gated = !online && ONLINE_ONLY.has(screen);

  return (
    <>
      {!online && !gated ? (
        <View pointerEvents="none" style={{ position: 'absolute', top: insets.top, left: 0, right: 0, zIndex: 50, alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.warning, paddingHorizontal: 12, paddingVertical: 3, borderBottomLeftRadius: radius.md, borderBottomRightRadius: radius.md, opacity: 0.95 }}>
            <WifiOff size={13} color="#FFFFFF" />
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>
              {pending > 0 ? `${t.offlineBanner} ${t.queuedBanner.replace('{n}', String(pending))}` : t.offlineBanner}
            </Text>
          </View>
        </View>
      ) : null}
      {gated ? (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 60, backgroundColor: c.background, paddingTop: insets.top + spacing.xl, paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + spacing.md, justifyContent: 'center' }}>
          <View style={{ alignItems: 'center', gap: spacing.md, flexGrow: 1, justifyContent: 'center' }}>
            <WifiOff size={44} color={c.textMuted} />
            <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>{t.needTitle}</Text>
            <Text style={{ color: c.textSecondary, fontSize: 14, textAlign: 'center', lineHeight: 20 }}>{t.needDesc}</Text>
          </View>
          <BackBar />
        </View>
      ) : null}
    </>
  );
}
