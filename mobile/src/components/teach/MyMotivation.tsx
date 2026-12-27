// src/components/teach/MyMotivation.tsx — Öğrenci: sınıf hedefi, sınıf ligi ve rozetlerim.
import React from 'react';
import { Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { teachApi, type BadgeKey } from '@/api/teach';
import { teachMotivationT } from '@/i18n/teachMotivationStrings';
import { spacing } from '@/constants/theme';
import { Card, Label, ProgressBar, useWS } from '@/components/wordsets/ws';
import { teachDate, useTeachT } from '@/components/teach/shell';

const ICON: Record<BadgeKey, string> = { star: '⭐', effort: '💪', punctual: '⏰', progress: '🚀', champion: '🏆', helper: '🤝' };

export function MyMotivation() {
  const { locale } = useTeachT();
  const m = teachMotivationT(locale);
  const th = useWS();
  const { data } = useQuery({ queryKey: ['teach-motivation'], queryFn: teachApi.myMotivation, retry: false });
  const items = (data ?? []).filter((x) => x.goal || x.league || x.badges.length > 0);
  return (
    <>
      {items.map((x) => (
        <View key={x.class_id} style={{ gap: spacing.sm, marginBottom: spacing.sm }}>
          <Label>{x.class_name}</Label>
          {x.goal ? (
            <Card>
              <Text style={{ color: th.text, fontWeight: '800', marginBottom: 6 }}>🎯 {x.goal.title} · {x.goal.done}/{x.goal.target}</Text>
              <ProgressBar value={Math.min(x.goal.done, x.goal.target)} total={x.goal.target} />
              <Text style={{ color: th.muted, fontSize: 12, marginTop: 6 }}>
                {x.goal.done >= x.goal.target ? m.reached : m.goalProgress}{x.goal.due ? ` · ${m.goalDue}: ${teachDate(x.goal.due, locale)}` : ''}
              </Text>
            </Card>
          ) : null}
          {x.league ? (
            <Card>
              <Text style={{ color: th.muted, fontSize: 12, fontWeight: '800', marginBottom: 4 }}>{m.classLeague} · {m.period}</Text>
              {x.league.map((r) => (
                <Text key={`${r.rank}-${r.username ?? ''}`} style={{ color: th.text, fontSize: 14, fontWeight: r.me ? '800' : '400' }}>
                  {r.rank}. {r.me ? m.you : (r.username ?? '—')} · {r.points} {m.points}
                </Text>
              ))}
            </Card>
          ) : null}
          {x.badges.length > 0 ? (
            <Card>
              <Text style={{ color: th.muted, fontSize: 12, fontWeight: '800', marginBottom: 4 }}>{m.badges}</Text>
              {x.badges.map((b) => (
                <Text key={b.id} style={{ color: th.text, fontSize: 14 }}>
                  {ICON[b.badge]} {m[`b_${b.badge}`]} · {teachDate(b.created_at, locale)}{b.note ? ` · ${b.note}` : ''}
                </Text>
              ))}
            </Card>
          ) : null}
        </View>
      ))}
    </>
  );
}
