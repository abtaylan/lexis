// src/app/(app)/word-lab-teach.tsx — "Lexo'ya Öğret" (Kelime Atölyesi, 9 Aralık 2026). Web: web/src/app/(app)/word-lab/teach/page.tsx
import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocale } from '@/i18n';
import { wordLabT } from '@/i18n/wordLabStrings';
import { wordLabApi, type TeachResult } from '@/api/wordLab';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import { Btn, WLShell } from '@/components/wordlab/WLShell';

export default function WordLabTeach() {
  const { locale } = useLocale();
  const s = wordLabT(locale);
  const c = useThemeColors();
  const [answer, setAnswer] = useState('');
  const [res, setRes] = useState<TeachResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [exclude, setExclude] = useState<string | undefined>();
  const q = useQuery({ queryKey: ['wl-teach', exclude], queryFn: () => wordLabApi.teachNext(exclude), staleTime: 0, gcTime: 0 });
  const cur = q.data;

  const send = async () => {
    if (!cur?.word_id || !answer.trim()) return;
    setBusy(true);
    try { setRes(await wordLabApi.teachCheck(cur.word_id, answer.trim())); } finally { setBusy(false); }
  };
  const next = () => { setExclude(cur?.word_id); setAnswer(''); setRes(null); };
  const verdictTxt = res ? (res.verdict === 'great' ? s.teachGreat : res.verdict === 'close' ? s.teachClose : s.teachMiss) : '';
  const pose = res ? (res.verdict === 'great' ? 'mutlu' : res.verdict === 'close' ? 'dusunuyor' : 'bekliyor') : 'merhaba';

  return (
    <WLShell title={s.teachTitle} sub={s.teachSub} loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()} empty={!!cur && !cur.available}>
      {cur?.available && (
        <View style={{ gap: spacing.md }}>
          <View style={{ alignItems: 'center' }}><LexoLexaMascot who="lexo" pose={pose as never} size={90} /></View>
          <View style={{ backgroundColor: c.primarySoft, borderRadius: radius.lg, padding: spacing.md, alignItems: 'center', gap: 4 }}>
            <Text style={{ color: c.textMuted, fontSize: 12 }}>{s.teachAsk}</Text>
            <Text style={{ color: c.text, fontSize: 26, fontWeight: '800' }}>{cur.word}</Text>
          </View>
          {!res ? (
            <>
              <TextInput
                value={answer} onChangeText={setAnswer} placeholder={s.teachPlaceholder} placeholderTextColor={c.textMuted}
                style={{ borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, padding: 12, color: c.text, backgroundColor: c.surface, fontSize: 16 }}
                onSubmitEditing={send} returnKeyType="send"
              />
              <Btn label={s.teachSend} onPress={send} disabled={busy || !answer.trim()} />
            </>
          ) : (
            <View style={{ gap: spacing.sm }}>
              <Text style={{ color: res.verdict === 'miss' ? c.danger : c.success, fontSize: 16, fontWeight: '800', textAlign: 'center' }}>{verdictTxt}</Text>
              <View style={{ borderWidth: 1, borderColor: c.border, borderRadius: radius.lg, padding: spacing.md, backgroundColor: c.surface }}>
                <Text style={{ color: c.textMuted, fontSize: 12 }}>{s.teachRealMeaning}</Text>
                <Text style={{ color: c.text, fontSize: 17, fontWeight: '800' }}>{res.meaning}</Text>
                {!!res.example && <Text style={{ color: c.textMuted, marginTop: 6, fontStyle: 'italic' }}>{res.example}</Text>}
              </View>
              <Btn label={s.teachNext} onPress={next} />
            </View>
          )}
        </View>
      )}
    </WLShell>
  );
}
