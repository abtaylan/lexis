// src/components/teacher/TeachEntry.tsx — Ana sayfada öğretmen/yöneticiye görünen "Teach Paneli" girişi.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronRight, GraduationCap } from 'lucide-react-native';
import { radius, spacing } from '@/constants/theme';
import { BRAND, NAVY } from '@/components/teacher/ui';
import { useTeachT } from '@/components/teach/shell';

export function TeachEntry() {
  const { t } = useTeachT();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Lexis Teach"
      onPress={() => router.navigate('/teach' as never)}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: NAVY, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md, opacity: pressed ? 0.85 : 1 })}
    >
      <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: BRAND, alignItems: 'center', justifyContent: 'center' }}>
        <GraduationCap size={24} color="#FFFFFF" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '800' }}>Lexis Teach</Text>
        <Text style={{ color: '#AEBBEA', fontSize: 12 }}>{t.classList} · {t.assignments} · {t.attendance}</Text>
      </View>
      <ChevronRight size={20} color="#FFFFFF" />
    </Pressable>
  );
}
