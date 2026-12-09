// src/app/(app)/word-lab-card.tsx — "Hata Kartı" (Kelime Atölyesi, 9 Aralık 2026). Web: web/src/app/(app)/word-lab/card/page.tsx
import React from 'react';
import { Share, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { wordLabT } from '@/i18n/wordLabStrings';
import { wordLabApi } from '@/api/wordLab';
import { spacing } from '@/constants/theme';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { Btn, WLShell } from '@/components/wordlab/WLShell';

export default function WordLabCard() {
  const { locale } = useLocale();
  const s = wordLabT(locale);
  const q = useQuery({ queryKey: ['wl-card'], queryFn: wordLabApi.mistakeCard });
  const d = q.data;

  const share = () => {
    if (!d?.word) return;
    const msg = `${d.word} = ${d.meaning}${d.example ? `\n“${d.example}”` : ''}\n\n${s.cardTag} · lexiswords.com`;
    Share.share({ message: msg });
  };

  return (
    <WLShell title={s.cardTitle} sub={s.cardSub} loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()} empty={!!d && !d.available}>
      {d?.available && (
        <View style={{ gap: spacing.md }}>
          <View style={{ backgroundColor: '#1d3d8c', borderRadius: 24, padding: spacing.lg, alignItems: 'center', gap: 6 }}>
            <LexoLexaMascot who="lexa" pose="saskin" size={70} />
            {!!d.wrong_count && <Text style={{ color: '#FDE68A', fontSize: 12, fontWeight: '800' }}>✗ {d.wrong_count} {s.cardWrong}</Text>}
            <Text style={{ color: '#fff', fontSize: 30, fontWeight: '800', textAlign: 'center' }}>{d.word}</Text>
            <Text style={{ color: '#BFDBFE', fontSize: 18, fontWeight: '700', textAlign: 'center' }}>{d.meaning}</Text>
            {!!d.example && <Text style={{ color: '#DBEAFE', fontStyle: 'italic', textAlign: 'center', marginTop: 4 }}>{d.example}</Text>}
            <Text style={{ color: '#93C5FD', fontSize: 11, marginTop: 10, fontWeight: '700' }}>{s.cardTag} · lexiswords.com</Text>
          </View>
          <Btn label={s.cardShare} onPress={share} />
        </View>
      )}
    </WLShell>
  );
}
