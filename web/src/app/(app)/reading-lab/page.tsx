'use client';

// Makale Çalışması (31 Aralık 2026) — tek bir makaleden 30 dk'lık 6 adımlı çalışma.
// Kaynak: kendi yapıştırdığın metin (Guardian vb.) veya bu haftanın Lexis makalesi.
// İlerleme ve notlar reading_lab_sessions tablosuna otomatik kaydedilir.
// Alt Geri / Ana Menü çubuğu (app)/layout.tsx'ten gelir; sayfaya ayrıca geri linki konmaz.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Loader2, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { articlesApi, readingLabApi, type ReadingLabSession } from '@/lib/api';
import type { ArticleData } from '@/lib/weeklyArticle';

type Row = Record<string, string>;
type LabData = {
  vocab: Row[];
  colls: Row[];
  grammar: Row[];
  summary: string;
  opinionQ: string;
  opinion: string;
  personalQ: string;
  personal: string;
  speakNote: string;
};

const GRAMMAR_HINTS = [
  'Past Simple', 'Past Continuous', 'Present Perfect', 'Past Perfect', 'Relative clause (who/which/that)',
  'Infinitive (to + verb)', '-ing clause / gerund', 'Modal verb', 'Phrasal verb', 'Passive voice', 'Conditional',
];
const OPINION_QS = [
  'Do you agree with the main idea of the article? Why / why not?',
  'What is the most surprising or interesting part for you? Why?',
  'Would you recommend this article to a friend? Why?',
  'What would you change if you were the writer?',
];
const PERSONAL_QS = [
  'Was there anything you loved doing as a child that influenced your adult life?',
  'Has something similar to this ever happened to you or someone you know?',
  'How does this topic connect to your life or your work?',
  'What did you learn from this text that you can use in your own life?',
];

const STEPS = [
  { n: 1, title: 'Kesintisiz Oku', min: 5, desc: 'Sözlüğe bakmadan, takılmadan oku. Amaç genel akışı yakalamak. Varsa sesiyle birlikte gölge okuma (shadowing) dene.' },
  { n: 2, title: 'Kelime Avı', min: 5, desc: 'Bilmediğin 10 kelimeyi seç. Önce bağlamdan anlamını TAHMİN et, sonra sözlükten kontrol et.' },
  { n: 3, title: 'Kalıplar (Collocations)', min: 5, desc: 'Birlikte kullanılan 5 kalıp bul (make a decision, run a school...). Anlamını yaz, kendi cümleni kur.' },
  { n: 4, title: 'Gramer Avı', min: 5, desc: 'Metinde 3 farklı gramer yapısı bul, her biri için bir örnek cümle yaz.' },
  { n: 5, title: 'Kendi Cümlelerinle Özetle', min: 5, desc: 'Türkçeden çevirmeden, öğrendiğin kelime ve kalıpları kullanarak 5 cümleyle özetle. Sonra sesli anlat.' },
  { n: 6, title: 'Fikrin ve Kişisel Bağ (1 dk konuşma)', min: 5, desc: 'Metin hakkındaki fikrini ve kendi hayatınla bağını İngilizce anlat. Doğru cevap aranmıyor, düşünceni ifade et. Kendi sesini kaydetmeyi dene.' },
] as const;

const emptyData = (): LabData => ({
  vocab: Array.from({ length: 10 }, () => ({ word: '', guess: '', meaning: '' })),
  colls: Array.from({ length: 5 }, () => ({ phrase: '', meaning: '', sentence: '' })),
  grammar: Array.from({ length: 3 }, () => ({ structure: '', example: '' })),
  summary: '',
  opinionQ: OPINION_QS[0],
  opinion: '',
  personalQ: PERSONAL_QS[0],
  personal: '',
  speakNote: '',
});

function mergeData(d: Record<string, any> | undefined): LabData {
  const e = emptyData();
  return { ...e, ...(d ?? {}), vocab: d?.vocab?.length ? d.vocab : e.vocab, colls: d?.colls?.length ? d.colls : e.colls, grammar: d?.grammar?.length ? d.grammar : e.grammar };
}

function StepTimer({ minutes, resetKey }: { minutes: number; resetKey: number }) {
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  useEffect(() => { setLeft(minutes * 60); setRunning(false); }, [minutes, resetKey]);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [running]);
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return (
    <div className="flex items-center gap-2">
      <span className={`font-mono text-lg font-bold ${left === 0 ? 'text-red-600' : 'text-slate-800 dark:text-slate-100'}`}>{mm}:{ss}</span>
      <button type="button" onClick={() => setRunning((r) => !r)} className="h-8 w-8 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center" aria-label={running ? 'Duraklat' : 'Başlat'}>
        {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </button>
      <button type="button" onClick={() => { setLeft(minutes * 60); setRunning(false); }} className="h-8 w-8 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center" aria-label="Sıfırla">
        <RotateCcw className="h-4 w-4" />
      </button>
    </div>
  );
}

const inp = 'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100';
const card = 'rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm';

export default function ReadingLabPage() {
  const { locale } = useLocale();
  const [past, setPast] = useState<Awaited<ReturnType<typeof readingLabApi.list>>>([]);
  const [sess, setSess] = useState<ReadingLabSession | null>(null);
  const [data, setData] = useState<LabData>(emptyData());
  const [step, setStep] = useState(0);
  const [stepsDone, setStepsDone] = useState<number[]>([]);
  const [timerKey, setTimerKey] = useState(0);
  const [saving, setSaving] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [loading, setLoading] = useState(true);
  // yeni çalışma formu
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [weekly, setWeekly] = useState<ArticleData | null>(null);
  const [err, setErr] = useState('');
  const sessRef = useRef<ReadingLabSession | null>(null);
  sessRef.current = sess;

  const refreshList = useCallback(() => readingLabApi.list().then(setPast).catch(() => {}), []);
  useEffect(() => {
    if (locale !== 'tr') { setLoading(false); return; }
    Promise.all([refreshList(), articlesApi.current().then(setWeekly).catch(() => {})]).finally(() => setLoading(false));
  }, [locale, refreshList]);

  const save = useCallback(async (nextData: LabData, nextDone: number[], completed = false) => {
    const s = sessRef.current;
    if (!s) return;
    setSaving('saving');
    try {
      const u = await readingLabApi.update(s.id, {
        title: s.title, source_kind: s.source_kind, source_slug: s.source_slug, source_url: s.source_url,
        article_text: s.article_text, data: nextData, steps_done: nextDone, completed,
      });
      setSess(u);
      setSaving('saved');
    } catch { setSaving('idle'); }
  }, []);

  // otomatik kayıt (2 sn sessizlikten sonra)
  const first = useRef(true);
  useEffect(() => {
    if (!sess) return;
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => save(data, stepsDone, sess.completed), 2000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, stepsDone]);

  const startSession = async (kind: 'own' | 'lexis') => {
    setErr('');
    try {
      const body = kind === 'lexis' && weekly?.available
        ? { title: weekly.title ?? 'Lexis makalesi', source_kind: 'lexis' as const, source_slug: weekly.slug, article_text: (weekly.lines ?? []).join('\n'), data: emptyData(), steps_done: [], completed: false }
        : { title: title.trim() || 'Adsız makale', source_kind: 'own' as const, source_url: url.trim() || null, article_text: text, data: emptyData(), steps_done: [], completed: false };
      if (kind === 'own' && text.trim().length < 80) { setErr('Metni yapıştır (en az birkaç cümle).'); return; }
      const created = await readingLabApi.create(body);
      first.current = true;
      setSess(created); setData(mergeData(created.data)); setStepsDone([]); setStep(0); setTitle(''); setUrl(''); setText('');
      refreshList();
    } catch { setErr('Çalışma başlatılamadı.'); }
  };

  const openSession = async (id: string) => {
    const s = await readingLabApi.get(id);
    first.current = true;
    setSess(s); setData(mergeData(s.data)); setStepsDone(s.steps_done ?? []); setStep(Math.min(5, (s.steps_done?.length ?? 0)));
  };

  const removeSession = async (id: string) => {
    if (!confirm('Bu çalışma silinsin mi?')) return;
    await readingLabApi.remove(id);
    if (sess?.id === id) setSess(null);
    refreshList();
  };

  const markDone = (n: number) => setStepsDone((d) => (d.includes(n) ? d : [...d, n].sort()));
  const finish = async () => {
    const all = [0, 1, 2, 3, 4, 5];
    setStepsDone(all);
    await save(data, all, true);
    refreshList();
  };

  if (locale !== 'tr') {
    return <div className="max-w-xl mx-auto p-8 text-center"><h1 className="text-xl font-bold text-slate-900 dark:text-white">Article Lab</h1><p className="text-sm text-slate-500 mt-1">Coming soon.</p></div>;
  }
  if (loading) return <div className="flex justify-center p-10"><Loader2 className="h-6 w-6 animate-spin text-blue-600" /></div>;

  // ── Başlangıç ekranı ──
  if (!sess) {
    return (
      <div className="max-w-3xl mx-auto p-4 md:p-6 space-y-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Makale Çalışması</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Tek bir 4-5 dakikalık metinden 30-45 dakikalık kapsamlı bir çalışma çıkar: okuma, kelime avı, kalıplar, gramer avı, özet ve konuşma.</p>
        </div>

        <div className={`${card} p-5 space-y-3`}>
          <p className="text-xs font-extrabold tracking-wider text-blue-600">KENDİ MAKALENLE BAŞLA (GUARDIAN, BBC, NEWS IN LEXIS VB.)</p>
          <input className={inp} placeholder="Makale başlığı" value={title} onChange={(e) => setTitle(e.target.value)} />
          <input className={inp} placeholder="Bağlantı (isteğe bağlı)" value={url} onChange={(e) => setUrl(e.target.value)} />
          <textarea className={`${inp} min-h-[160px]`} placeholder="Makale metnini buraya yapıştır. Metin sadece sana özel kaydedilir." value={text} onChange={(e) => setText(e.target.value)} />
          {err && <p className="text-sm text-red-600">{err}</p>}
          <button type="button" onClick={() => startSession('own')} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-extrabold text-white">Çalışmayı başlat</button>
        </div>

        {weekly?.available && (
          <div className={`${card} p-5 flex items-center justify-between gap-3`}>
            <div>
              <p className="text-xs font-extrabold tracking-wider text-blue-600">BU HAFTANIN LEXİS MAKALESİ</p>
              <p className="font-semibold text-slate-900 dark:text-white">{weekly.title}</p>
            </div>
            <button type="button" onClick={() => startSession('lexis')} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-extrabold text-white shrink-0">Bununla çalış</button>
          </div>
        )}

        {past.length > 0 && (
          <div className={`${card} p-5`}>
            <p className="text-xs font-extrabold tracking-wider text-blue-600 mb-2">ÖNCEKİ ÇALIŞMALARIM</p>
            {past.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 py-2 last:border-0">
                <button type="button" onClick={() => openSession(p.id)} className="text-left min-w-0">
                  <div className="font-semibold text-slate-900 dark:text-white truncate">{p.title || 'Adsız makale'}</div>
                  <div className="text-xs text-slate-500">{p.session_date} · {p.completed ? 'tamamlandı' : `${p.steps_done?.length ?? 0}/6 adım`}</div>
                </button>
                <button type="button" onClick={() => removeSession(p.id)} className="text-slate-400 hover:text-red-600" aria-label="Sil"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ── Çalışma ekranı ──
  const cur = STEPS[step];
  const setRow = (key: 'vocab' | 'colls' | 'grammar', i: number, f: string, v: string) =>
    setData((d) => ({ ...d, [key]: d[key].map((r, idx) => (idx === i ? { ...r, [f]: v } : r)) }));

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white truncate">{sess.title}</h1>
          <p className="text-xs text-slate-500">{saving === 'saving' ? 'Kaydediliyor...' : saving === 'saved' ? 'Kaydedildi ✓' : 'Notların otomatik kaydedilir'}</p>
        </div>
        <button type="button" onClick={() => { save(data, stepsDone, sess.completed); setSess(null); refreshList(); }} className="rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 shrink-0">Çalışma listesi</button>
      </div>

      <div className="grid grid-cols-6 gap-1.5">
        {STEPS.map((s, i) => (
          <button key={s.n} type="button" onClick={() => { setStep(i); setTimerKey((k) => k + 1); }}
            className={`rounded-xl border px-1 py-2 text-center text-xs font-extrabold ${i === step ? 'bg-blue-600 border-blue-600 text-white' : stepsDone.includes(i) ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}>
            {stepsDone.includes(i) ? '✓' : s.n}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr] items-start">
        <div className={`${card} p-5 max-h-[75vh] overflow-y-auto`}>
          <p className="text-xs font-extrabold tracking-wider text-blue-600 mb-2">METİN{sess.source_url ? ' · ' : ''}{sess.source_url && <a href={sess.source_url} target="_blank" rel="noreferrer" className="underline">kaynak</a>}</p>
          <div className="whitespace-pre-wrap text-base leading-relaxed text-slate-800 dark:text-slate-100">{sess.article_text}</div>
        </div>

        <div className={`${card} p-5 space-y-4`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold tracking-wider text-blue-600">ADIM {cur.n} / 6 · {cur.min} DK</p>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{cur.title}</h2>
            </div>
            <StepTimer minutes={cur.min} resetKey={timerKey} />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">{cur.desc}</p>

          {step === 1 && (
            <div className="space-y-2">
              {data.vocab.map((r, i) => (
                <div key={i} className="grid grid-cols-3 gap-2">
                  <input className={inp} placeholder={`Kelime ${i + 1}`} value={r.word} onChange={(e) => setRow('vocab', i, 'word', e.target.value)} />
                  <input className={inp} placeholder="Tahminim" value={r.guess} onChange={(e) => setRow('vocab', i, 'guess', e.target.value)} />
                  <input className={inp} placeholder="Gerçek anlam" value={r.meaning} onChange={(e) => setRow('vocab', i, 'meaning', e.target.value)} />
                </div>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              {data.colls.map((r, i) => (
                <div key={i} className="space-y-1.5 border-b border-slate-100 dark:border-slate-800 pb-3 last:border-0">
                  <input className={inp} placeholder={`Kalıp ${i + 1} (örn. run a school)`} value={r.phrase} onChange={(e) => setRow('colls', i, 'phrase', e.target.value)} />
                  <input className={inp} placeholder="Anlamı" value={r.meaning} onChange={(e) => setRow('colls', i, 'meaning', e.target.value)} />
                  <input className={inp} placeholder="Kendi cümlen" value={r.sentence} onChange={(e) => setRow('colls', i, 'sentence', e.target.value)} />
                </div>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">Örnek yapılar: {GRAMMAR_HINTS.join(' · ')}</p>
              {data.grammar.map((r, i) => (
                <div key={i} className="space-y-1.5">
                  <input className={inp} placeholder={`Yapı ${i + 1} (örn. Past Simple)`} value={r.structure} onChange={(e) => setRow('grammar', i, 'structure', e.target.value)} />
                  <input className={inp} placeholder="Metinden örnek cümle" value={r.example} onChange={(e) => setRow('grammar', i, 'example', e.target.value)} />
                </div>
              ))}
              <button type="button" onClick={() => setData((d) => ({ ...d, grammar: [...d.grammar, { structure: '', example: '' }] }))} className="flex items-center gap-1 text-xs font-bold text-blue-600"><Plus className="h-3.5 w-3.5" /> Yapı ekle</button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500">Rehber sorular: Who/what is it about? What happened? Why is it important? How does it end?</p>
              <textarea className={`${inp} min-h-[180px]`} placeholder="Write your 5-sentence summary here..." value={data.summary} onChange={(e) => setData((d) => ({ ...d, summary: e.target.value }))} />
              <p className="text-xs text-slate-500">{data.summary.split(/[.!?]+/).filter((x) => x.trim()).length} cümle</p>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-3">
              <div>
                <select className={inp} value={data.opinionQ} onChange={(e) => setData((d) => ({ ...d, opinionQ: e.target.value }))}>
                  {OPINION_QS.map((q) => <option key={q}>{q}</option>)}
                </select>
                <textarea className={`${inp} mt-1.5 min-h-[90px]`} placeholder="My opinion..." value={data.opinion} onChange={(e) => setData((d) => ({ ...d, opinion: e.target.value }))} />
              </div>
              <div>
                <select className={inp} value={data.personalQ} onChange={(e) => setData((d) => ({ ...d, personalQ: e.target.value }))}>
                  {PERSONAL_QS.map((q) => <option key={q}>{q}</option>)}
                </select>
                <textarea className={`${inp} mt-1.5 min-h-[90px]`} placeholder="My personal connection..." value={data.personal} onChange={(e) => setData((d) => ({ ...d, personal: e.target.value }))} />
              </div>
              <p className="text-xs text-slate-500">Şimdi zamanlayıcıyı başlat ve cevabını 1 dakika boyunca sesli anlat. Duraksadığın yerleri not et:</p>
              <textarea className={`${inp} min-h-[60px]`} placeholder="Konuşurken takıldığım yerler / eksik kelimeler" value={data.speakNote} onChange={(e) => setData((d) => ({ ...d, speakNote: e.target.value }))} />
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2">
            <button type="button" disabled={step === 0} onClick={() => { setStep(step - 1); setTimerKey((k) => k + 1); }} className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-bold disabled:opacity-40">Önceki</button>
            {step < 5 ? (
              <button type="button" onClick={() => { markDone(step); setStep(step + 1); setTimerKey((k) => k + 1); }} className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-extrabold text-white"><Check className="h-4 w-4" /> Adımı bitir, sonrakine geç</button>
            ) : (
              <button type="button" onClick={finish} disabled={sess.completed} className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-extrabold text-white disabled:opacity-60"><Check className="h-4 w-4" /> {sess.completed ? 'Çalışma tamamlandı' : 'Çalışmayı bitir'}</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
