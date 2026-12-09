'use client';

// app/(app)/word-lab/map/page.tsx — "Karıştırma Haritam" (9 Aralık 2026). Mobil: mobile/src/app/(app)/word-lab-map.tsx
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/lib/i18n';
import { fmtWL, wordLabT } from '@/lib/wordLabStrings';
import { wordLabApi } from '@/lib/wordLabApi';
import { WLPage, WL_CARD } from '@/components/wordlab/WLPage';

const SIZE = 420;

export default function MapPage() {
  const { locale } = useLocale();
  const s = wordLabT(locale);
  const q = useQuery({ queryKey: ['wl-map'], queryFn: wordLabApi.confusionMap });
  const data = q.data;
  const nodes = useMemo(() => (data?.nodes ?? []).slice(0, 14), [data]);
  const pos = useMemo(() => {
    const m: Record<string, { x: number; y: number }> = {};
    const r = SIZE / 2 - 50;
    nodes.forEach((n, i) => {
      const a = (i / Math.max(nodes.length, 1)) * Math.PI * 2 - Math.PI / 2;
      m[n.id] = { x: SIZE / 2 + r * Math.cos(a), y: SIZE / 2 + r * Math.sin(a) };
    });
    return m;
  }, [nodes]);
  const byId = Object.fromEntries((data?.nodes ?? []).map((n) => [n.id, n]));
  const edges = (data?.edges ?? []).filter((e) => pos[e.a] && pos[e.b]);

  return (
    <WLPage title={s.mapTitle} sub={s.mapSub} loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()}>
      {data && data.nodes.length === 0 ? (
        <p className="py-10 text-center text-gray-500">{s.mapNone}</p>
      ) : data ? (
        <div className="space-y-4">
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="mx-auto w-full max-w-[420px]">
            {edges.map((e, i) => (
              <line key={i} x1={pos[e.a].x} y1={pos[e.a].y} x2={pos[e.b].x} y2={pos[e.b].y}
                stroke={e.kind === 'meaning' ? '#F59E0B' : '#378ADD'} strokeWidth={1 + e.strength * 2} opacity={0.6} />
            ))}
            {nodes.map((n) => (
              <g key={n.id}>
                <circle cx={pos[n.id].x} cy={pos[n.id].y} r={5} className="fill-gray-900 dark:fill-white" />
                <text x={pos[n.id].x} y={pos[n.id].y - 9} fontSize={12} fontWeight={700} textAnchor="middle" className="fill-gray-900 dark:fill-white">{n.word}</text>
              </g>
            ))}
          </svg>
          <div className="flex justify-center gap-4 text-xs font-bold">
            <span className="text-[#378ADD]">● {s.mapSpelling}</span>
            <span className="text-amber-500">● {s.mapMeaning}</span>
          </div>
          <div className="space-y-2">
            {edges.map((e, i) => (
              <div key={i} className={`${WL_CARD} p-3`}>
                <p className="font-extrabold text-gray-900 dark:text-white">{byId[e.a]?.word} ↔ {byId[e.b]?.word}</p>
                <p className="text-xs text-gray-500">{byId[e.a]?.meaning} · {byId[e.b]?.meaning}</p>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-gray-500">{fmtWL(`${s.mapTotal}: {n}`, { n: data.total_weak })}</p>
        </div>
      ) : null}
    </WLPage>
  );
}
