'use client';

// Öğrendiklerim (31 Aralık 2026) — Makale Çalışması'nda doldurulan kelime, kalıp ve gramer yapıları;
// makale klasörleri halinde, tarih/kaynak bilgisiyle. Kartlar/Test/Yazma modları "Kelime Setlerim"e bağlıdır.
// Alt Geri / Ana Menü çubuğu (app)/layout.tsx'ten gelir; sayfaya ayrıca geri linki konmaz.
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronRight, ExternalLink, Loader2 } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { readingLabApi, type ReadingLabLibItem } from '@/lib/api';

type Tab = 'colls' | 'vocab' | 'grammar' | 'articles';
const TABS: { key: Tab; label: string }[] = [
  { key: 'colls', label: 'Kalıplar' },
  { key: 'vocab', label: 'Kelimeler' },
  { key: 'grammar', label: 'Gramer Yapıları' },
  { key: 'articles', label: 'Makalelerim ve Eksikler' },
];
const STEP_NAMES = ['Kesintisiz Oku', 'Kelime Avı', 'Kalıplar', 'Gramer Avı', 'Özet', 'Fikir + Kişisel Bağ'];
const card = 'rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900';
const studyBtn = 'rounded-xl bg-blue-50 px-3 py-2 text-xs font-bold text-[#378ADD] hover:bg-blue-100 dark:bg-blue-500/10';

const fmtDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

function SourceLine({ s }: { s: ReadingLabLibItem }) {
  return (
    <span className="text-[11px] text-gray-400">
      {fmtDate(s.session_date)} · {s.source_kind === 'lexis' ? 'Lexis haftalık makale' : 'Kendi eklediğim metin'}
      {s.source_url && (
        <> · <a href={s.source_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 font-semibold text-[#378ADD] hover:underline">kaynak <ExternalLink className="h-3 w-3" /></a></>
      )}
    </span>
  );
}

export default function ReadingLabLibraryPage() {
  const { locale } = useLocale();
  const [items, setItems] = useState<ReadingLabLibItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('colls');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  const load = useCallback(() => readingLabApi.library().then(setItems).catch(() => {}).finally(() => setLoading(false)), []);
  useEffect(() => { if (locale === 'tr') load(); else setLoading(false); }, [locale, load]);

  const doExport = async (id: string) => {
    setBusy(id); setMsg('');
    try {
      const r = await readingLabApi.exportSession(id);
      setMsg(r.empty ? 'Bu çalışmada aktarılacak dolu satır yok.' : `Setlere aktarıldı, ${r.words_added} yeni kelime kayıt edildi.`);
      await load();
    } catch (e: any) {
      const d = e?.response?.data?.detail;
      setMsg(d?.code === 'quota_exceeded' ? 'Kelime Setlerim sınırına ulaştın. Premium ile sınır kalkar ya da eski bir seti silebilirsin.' : 'Aktarılamadı, birazdan tekrar dene.');
    } finally { setBusy(null); }
  };

  if (locale !== 'tr') {
    return <div className="mx-auto max-w-xl p-8 text-center"><h1 className="text-xl font-bold text-slate-900 dark:text-white">Article Lab</h1><p className="mt-1 text-sm text-slate-500">Coming soon.</p></div>;
  }
  if (loading) return <div className="flex justify-center p-10"><Loader2 className="h-6 w-6 animate-spin text-blue-600" /></div>;

  const total = {
    colls: items.reduce((n, s) => n + s.colls.length, 0),
    vocab: items.reduce((n, s) => n + s.vocab.length, 0),
    grammar: items.reduce((n, s) => n + s.grammar.length, 0),
  };

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1330] via-[#16214d] to-[#2a2370] p-6 text-white shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/50">Lexis · Okuma Laboratuvarı</p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Öğrendiklerim</h1>
        <p className="mt-2 max-w-2xl text-sm text-white/70">Makale çalışmalarında topladığın kalıplar, kelimeler ve gramer yapıları, hangi makaleden ve ne zaman aldığınla birlikte burada klasörlenir.</p>
        <Link href="/reading-lab" className="absolute right-5 top-5 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold hover:bg-white/20">Yeni makale →</Link>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[[total.colls, 'Kalıp'], [total.vocab, 'Kelime'], [total.grammar, 'Gramer yapısı'], [items.length, 'Makale']].map(([v, l]) => (
            <div key={String(l)} className="rounded-xl bg-white/10 px-3 py-2.5 text-center"><p className="text-xl font-extrabold">{v}</p><p className="text-[10px] uppercase tracking-wide text-white/60">{l}</p></div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {TABS.map((t) => (
          <button key={t.key} type="button" onClick={() => setTab(t.key)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${tab === t.key ? 'bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] text-white shadow-sm' : 'border border-gray-200 bg-white text-slate-600 hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
            {t.label}
          </button>
        ))}
      </div>
      {msg && <p className="mt-3 rounded-xl bg-blue-50 p-3 text-sm text-blue-800 dark:bg-blue-500/10">{msg}</p>}

      {items.length === 0 && (
        <div className={`${card} mt-4 text-center`}>
          <p className="text-sm text-gray-500">Henüz makale çalışman yok. İlk makaleni ekleyip kelime ve kalıplarını doldurduğunda burada görünür.</p>
          <Link href="/reading-lab" className="mt-3 inline-block rounded-xl bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] px-4 py-2.5 text-sm font-bold text-white">Makale çalışmasına başla</Link>
        </div>
      )}

      {tab !== 'articles' && items.filter((s) => s[tab].length > 0).map((s) => {
        const isOpen = open[s.id] ?? false;
        const setId = s.set_ids[tab];
        return (
          <div key={s.id} className={`${card} mt-3 !p-0 overflow-hidden`}>
            <button type="button" onClick={() => setOpen((o) => ({ ...o, [s.id]: !isOpen }))} className="flex w-full items-center gap-3 p-4 text-left">
              {isOpen ? <ChevronDown className="h-4 w-4 shrink-0 text-gray-400" /> : <ChevronRight className="h-4 w-4 shrink-0 text-gray-400" />}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold text-slate-900 dark:text-white">{s.title}</span>
                <SourceLine s={s} />
              </span>
              <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-[#378ADD] dark:bg-blue-500/10">{s[tab].length}</span>
            </button>
            {isOpen && (
              <div className="border-t border-gray-100 p-4 dark:border-slate-800">
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {setId ? (
                    <>
                      <Link href={`/word-lab/sets/${setId}/study/cards`} className={studyBtn}>Kartlar</Link>
                      <Link href={`/word-lab/sets/${setId}/study/test`} className={studyBtn}>Test</Link>
                      <Link href={`/word-lab/sets/${setId}/study/type`} className={studyBtn}>Yazma</Link>
                      <Link href={`/word-lab/sets/${setId}`} className={studyBtn}>Setten düzenle</Link>
                    </>
                  ) : (
                    <button type="button" disabled={busy === s.id} onClick={() => doExport(s.id)} className="rounded-xl bg-gradient-to-r from-[#4C6FFF] to-[#7B5CFA] px-3 py-2 text-xs font-bold text-white disabled:opacity-60">
                      {busy === s.id ? 'Aktarılıyor...' : 'Kartlara ve kelime listeme ekle'}
                    </button>
                  )}
                </div>
                <ul className="divide-y divide-gray-100 dark:divide-slate-800">
                  {s[tab].map((r, i) => (
                    <li key={i} className="py-2">
                      <p className="text-sm"><b className="text-slate-900 dark:text-white">{r.term}</b> <span className="text-gray-500">· {r.meaning}</span></p>
                      {'example' in r && r.example && <p className="mt-0.5 text-xs italic text-gray-400">{r.example}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      })}
      {tab !== 'articles' && items.length > 0 && items.every((s) => s[tab].length === 0) && (
        <p className={`${card} mt-4 text-sm text-gray-500`}>Bu başlıkta henüz doldurulmuş satır yok. Makale çalışmasında ilgili adımı doldurunca burada görünür.</p>
      )}

      {tab === 'articles' && items.map((s) => (
        <div key={s.id} className={`${card} mt-3`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-bold text-slate-900 dark:text-white">{s.title}</p>
              <SourceLine s={s} />
            </div>
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${s.completed ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10' : 'bg-blue-50 text-[#378ADD] dark:bg-blue-500/10'}`}>{s.completed ? 'Tamamlandı' : `${s.steps_done.length}/6 adım`}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {STEP_NAMES.map((n, i) => {
              const miss = s.missing.includes(i + 1);
              return <span key={n} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${miss ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10' : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10'}`}>{miss ? '○' : '✓'} {n}</span>;
            })}
          </div>
          {s.missing.length > 0 && <p className="mt-2 text-xs text-amber-700">Eksik: {s.missing.map((m) => STEP_NAMES[m - 1]).join(', ')}</p>}
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Link href={`/reading-lab?open=${s.id}`} className={studyBtn}>{s.completed ? 'Çalışmayı aç' : 'Devam et'}</Link>
            {(s.colls.length + s.vocab.length + s.grammar.length) > 0 && !(s.set_ids.colls || s.set_ids.vocab || s.set_ids.grammar) && (
              <button type="button" disabled={busy === s.id} onClick={() => doExport(s.id)} className={`${studyBtn} disabled:opacity-60`}>{busy === s.id ? 'Aktarılıyor...' : 'Kartlara ve kelime listeme ekle'}</button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
