// mobile/src/components/kids/KidPremiumModal.tsx — Çocuk modunda kota/premium kilidi penceresi (yetişkin PremiumLimitModal'ın çocuk karşılığı).
// Premium ANA HESABA bağlıdır (kota ve kilitleri sunucu belirler); burada sadece çocuk diliyle bildirilir.
// "Ebeveyn" düğmesi PIN ister; doğrulanırsa çocuk modundan çıkıp Premium sayfasına gider.
import React, { useEffect, useState } from 'react';
import { DeviceEventEmitter, Modal, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useLocale } from '@/i18n';
import { kidPremT } from '@/lib/kidPremiumStrings';
import { useKidMode } from '@/store/kidMode';
import { KidPinModal } from '@/components/kids/KidPinModal';

interface Detail { code: string; feature: string; min_tier?: string }
const EVENT = 'lexis:premium-limit';

export function KidPremiumModal() {
  const { locale } = useLocale();
  const t = kidPremT(locale);
  const { leaveKidMode } = useKidMode();
  const [d, setD] = useState<Detail | null>(null);
  const [pin, setPin] = useState(false);
  useEffect(() => {
    const sub = DeviceEventEmitter.addListener(EVENT, (detail: Detail) => setD(detail));
    return () => sub.remove();
  }, []);
  const quota = d?.code === 'quota_exceeded';
  return (
    <>
      <Modal visible={!!d && !pin} transparent animationType="fade" onRequestClose={() => setD(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(8,14,50,0.7)', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <View style={{ width: '100%', maxWidth: 360, backgroundColor: '#14286E', borderRadius: 28, padding: 22, alignItems: 'center', borderWidth: 3, borderColor: '#FFC83D' }}>
            <Text style={{ fontSize: 46 }}>{quota ? '⏳' : '👑'}</Text>
            <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', textAlign: 'center', marginTop: 6 }}>{quota ? t.quotaTitle : t.lockTitle}</Text>
            <Text style={{ color: '#CFD8FF', fontSize: 14, textAlign: 'center', marginTop: 8, lineHeight: 20 }}>{quota ? t.quotaMsg : t.lockMsg}</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 18, alignSelf: 'stretch' }}>
              <Pressable accessibilityRole="button" onPress={() => setD(null)} style={{ flex: 1, alignItems: 'center', paddingVertical: 13, borderRadius: 16, backgroundColor: '#4C6FFF', borderBottomWidth: 4, borderBottomColor: '#2E4FD0' }}>
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>{t.ok}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => setPin(true)} style={{ flex: 1, alignItems: 'center', paddingVertical: 13, borderRadius: 16, backgroundColor: '#FF8A3D', borderBottomWidth: 4, borderBottomColor: '#C85F1F' }}>
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>🔒 {t.parent}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      {pin && (
        <KidPinModal
          mode="verify"
          onCancel={() => setPin(false)}
          onDone={async () => { setPin(false); setD(null); await leaveKidMode(); router.replace('/(app)/premium' as never); }}
        />
      )}
    </>
  );
}
