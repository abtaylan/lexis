'use client';

import { useEffect, useMemo, useState } from 'react';
import { Loader2, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { adminApi } from '@/lib/api';
import type { UserLevelRow, UserLevelsResponse } from '@/types';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
const PAGE_SIZE = 20;

const LEVEL_STYLE: Record<string, string> = {
  A1: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
  A2: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-300',
  B1: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  B2: 'bg-lime-50 text-lime-700 dark:bg-lime-500/10 dark:text-lime-300',
  C1: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  C2: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
};

type SortKey = 'name' | 'lang' | 'level' | 'xp' | 'assessed';

function LevelBadge({ level }: { level: string | null }) {
  if (!level) return <span className="text-gray-300 dark:text-slate-600">—</span>;
  return (
    <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-semibold ${LEVEL_STYLE[level] ?? 'bg-gray-100 text-gray-600'}`}>
      {level}
    </span>
  );
}

function levelRank(l: string | null) {
  const i = l ? LEVELS.indexOf(l as (typeof LEVELS)[number]) : -1;
  return i;
}

function fmtDate(iso: string | null) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default function UserLevelsTable() {
  const [data, setData] = useState<UserLevelsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [langFilter, setLangFilter] = useState<string>('all');
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'level', dir: 'desc' });
  const [page, setPage] = useState(0);

  useEffect(() => {
    adminApi.getUserLevels()
      .then(setData)
      .catch(() => setError('Seviye verileri yüklenemedi.'))
      .finally(() => setLoading(false));
  }, []);

  const langs = useMemo(
    () => Array.from(new Set((data?.rows ?? []).map((r) => r.learning_lang))).sort(),
    [data],
  );

  const filtered = useMemo(() => {
    if (!data) return [] as UserLevelRow[];
    const q = query.trim().toLowerCase();
    const rows = data.rows.filter((r) => {
      if (langFilter !== 'all' && r.learning_lang !== langFilter) return false;
      if (levelFilter === 'none' && r.current_level) return false;
      if (levelFilter !== 'all' && levelFilter !== 'none' && r.current_level !== levelFilter) return false;
      if (q && !`${r.display_name ?? ''} ${r.username ?? ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const dir = sort.dir === 'asc' ? 1 : -1;
    const val = (r: UserLevelRow): number | string => {
      switch (sort.key) {
        case 'name': return (r.display_name || r.username || '').toLowerCase();
        case 'lang': return r.learning_lang;
        case 'level': return levelRank(r.current_level);
        case 'xp': return r.total_xp;
        case 'assessed': return r.level_last_assessed_at || r.placement_completed_at || '';
      }
    };
    return [...rows].sort((a, b) => {
      const x = val(a), y = val(b);
      return (x < y ? -1 : x > y ? 1 : 0) * dir;
    });
  }, [data, query, levelFilter, langFilter, sort]);

  useEffect(() => { setPage(0); }, [query, levelFilter, langFilter, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
  const arrow = (key: SortKey) => (sort.key === key ? (sort.dir === 'asc' ? ' ↑' : ' ↓') : '');

  const card = 'bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm';

  if (loading) {
    return (
      <div className={`${card} p-8 flex items-center justify-center text-gray-400 dark:text-slate-500`}>
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
    );
  }
  if (error || !data) {
    return <div className="bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-2xl px-4 py-3 text-sm">{error || 'Veri yok.'}</div>;
  }

  const total = data.rows.length;
  const th = 'px-4 py-3 text-left font-medium cursor-pointer select-none whitespace-nowrap';

  return (
    <div className={`${card} p-6`}>
      <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1">Kullanıcı seviyeleri</h2>
      <p className="text-xs text-gray-400 dark:text-slate-500 mb-4">
        Aktif öğrenilen dil başına mevcut seviye (bot hesaplar hariç). Seviye yoksa tespit sınavı çözülmemiş veya atlanmış demektir.
      </p>

      {/* Dağılım özeti — tıklayınca tabloyu filtreler */}
      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-5">
        {LEVELS.map((lv) => (
          <button
            key={lv}
            type="button"
            onClick={() => setLevelFilter(levelFilter === lv ? 'all' : lv)}
            className={`rounded-xl p-3 text-left border transition-colors ${
              levelFilter === lv ? 'border-[#534AB7] bg-[#EEEDFE] dark:bg-[#534AB7]/20' : 'border-transparent bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 hover:dark:bg-slate-700'
            }`}
          >
            <p className="text-xl font-bold text-gray-900 dark:text-slate-100">{data.distribution[lv] ?? 0}</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">{lv}</p>
          </button>
        ))}
        <button
          type="button"
          onClick={() => setLevelFilter(levelFilter === 'none' ? 'all' : 'none')}
          className={`rounded-xl p-3 text-left border transition-colors ${
            levelFilter === 'none' ? 'border-[#534AB7] bg-[#EEEDFE] dark:bg-[#534AB7]/20' : 'border-transparent bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 hover:dark:bg-slate-700'
          }`}
        >
          <p className="text-xl font-bold text-gray-900 dark:text-slate-100">{data.unassessed}</p>
          <p className="text-xs text-gray-500 dark:text-slate-400">Seviyesiz</p>
        </button>
        <div className="rounded-xl p-3 bg-slate-50 dark:bg-slate-800">
          <p className="text-xl font-bold text-gray-900 dark:text-slate-100">{total}</p>
          <p className="text-xs text-gray-500 dark:text-slate-400">Toplam kayıt</p>
        </div>
      </div>

      {/* Filtreler */}
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ad veya kullanıcı adı ara"
            className="pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-200 w-64"
          />
        </div>
        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-200"
        >
          <option value="all">Tüm seviyeler</option>
          {LEVELS.map((lv) => <option key={lv} value={lv}>{lv}</option>)}
          <option value="none">Seviyesiz</option>
        </select>
        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-200"
        >
          <option value="all">Tüm diller</option>
          {langs.map((l) => <option key={l} value={l}>{l.toUpperCase()}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-100 dark:border-slate-800">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800 text-gray-500 dark:text-slate-400 text-xs">
            <tr>
              <th className={th} onClick={() => toggleSort('name')}>Kullanıcı{arrow('name')}</th>
              <th className={th} onClick={() => toggleSort('lang')}>Dil{arrow('lang')}</th>
              <th className={th} onClick={() => toggleSort('level')}>Mevcut seviye{arrow('level')}</th>
              <th className="px-4 py-3 text-left font-medium whitespace-nowrap">Tespit sonucu</th>
              <th className="px-4 py-3 text-left font-medium whitespace-nowrap">Hedef</th>
              <th className={th} onClick={() => toggleSort('xp')}>XP{arrow('xp')}</th>
              <th className={th} onClick={() => toggleSort('assessed')}>Son değerlendirme{arrow('assessed')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
            {pageRows.map((r) => (
              <tr key={`${r.user_id}-${r.learning_lang}`} className="text-gray-700 dark:text-slate-300">
                <td className="px-4 py-2.5">
                  <p className="font-medium text-gray-900 dark:text-slate-100">{r.display_name || '—'}</p>
                  {r.username && <p className="text-xs text-gray-400 dark:text-slate-500">@{r.username}</p>}
                </td>
                <td className="px-4 py-2.5 uppercase">{r.learning_lang}</td>
                <td className="px-4 py-2.5"><LevelBadge level={r.current_level} /></td>
                <td className="px-4 py-2.5">
                  {r.placement_level ? <LevelBadge level={r.placement_level} /> : r.placement_skipped ? <span className="text-xs text-gray-400 dark:text-slate-500">Atlandı</span> : <span className="text-gray-300 dark:text-slate-600">—</span>}
                </td>
                <td className="px-4 py-2.5"><LevelBadge level={r.target_level} /></td>
                <td className="px-4 py-2.5 tabular-nums">{r.total_xp}</td>
                <td className="px-4 py-2.5 whitespace-nowrap">{fmtDate(r.level_last_assessed_at || r.placement_completed_at)}</td>
              </tr>
            ))}
            {pageRows.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400 dark:text-slate-500">Kayıt bulunamadı.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-4 text-sm text-gray-500 dark:text-slate-400">
        <span>{filtered.length} kayıt</span>
        <div className="flex items-center gap-2">
          <button type="button" disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="p-1.5 rounded-lg border border-gray-200 dark:border-slate-700 disabled:opacity-40"><ChevronLeft className="w-4 h-4" /></button>
          <span>{page + 1} / {pageCount}</span>
          <button type="button" disabled={page >= pageCount - 1} onClick={() => setPage((p) => p + 1)} className="p-1.5 rounded-lg border border-gray-200 dark:border-slate-700 disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
        </div>
      </div>
    </div>
  );
}
