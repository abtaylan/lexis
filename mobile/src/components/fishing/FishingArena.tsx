// mobile/src/components/fishing/FishingArena.tsx — Olta Düellosu oyun alanı (mode='fishing') — web FishingArena.tsx'in mobil karşılığı.
// Bekleme odası duel-room.tsx'te; tur başlayınca (active) ve maç bitince (finished) bu bileşen devralır.
// Tur durumu 700 ms'de bir sorgulanır (polling; Realtime sonraki iyileştirme). Karar her zaman SUNUCUDA:
// ilk doğru cevap balığı tutar, yanlış cevap oltayı 1,8 sn dolandırır.
// Geri butonu: ScreenContainer'ın altta otomatik eklediği mavi Geri çubuğu (duel-room → duels).
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AxiosError } from 'axios';
import { Fish as FishIcon, Timer, Trophy } from 'lucide-react-native';
import { duelsApi, fishingApi } from '@/api/duels';
import type { DuelRoundPublic, DuelStatusResponse, FishKind } from '@/api/types';
import { fishStrings } from '@/i18n/fishingStrings';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { playFishing } from '@/lib/fishingSounds';
import { FishingScene, type ScenePhase } from './FishingScene';

const POLL_MS = 700;
const ADVANCE_AFTER_CATCH_MS = 2200;
const ADVANCE_AFTER_GONE_MS = 1300;

interface Props {
  duel: DuelStatusResponse;
  userId?: string;
  /** Üst ekranın durum çekimi (maç bittiğinde çağrılır). */
  onRefresh: () => void;
}

export function FishingArena({ duel, userId, onRefresh }: Props) {
  const { locale } = useLocale();
  const t = fishStrings(locale);
  const c = useThemeColors();

  const [round, setRound] = useState<DuelRoundPublic | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [clockOffset, setClockOffset] = useState(0); // sunucu - istemci (ms)
  const [lockUntilMs, setLockUntilMs] = useState<number | null>(null);
  const [wrongOpt, setWrongOpt] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const roundIndexRef = useRef<number | null>(null);
  const soundedRoundRef = useRef<number | null>(null);
  const finished = duel.status === 'finished';

  // ── tur durumu (polling) ──
  useEffect(() => {
    if (finished) return;
    let stop = false;
    const tick = async () => {
      try {
        let r = await duelsApi.getCurrentRound(duel.id);
        if (!r.started_at) r = await duelsApi.beginRound(duel.id);
        if (stop) return;
        if (r.server_now) setClockOffset(new Date(r.server_now).getTime() - Date.now());
        if (roundIndexRef.current !== r.round_index) {
          roundIndexRef.current = r.round_index;
          setWrongOpt(null);
          setLockUntilMs(null);
        }
        if (r.lock_until) setLockUntilMs(new Date(r.lock_until).getTime());
        setRound(r);
      } catch (err) {
        // 400 = düello artık aktif değil (bitti) → üst ekran durumu yenilesin
        if (err instanceof AxiosError && err.response?.status === 400) onRefresh();
      }
    };
    void tick();
    const id = setInterval(tick, POLL_MS);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [duel.id, finished, onRefresh]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 150);
    return () => clearInterval(id);
  }, []);

  // ── türetilmiş durum ──
  const serverNow = now + clockOffset;
  const endsMs = round?.ends_at ? new Date(round.ends_at).getTime() : null;
  const expired = endsMs !== null && serverNow > endsMs;
  const hasWinner = !!round?.winner_id;
  const over = hasWinner || expired;
  const locked = lockUntilMs !== null && lockUntilMs > serverNow;
  const secondsLeft = endsMs !== null ? Math.max(0, Math.ceil((endsMs - serverNow) / 1000)) : null;
  const matchMs = round?.match_ends_at ? new Date(round.match_ends_at).getTime() : null;
  const matchSecondsLeft = matchMs !== null ? Math.max(0, Math.ceil((matchMs - serverNow) / 1000)) : null;
  const iWon = hasWinner && round?.winner_id === userId;
  const roundIndex = round?.round_index;

  const phase: ScenePhase = hasWinner ? (iWon ? 'me-catch' : 'opp-catch') : expired ? 'gone' : locked ? 'tangled' : 'idle';

  // ses: tur sonucu bir kez çalınır
  useEffect(() => {
    if (roundIndex === undefined || !hasWinner || soundedRoundRef.current === roundIndex) return;
    soundedRoundRef.current = roundIndex;
    playFishing(iWon ? 'catch' : 'opponent');
  }, [roundIndex, hasWinner, iWon]);

  // tur bitince (balık tutuldu/kaçtı) kısa bir gösterimden sonra sıradaki tura geç
  useEffect(() => {
    if (finished || roundIndex === undefined || !over) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const attempt = async () => {
      if (cancelled) return;
      try {
        const st = await duelsApi.advanceRound(duel.id);
        if (st.status === 'finished') onRefresh();
      } catch {
        // diğer istemci zaten ilerletmiş olabilir; poll yeni turu getirir
      }
      if (!cancelled) timer = setTimeout(attempt, 1500);
    };
    timer = setTimeout(attempt, hasWinner ? ADVANCE_AFTER_CATCH_MS : ADVANCE_AFTER_GONE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [duel.id, finished, roundIndex, over, hasWinner, onRefresh]);

  const handlePick = async (opt: string) => {
    if (!round || busy || over || locked) return;
    setBusy(true);
    try {
      const res = await duelsApi.fish(duel.id, opt);
      if (res.locked && res.lock_until) {
        setLockUntilMs(new Date(res.lock_until).getTime());
        setWrongOpt(opt);
        playFishing('tangle');
      } else if (res.caught || res.round_over) {
        setRound((prev) =>
          prev
            ? {
                ...prev,
                winner_id: res.winner_id ?? prev.winner_id,
                correct_option: res.correct_option ?? prev.correct_option,
              }
            : prev,
        );
      }
    } catch {
      // 400 (süre doldu / tur bitti): sonraki poll durumu getirir
    } finally {
      setBusy(false);
    }
  };

  // ── skorlar ──
  const me = duel.participants.find((p) => p.user_id === userId);
  const opp = duel.participants.find((p) => p.user_id !== userId);
  const myScore = round?.scores?.[userId ?? ''] ?? me?.score ?? 0;
  const oppScore = round?.scores?.[opp?.user_id ?? ''] ?? opp?.score ?? 0;
  const initial = (name?: string | null) => (name || '?').trim()[0]?.toUpperCase() ?? '?';

  // ── maç bitti ──
  if (finished) {
    const mine = me?.score ?? 0;
    const theirs = opp?.score ?? 0;
    const title = mine > theirs ? t.wonTitle : mine < theirs ? t.lostTitle : t.drawTitle;
    const stage = duel.roadmap_stage ?? null;
    const node = duel.roadmap_node ?? null;
    const replay = async () => {
      if (!stage || !node) return;
      setReplaying(true);
      try {
        const d = await fishingApi.play(stage, node);
        router.replace({ pathname: '/(app)/duel-room', params: { id: d.id } });
      } catch {
        setReplaying(false);
      }
    };
    return (
      <Card style={{ gap: spacing.md, alignItems: 'center' }}>
        <Trophy color="#F59E0B" size={40} />
        <Text style={{ color: c.text, fontSize: 20, fontWeight: '700' }}>{title}</Text>
        <View style={{ alignSelf: 'stretch', gap: spacing.xs }}>
          {[...duel.participants].sort((a, b) => b.score - a.score).map((p, i) => (
            <View key={p.user_id} style={[styles.rankRow, { backgroundColor: c.surface, borderColor: c.border }]}>
              <Text style={{ color: c.textSecondary, fontSize: 13, flex: 1 }}>
                {i + 1}. {p.username || p.user_id.slice(0, 8)} {p.user_id === userId ? `(${t.youLabel})` : ''}
              </Text>
              <Text style={{ color: c.text, fontWeight: '700', fontSize: 14 }}>
                {p.score} {t.ptsLabel}
              </Text>
            </View>
          ))}
        </View>
        {stage ? (
          <View style={{ alignSelf: 'stretch', gap: spacing.sm }}>
            <Pressable
              onPress={() => router.replace('/(app)/fishing' as never)}
              style={[styles.btn, { backgroundColor: c.primary }]}
            >
              <Text style={styles.btnText}>{t.backToRoadmap}</Text>
            </Pressable>
            <Pressable
              onPress={replay}
              disabled={replaying}
              style={[styles.btn, { backgroundColor: c.surface, borderColor: c.border, borderWidth: 1, opacity: replaying ? 0.6 : 1 }]}
            >
              <Text style={[styles.btnText, { color: c.text }]}>{t.replayBtn}</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={() => router.replace('/(app)/duels')}
            style={[styles.btn, { backgroundColor: c.primary, alignSelf: 'stretch' }]}
          >
            <Text style={styles.btnText}>{t.backToLobby}</Text>
          </Pressable>
        )}
      </Card>
    );
  }

  const kind: FishKind = (round?.fish_kind as FishKind) ?? 'small';
  const fishName = { small: t.fishSmall, medium: t.fishMedium, big: t.fishBig, golden: t.fishGolden }[kind];
  const oppName = opp?.username || t.opponentLabel;

  let status = '';
  if (round) {
    if (hasWinner) status = iWon ? t.caughtYouTpl.replace('{n}', String(round.fish_points ?? 0)) : t.caughtOppTpl.replace('{name}', oppName);
    else if (expired) status = t.fishGone;
    else if (locked) status = t.tangled;
  }
  const statusColor = hasWinner && iWon ? '#16a34a' : locked ? c.danger : c.textMuted;

  return (
    <View style={{ gap: spacing.md }}>
      <View style={styles.topRow}>
        <View style={styles.inline}>
          <FishIcon color={c.primary} size={16} />
          <Text style={{ color: c.textSecondary, fontWeight: '700', fontSize: 14 }}>
            {t.fishCountTpl.replace('{n}', String(round?.fish_caught ?? 0)).replace('{target}', String(round?.fish_target ?? 10))}
          </Text>
        </View>
        <View style={styles.inline}>
          {matchSecondsLeft !== null && (
            <View style={styles.inline}>
              <Timer color={c.textMuted} size={14} />
              <Text style={{ color: c.textMuted, fontSize: 13 }}>
                {Math.floor(matchSecondsLeft / 60)}:{String(matchSecondsLeft % 60).padStart(2, '0')}
              </Text>
            </View>
          )}
          {secondsLeft !== null && !over && (
            <Text style={{ color: c.primary, fontWeight: '800', fontSize: 14 }}>{secondsLeft}s</Text>
          )}
        </View>
      </View>

      <FishingScene
        phase={phase}
        fishKind={kind}
        roundKey={roundIndex ?? 0}
        myInitial={initial(me?.username)}
        oppInitial={initial(opp?.username)}
        myScore={myScore}
        oppScore={oppScore}
      />

      <Card style={{ gap: spacing.sm }}>
        {!round ? (
          <View style={{ paddingVertical: spacing.lg, alignItems: 'center', gap: spacing.sm }}>
            <ActivityIndicator color={c.primary} />
            <Text style={{ color: c.textMuted, fontSize: 13 }}>{t.waitingOpponent}</Text>
          </View>
        ) : (
          <>
            <View style={styles.topRow}>
              <Text style={{ color: c.textMuted, fontSize: 12 }}>
                {fishName} · +{round.fish_points}
              </Text>
              <Text style={{ color: c.textMuted, fontSize: 12 }}>
                {me?.username} ({t.youLabel})
              </Text>
            </View>
            <Text style={{ color: c.text, fontSize: 16, fontWeight: '600', textAlign: 'center', paddingVertical: spacing.xs }}>
              {round.definition}
            </Text>
            <View style={{ gap: spacing.sm }}>
              {(round.options ?? []).map((opt) => {
                const isCorrect = over && round.correct_option === opt;
                const isWrong = wrongOpt === opt && !over;
                const bg = isCorrect ? c.successSoft : isWrong ? '#FDECEC' : c.surface;
                const border = isCorrect ? c.success : isWrong ? c.danger : c.border;
                return (
                  <Pressable
                    key={opt}
                    disabled={busy || over || locked}
                    onPress={() => handlePick(opt)}
                    style={({ pressed }) => [
                      styles.option,
                      { backgroundColor: bg, borderColor: border, opacity: busy || over || locked ? 0.7 : pressed ? 0.85 : 1 },
                    ]}
                  >
                    <Text style={{ color: c.text, fontSize: 16, fontWeight: '600', textAlign: 'center' }}>{opt}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={{ color: statusColor, fontSize: 13, fontWeight: '600', textAlign: 'center', minHeight: 18 }}>{status}</Text>
          </>
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  option: { minHeight: 52, justifyContent: 'center', borderWidth: 2, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  rankRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  btn: { alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, paddingVertical: spacing.md },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
