// src/app/(app)/homework-detail.tsx — Tek ödev. Kelime seti → test (otomatik puan); diğer türler → ekranı aç + "Tamamladım".
import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { teachApi, type TeachWordItem } from '@/api/teach';
import { radius, spacing } from '@/constants/theme';
import { Btn, Card, ProgressBar, useWS } from '@/components/wordsets/ws';
import { TEACH_TYPE_KEY, TeachShell, teachDate, useTeachT } from '@/components/teach/shell';
import { teachClassT } from '@/i18n/teachClassStrings';

// Web ödev hedefleri → mobil ekranlar (web/src/lib/teachTypes.ts ile aynı liste).
const ROUTES: Record<string, string> = {
  '/mock/yds': '/(app)/mock?type=yds', '/mock/yokdil': '/(app)/mock?type=yokdil', '/exams': '/(app)/exams',
  '/game': '/(app)/game', '/harf': '/(app)/harf', '/match': '/(app)/match', '/exam-grammar': '/(app)/exam-grammar',
  '/essay': '/(app)/essay-home', '/digital-book': '/(app)/digital-book', '/lexo-lexa': '/(app)/lexo-lexa',
};

const shuffle = <T,>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

interface Question { term: string; answer: string; options: string[] }

const buildQuiz = (items: TeachWordItem[]): Question[] => {
  const meanings = Array.from(new Set(items.map((i) => i.meaning)));
  return shuffle(items).map((i) => ({
    term: i.term,
    answer: i.meaning,
    options: shuffle([i.meaning, ...shuffle(meanings.filter((m) => m !== i.meaning)).slice(0, 3)]),
  }));
};

function Quiz({ items, onFinish }: { items: TeachWordItem[]; onFinish: (correct: number, total: number, sec: number, wrong: string[]) => void }) {
  const { t } = useTeachT();
  const th = useWS();
  const [run, setRun] = useState<{ questions: Question[]; started: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);

  if (!run) {
    return <Btn label={`${t.start} (${items.length})`} onPress={() => { setRun({ questions: buildQuiz(items), started: Date.now() }); setIndex(0); setCorrect(0); setChosen(null); setWrong([]); }} />;
  }
  const q = run.questions[index];
  const pick = (o: string) => { setChosen(o); if (o === q.answer) setCorrect(correct + 1); else setWrong([...wrong, q.term]); };
  const next = () => {
    if (index + 1 < run.questions.length) { setIndex(index + 1); setChosen(null); return; }
    onFinish(correct, run.questions.length, Math.round((Date.now() - run.started) / 1000), wrong.slice(0, 300));
    setRun(null);
  };

  return (
    <View style={{ gap: spacing.sm }}>
      <ProgressBar value={index} total={run.questions.length} />
      <Text style={{ color: th.text, fontSize: 24, fontWeight: '800', textAlign: 'center', marginVertical: spacing.sm }}>{q.term}</Text>
      {q.options.map((o) => {
        const mark = chosen === null ? null : o === q.answer ? th.good : o === chosen ? th.bad : null;
        return (
          <Pressable key={o} accessibilityRole="button" disabled={chosen !== null} onPress={() => pick(o)}
            style={{ borderWidth: 2, borderColor: mark ?? th.border, borderRadius: radius.lg, padding: spacing.md, backgroundColor: th.surface }}>
            <Text style={{ color: mark ?? th.text, fontWeight: '700', textAlign: 'center' }}>{o}</Text>
          </Pressable>
        );
      })}
      {chosen !== null ? <Btn label={t.next} onPress={next} /> : null}
    </View>
  );
}

// Sekme ekranları bellekte kalır: key, başka ödeve geçince test durumunu sıfırlar.
export default function HomeworkDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Detail key={id} id={id} />;
}

function Detail({ id }: { id: string }) {
  const { t, locale } = useTeachT();
  const th = useWS();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['teach-assignment', id], queryFn: () => teachApi.myAssignment(String(id)), enabled: !!id });
  const [last, setLast] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (correct: number, total: number, sec: number, wrong: string[] = []) => {
    setBusy(true);
    try {
      await teachApi.submit(String(id), { correct, total, duration_sec: sec, detail: total ? { wrong } : undefined });
      if (total) setLast(Math.round((correct / total) * 100));
      await qc.invalidateQueries({ queryKey: ['teach-assignment', id] });
      qc.invalidateQueries({ queryKey: ['teach-my'] });
    } catch { Alert.alert(t.error); }
    finally { setBusy(false); }
  };

  const a = q.data;
  const route = a?.payload.path ? ROUTES[a.payload.path] : undefined;
  return (
    <TeachShell
      title={a?.title ?? t.homework}
      sub={a ? `${t[TEACH_TYPE_KEY[a.type]]} · ${t.due}: ${teachDate(a.due_at, locale)} · ${a.status === 'completed' ? t.done : t.pending}` : undefined}
      back="/(app)/homework" loading={q.isLoading} error={q.isError} onRetry={() => q.refetch()}
    >
      {a ? (
        <View style={{ gap: spacing.md }}>
          {a.instructions ? <Text style={{ color: th.text }}>{a.instructions}</Text> : null}
          {a.feedback ? (
            <Card>
              <Text style={{ color: th.muted, fontSize: 12 }}>{teachClassT(locale).note}</Text>
              <Text style={{ color: th.text }}>{a.feedback}</Text>
            </Card>
          ) : null}
          {last !== null || a.score !== null ? (
            <Card accent>
              <Text style={{ color: th.muted, fontSize: 12 }}>{t.result}</Text>
              <Text style={{ color: th.primary, fontSize: 30, fontWeight: '800' }}>%{Math.round(last ?? a.score ?? 0)}</Text>
              <Text style={{ color: th.muted, fontSize: 12 }}>{t.attempts}: {a.attempts}</Text>
            </Card>
          ) : null}
          {a.type === 'word_set' ? <Quiz items={a.payload.items ?? []} onFinish={submit} /> : (
            <>
              {route ? <Btn label={t.open} onPress={() => router.push(route as never)} /> : null}
              <Btn ghost label={a.status === 'completed' ? t.done : t.markDone} disabled={busy || a.status === 'completed'} onPress={() => submit(0, 0, 0)} />
            </>
          )}
        </View>
      ) : null}
    </TeachShell>
  );
}
