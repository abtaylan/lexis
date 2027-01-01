// src/app/(app)/reading-lab-library.tsx — "Öğrendiklerim" (Makale Çalışması kütüphanesi, 1 Ocak 2027). Web: web/src/app/(app)/reading-lab/library/page.tsx
// Her makale klasöründe topladığın kelime / kalıp / gramer yapıları, eksikler ve setlere aktarma. Filtre + sayfalama (8 klasör).
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { useLocale } from '@/i18n';
import { readingLabApi, type ReadingLabLibItem } from '@/api/readingLab';
import { spacing } from '@/constants/theme';
import { Btn, Card, Chip, WSShell, useWS } from '@/components/wordsets/ws';
import { FilterBar, MoreButton } from '@/components/wordsets/FilterBar';

const STEP_NAMES = ['Okuma', 'Kelime Avı', 'Kalıplar', 'Gramer Avı', 'Özet', 'Fikir'];
const fmtDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

export default function ReadingLabLibrary() {
  const { locale } = useLocale();
  const th = useWS();
  const [items, setItems] = useState<ReadingLabLibItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [tab, setTab] = useState<Record<string, 'vocab' | 'colls' | 'grammar'>>({});
  const PAGE = 8;
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('new');
  const [limit, setLimit] = useState(PAGE);

  const load = useCallback(() => readingLabApi.library().then(setItems).catch(() => setErr(true)).finally(() => setLoading(false)), []);
  useEffect(() => { if (locale === 'tr') load(); else setLoading(false); }, [locale, load]);

  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    const r = items.filter((x) => (status === 'all' || (status === 'done' ? x.completed : !x.completed)) && (!n || x.title.toLowerCase().includes(n) || x.vocab.some((v) => v.term.toLowerCase().includes(n)) || x.colls.some((c) => c.term.toLowerCase().includes(n))));
    return [...r].sort((a, b) => sort === 'old' ? a.session_date.localeCompare(b.session_date) : sort === 'az' ? a.title.localeCompare(b.title, 'tr') : b.session_date.localeCompare(a.session_date));
  }, [items, q, status, sort]);
  const shown = list.slice(0, limit);
  const doExport = async (id: string) => { setBusy(id); try { await readingLabApi.exportSession(id); await load(); } catch { /* kota */ } finally { setBusy(null); } };

  if (locale !== 'tr') return <WSShell title="My Learning" back="/(app)/reading-lab"><Text style={{ color: th.muted }}>Coming soon.</Text></WSShell>;
  const counts = { v: items.reduce((n, x) => n + x.vocab.length, 0), c: items.reduce((n, x) => n + x.colls.length, 0), g: items.reduce((n, x) => n + x.grammar.length, 0) };
  return (
    <WSShell title="Öğrendiklerim" sub={`${counts.v} kelime · ${counts.c} kalıp · ${counts.g} gramer yapısı · ${items.length} makale`} back="/(app)/reading-lab" loading={loading} error={err} onRetry={() => { setErr(false); setLoading(true); load(); }}>
      <View style={{ gap: spacing.md }}>
        {items.length === 0 ? <Card><Text style={{ color: th.muted }}>Henüz tamamlanmış bir makale çalışman yok.</Text></Card> : (
          <>
            <FilterBar q={q} onQ={(v) => { setQ(v); setLimit(PAGE); }} placeholder="Makale, kelime veya kalıp ara..." shown={shown.length} total={list.length} unit="makale" onReset={() => { setQ(''); setStatus('all'); setSort('new'); setLimit(PAGE); }}
              groups={[
                { title: 'Durum', value: status, onChange: (v) => { setStatus(v); setLimit(PAGE); }, options: [{ key: 'all', label: 'Tümü', count: items.length }, { key: 'doing', label: 'Devam eden', count: items.filter((x) => !x.completed).length }, { key: 'done', label: 'Tamamlanan', count: items.filter((x) => x.completed).length }] },
                { title: 'Sırala', value: sort, onChange: setSort, options: [{ key: 'new', label: 'Yeni→eski' }, { key: 'old', label: 'Eski→yeni' }, { key: 'az', label: 'A→Z' }] },
              ]} />
            {shown.map((x) => {
              const isOpen = !!open[x.id];
              const cur = tab[x.id] ?? 'vocab';
              const rows: { term: string; meaning: string }[] = x[cur];
              const allSets = x.set_ids.vocab || x.set_ids.colls || x.set_ids.grammar;
              return (
                <Card key={x.id}>
                  <Text onPress={() => setOpen((o) => ({ ...o, [x.id]: !isOpen }))} style={{ color: th.text, fontWeight: '800' }} numberOfLines={2}>{isOpen ? '▾ ' : '▸ '}{x.title}</Text>
                  <Text style={{ color: th.muted, fontSize: 11 }}>{fmtDate(x.session_date)} · {x.completed ? 'Tamamlandı' : `${x.steps_done.length}/6 adım`} · {x.vocab.length} kelime · {x.colls.length} kalıp · {x.grammar.length} gramer</Text>
                  {isOpen ? (
                    <View style={{ gap: 8, marginTop: spacing.sm }}>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                        <Chip label="Kelimeler" on={cur === 'vocab'} onPress={() => setTab((t) => ({ ...t, [x.id]: 'vocab' }))} />
                        <Chip label="Kalıplar" on={cur === 'colls'} onPress={() => setTab((t) => ({ ...t, [x.id]: 'colls' }))} />
                        <Chip label="Gramer" on={cur === 'grammar'} onPress={() => setTab((t) => ({ ...t, [x.id]: 'grammar' }))} />
                      </View>
                      {rows.length === 0 ? <Text style={{ color: th.muted }}>Bu bölüm boş.</Text> : rows.map((r, i) => (
                        <Text key={i} style={{ color: th.text, fontSize: 14 }}>• <Text style={{ fontWeight: '800' }}>{r.term}</Text> — {r.meaning}</Text>
                      ))}
                      {x.missing.length > 0 ? <Text style={{ color: th.muted, fontSize: 12 }}>Eksik adımlar: {x.missing.map((m) => STEP_NAMES[m] ?? m).join(', ')}</Text> : null}
                      {x.summary ? <Text style={{ color: th.muted, fontSize: 12, fontStyle: 'italic' }} numberOfLines={4}>{x.summary}</Text> : null}
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                        <Btn small ghost label="Çalışmaya devam" onPress={() => router.push({ pathname: '/(app)/reading-lab', params: { open: x.id } } as never)} />
                        {!allSets ? <Btn small label={busy === x.id ? 'Aktarılıyor...' : 'Setlere aktar'} disabled={busy === x.id} onPress={() => doExport(x.id)} /> : null}
                      </View>
                    </View>
                  ) : null}
                </Card>
              );
            })}
            <MoreButton shown={shown.length} total={list.length} step={PAGE} onMore={() => setLimit((l) => l + PAGE)} unit="makale" />
          </>
        )}
      </View>
    </WSShell>
  );
}
