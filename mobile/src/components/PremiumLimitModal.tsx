// src/components/PremiumLimitModal.tsx — web'deki PremiumLimitModal'ın mobil karşılığı.
// api/client.ts interceptor'ı 403 premium_required / quota_exceeded gelince 'lexis:premium-limit' olayı yollar;
// bu modal (app) layout'unda bir kez mount edilir ve tüm ekranlarda uyarıyı gösterir.
import React, { useEffect, useState } from 'react';
import { DeviceEventEmitter, Modal, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Crown } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';

export const PREMIUM_LIMIT_EVENT = 'lexis:premium-limit';

interface Detail { code: string; feature: string; limit?: number; period?: string; min_tier?: string }

const TIER: Record<string, Record<string, string>> = {
  tr: { bronze: 'Bronz', silver: 'Gümüş', gold: 'Altın' },
  en: { bronze: 'Bronze', silver: 'Silver', gold: 'Gold' },
};
const FEATURE: Record<string, Record<string, string>> = {
  tr: {
    quiz_rounds: 'Quiz ve oyun turu', lexo_rounds: 'Lexo oyunu', telaffuz: 'Telaffuz', exam_questions: 'Sınav sorusu',
    duels: 'Düello', fishing: 'Olta Düellosu', roleplay: 'Diyalog pratiği (yapay zekâ)', image_scan: 'Görselden kelime', exam_full_mock: 'Tam deneme sınavı',
    detailed_report: 'Detaylı rapor', league_create: 'Özel lig oluşturma', article_levels: 'Makale seviyeleri',
  },
  en: {
    quiz_rounds: 'Quiz and game rounds', lexo_rounds: 'Lexo games', telaffuz: 'Pronunciation', exam_questions: 'Exam questions',
    duels: 'Duels', fishing: 'Fishing Duel', roleplay: 'Roleplay (AI conversation)', image_scan: 'Image scan', exam_full_mock: 'Full mock exam',
    detailed_report: 'Detailed report', league_create: 'Create custom league', article_levels: 'Article levels',
  },
};
const UI = {
  tr: {
    titleQuota: 'Günlük hakkın doldu', titleLock: 'Premium özellik', close: 'Kapat', see: "Premium'u Gör",
    quota: (n: string, per: string, l: number) => `${n} için ${per} ücretsiz hakkın (${l}) doldu. Premium ile sınırı artırabilir veya kaldırabilirsin.`,
    lock: (n: string, t: string) => `${n} ${t ? `${t} ve üzeri ` : 'premium '}üyelere özel.`,
    day: 'günlük', week: 'haftalık',
  },
  en: {
    titleQuota: 'Limit reached', titleLock: 'Premium feature', close: 'Close', see: 'See Premium',
    quota: (n: string, per: string, l: number) => `You have used your ${per} free limit (${l}) for ${n}. Premium raises or removes the limit.`,
    lock: (n: string, t: string) => `${n} is available to ${t ? `${t} and above` : 'premium'} members.`,
    day: 'daily', week: 'weekly',
  },
};

export function PremiumLimitModal() {
  const [d, setD] = useState<Detail | null>(null);
  const router = useRouter();
  const { locale } = useLocale();
  const c = useThemeColors();
  useEffect(() => {
    const sub = DeviceEventEmitter.addListener(PREMIUM_LIMIT_EVENT, (detail: Detail) => setD(detail));
    return () => sub.remove();
  }, []);
  const lang = locale === 'tr' ? 'tr' : 'en';
  const ui = UI[lang];
  const name = d ? (FEATURE[lang][d.feature] ?? d.feature) : '';
  const msg = !d ? '' : d.code === 'quota_exceeded'
    ? ui.quota(name, d.period === 'week' ? ui.week : ui.day, d.limit ?? 0)
    : ui.lock(name, d.min_tier ? (TIER[lang][d.min_tier] ?? d.min_tier) : '');
  return (
    <Modal visible={!!d} transparent animationType="fade" onRequestClose={() => setD(null)}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: spacing.lg }}>
        <View style={{ width: '100%', maxWidth: 360, backgroundColor: c.surface, borderRadius: radius.lg, padding: spacing.lg, alignItems: 'center' }}>
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.warningSoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
            <Crown color={c.warning} size={24} />
          </View>
          <Text style={{ color: c.text, fontSize: 16, fontWeight: '700', marginBottom: spacing.xs }}>
            {d?.code === 'quota_exceeded' ? ui.titleQuota : ui.titleLock}
          </Text>
          <Text style={{ color: c.textSecondary, fontSize: 13, textAlign: 'center', marginBottom: spacing.lg }}>{msg}</Text>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Pressable onPress={() => setD(null)} style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.md, borderWidth: 1, borderColor: c.border }}>
              <Text style={{ color: c.text, fontSize: 14 }}>{ui.close}</Text>
            </Pressable>
            <Pressable
              onPress={() => { setD(null); router.navigate('/(app)/premium' as never); }}
              style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.md, backgroundColor: c.primary }}
            >
              <Text style={{ color: '#fff', fontSize: 14, fontWeight: '700' }}>{ui.see}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
