// src/app/(app)/word-lab-map.tsx — "Karıştırma Haritam" (Kelime Atölyesi, 9 Aralık 2026). Web: web/src/app/(app)/word-lab/map/page.tsx
import React, { useMemo } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { fmtWL, wordLabT } from '@/i18n/wordLabStrings';
import { wordLabApi } from '@/api/wordLab';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { WLShell } from '@/components/wordlab/WLShell';

export default function WordLabMap() {
  const { locale } = useLocale();
  const s = wordLabT(locale);
  const c = useThemeColors();
  const { width } = useWindowDimensions();
  const q = useQuery({ queryKey: ['wl-map'], queryFn: wordLabApi.confusionMap });
  const data = q.data;
  const size = Math.min(width - spacing.lg * 2, 420);
  const nodes = useMemo(() => (data?.nodes ?? []).slice(0, 14), [data]);
  const pos = useMemo(() => {
    const m: Record<string, { x: number; y: number }> = {};
    const r = size / 2 - 46;
    nodes.forEach((n, i) => {
      const a = (i / Math.max(nodes.length, 1)) * Math.PI * 2 - Math.PI / 2;
      m[n.id] = { x: size / 2 + r * Math.cos(a), y: size / 2 + r * Math.sin(a) };
    });
    return m;
  }, [nodes, size]);
  const byId = Object.fromEntries((data?.nodes ?? []).map((n) => [n.id, n]));
  const edges = (data?.edges ?? []).filter((e) => pos[e.a] && pos[e.b]);

  return (
    <WLShell title={s.mapTitle} sub={s.mapSub} loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()}>
      {data && data.nodes.length === 0 ? (
        <Text style={{ color: c.textMuted, textAlign: 'center', paddingVertical: spacing.xl }}>{s.mapNone}</Text>
      ) : data ? (
        <View style={{ gap: spacing.md }}>
          <View style={{ alignItems: 'center' }}>
            <Svg width={size} height={size}>
              {edges.map((e, i) => (
                <Line key={i} x1={pos[e.a].x} y1={pos[e.a].y} x2={pos[e.b].x} y2={pos[e.b].y}
                  stroke={e.kind === 'meaning' ? c.warning : c.primary} strokeWidth={1 + e.strength * 2} opacity={0.6} />
              ))}
              {nodes.map((n) => (
                <React.Fragment key={n.id}>
                  <Circle cx={pos[n.id].x} cy={pos[n.id].y} r={5} fill={c.text} />
                  <SvgText x={pos[n.id].x} y={pos[n.id].y - 9} fontSize={11} fontWeight="700" fill={c.text} textAnchor="middle">{n.word}</SvgText>
                </React.Fragment>
              ))}
            </Svg>
          </View>
          <View style={{ flexDirection: 'row', gap: spacing.md, justifyContent: 'center' }}>
            <Text style={{ color: c.primary, fontSize: 12, fontWeight: '700' }}>● {s.mapSpelling}</Text>
            <Text style={{ color: c.warning, fontSize: 12, fontWeight: '700' }}>● {s.mapMeaning}</Text>
          </View>
          <View style={{ gap: spacing.sm }}>
            {edges.map((e, i) => (
              <View key={i} style={{ borderWidth: 1, borderColor: c.border, borderRadius: radius.md, padding: spacing.sm, backgroundColor: c.surface }}>
                <Text style={{ color: c.text, fontWeight: '800' }}>{byId[e.a]?.word} ↔ {byId[e.b]?.word}</Text>
                <Text style={{ color: c.textMuted, fontSize: 12 }}>{byId[e.a]?.meaning} · {byId[e.b]?.meaning}</Text>
              </View>
            ))}
          </View>
          <Text style={{ color: c.textMuted, fontSize: 12, textAlign: 'center' }}>{fmtWL(`${s.mapTotal}: {n}`, { n: data.total_weak })}</Text>
        </View>
      ) : null}
    </WLShell>
  );
}
