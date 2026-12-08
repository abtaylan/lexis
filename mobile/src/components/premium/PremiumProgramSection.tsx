// src/components/premium/PremiumProgramSection.tsx — web'deki PremiumProgramSection'ın mobil karşılığı:
// üyelik seviyesi, kota sayaçları ve kurum kodu girişi. (Sosyal medya takibi zorunlu değil; kanıt yükleme mobilde yok.)
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, View } from 'react-native';
import { Crown, Gift } from 'lucide-react-native';
import { premiumProgramApi, type PremiumProgramStatus } from '@/api/premiumProgram';
import { useAuth } from '@/store/auth';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const TXT = {
  tr: {
    tier: { bronze: 'Bronz', silver: 'Gümüş', gold: 'Altın' } as Record<string, string>,
    feature: { quiz_rounds: 'Quiz ve oyun turu', telaffuz: 'Telaffuz', exam_questions: 'Sınav sorusu', duels: 'Düello' } as Record<string, string>,
    status: 'Üyelik durumun', free: 'Ücretsiz', until: 'tarihine kadar', unlimited: 'Sınırsız', daily: 'günlük', weekly: 'haftalık',
    codeTitle: 'Kurum kodun var mı?', placeholder: 'Örn. S-1A2B3C-4D5E', useCode: 'Kodu Kullan',
    ok: (t: string) => `Kod kabul edildi: ${t} üyelik açıldı.`, fail: 'Kod kullanılamadı.',
    active: (o: string, t: string) => `${o} — ${t} üyelik (aktif)`,
  },
  en: {
    tier: { bronze: 'Bronze', silver: 'Silver', gold: 'Gold' } as Record<string, string>,
    feature: { quiz_rounds: 'Quiz and game rounds', telaffuz: 'Pronunciation', exam_questions: 'Exam questions', duels: 'Duels' } as Record<string, string>,
    status: 'Your membership', free: 'Free', until: 'until', unlimited: 'Unlimited', daily: 'daily', weekly: 'weekly',
    codeTitle: 'Have an institution code?', placeholder: 'e.g. S-1A2B3C-4D5E', useCode: 'Use code',
    ok: (t: string) => `Code accepted: ${t} membership is active.`, fail: 'Code could not be used.',
    active: (o: string, t: string) => `${o} — ${t} membership (active)`,
  },
};

export function PremiumProgramSection() {
  const c = useThemeColors();
  const { locale } = useLocale();
  const { updateUser } = useAuth();
  const tx = locale === 'tr' ? TXT.tr : TXT.en;
  const [st, setSt] = useState<PremiumProgramStatus | null>(null);
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await premiumProgramApi.me();
      setSt(r);
      return r;
    } catch { return null; }
  }, []);
  useEffect(() => { load(); }, [load]);

  const redeem = async () => {
    setBusy(true); setMsg('');
    try {
      const r = await premiumProgramApi.redeem(code.trim());
      setCode('');
      const s = await load();
      if (s?.tier) await updateUser({ is_premium: true, premium_tier: s.tier, premium_until: s.until ?? undefined });
      setMsg(tx.ok(tx.tier[r.tier] ?? r.tier));
    } catch (e: unknown) {
      const d = (e as { response?: { data?: { detail?: unknown } } }).response?.data?.detail;
      setMsg(typeof d === 'string' ? d : tx.fail);
    } finally { setBusy(false); }
  };

  if (!st) return <ActivityIndicator color={c.primary} style={{ marginVertical: spacing.md }} />;
  const quotas = Object.entries(st.features).filter(([k, v]) => tx.feature[k] && v.limit !== undefined);
  const red = st.redemption;

  return (
    <View style={{ gap: spacing.md, marginTop: spacing.md }}>
      <Card>
        <View style={styles.row}>
          <Crown color={c.warning} size={18} />
          <Text style={{ color: c.text, fontWeight: '700', fontSize: 14, flex: 1 }}>
            {tx.status}: {st.tier ? `${tx.tier[st.tier]}${st.until ? ` (${new Date(st.until).toLocaleDateString(locale)} ${tx.until})` : ''}` : tx.free}
          </Text>
        </View>
        {quotas.map(([k, v]) => (
          <Text key={k} style={{ color: c.textSecondary, fontSize: 13, marginTop: 4 }}>
            {tx.feature[k]}: {v.limit == null ? tx.unlimited : `${v.used ?? 0}/${v.limit} (${v.period === 'week' ? tx.weekly : tx.daily})`}
          </Text>
        ))}
      </Card>

      <Card>
        <View style={styles.row}>
          <Gift color={c.primary} size={18} />
          <Text style={{ color: c.text, fontWeight: '700', fontSize: 14 }}>{tx.codeTitle}</Text>
        </View>
        {red && red.status === 'active' ? (
          <Text style={{ color: c.textSecondary, fontSize: 13 }}>{tx.active(red.org_name, tx.tier[red.tier] ?? red.tier)}</Text>
        ) : (
          <>
            <TextInput
              value={code}
              onChangeText={(v) => setCode(v.toUpperCase())}
              placeholder={tx.placeholder}
              placeholderTextColor={c.textMuted}
              autoCapitalize="characters"
              autoCorrect={false}
              style={{ borderWidth: 1, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, color: c.text, marginBottom: spacing.sm }}
            />
            <Button title={tx.useCode} loading={busy} disabled={busy || code.trim().length < 4} onPress={redeem} />
          </>
        )}
        {msg ? <Text style={{ color: c.primary, fontSize: 13, marginTop: spacing.sm }}>{msg}</Text> : null}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm } });
