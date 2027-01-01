// src/app/(app)/word-collocations.tsx — "Kalıplar" (Collocations) bölümü (Kelime Atölyesi, 1 Ocak 2027). Web: web/src/app/(app)/word-lab/collocations/page.tsx
// Makale Çalışması'nda toplanan kalıplar makale klasörleri halinde (tarih + kaynak); flip kart, Kartlar/Test/Yazma/Oyna ve filtre + sayfalama (10 klasör).
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useLocale } from '@/i18n';
import { collocLabel } from '@/lib/collocLabel';
import { readingLabApi, type ReadingLabLibItem } from '@/api/readingLab';
import { setGameSource } from '@/store/gameSource';
import { spacing } from '@/constants/theme';
import { Btn, Card, WSShell, useWS } from '@/components/wordsets/ws';
import { FilterBar, MoreButton } from '@/components/wordsets/FilterBar';

type Coll = { term: string; meaning: string; example: string | null };
const fmtDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

function Flip({ c }: { c: Coll }) {
  const th = useWS();
  const [back, setBack] = useState(false);
  return (
    <Pressable onPress={() => setBack((v) => !v)} accessibilityRole="button"
      style={{ borderWidth: 1, borderColor: th.border, borderRadius: 14, padding: spacing.md, backgroundColor: back ? th.soft : th.surface, minHeight: 84 }}>
      {back ? (
        <>
          <Text style={{ color: th.primary, fontSize: 10, fontWeight: '800' }}>ANLAMI</Text>
          <Text style={{ color: th.text, fontSize: 16, fontWeight: '800', marginTop: 2 }}>{c.meaning}</Text>
          {c.example ? <Text style={{ color: th.muted, fontSize: 12, fontStyle: 'italic', marginTop: 4 }}>{c.example}</Text> : null}
        </>
      ) : (
        <>
          <Text style={{ color: th.muted, fontSize: 10, fontWeight: '800' }}>KALIP · ÇEVİRMEK İÇİN DOKUN</Text>
          <Text style={{ color: th.text, fontSize: 17, fontWeight: '800', marginTop: 2 }}>{c.term}</Text>
        </>
      )}
    </Pressable>
  );
}

export default function WordCollocations() {
  const { locale } = useLocale();
  const th = useWS();
  const [items, setItems] = useState<ReadingLabLibItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const PAGE = 10;
  const [q, setQ] = useState('');
  const [setF, setSetF] = useState('all');
  const [src, setSrc] = useState('all');
  const [when, setWhen] = useState('all');
  const [sort, setSort] = useState('new');
  const [limit, setLimit] = useState(PAGE);
  const reset = () => { setQ(''); setSetF('all'); setSrc('all'); setWhen('all'); setSort('new'); setLimit(PAGE); };

  const load = useCallback(() => readingLabApi.library().then(setItems).catch(() => setErr(true)).finally(() => setLoading(false)), []);
  useEffect(() => { if (locale === 'tr') load(); else setLoading(false); }, [locale, load]);

  const folders = useMemo(() => items.filter((s) => s.colls.length > 0), [items]);
  const total = folders.reduce((n, s) => n + s.colls.length, 0);
  const needle = q.trim().toLowerCase();
  const match = (c: Coll) => !needle || c.term.toLowerCase().includes(needle) || c.meaning.toLowerCase().includes(needle);
  const visible = useMemo(() => {
    const now = Date.now();
    const r = folders.filter((x) => {
      if (src !== 'all' && x.source_kind !== src) return false;
      if (setF === 'ready' && !x.set_ids.colls) return false;
      if (setF === 'notyet' && x.set_ids.colls) return false;
      if (when !== 'all' && now - new Date(x.session_date + 'T12:00:00').getTime() > Number(when) * 86400000) return false;
      if (needle && !(x.title.toLowerCase().includes(needle) || x.colls.some(match))) return false;
      return true;
    });
    return [...r].sort((a, b) => sort === 'old' ? a.session_date.localeCompare(b.session_date) : sort === 'count' ? b.colls.length - a.colls.length : sort === 'az' ? a.title.localeCompare(b.title, 'tr') : b.session_date.localeCompare(a.session_date));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [folders, src, setF, when, sort, needle]);
  const shown = visible.slice(0, limit);

  const doExport = async (id: string) => {
    setBusy(id);
    try { await readingLabApi.exportSession(id); await load(); } catch { /* kota vb. */ } finally { setBusy(null); }
  };
  const study = (id: string, mode: string) => router.push({ pathname: '/(app)/word-set-study', params: { id, mode } } as never);

  if (locale !== 'tr') {
    return <WSShell title={collocLabel(locale)} back="/(app)/dashboard"><Text style={{ color: th.muted }}>Coming soon.</Text></WSShell>;
  }
  return (
    <WSShell title={collocLabel(locale)} sub="Makale çalışmalarında topladığın kalıplar; haberin adı ve tarihiyle klasörlenir, kart, test, yazma ve oyunlarla çalışılır."
      back="/(app)/dashboard" loading={loading} error={err} onRetry={() => { setErr(false); setLoading(true); load(); }}>
      <View style={{ gap: spacing.md }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}><Btn small label="+ Makale ekle" onPress={() => router.push('/(app)/reading-lab' as never)} /></View>
          <View style={{ flex: 1 }}><Btn small ghost label="Öğrendiklerim" onPress={() => router.push('/(app)/reading-lab-library' as never)} /></View>
        </View>
        {folders.length === 0 ? (
          <Card><Text style={{ color: th.muted }}>Henüz kalıbın yok. Makale Çalışması'nın 3. adımında doldurduğun kalıplar otomatik burada klasörlenir.</Text></Card>
        ) : (
          <>
            <FilterBar q={q} onQ={(v) => { setQ(v); setLimit(PAGE); }} placeholder="Kalıp, anlam veya makale ara..." shown={shown.length} total={visible.length} unit="klasör" onReset={reset}
              groups={[
                { title: 'Durum', value: setF, onChange: (v) => { setSetF(v); setLimit(PAGE); }, options: [{ key: 'all', label: 'Tümü', count: folders.length }, { key: 'ready', label: 'Çalışılabilir', count: folders.filter((x) => x.set_ids.colls).length }, { key: 'notyet', label: 'Aktarılmamış', count: folders.filter((x) => !x.set_ids.colls).length }] },
                { title: 'Kaynak', value: src, onChange: (v) => { setSrc(v); setLimit(PAGE); }, options: [{ key: 'all', label: 'Hepsi' }, { key: 'lexis', label: 'Lexis haftalık' }, { key: 'own', label: 'Kendi metnim' }] },
                { title: 'Tarih', value: when, onChange: (v) => { setWhen(v); setLimit(PAGE); }, options: [{ key: 'all', label: 'Hepsi' }, { key: '7', label: '7 gün' }, { key: '30', label: '30 gün' }, { key: '90', label: '3 ay' }] },
                { title: 'Sırala', value: sort, onChange: setSort, options: [{ key: 'new', label: 'Yeni→eski' }, { key: 'old', label: 'Eski→yeni' }, { key: 'count', label: 'En çok kalıp' }, { key: 'az', label: 'A→Z' }] },
              ]} />
            <Text style={{ color: th.muted, fontSize: 12 }}>Toplam {total} kalıp · {folders.length} makale klasörü. Her seferinde {PAGE} klasör listelenir.</Text>
            {visible.length === 0 ? <Text style={{ color: th.muted, textAlign: 'center' }}>Filtreye uyan klasör yok.</Text> : null}
            {shown.map((s) => {
              const rows = needle && !s.title.toLowerCase().includes(needle) ? s.colls.filter(match) : s.colls;
              const isOpen = open[s.id] ?? !!needle;
              const setId = s.set_ids.colls;
              return (
                <Card key={s.id}>
                  <Pressable onPress={() => setOpen((o) => ({ ...o, [s.id]: !isOpen }))} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: th.text, fontWeight: '800' }} numberOfLines={2}>{isOpen ? '▾ ' : '▸ '}{s.title}</Text>
                      <Text style={{ color: th.muted, fontSize: 11 }}>{fmtDate(s.session_date)} · {s.source_kind === 'lexis' ? 'Lexis haftalık makale' : 'Kendi metnim'}</Text>
                    </View>
                    <Text style={{ color: th.primary, fontWeight: '800' }}>{s.colls.length}</Text>
                  </Pressable>
                  {isOpen ? (
                    <View style={{ gap: 8, marginTop: spacing.sm }}>
                      {s.source_url ? <Pressable onPress={() => Linking.openURL(s.source_url!)}><Text style={{ color: th.primary, fontSize: 12 }}>kaynak ↗</Text></Pressable> : null}
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                        {setId ? (
                          <>
                            <Btn small label="🗂 Kartlar" onPress={() => study(setId, 'cards')} />
                            <Btn small ghost label="Test" onPress={() => study(setId, 'test')} />
                            <Btn small ghost label="Yazma" onPress={() => study(setId, 'type')} />
                            <Btn small ghost label="🎮 Oyna" disabled={s.colls.length < 4} onPress={() => { setGameSource({ kind: 'set', id: setId, name: `${s.title} · Kalıplar` }); router.push('/(app)/lexo-games' as never); }} />
                            <Btn small ghost label="Setten düzenle" onPress={() => router.push({ pathname: '/(app)/word-set', params: { id: setId } } as never)} />
                          </>
                        ) : <Btn small label={busy === s.id ? 'Aktarılıyor...' : 'Kartlara ve kelime listeme ekle'} disabled={busy === s.id} onPress={() => doExport(s.id)} />}
                      </View>
                      {rows.map((c, i) => <Flip key={i} c={c} />)}
                    </View>
                  ) : null}
                </Card>
              );
            })}
            <MoreButton shown={shown.length} total={visible.length} step={PAGE} onMore={() => setLimit((l) => l + PAGE)} unit="klasör" />
          </>
        )}
      </View>
    </WSShell>
  );
}
