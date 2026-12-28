// src/components/teacher/TeachEntry.tsx — Ana sayfadaki "Lexis Teach" girişi.
// Öğretmen/yönetici hesabında aktif; diğer hesaplarda silik ve pasif görünür.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronRight, GraduationCap, Lock } from 'lucide-react-native';
import { radius, spacing } from '@/constants/theme';
import { BRAND, NAVY } from '@/components/teacher/ui';
import { useTeachT } from '@/components/teach/shell';
import { useIsKidMode } from '@/store/kidMode';

const LOCKED_TEXT: Record<string, string> = {
  tr: 'Yalnızca öğretmen ve yöneticilere açık',
  en: 'For teachers and admins only',
  ar: 'للمعلمين والمديرين فقط',
  ru: 'Только для учителей и администраторов',
  de: 'Nur für Lehrkräfte und Admins',
  fr: 'Réservé aux enseignants et administrateurs',
  es: 'Solo para profesores y administradores',
  it: 'Solo per insegnanti e amministratori',
  ja: '先生と管理者専用',
  pt: 'Apenas para professores e administradores',
  nl: 'Alleen voor docenten en beheerders',
  ko: '교사와 관리자 전용',
  zh: '仅限教师和管理员',
};

export function TeachEntry({ enabled }: { enabled: boolean }) {
  const { t, locale } = useTeachT();
  const kid = useIsKidMode();
  if (kid) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Lexis Teach"
      accessibilityState={{ disabled: !enabled }}
      disabled={!enabled}
      onPress={() => router.navigate('/teach' as never)}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: NAVY, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md, opacity: !enabled ? 0.4 : pressed ? 0.85 : 1 })}
    >
      <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: enabled ? BRAND : '#64748B', alignItems: 'center', justifyContent: 'center' }}>
        <GraduationCap size={24} color="#FFFFFF" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '800' }}>Lexis Teach</Text>
        <Text style={{ color: '#AEBBEA', fontSize: 12 }}>
          {enabled ? `${t.classList} · ${t.assignments} · ${t.attendance}` : LOCKED_TEXT[locale] ?? LOCKED_TEXT.en}
        </Text>
      </View>
      {enabled ? <ChevronRight size={20} color="#FFFFFF" /> : <Lock size={18} color="#FFFFFF" />}
    </Pressable>
  );
}
