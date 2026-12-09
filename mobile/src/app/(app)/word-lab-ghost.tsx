// src/app/(app)/word-lab-ghost.tsx — "Hayalet Düello" (Kelime Atölyesi, 9 Aralık 2026). Web: web/src/app/(app)/word-lab/ghost/page.tsx
// Hayalet = kullanıcının o kelimedeki SON denemesi (doğru/yanlış + süre). Yoksa kolaylık katsayısından tahmin.
import React, { useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocale } from '@/i18n';
import { wordLabT } from '@/i18n/wordLabStrings';
import { wordLabApi, type GhostRound } from '@/api/wordLab';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { Btn, WLShell } from '@/components/wordlab/WLShell';
import { GhostMascot } from '@/components/wordlab/WLIcons';

export default function WordLabGhost() {
  const { locale } = useLocale();
  const s = wordLabT(locale);
  const c = useThemeColors();
  const [rounds, setRounds] = useState<GhostRound[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [me, setMe] = useState(0);
  const [ghost, setGhost] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const [needMore, setNeedMore] = useState(false);
  const t0 = useRef(Date.now());

  const start = async () => {
    setBusy(true); setErr(false); setNeedMore(false);
    try {
      const d = await wordLabApi.ghostStart(8);
      if (!d.available || !d.rounds) { setNeedMore(true); return; }
      setRounds(d.rounds); setIdx(0); setPicked(null); setMe(0); setGhost(0); t0.current = Date.now();
    } catch { setErr(true); } finally { setBusy(false); }
  };

  const r = rounds?.[idx];
  const done = !!rounds && idx >= rounds.length;
  const choose = (opt: string) => {
    if (!r || picked) return;
    const ms = Date.now() - t0.current;
    const ok = opt === r.answer;
    const g = r.ghost;
    const gms = Math.min(g.time_ms, 15000);
    setPicked(opt);
    if (ok && (!g.correct || ms <= gms)) setMe((v) => v + 1);
    else if (g.correct && (!ok || gms < ms)) setGhost((v) => v + 1);
  };
  const next = () => { setIdx((i) => i + 1); setPicked(null); t0.current = Date.now(); };

  return (
    <WLShell title={s.ghostTitle} sub={s.ghostSub} error={err} onRetry={start}>
      {!rounds ? (
        <View style={{ gap: spacing.sm }}>
          {needMore && <Text style={{ color: c.textMuted, textAlign: 'center' }}>{s.ghostNeed}</Text>}
          <Btn label={s.ghostStart} onPress={start} disabled={busy} />
        </View>
      ) : done ? (
        <View style={{ gap: spacing.md, alignItems: 'center' }}>
          <GhostMascot size={me > ghost ? 80 : 104} />
          <Text style={{ color: c.text, fontSize: 18, fontWeight: '800' }}>{me > ghost ? s.ghostWin : me < ghost ? s.ghostLose : s.ghostDraw}</Text>
          <Text style={{ color: c.textMuted }}>{s.ghostYou} {me} – {ghost} {s.ghostGhost}</Text>
          <Btn label={s.ghostAgain} onPress={start} />
        </View>
      ) : r ? (
        <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: c.primary, fontWeight: '800' }}>{s.ghostYou}: {me}</Text>
            <Text style={{ color: c.textMuted, fontWeight: '700' }}>{s.ghostRound} {idx + 1}/{rounds!.length}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><GhostMascot size={22} /><Text style={{ color: c.textMuted, fontWeight: '800' }}>{ghost}</Text></View>
          </View>
          <View style={{ backgroundColor: c.primarySoft, borderRadius: radius.lg, padding: spacing.lg, alignItems: 'center' }}>
            <Text style={{ color: c.text, fontSize: 28, fontWeight: '800' }}>{r.word}</Text>
          </View>
          {r.options.map((o) => {
            const isAns = o === r.answer;
            const bg = picked ? (isAns ? c.successSoft : o === picked ? c.dangerSoft : c.surface) : c.surface;
            return (
              <Pressable key={o} onPress={() => choose(o)} style={{ borderWidth: 1, borderColor: c.border, backgroundColor: bg, borderRadius: radius.lg, padding: 14 }}>
                <Text style={{ color: c.text, fontWeight: '700' }}>{o}</Text>
              </Pressable>
            );
          })}
          {picked && (
            <View style={{ gap: spacing.sm }}>
              <Text style={{ color: c.textMuted, fontSize: 12, textAlign: 'center' }}>
                {s.ghostGhost}: {r.ghost.correct ? '✓' : '✗'} · {(r.ghost.time_ms / 1000).toFixed(1)}s · {r.ghost.real ? s.ghostReal : s.ghostEstimated}
              </Text>
              <Btn label="→" onPress={next} />
            </View>
          )}
        </View>
      ) : null}
    </WLShell>
  );
}
