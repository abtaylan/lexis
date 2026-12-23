// src/app/(app)/offline-content.tsx — "Çevrimdışı içerik": paketleri indir, yer kullanımını gör, sil.
// Geri çubuğu ScreenContainer tarafından otomatik eklenir (navParent.ts AUTO_BACK_SCREENS).
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { CheckCircle2, Download, Trash2 } from 'lucide-react-native';
import { useLocale } from '@/i18n';
import { offlineT } from '@/i18n/offlineStrings';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useOnlineStatus } from '@/lib/offline/network';
import { queueCount } from '@/lib/offline/queue';
import { PACK_IDS, type PackId, downloadPack, downloadAll, clearOffline, getMeta, usage } from '@/lib/offline/packs';

function fmtBytes(b: number): string {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)} KB`;
  return `${(b / 1024 / 1024).toFixed(1)} MB`;
}

export default function OfflineContentScreen() {
  const { locale } = useLocale();
  const t = offlineT(locale);
  const c = useThemeColors();
  const online = useOnlineStatus();
  const [meta, setMeta] = useState<Partial<Record<PackId, number>>>({});
  const [busy, setBusy] = useState<PackId | 'all' | null>(null);
  const [frac, setFrac] = useState(0);
  const [use, setUse] = useState({ bytes: 0, entries: 0 });
  const [pending, setPending] = useState(0);
  const [err, setErr] = useState(false);

  const refresh = useCallback(async () => {
    setMeta(await getMeta()); setUse(await usage()); setPending(await queueCount());
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const label: Record<PackId, [string, string]> = {
    words: [t.words, t.wordsD], games: [t.games, t.gamesD], exams: [t.exams, t.examsD],
    reading: [t.reading, t.readingD], progress: [t.progress, t.progressD], songs: [t.songs, t.songsD],
  };

  const run = async (id: PackId) => {
    if (!online) { Alert.alert(t.needOnline); return; }
    setErr(false); setBusy(id); setFrac(0);
    const ok = await downloadPack(id, setFrac);
    setBusy(null); if (!ok) setErr(true); void refresh();
  };
  const runAll = async () => {
    if (!online) { Alert.alert(t.needOnline); return; }
    setErr(false); setBusy('all'); setFrac(0);
    const ok = await downloadAll((id, f) => setFrac((PACK_IDS.indexOf(id) + f) / 5));
    setBusy(null); if (!ok) setErr(true); void refresh();
  };
  const clear = () => Alert.alert(t.clear, t.clearAsk, [
    { text: t.cancel, style: 'cancel' },
    { text: t.ok, style: 'destructive', onPress: async () => { await clearOffline(); void refresh(); } },
  ]);

  return (
    <ScreenContainer>
      <Text style={{ color: c.text, fontSize: 24, fontWeight: '800' }}>{t.title}</Text>
      <Text style={{ color: c.textSecondary, fontSize: 14, marginTop: 4, marginBottom: spacing.md }}>{t.sub}</Text>
      <Text style={{ color: c.textMuted, fontSize: 12, marginBottom: spacing.md }}>{t.tip}</Text>

      <Button title={busy === 'all' ? `${t.downloading} ${Math.round(frac * 100)}%` : t.all} onPress={runAll} loading={busy === 'all'} disabled={busy !== null} icon={<Download size={18} color="#FFFFFF" />} />
      {err ? <Text style={{ color: c.danger, marginTop: spacing.sm, fontSize: 13 }}>{t.error}</Text> : null}

      <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
        {PACK_IDS.map((id) => {
          const ts = meta[id];
          return (
            <Card key={id}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.text, fontSize: 16, fontWeight: '700' }}>{label[id][0]}</Text>
                  <Text style={{ color: c.textSecondary, fontSize: 12, marginTop: 2 }}>{label[id][1]}</Text>
                  <Text style={{ color: ts ? c.success : c.textMuted, fontSize: 12, marginTop: 4 }}>
                    {busy === id ? `${t.downloading} ${Math.round(frac * 100)}%` : ts ? `${t.downloaded} · ${new Date(ts).toLocaleString(locale)}` : t.never}
                  </Text>
                </View>
                {ts && busy !== id ? <CheckCircle2 size={20} color={c.success} /> : null}
              </View>
              <View style={{ marginTop: spacing.sm, borderRadius: radius.md }}>
                <Button variant="secondary" title={busy === id ? t.downloading : t.downloaded && ts ? `↻ ${label[id][0]}` : label[id][0]} onPress={() => run(id)} loading={busy === id} disabled={busy !== null} />
              </View>
            </Card>
          );
        })}
      </View>

      <Card style={{ marginTop: spacing.lg }}>
        <Text style={{ color: c.text, fontSize: 14 }}>{t.storage}: {fmtBytes(use.bytes)} · {use.entries} {t.items}</Text>
        {pending > 0 ? <Text style={{ color: c.warning, fontSize: 13, marginTop: 4 }}>{t.pending}: {pending}</Text> : null}
        <View style={{ marginTop: spacing.sm }}>
          <Button variant="danger" title={t.clear} onPress={clear} icon={<Trash2 size={16} color="#FFFFFF" />} disabled={busy !== null} />
        </View>
      </Card>
    </ScreenContainer>
  );
}
