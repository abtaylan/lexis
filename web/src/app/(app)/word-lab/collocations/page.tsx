'use client';

// app/(app)/word-lab/collocations/page.tsx — "Kalıplar (Collocations)" bölümü (31 Aralık 2026).
// Makale Çalışması'nda toplanan kalıplar makale klasörleri halinde (tarih + kaynak) görünür; flip kartlarla çalışılır;
// Kartlar/Test/Yazma ve "Bu setle oyna" Kelime Setlerim'deki "… · Kalıplar" setine bağlanır. Geri çubuğu (app)/layout.tsx'ten gelir.
import { collocLabel } from '@/lib/collocLabel';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronDown, ChevronRight, ExternalLink } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { readingLabApi, type ReadingLabLibItem } from '@/lib/api';
import { setGameSource } from '@/store/gameSource';
import { WSPage, WS_BTN, WS_BTN_GHOST, WS_CARD } from '@/components/wordsets/WSUI';
import { FilterBar, MoreButton } from '@/components/wordsets/FilterBar';

const fmtDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
type Coll = { term: string; meaning: string; example: string | null };

function Flip({ c }: { c: Coll }) {
  const [back, setBack] = useState(false);
  return (
    <button type="button" onClick={() => setBack((v) => !v)}
      className={`${WS_CARD} min-h-[112px] w-full p-4 text-left transition-colors hover:border-[#378ADD] ${back ? 'bg-blue-50/60 dark:bg-blue-500/10' : ''}`}>
      {back ? (
        <>
          <p className="text-[10px] font-bold uppercase tracking-wide text-[#378ADD]">Anlamı</p>
          <p className="mt-1 text-base font-extrabold text-gray-900 dark:text-white">{c.meaning}</p>
          {c.example ? <p className="mt-2 text-xs italic text-gray-500 dark:text-slate-400">{c.example}</p> : null}
        </>
      ) : (
        <>
          <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">Kalıp · çevirmek için dokun</p>
          <p className="mt-1 text-lg font-extrabold text-gray-900 dark:text-white">{c.term}</p>
        </>
      )}
    </button>
  );
}

export default function CollocationsPage() {
  const { locale } = useLocale();
  const router = useRouter();
  const [items, setItems] = useState<ReadingLabLibItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const PAGE = 10;
  const [src, setSrc] = useState('all');
  const [when, setWhen] = useState('all');
  const [sort, setSort] = useState('new');
  const [setF, setSetF] = useState('all');
  const [limit, setLimit] = useState(PAGE);
  const resetF = () => { setQ(''); setSrc('all'); setWhen('all'); setSort('new'); setSetF('all'); setLimit(PAGE); };

  const load = useCallback(() => readingLabApi.library().then(setItems).catch(() => setErr(true)).finally(() => setLoading(false)), []);
  useEffect(() => { if (locale === 'tr') load(); else setLoading(false); }, [locale, load]);

  const folders = useMemo(() => items.filter((s) => s.colls.length > 0), [items]);
  const total = folders.reduce((n, s) => n + s.colls.length, 0);
  const needle = q.trim().toLowerCase();
  const match = (c: Coll) => !needle || c.term.toLowerCase().includes(needle) || c.meaning.toLowerCase().includes(needle);

  const visibleFolders = useMemo(() => {
    const now = Date.now();
    let r = folders.filter((x) => {
      if (src !== 'all' && x.source_kind !== src) return false;
      if (setF === 'ready' && !x.set_ids.colls) return false;
      if (setF === 'notyet' && x.set_ids.colls) return false;
      if (when !== 'all' && now - new Date(x.session_date + 'T12:00:00').getTime() > Number(when) * 86400000) return false;
      if (needle && !(x.title.toLowerCase().includes(needle) || x.colls.some(match))) return false;
      return true;
    });
    r = [...r].sort((a, b) => sort === 'old' ? a.session_date.localeCompare(b.session_date) : sort === 'count' ? b.colls.length - a.colls.length : sort === 'az' ? a.title.localeCompare(b.title, 'tr') : b.session_date.localeCompare(a.session_date));
    return r;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [folders, src, setF, when, sort, needle]);
  const shownFolders = visibleFolders.slice(0, limit);

  const doExport = async (id: string) => {
    setBusy(id);
    try { await readingLabApi.exportSession(id); await load(); } catch { /* kota vb.: kullanıcı Öğrendiklerim'de mesajı görür */ } finally { setBusy(null); }
  };

  if (locale !== 'tr') {
    return <div className="mx-auto max-w-xl p-8 text-center"><h1 className="text-xl font-bold text-slate-900 dark:text-white">{collocLabel(locale)}</h1><p className="mt-1 text-sm text-slate-500">Coming soon.</p></div>;
  }

  return (
    <WSPage title={collocLabel(locale)} sub="Makale çalışmalarında topladığın kalıplar; hangi haberden ve ne zaman aldığınla klasörlenir, kart, test, yazma ve oyunlarla çalışılır."
      stats={[[total, 'Kalıp'], [folders.length, 'Klasör'], [folders.filter((s) => s.set_ids.colls).length, 'Çalışılabilir set']]}
      loading={loading} error={err} onRetry={() => { setErr(false); setLoading(true); load(); }}>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Link href="/reading-lab" className={WS_BTN}>+ Makale ekle</Link>
        <Link href="/reading-lab/library" className={WS_BTN_GHOST}>Öğrendiklerim</Link>
      </div>
      {folders.length > 0 ? (
        <div className="mt-3">
          <FilterBar q={q} onQ={(v) => { setQ(v); setLimit(PAGE); }} placeholder="Kalıp, anlam veya makale ara..." shown={shownFolders.length} total={visibleFolders.length} unit="klasör" onReset={resetF}
            chips={{ value: setF, onChange: (v) => { setSetF(v); setLimit(PAGE); }, options: [
              { key: 'all', label: 'Tümü', count: folders.length },
              { key: 'ready', label: 'Çalışılabilir', count: folders.filter((x) => x.set_ids.colls).length },
              { key: 'notyet', label: 'Henüz aktarılmamış', count: folders.filter((x) => !x.set_ids.colls).length }] }}
            selects={[
              { label: 'Kaynak', value: src, onChange: (v) => { setSrc(v); setLimit(PAGE); }, options: [{ key: 'all', label: 'Hepsi' }, { key: 'lexis', label: 'Lexis haftalık' }, { key: 'own', label: 'Kendi metnim' }] },
              { label: 'Tarih', value: when, onChange: (v) => { setWhen(v); setLimit(PAGE); }, options: [{ key: 'all', label: 'Hepsi' }, { key: '7', label: 'Son 7 gün' }, { key: '30', label: 'Son 30 gün' }, { key: '90', label: 'Son 3 ay' }] },
              { label: 'Sırala', value: sort, onChange: setSort, options: [{ key: 'new', label: 'Yeniden eskiye' }, { key: 'old', label: 'Eskiden yeniye' }, { key: 'count', label: 'En çok kalıp' }, { key: 'az', label: 'A → Z' }] },
            ]} />
          <p className="mt-2 text-xs text-gray-500 dark:text-slate-400">Toplam <b>{total}</b> kalıp · <b>{folders.length}</b> makale klasörü. Her seferinde {PAGE} klasör listelenir, kalanı &quot;Daha fazla göster&quot; ile açılır.</p>
        </div>
      ) : null}

      {folders.length === 0 ? (
        <div className={`${WS_CARD} mt-4 p-6 text-center`}>
          <p className="text-sm text-gray-500 dark:text-slate-400">Henüz kalıbın yok. Makale Çalışması'nın 3. adımında (Kalıplar) doldurduğun kalıplar otomatik burada klasörlenir.</p>
        </div>
      ) : null}

      <div className="mt-4 space-y-3">
        {shownFolders.map((s) => {
          const rows = needle && !s.title.toLowerCase().includes(needle) ? s.colls.filter(match) : (needle ? s.colls.filter(match).length ? s.colls.filter(match) : s.colls : s.colls);
          const isOpen = open[s.id] ?? (needle ? true : false);
          const setId = s.set_ids.colls;
          return (
            <div key={s.id} className={`${WS_CARD} overflow-hidden`}>
              <button type="button" onClick={() => setOpen((o) => ({ ...o, [s.id]: !isOpen }))} className="flex w-full items-center gap-3 p-4 text-left">
                {isOpen ? <ChevronDown className="h-4 w-4 shrink-0 text-gray-400" /> : <ChevronRight className="h-4 w-4 shrink-0 text-gray-400" />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-extrabold text-gray-900 dark:text-white">{s.title}</span>
                  <span className="text-[11px] text-gray-400">
                    {fmtDate(s.session_date)} · {s.source_kind === 'lexis' ? 'Lexis haftalık makale' : 'Kendi eklediğim metin'}
                    {s.source_url ? <> · <a href={s.source_url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-0.5 font-semibold text-[#378ADD] hover:underline">kaynak <ExternalLink className="h-3 w-3" /></a></> : null}
                  </span>
                </span>
                <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-[#378ADD] dark:bg-blue-500/10">{s.colls.length}</span>
              </button>
              {isOpen ? (
                <div className="border-t border-gray-100 p-4 dark:border-slate-800">
                  <div className="mb-3 flex flex-wrap gap-2">
                    {setId ? (
                      <>
                        <Link href={`/word-lab/sets/${setId}/study/cards`} className={WS_BTN}>🗂 Kartlar</Link>
                        <Link href={`/word-lab/sets/${setId}/study/test`} className={WS_BTN_GHOST}>Test</Link>
                        <Link href={`/word-lab/sets/${setId}/study/type`} className={WS_BTN_GHOST}>Yazma</Link>
                        <button type="button" className={WS_BTN_GHOST} disabled={s.colls.length < 4}
                          onClick={() => { setGameSource({ kind: 'set', id: setId, name: `${s.title} · Kalıplar` }); router.push('/lexo-games'); }}>🎮 Oyna</button>
                        <Link href={`/word-lab/sets/${setId}`} className={WS_BTN_GHOST}>Setten düzenle</Link>
                      </>
                    ) : (
                      <button type="button" disabled={busy === s.id} onClick={() => doExport(s.id)} className={WS_BTN}>{busy === s.id ? 'Aktarılıyor...' : 'Kartlara ve kelime listeme ekle'}</button>
                    )}
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">{rows.map((c, i) => <Flip key={i} c={c} />)}</div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      {folders.length > 0 && visibleFolders.length === 0 ? <p className="py-8 text-center text-sm text-gray-500 dark:text-slate-400">Filtreye uyan klasör yok.</p> : null}
      <MoreButton shown={shownFolders.length} total={visibleFolders.length} step={PAGE} onMore={() => setLimit((l) => l + PAGE)} unit="klasör" />
    </WSPage>
  );
}
