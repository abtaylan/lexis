// src/app/(app)/reading-lab.tsx — "Makale Çalışması" (Öğren, 1 Ocak 2027). Web: web/src/app/(app)/reading-lab/page.tsx
// Tek bir haber/makaleden 6 adımlı 30 dk çalışma: okuma, kelime avı, kalıplar, gramer avı, özet, görüş. İlerleme 2 sn sessizlikten sonra otomatik kaydedilir.
// Bitirince kelime/kalıp/gramer "Kelime Setlerim > Makale Çalışması" planına aktarılır. Şimdilik yalnızca Türkçe arayüzde; diğer dillerde "Coming soon".
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useLocale } from '@/i18n';
import { readingLabApi, type ReadingLabExport, type ReadingLabListItem, type ReadingLabSession } from '@/api/readingLab';
import { articlesApi } from '@/api/articles';
import type { ArticleData } from '@/constants/weeklyArticle';
import { NEWS_CATS } from '@/constants/readingLabSites';
import { spacing } from '@/constants/theme';
import { Btn, Card, Chip, Input, Label, WSShell, useWS } from '@/components/wordsets/ws';
import { FilterBar, MoreButton } from '@/components/wordsets/FilterBar';

type Row = Record<string, string>;
type LabData = { vocab: Row[]; colls: Row[]; grammar: Row[]; summary: string; opinionQ: string; opinion: string; personalQ: string; personal: string; speakNote: string };

const GRAMMAR_HINTS = ['Past Simple', 'Past Continuous', 'Present Perfect', 'Past Perfect', 'Relative clause', 'Infinitive (to + verb)', '-ing clause / gerund', 'Modal verb', 'Phrasal verb', 'Passive voice', 'Conditional'];
const OPINION_QS = ['Do you agree with the main idea of the article? Why / why not?', 'What is the most surprising or interesting part for you? Why?', 'Would you recommend this article to a friend? Why?', 'What would you change if you were the writer?'];
const PERSONAL_QS = ['Was there anything you loved doing as a child that influenced your adult life?', 'Has something similar to this ever happened to you or someone you know?', 'How does this topic connect to your life or your work?', 'What did you learn from this text that you can use in your own life?'];
const STEPS = [
  { title: 'Kesintisiz Oku', min: 5, desc: 'Sözlüğe bakmadan, takılmadan oku. Amaç genel akışı yakalamak.' },
  { title: 'Kelime Avı', min: 5, desc: 'Bilmediğin 10 kelimeyi seç. Önce bağlamdan anlamını TAHMİN et, sonra kontrol et.' },
  { title: 'Kalıplar', min: 5, desc: 'Birlikte kullanılan 5 kalıp bul (make a decision, run a school...). Anlamını yaz, kendi cümleni kur.' },
  { title: 'Gramer Avı', min: 5, desc: 'Metinde 3 farklı gramer yapısı bul, her biri için bir örnek cümle yaz.' },
  { title: 'Kendi Cümlelerinle Özetle', min: 5, desc: 'Çevirmeden, öğrendiğin kelime ve kalıpları kullanarak 5 cümleyle özetle.' },
  { title: 'Fikrin ve Kişisel Bağ', min: 5, desc: 'Metin hakkındaki fikrini ve kendi hayatınla bağını İngilizce anlat. Doğru cevap aranmıyor.' },
];
const emptyData = (): LabData => ({
  vocab: Array.from({ length: 10 }, () => ({ word: '', guess: '', meaning: '' })),
  colls: Array.from({ length: 5 }, () => ({ phrase: '', meaning: '', sentence: '' })),
  grammar: Array.from({ length: 3 }, () => ({ structure: '', example: '' })),
  summary: '', opinionQ: OPINION_QS[0], opinion: '', personalQ: PERSONAL_QS[0], personal: '', speakNote: '',
});
function mergeData(d: Record<string, any> | undefined): LabData {
  const e = emptyData();
  return { ...e, ...(d ?? {}), vocab: d?.vocab?.length ? d.vocab : e.vocab, colls: d?.colls?.length ? d.colls : e.colls, grammar: d?.grammar?.length ? d.grammar : e.grammar };
}
const t = (v?: string) => (v ?? '').trim();

function StepTimer({ minutes, resetKey }: { minutes: number; resetKey: number }) {
  const th = useWS();
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  useEffect(() => { setLeft(minutes * 60); setRunning(false); }, [minutes, resetKey]);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((x) => (x > 0 ? x - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [running]);
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Text style={{ color: left === 0 ? th.bad : th.text, fontWeight: '800', fontSize: 20 }}>{mm}:{ss}</Text>
      <Btn small ghost label={running ? '⏸' : '▶'} onPress={() => setRunning((r) => !r)} />
      <Btn small ghost label="↺" onPress={() => { setLeft(minutes * 60); setRunning(false); }} />
    </View>
  );
}

export default function ReadingLabScreen() {
  const { locale } = useLocale();
  const th = useWS();
  const { open } = useLocalSearchParams<{ open?: string }>();
  const [past, setPast] = useState<ReadingLabListItem[]>([]);
  const [sess, setSess] = useState<ReadingLabSession | null>(null);
  const [data, setData] = useState<LabData>(emptyData());
  const [step, setStep] = useState(0);
  const [stepsDone, setStepsDone] = useState<number[]>([]);
  const [timerKey, setTimerKey] = useState(0);
  const [saving, setSaving] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [weekly, setWeekly] = useState<ArticleData | null>(null);
  const [err, setErr] = useState('');
  const [catKey, setCatKey] = useState(NEWS_CATS[0].key);
  const [summary, setSummary] = useState<{ busy: boolean; exp?: ReadingLabExport; err?: string } | null>(null);
  // önceki çalışmalar: filtre + sayfalama (bir seferde 6)
  const PAST_PAGE = 6;
  const [pq, setPq] = useState('');
  const [pStatus, setPStatus] = useState('all');
  const [pSrc, setPSrc] = useState('all');
  const [pSort, setPSort] = useState('new');
  const [pLimit, setPLimit] = useState(PAST_PAGE);
  const sessRef = useRef<ReadingLabSession | null>(null);
  sessRef.current = sess;

  const pastFiltered = useMemo(() => {
    const n = pq.trim().toLowerCase();
    const r = past.filter((p) => (pStatus === 'all' || (pStatus === 'done' ? p.completed : !p.completed)) && (pSrc === 'all' || p.source_kind === pSrc) && (!n || (p.title || '').toLowerCase().includes(n)));
    return [...r].sort((a, b) => pSort === 'old' ? a.session_date.localeCompare(b.session_date) : pSort === 'az' ? (a.title || '').localeCompare(b.title || '', 'tr') : b.session_date.localeCompare(a.session_date));
  }, [past, pq, pStatus, pSrc, pSort]);
  const pastShown = pastFiltered.slice(0, pLimit);
  const refreshList = useCallback(() => readingLabApi.list().then(setPast).catch(() => {}), []);

  const openSession = useCallback(async (id: string) => {
    const s = await readingLabApi.get(id);
    first.current = true;
    setSess(s); setData(mergeData(s.data)); setStepsDone(s.steps_done ?? []); setStep(Math.min(5, s.steps_done?.length ?? 0)); setSummary(null);
  }, []);
  const first = useRef(true);
  useEffect(() => {
    if (locale !== 'tr') { setLoading(false); return; }
    Promise.all([refreshList(), articlesApi.current().then(setWeekly).catch(() => {}), open ? openSession(String(open)).catch(() => {}) : Promise.resolve()]).finally(() => setLoading(false));
  }, [locale, refreshList, open, openSession]);

  const save = useCallback(async (nextData: LabData, nextDone: number[], completed = false) => {
    const s = sessRef.current;
    if (!s) return;
    setSaving('saving');
    try {
      const u = await readingLabApi.update(s.id, { title: s.title, source_kind: s.source_kind, source_slug: s.source_slug, source_url: s.source_url, article_text: s.article_text, data: nextData, steps_done: nextDone, completed });
      setSess(u); setSaving('saved');
    } catch { setSaving('idle'); }
  }, []);
  useEffect(() => {
    if (!sess) return;
    if (first.current) { first.current = false; return; }
    const id = setTimeout(() => save(data, stepsDone, sess.completed), 2000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, stepsDone]);

  const startSession = async (kind: 'own' | 'lexis') => {
    setErr('');
    try {
      if (kind === 'own' && text.trim().length < 80) { setErr('Metni yapıştır (en az birkaç cümle).'); return; }
      const body = kind === 'lexis' && weekly?.available
        ? { title: weekly.title ?? 'Lexis makalesi', source_kind: 'lexis' as const, source_slug: weekly.slug, article_text: (weekly.lines ?? []).join('\n'), data: emptyData(), steps_done: [], completed: false }
        : { title: title.trim() || 'Adsız makale', source_kind: 'own' as const, source_url: url.trim() || null, article_text: text, data: emptyData(), steps_done: [], completed: false };
      const created = await readingLabApi.create(body);
      first.current = true;
      setSess(created); setData(mergeData(created.data)); setStepsDone([]); setStep(0); setTitle(''); setUrl(''); setText(''); setSummary(null);
      refreshList();
    } catch { setErr('Çalışma başlatılamadı.'); }
  };
  const removeSession = (id: string) => Alert.alert('Bu çalışma silinsin mi?', undefined, [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Sil', style: 'destructive', onPress: async () => { await readingLabApi.remove(id); if (sess?.id === id) setSess(null); refreshList(); } },
  ]);
  const markDone = (n: number) => setStepsDone((d) => (d.includes(n) ? d : [...d, n].sort()));
  const finish = async () => {
    const all = [0, 1, 2, 3, 4, 5];
    const cur = sessRef.current;
    if (!cur) return;
    setStepsDone(all);
    await save(data, all, true);
    refreshList();
    setSummary({ busy: true });
    try { setSummary({ busy: false, exp: await readingLabApi.exportSession(cur.id) }); }
    catch (e: any) {
      const d = e?.response?.data?.detail;
      setSummary({ busy: false, err: d?.code === 'quota_exceeded' ? 'Kelime Setlerim sınırına ulaştın, setler oluşturulamadı. Premium ile sınır kalkar ya da eski bir seti silebilirsin.' : 'Setlere aktarılamadı. Daha sonra Öğrendiklerim sayfasından tekrar deneyebilirsin.' });
    }
  };
  const setRow = (key: 'vocab' | 'colls' | 'grammar', i: number, f: string, v: string) => setData((d) => ({ ...d, [key]: d[key].map((r, idx) => (idx === i ? { ...r, [f]: v } : r)) }));
  const go = (i: number) => { setStep(i); setTimerKey((k) => k + 1); };

  if (locale !== 'tr') {
    return <WSShell title="Article Lab" back="/(app)/dashboard"><Text style={{ color: th.muted }}>Coming soon.</Text></WSShell>;
  }

  // ── Özet ──
  if (sess && summary) {
    const fc = {
      vocab: data.vocab.filter((r) => t(r.word) && (t(r.meaning) || t(r.guess))).length,
      colls: data.colls.filter((r) => t(r.phrase) && t(r.meaning)).length,
      grammar: data.grammar.filter((r) => t(r.structure) && t(r.example)).length,
    };
    const gaps: string[] = [];
    if (fc.vocab < 10) gaps.push(`Kelime Avı: ${fc.vocab}/10`);
    if (fc.colls < 5) gaps.push(`Kalıplar: ${fc.colls}/5`);
    if (fc.grammar < 3) gaps.push(`Gramer Avı: ${fc.grammar}/3`);
    if (t(data.summary).length < 40) gaps.push('Özet: yazılmadı veya çok kısa');
    if (!t(data.opinion) && !t(data.personal)) gaps.push('Fikir ve kişisel bağ: boş');
    const study = (id: string, mode: string) => router.push({ pathname: '/(app)/word-set-study', params: { id, mode } } as never);
    return (
      <WSShell title={sess.title} sub={`Makale Çalışması tamamlandı · ${fc.vocab} kelime · ${fc.colls} kalıp · ${fc.grammar} gramer`} back="/(app)/dashboard">
        <View style={{ gap: spacing.md }}>
          <Card>
            <Text style={{ color: th.text, fontWeight: '800' }}>Setlerine aktarma</Text>
            {summary.busy ? <Text style={{ color: th.muted, marginTop: 6 }}>Kelime ve kalıpların setlere ekleniyor...</Text> : null}
            {summary.err ? <Text style={{ color: th.bad, marginTop: 6 }}>{summary.err}</Text> : null}
            {summary.exp?.empty ? <Text style={{ color: th.muted, marginTop: 6 }}>Doldurulmuş satır olmadığı için aktarılacak bir şey yok.</Text> : null}
            {summary.exp && !summary.exp.empty ? (
              <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
                <Text style={{ color: th.muted, fontSize: 12 }}>"Kelime Setlerim" içinde Makale Çalışması klasörüne eklendi; kelime ve kalıplar oyunlarda da soru olarak çıkar.</Text>
                {summary.exp.sets.map((st) => (
                  <View key={st.id} style={{ borderWidth: 1, borderColor: th.border, borderRadius: 12, padding: spacing.sm, gap: 6 }}>
                    <Text style={{ color: th.text, fontWeight: '800' }}>{st.name} <Text style={{ color: th.muted, fontWeight: '400' }}>· {st.count} kart</Text></Text>
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      <Btn small label="Kartlar" onPress={() => study(st.id, 'cards')} /><Btn small ghost label="Test" onPress={() => study(st.id, 'test')} /><Btn small ghost label="Yazma" onPress={() => study(st.id, 'type')} />
                    </View>
                  </View>
                ))}
              </View>
            ) : null}
          </Card>
          <Card>
            <Text style={{ color: th.text, fontWeight: '800' }}>Eksiklerin</Text>
            {gaps.length === 0 ? <Text style={{ color: th.good, marginTop: 6 }}>Tüm adımları doldurmuşsun.</Text> : gaps.map((g) => <Text key={g} style={{ color: th.muted, marginTop: 4 }}>● {g}</Text>)}
          </Card>
          <Btn label="Öğrendiklerim" onPress={() => router.push('/(app)/reading-lab-library' as never)} />
          <Btn ghost label="Çalışmaya dön" onPress={() => setSummary(null)} />
          <Btn ghost label="Yeni makale" onPress={() => { setSummary(null); setSess(null); refreshList(); }} />
        </View>
      </WSShell>
    );
  }

  // ── Çalışma ekranı ──
  if (sess) {
    const cur = STEPS[step];
    const pct = Math.round((100 * stepsDone.length) / 6);
    return (
      <WSShell title={sess.title} sub={`${saving === 'saving' ? 'kaydediliyor...' : saving === 'saved' ? 'kaydedildi ✓' : 'otomatik kayıt'} · ${stepsDone.length}/6 adım (%${pct})`} back="/(app)/dashboard">
        <View style={{ gap: spacing.md }}>
          <Btn small ghost label="← Çalışma listesi" onPress={() => { save(data, stepsDone, sess.completed); setSess(null); refreshList(); }} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {STEPS.map((_, i) => <Chip key={i} label={`${stepsDone.includes(i) ? '✓ ' : ''}${i + 1}`} on={i === step} onPress={() => go(i)} />)}
          </ScrollView>
          {step === 0 || true ? (
            <Card>
              <Text style={{ color: th.primary, fontSize: 11, fontWeight: '800' }}>METİN</Text>
              {sess.source_url ? <Pressable onPress={() => Linking.openURL(sess.source_url!)}><Text style={{ color: th.primary, fontSize: 12, marginTop: 2 }}>kaynak ↗</Text></Pressable> : null}
              <Text style={{ color: th.text, fontSize: 15, lineHeight: 23, marginTop: 6 }} selectable>{sess.article_text}</Text>
            </Card>
          ) : null}
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <View style={{ flexShrink: 1 }}>
                <Text style={{ color: th.muted, fontSize: 11, fontWeight: '800' }}>ADIM {step + 1} / 6 · {cur.min} DK</Text>
                <Text style={{ color: th.text, fontSize: 17, fontWeight: '800' }}>{cur.title}</Text>
              </View>
              <StepTimer minutes={cur.min} resetKey={timerKey} />
            </View>
            <Text style={{ color: th.muted, marginTop: 8, fontSize: 13 }}>{cur.desc}</Text>

            {step === 1 ? <View style={{ gap: 6, marginTop: spacing.sm }}>{data.vocab.map((r, i) => (
              <View key={i} style={{ gap: 4, borderWidth: 1, borderColor: th.border, borderRadius: 12, padding: 8 }}>
                <Input value={r.word} onChangeText={(v) => setRow('vocab', i, 'word', v)} placeholder={`Kelime ${i + 1}`} />
                <Input value={r.guess} onChangeText={(v) => setRow('vocab', i, 'guess', v)} placeholder="Tahminim" />
                <Input value={r.meaning} onChangeText={(v) => setRow('vocab', i, 'meaning', v)} placeholder="Gerçek anlam" />
              </View>))}</View> : null}

            {step === 2 ? <View style={{ gap: 6, marginTop: spacing.sm }}>{data.colls.map((r, i) => (
              <View key={i} style={{ gap: 4, borderWidth: 1, borderColor: th.border, borderRadius: 12, padding: 8 }}>
                <Input value={r.phrase} onChangeText={(v) => setRow('colls', i, 'phrase', v)} placeholder={`Kalıp ${i + 1} (örn. run a school)`} />
                <Input value={r.meaning} onChangeText={(v) => setRow('colls', i, 'meaning', v)} placeholder="Anlamı" />
                <Input value={r.sentence} onChangeText={(v) => setRow('colls', i, 'sentence', v)} placeholder="Kendi cümlen" />
              </View>))}</View> : null}

            {step === 3 ? <View style={{ gap: 6, marginTop: spacing.sm }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{GRAMMAR_HINTS.map((g) => <Text key={g} style={{ color: th.primary, fontSize: 11, marginRight: 8, marginBottom: 4 }}>• {g}</Text>)}</View>
              {data.grammar.map((r, i) => (
                <View key={i} style={{ gap: 4, borderWidth: 1, borderColor: th.border, borderRadius: 12, padding: 8 }}>
                  <Input value={r.structure} onChangeText={(v) => setRow('grammar', i, 'structure', v)} placeholder={`Yapı ${i + 1} (örn. Past Simple)`} />
                  <Input value={r.example} onChangeText={(v) => setRow('grammar', i, 'example', v)} placeholder="Metinden örnek cümle" />
                </View>))}
              <Btn small ghost label="+ Yapı ekle" onPress={() => setData((d) => ({ ...d, grammar: [...d.grammar, { structure: '', example: '' }] }))} />
            </View> : null}

            {step === 4 ? <View style={{ gap: 6, marginTop: spacing.sm }}>
              <Text style={{ color: th.muted, fontSize: 12 }}>Who/what is it about? What happened? Why is it important? How does it end?</Text>
              <Input multiline value={data.summary} onChangeText={(v) => setData((d) => ({ ...d, summary: v }))} placeholder="Write your 5-sentence summary here..." autoCap="sentences" />
              <Text style={{ color: th.muted, fontSize: 12 }}>{data.summary.split(/[.!?]+/).filter((x) => x.trim()).length} cümle</Text>
            </View> : null}

            {step === 5 ? <View style={{ gap: 8, marginTop: spacing.sm }}>
              <Label>Fikrin</Label>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>{OPINION_QS.map((q, i) => <Chip key={q} label={`Soru ${i + 1}`} on={data.opinionQ === q} onPress={() => setData((d) => ({ ...d, opinionQ: q }))} />)}</ScrollView>
              <Text style={{ color: th.text, fontSize: 13 }}>{data.opinionQ}</Text>
              <Input multiline value={data.opinion} onChangeText={(v) => setData((d) => ({ ...d, opinion: v }))} placeholder="My opinion..." autoCap="sentences" />
              <Label>Kişisel bağ</Label>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>{PERSONAL_QS.map((q, i) => <Chip key={q} label={`Soru ${i + 1}`} on={data.personalQ === q} onPress={() => setData((d) => ({ ...d, personalQ: q }))} />)}</ScrollView>
              <Text style={{ color: th.text, fontSize: 13 }}>{data.personalQ}</Text>
              <Input multiline value={data.personal} onChangeText={(v) => setData((d) => ({ ...d, personal: v }))} placeholder="My personal connection..." autoCap="sentences" />
              <Text style={{ color: th.muted, fontSize: 12 }}>Zamanlayıcıyı başlat, cevabını 1 dk sesli anlat; takıldığın yerleri not et:</Text>
              <Input multiline value={data.speakNote} onChangeText={(v) => setData((d) => ({ ...d, speakNote: v }))} placeholder="Takıldığım yerler / eksik kelimeler" autoCap="sentences" />
            </View> : null}

            <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.md }}>
              <View style={{ flex: 1 }}><Btn ghost label="Önceki" disabled={step === 0} onPress={() => go(step - 1)} /></View>
              <View style={{ flex: 1 }}>
                {step < 5 ? <Btn label="Tamamla ve devam" onPress={() => { markDone(step); go(step + 1); }} /> : <Btn label={sess.completed ? 'Özeti gör' : 'Çalışmayı bitir'} onPress={finish} />}
              </View>
            </View>
          </Card>
        </View>
      </WSShell>
    );
  }

  // ── Başlangıç ekranı ──
  const cat = NEWS_CATS.find((c) => c.key === catKey) ?? NEWS_CATS[0];
  return (
    <WSShell title="Makale Çalışması" sub="Tek bir metinden 30 dakikalık çalışma: okuma, kelime avı, kalıplar, gramer avı, özet ve konuşma." back="/(app)/dashboard" loading={loading}>
      <View style={{ gap: spacing.md }}>
        <Btn ghost label="Öğrendiklerim →" onPress={() => router.push('/(app)/reading-lab-library' as never)} />
        {weekly?.available ? (
          <Card accent>
            <Text style={{ color: th.primary, fontSize: 11, fontWeight: '800' }}>BU HAFTANIN LEXIS MAKALESİ</Text>
            <Text style={{ color: th.text, fontWeight: '800', fontSize: 16, marginVertical: 4 }}>{weekly.title}</Text>
            <Btn label="Bununla çalış" onPress={() => startSession('lexis')} />
          </Card>
        ) : null}
        <Card>
          <Text style={{ color: th.text, fontWeight: '800' }}>Kendi metnini yapıştır</Text>
          <View style={{ height: 8 }} />
          <Input value={title} onChangeText={setTitle} placeholder="Başlık (isteğe bağlı)" autoCap="sentences" />
          <View style={{ height: 6 }} />
          <Input value={url} onChangeText={setUrl} placeholder="Kaynak bağlantısı (isteğe bağlı)" />
          <View style={{ height: 6 }} />
          <Input multiline value={text} onChangeText={setText} placeholder="Metni buraya yapıştır..." autoCap="sentences" />
          {err ? <Text style={{ color: th.bad, marginTop: 6 }}>{err}</Text> : null}
          <View style={{ height: 8 }} />
          <Btn label="Çalışmayı başlat" onPress={() => startSession('own')} />
        </Card>

        <Label>Metin bulabileceğin siteler</Label>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>{NEWS_CATS.map((c) => <Chip key={c.key} label={c.label} on={c.key === cat.key} onPress={() => setCatKey(c.key)} />)}</ScrollView>
        <Text style={{ color: th.muted, fontSize: 12 }}>{cat.hint}</Text>
        {cat.sites.map((s) => (
          <Card key={s.url} onPress={() => Linking.openURL(s.url)}>
            <Text style={{ color: th.text, fontWeight: '800' }}>{s.name} <Text style={{ color: th.muted, fontWeight: '400', fontSize: 12 }}>· {s.level}</Text></Text>
            <Text style={{ color: th.muted, fontSize: 12 }}>{s.desc}</Text>
          </Card>
        ))}

        {past.length > 0 ? (
          <View style={{ gap: spacing.sm }}>
            <Label>{`Önceki çalışmalarım · toplam ${past.length}`}</Label>
            <FilterBar q={pq} onQ={(v) => { setPq(v); setPLimit(PAST_PAGE); }} placeholder="Çalışma ara..." shown={pastShown.length} total={pastFiltered.length} unit="çalışma"
              onReset={() => { setPq(''); setPStatus('all'); setPSrc('all'); setPSort('new'); setPLimit(PAST_PAGE); }}
              groups={[
                { title: 'Durum', value: pStatus, onChange: (v) => { setPStatus(v); setPLimit(PAST_PAGE); }, options: [{ key: 'all', label: 'Tümü', count: past.length }, { key: 'doing', label: 'Devam eden', count: past.filter((p) => !p.completed).length }, { key: 'done', label: 'Tamamlanan', count: past.filter((p) => p.completed).length }] },
                { title: 'Kaynak', value: pSrc, onChange: (v) => { setPSrc(v); setPLimit(PAST_PAGE); }, options: [{ key: 'all', label: 'Hepsi' }, { key: 'lexis', label: 'Lexis haftalık' }, { key: 'own', label: 'Kendi metnim' }] },
                { title: 'Sırala', value: pSort, onChange: setPSort, options: [{ key: 'new', label: 'Yeni→eski' }, { key: 'old', label: 'Eski→yeni' }, { key: 'az', label: 'A→Z' }] },
              ]} />
            {pastFiltered.length === 0 ? <Text style={{ color: th.muted, textAlign: 'center' }}>Filtreye uyan çalışma yok.</Text> : null}
            {pastShown.map((p) => (
              <Card key={p.id}>
                <Text style={{ color: th.text, fontWeight: '800' }} numberOfLines={2}>{p.title || 'Adsız makale'}</Text>
                <Text style={{ color: th.muted, fontSize: 12 }}>{p.session_date} · {p.completed ? 'Tamamlandı' : `${p.steps_done?.length ?? 0}/6 adım`}</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                  <View style={{ flex: 1 }}><Btn small label="Devam et" onPress={() => openSession(p.id)} /></View>
                  <Btn small ghost label="Sil" onPress={() => removeSession(p.id)} />
                </View>
              </Card>
            ))}
            <MoreButton shown={pastShown.length} total={pastFiltered.length} step={PAST_PAGE} onMore={() => setPLimit((l) => l + PAST_PAGE)} unit="çalışma" />
          </View>
        ) : null}
      </View>
    </WSShell>
  );
}
