// src/app/teach/index.tsx — Lexis Teach ana paneli (web /teach karşılığı).
import React, { useCallback } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3, CalendarDays, CheckCircle2, ClipboardCheck, ClipboardList, FileText, Megaphone, MessageCircleQuestion,
  Plus, Radio, Ticket, Trophy, Users, type LucideIcon,
} from 'lucide-react-native';
import { teachApi } from '@/api/teach';
import { useAuth } from '@/store/auth';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { teachShell } from '@/i18n/teacherShellStrings';
import { teachDate, useTeachT } from '@/components/teach/shell';
import { Card, ProgressBar } from '@/components/wordsets/ws';
import { Muted, NAVY, Screen, Strong, TONES, type Tone } from '@/components/teacher/ui';

const WEB = 'https://app.lexiswords.com/teach';
type Tile = { label: string; icon: LucideIcon; tone: Tone; go: () => void };

async function load() {
  const [me, classes, assignments] = await Promise.all([teachApi.me(), teachApi.classes(), teachApi.assignments()]);
  const active = classes.filter((c) => !c.archived);
  const today = new Date().getDay() || 7; // 1 = Pazartesi … 7 = Pazar
  const tables = await Promise.all(active.slice(0, 20).map((c) =>
    teachApi.timetable(c.id).then((rows) => rows.map((r) => ({ ...r, class_name: c.name }))).catch(() => [])));
  const lessons = tables.flat().filter((l) => l.weekday === today).sort((a, b) => a.start_time.localeCompare(b.start_time));
  const now = Date.now();
  const upcoming = assignments.filter((a) => a.due_at && new Date(a.due_at).getTime() >= now)
    .sort((a, b) => new Date(a.due_at!).getTime() - new Date(b.due_at!).getTime());
  const org = me.organizations.find((o) => ['owner', 'admin', 'teacher'].includes(o.role));
  return { org, classes: active, assignments, lessons, upcoming };
}

function Section({ title, tiles }: { title: string; tiles: Tile[] }) {
  const c = useThemeColors();
  return (
    <View style={{ marginTop: spacing.sm }}>
      <Text accessibilityRole="header" style={{ fontSize: 16, fontWeight: '800', color: c.text as string, marginBottom: spacing.sm }}>{title}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
        {tiles.map((x) => (
          <Pressable
            key={x.label}
            accessibilityRole="button"
            onPress={x.go}
            style={({ pressed }) => ({ width: 104, minHeight: 108, alignItems: 'center', paddingVertical: spacing.md, paddingHorizontal: 6, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border as string, backgroundColor: c.surface as string, opacity: pressed ? 0.8 : 1 })}
          >
            <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: TONES[x.tone][0], alignItems: 'center', justifyContent: 'center' }}>
              <x.icon size={22} color={TONES[x.tone][1]} />
            </View>
            <Text numberOfLines={2} style={{ marginTop: 8, fontSize: 12, fontWeight: '700', textAlign: 'center', color: c.text as string }}>{x.label}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

export default function TeachHome() {
  const { t, locale } = useTeachT();
  const s = teachShell(locale);
  const { user } = useAuth();
  const q = useQuery({ queryKey: ['teach-home'], queryFn: load });
  const { refetch } = q;
  useFocusEffect(useCallback(() => { refetch(); }, [refetch]));
  const go = (pathname: string) => () => router.navigate(pathname as never);
  const web = (path: string) => () => { Linking.openURL(`${WEB}${path}`).catch(() => {}); };
  const d = q.data;
  const students = d?.classes.reduce((n, c) => n + (c.student_count ?? 0), 0) ?? 0;
  const target = d?.assignments.reduce((n, a) => n + a.target_count, 0) ?? 0;
  const done = d?.assignments.reduce((n, a) => n + a.completed_count, 0) ?? 0;
  const kpis: [string, string | number, Tone][] = d ? [
    [t.classList, d.classes.length, 'blue'],
    [t.studentCount, students, 'green'],
    [t.activeTasks, d.upcoming.length + d.assignments.filter((a) => !a.due_at).length, 'amber'],
    [t.completion, `%${target ? Math.round((done / target) * 100) : 0}`, 'purple'],
  ] : [];
  const steps = d ? [
    { label: s.step1, ok: d.classes.length > 0, go: go('/teach/classes') },
    { label: s.step2, ok: students > 0, go: go('/teach/classes') },
    { label: s.step3, ok: d.assignments.length > 0, go: go('/teach/new-assignment') },
  ] : [];

  return (
    <Screen back="/(app)/dashboard" loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()} refreshing={q.isRefetching} onRefresh={() => q.refetch()}>
      {d ? (
        <>
          <View style={{ backgroundColor: NAVY, borderRadius: radius.lg, padding: spacing.lg }}>
            <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '800' }}>{s.hello}, {user?.display_name || user?.username}</Text>
            <Text style={{ color: '#AEBBEA', fontSize: 13, marginTop: 4 }}>{new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
            {d.org ? <Text style={{ color: '#F2B441', fontSize: 12, fontWeight: '800', marginTop: 8 }}>{d.org.name}</Text> : null}
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.sm }}>
            {kpis.map(([label, value, tone]) => (
              <View key={label} style={{ width: '48.5%', borderRadius: radius.lg, padding: spacing.md, backgroundColor: TONES[tone][0] }}>
                <Text style={{ fontSize: 26, fontWeight: '800', color: TONES[tone][1] }}>{value}</Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#1E293B' }}>{label}</Text>
              </View>
            ))}
          </View>

          {steps.some((x) => !x.ok) ? (
            <Card>
              <Strong>{s.setup}</Strong>
              {steps.map((x, i) => (
                <Pressable key={x.label} accessibilityRole="button" onPress={x.go} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 10 }}>
                  {x.ok ? <CheckCircle2 size={22} color="#10B981" /> : (
                    <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: TONES.blue[0], alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ color: TONES.blue[1], fontWeight: '800', fontSize: 12 }}>{i + 1}</Text>
                    </View>
                  )}
                  <View style={{ flex: 1 }}><Muted>{x.label}</Muted></View>
                </Pressable>
              ))}
            </Card>
          ) : null}

          <Section title={s.quick} tiles={[
            { label: t.newAssignment, icon: Plus, tone: 'amber', go: go('/teach/new-assignment') },
            { label: t.attendance, icon: ClipboardCheck, tone: 'green', go: go('/teach/attendance') },
            { label: t.announcements, icon: Megaphone, tone: 'sky', go: go('/teach/messages') },
            { label: t.exitTicket, icon: Ticket, tone: 'purple', go: go('/teach/exit-ticket') },
          ]} />
          <Section title={t.classList} tiles={[
            { label: t.classes, icon: Users, tone: 'blue', go: go('/teach/classes') },
            { label: t.assignments, icon: ClipboardList, tone: 'amber', go: go('/teach/assignments') },
            { label: t.questions, icon: MessageCircleQuestion, tone: 'rose', go: go('/teach/messages?tab=q') },
            { label: t.reports, icon: BarChart3, tone: 'lime', go: go('/teach/report') },
          ]} />

          <Card>
            <Strong>{s.todayLessons}</Strong>
            {d.lessons.length === 0 ? <View style={{ paddingTop: 8 }}><Muted>{s.noLessons}</Muted></View> : d.lessons.map((l, i) => (
              <View key={l.id ?? i} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 8 }}>
                <Muted>{l.title} · {l.class_name}{l.room ? ` · ${l.room}` : ''}</Muted>
                <Muted>{l.start_time.slice(0, 5)}–{l.end_time.slice(0, 5)}</Muted>
              </View>
            ))}
          </Card>

          <Card>
            <Strong>{s.upcoming}</Strong>
            {d.upcoming.length === 0 ? <View style={{ paddingTop: 8 }}><Muted>{s.noUpcoming}</Muted></View> : d.upcoming.slice(0, 5).map((a) => (
              <Pressable key={a.id} accessibilityRole="button" onPress={go(`/teach/results?id=${a.id}`)} style={{ paddingTop: 10 }}>
                <Strong>{a.title}</Strong>
                <Muted>{a.class_name} · {teachDate(a.due_at, locale)} · {a.completed_count}/{a.target_count}</Muted>
                <ProgressBar value={a.completed_count} total={a.target_count} />
              </Pressable>
            ))}
          </Card>

          {/* Geniş ekran gerektiren araçlar web panelinde açılır. */}
          <Section title="Web ↗" tiles={[
            { label: t.timetable, icon: CalendarDays, tone: 'sky', go: web('/timetable') },
            { label: t.reportCard, icon: FileText, tone: 'blue', go: web('/report-card') },
            { label: t.liveQuiz, icon: Radio, tone: 'rose', go: web('/live-quiz') },
            { label: t.classLeague, icon: Trophy, tone: 'amber', go: web('/class-league') },
          ]} />
        </>
      ) : null}
    </Screen>
  );
}
