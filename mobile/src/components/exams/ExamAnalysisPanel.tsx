// src/components/exams/ExamAnalysisPanel.tsx — sınav sonuç analizi (web: components/exams/ExamAnalysisPanel.tsx ile aynı içerik).
import React from 'react';
import { Text, View } from 'react-native';
import { useThemeColors } from '@/hooks/useThemeColors';
import { spacing } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import type { ExamResultAnalysis } from '@/api/mock';

const fmtMin = (sec: number) => `${Math.floor(sec / 60)} dk ${sec % 60} sn`;

export default function ExamAnalysisPanel({ a }: { a: ExamResultAnalysis }) {
  const c = useThemeColors();
  const tone = (s: string) => (s === 'strong' ? c.success : s === 'weak' ? c.danger : c.warning);
  const H = ({ children }: { children: string }) => <Text style={{ color: c.text, fontWeight: '800', marginBottom: 8 }}>{children}</Text>;
  return (
    <View style={{ marginTop: spacing.md, gap: spacing.md }}>
      <Card>
        <Text style={{ color: c.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1 }}>SINAV ANALİZİN</Text>
        <Text style={{ color: c.text, fontWeight: '700', marginTop: 6 }}>{a.headline}</Text>
        <Text style={{ color: c.primary, fontWeight: '900', marginTop: 10 }}>{a.level.scale}: {a.level.label}</Text>
        <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2 }}>{a.level.detail}</Text>
        {a.strengths.length > 0 ? <Text style={{ color: c.success, fontSize: 12, marginTop: 10 }}><Text style={{ fontWeight: '800' }}>Güçlü yönlerin: </Text>{a.strengths.join(', ')}</Text> : null}
        {a.weaknesses.length > 0 ? <Text style={{ color: c.danger, fontSize: 12, marginTop: 4 }}><Text style={{ fontWeight: '800' }}>Geliştirmen gerekenler: </Text>{a.weaknesses.join(', ')}</Text> : null}
      </Card>

      <Card>
        <H>Bölüm bölüm durumun</H>
        {a.sections.map((s) => (
          <View key={s.category} style={{ marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: c.text, fontSize: 12, fontWeight: '600', flex: 1 }}>{s.label}</Text>
              <Text style={{ color: c.text, fontSize: 12, fontWeight: '700' }}>{s.correct}/{s.total} · %{Math.round(s.pct)}{s.unanswered > 0 ? ` · ${s.unanswered} boş` : ''}</Text>
            </View>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: c.border, marginTop: 4 }}><View style={{ height: 6, borderRadius: 3, width: `${Math.min(100, s.pct)}%`, backgroundColor: tone(s.status) }} /></View>
          </View>
        ))}
      </Card>

      {a.skills.length > 0 ? (
        <Card>
          <H>Alt beceri analizi</H>
          {a.skills.map((k) => (
            <View key={k.tag} style={{ marginBottom: 8, padding: 10, borderRadius: 10, backgroundColor: c.primarySoft }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: c.text, fontSize: 12, fontWeight: '800' }}>{k.tag.replace(/_/g, ' ')}</Text>
                <Text style={{ color: c.text, fontSize: 12 }}>{k.correct}/{k.total} · %{Math.round(k.pct)}</Text>
              </View>
              {k.pct < 60 && k.tip ? <Text style={{ color: c.textSecondary, fontSize: 11, marginTop: 4 }}>{k.tip}</Text> : null}
            </View>
          ))}
        </Card>
      ) : null}

      {a.priorities.length > 0 ? (
        <Card>
          <H>Önce nereye çalışmalısın?</H>
          {a.priorities.map((p, i) => (
            <View key={p.category} style={{ marginBottom: 12 }}>
              <Text style={{ color: c.text, fontWeight: '700' }}>{i + 1}. {p.label} <Text style={{ color: c.textMuted, fontWeight: '400', fontSize: 11 }}>(%{Math.round(p.pct)})</Text></Text>
              <Text style={{ color: c.textMuted, fontSize: 11, marginTop: 2 }}>{p.why}</Text>
              {p.tips.map((x) => <Text key={x} style={{ color: c.textSecondary, fontSize: 12, marginTop: 3 }}>• {x}</Text>)}
            </View>
          ))}
        </Card>
      ) : null}

      {a.time.notes.length > 0 || a.behavior.length > 0 ? (
        <Card>
          <H>Süre ve sınav tutumu</H>
          <Text style={{ color: c.textSecondary, fontSize: 12 }}>Toplam süre: {fmtMin(a.time.elapsed_sec)}{a.time.pace_sec ? ` · soru başına ~${Math.round(a.time.pace_sec)} sn` : ''}</Text>
          {[...a.time.notes, ...a.behavior].map((n) => <Text key={n} style={{ color: c.warning, fontSize: 12, marginTop: 4 }}>⚠ {n}</Text>)}
        </Card>
      ) : null}

      <Card>
        <H>Çalışma planın</H>
        {a.plan.map((x, i) => <Text key={x} style={{ color: c.textSecondary, fontSize: 12, marginBottom: 4 }}>{i + 1}. {x}</Text>)}
      </Card>
    </View>
  );
}
