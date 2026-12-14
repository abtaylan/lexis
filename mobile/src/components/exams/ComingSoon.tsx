import React from 'react';
import { Text, View } from 'react-native';
import { useLocale } from '@/i18n';
import { examSoon } from '@/i18n/examSoon';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { ScreenNavBar } from '@/components/ui/ScreenNavBar';

export function ComingSoon({ name }: { name: string }) {
  const { locale } = useLocale();
  const s = examSoon(locale);
  return (
    <ScreenContainer>
      <ScreenNavBar />
      <View style={{ borderRadius: 24, padding: 28, backgroundColor: '#16214d', alignItems: 'center', marginTop: 12 }}>
        <Text style={{ fontSize: 40 }}>⏳</Text>
        <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, fontWeight: '800', letterSpacing: 1, marginTop: 8 }}>{name.toUpperCase()}</Text>
        <Text style={{ color: '#fff', fontSize: 22, fontWeight: '900', marginTop: 4 }}>{s.title}</Text>
        <Text style={{ color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: 6 }}>{s.text}</Text>
      </View>
    </ScreenContainer>
  );
}
