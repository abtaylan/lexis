// src/app/teach/_layout.tsx — Lexis Teach: Lexis'ten AYRI alan, kendi alt menüsü (Panel, Sınıflar, Ödevler, İletişim).
import React from 'react';
import { Redirect, Tabs } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList, LayoutDashboard, MessagesSquare, Users } from 'lucide-react-native';
import { teachApi } from '@/api/teach';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useIsKidMode } from '@/store/kidMode';
import { useTeachT } from '@/components/teach/shell';
import { BRAND } from '@/components/teacher/ui';

export default function TeachLayout() {
  const c = useThemeColors();
  const kid = useIsKidMode();
  const { t } = useTeachT();
  const me = useQuery({ queryKey: ['teach-me'], queryFn: teachApi.me, retry: false, staleTime: 5 * 60_000 });
  const isTeacher = me.data?.organizations.some((o) => ['owner', 'admin', 'teacher'].includes(o.role));
  // Çocuk modunda ve öğretmen olmayan hesapta öğretmen ekranları açılmaz.
  if (kid || me.isError || (me.data && !isTeacher)) return <Redirect href="/(app)/dashboard" />;
  const tab = (title: string, Icon: typeof Users) => ({
    title,
    tabBarIcon: ({ color, size }: { color: unknown; size: number }) => <Icon color={color as string} size={size} />,
  });
  const hidden = { href: null } as const;
  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: BRAND,
        tabBarInactiveTintColor: c.textMuted as string,
        tabBarStyle: { backgroundColor: c.surface as string, borderTopColor: c.border as string },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
      }}
    >
      <Tabs.Screen name="index" options={tab(t.overview, LayoutDashboard)} />
      <Tabs.Screen name="classes" options={tab(t.classes, Users)} />
      <Tabs.Screen name="assignments" options={tab(t.assignments, ClipboardList)} />
      <Tabs.Screen name="messages" options={tab(t.messages, MessagesSquare)} />
      <Tabs.Screen name="class" options={hidden} />
      <Tabs.Screen name="results" options={hidden} />
      <Tabs.Screen name="new-assignment" options={hidden} />
      <Tabs.Screen name="attendance" options={hidden} />
      <Tabs.Screen name="exit-ticket" options={hidden} />
      <Tabs.Screen name="report" options={hidden} />
    </Tabs>
  );
}
