'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  Plus, Search, Pencil, Trash2, X, BookOpen, CheckCircle2,
  Archive, RefreshCw, Sparkles, Loader2, Printer,
} from 'lucide-react';
import Link from 'next/link';
import { Mascot } from '@/components/Mascot';
import { GameStyles } from '@/components/lexo/GameStyles';
import { wordsApi, dictionaryApi, languagesApi } from '@/lib/api';
import { useAuth } from '@/store/auth';
import { useLocale } from '@/lib/i18n';
import { WORD_CARDS_NAV_LABEL } from '@/lib/wordCardsLocale';
import { getErrorMessage } from '@/lib/errors';
import type { Word, WordCreate, WordUpdate, DictionaryMeaning, Language } from '@/types';

const EMPTY_FORM: WordCreate = {
  word: '', meaning: '', meaning_native: '', meaning_target: '',
  example: '', word_type: '', list_type: 'active',
};

function StatusBadge({ status }: { status: string }) {
  const { t } = useLocale();
  const map: Record<string, { bg: string; text: string; label: string; icon: React.ReactNode }> = {
    learned: { bg: 'bg-[#EAF3DE]', text: 'text-[#3B6D11]', label: t('statusLearned'), icon: <CheckCircle2 className="w-3 h-3" /> },
    learning: { bg: 'bg-[#FAEEDA]', text: 'text-[#854F0B]', label: t('statusLearning'), icon: <RefreshCw className="w-3 h-3" /> },
    archived: { bg: 'bg-gray-100 dark:bg-slate-800', text: 'text-gray-500 dark:text-slate-400', label: t('statusArchived'), icon: <Archive className="w-3 h-3" /> },
  };
  const s = map[status] ?? map['archived'];
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${s.bg} ${s.text}`}>
      {s.icon}{s.label}
    </span>
  );
}

// ── WordFormModal — çok dilli sözlük entegrasyonlu ────────────
function WordFormModal({ initial, onSave, onClose, title, allowLookup }: {
  initial?: WordCreate;
  onSave: (data: WordCreate) => Promise<void>;
  onClose: () => void;
  title: string;
  allowLookup: boolean;
}) {
  const { user } = useAuth();
  const { t } = useLocale();
  const nativeLang = user?.native_lang || 'tr';
  const learningLang = user?.learning_lang || 'en';

  const [langNames, setLangNames] = useState<Record<string, string>>({});
  useEffect(() => {
    languagesApi.getAll()
      .then((langs: Language[]) => {
        setLangNames(Object.fromEntries(langs.map((l) => [l.code, l.name_native])));
      })
      .catch(() => {});
  }, []);
  const nativeLabel = langNames[nativeLang] || nativeLang.toUpperCase();
  const learningLabel = langNames[learningLang] || learningLang.toUpperCase();

  const [form, setForm] = useState<WordCreate>(initial ?? EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Dictionary state
  const [looking, setLooking] = useState(false);
  const [meanings, setMeanings] = useState<DictionaryMeaning[]>([]);
  const [lookupMsg, setLookupMsg] = useState('');
  const [searched, setSearched] = useState('');

  const set = (field: keyof WordCreate, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleLookup = async () => {
    const w = form.word.trim();
    if (!w || looking) return;
    setLooking(true);
    setLookupMsg('');
    setMeanings([]);
    try {
      const res = await dictionaryApi.lookup(w, learningLang, nativeLang);
      setSearched(w);
      if (res.meanings && res.meanings.length > 0) {
        setMeanings(res.meanings);
      } else {
        setLookupMsg(res.error || t('lookupNoMeaning'));
      }
    } catch {
      setLookupMsg(t('lookupNotFound'));
    } finally {
      setLooking(false);
    }
  };

  const applyMeaning = (m: DictionaryMeaning) => {
    setForm((prev) => ({
      ...prev,
      meaning: m.meaning_native || m.meaning_target || prev.meaning,
      meaning_native: m.meaning_native || prev.meaning_native,
      meaning_target: m.meaning_target || prev.meaning_target,
      example: m.examples?.[0] || prev.example,
      word_type: m.word_type || prev.word_type,
    }));
    setMeanings([]);
    setLookupMsg(t('lookupApplied'));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.word.trim() || !form.meaning.trim()) {
      setError(t('meaningRequired'));
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, t('saveFailed')));
    } finally {
      setSaving(false);
    }
  };

  const textFields: { field: keyof WordCreate; label: string; ph: string }[] = [
    { field: 'meaning', label: t('meaningRequiredLabel'), ph: 'örn. azim, sebat' },
    { field: 'meaning_native', label: t('meaningNativeTpl').replace('{lang}', nativeLabel), ph: 'örn. azim' },
    { field: 'meaning_target', label: t('meaningTargetTpl').replace('{lang}', learningLabel), ph: 'continued effort despite difficulty' },
    { field: 'example', label: t('exampleLabel'), ph: 'örn. Her perseverance paid off.' },
    { field: 'word_type', label: t('wordTypeLabel'), ph: 'noun / verb / adjective…' },
  ];

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100 dark:border-slate-800 sticky top-0 bg-white dark:bg-slate-900 z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#E6F1FB] flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-[#185FA5]" />
            </div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-slate-100">{title}</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 dark:text-slate-500 hover:bg-gray-100 hover:dark:bg-slate-800 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-3">
          {/* Kelime + sözlük ara */}
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1">{t('wordRequiredLabel')}</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.word}
                onChange={(e) => set('word', e.target.value)}
                onKeyDown={(e) => { if (allowLookup && e.key === 'Enter') { e.preventDefault(); handleLookup(); } }}
                placeholder="örn. perseverance"
                className="flex-1 border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#378ADD] focus:border-transparent transition"
              />
              {allowLookup && (
                <button
                  type="button"
                  onClick={handleLookup}
                  disabled={looking || !form.word.trim()}
                  className="flex items-center gap-1.5 px-3 py-2 bg-[#EEEDFE] hover:bg-[#e0ddfc] disabled:opacity-50 text-[#534AB7] rounded-xl text-sm font-medium transition-colors shrink-0"
                  title={t('searchTooltip')}
                >
                  {looking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  {t('searchBtn')}
                </button>
              )}
            </div>
            {allowLookup && (
              <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{t('lookupHelper')}</p>
            )}
          </div>

          {/* Sözlük sonuçları */}
          {lookupMsg && (
            <p className={`text-xs rounded-lg px-3 py-2 ${lookupMsg.startsWith('✓') ? 'bg-[#EAF3DE] text-[#3B6D11]' : 'bg-[#FAEEDA] text-[#854F0B]'}`}>
              {lookupMsg}
            </p>
          )}
          {meanings.length > 0 && (
            <div className="space-y-2 max-h-52 overflow-y-auto border border-gray-100 dark:border-slate-800 rounded-xl p-2 bg-slate-50 dark:bg-slate-800">
              <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 px-1">
                {t('meaningsFoundTpl').replace('{n}', String(meanings.length)).replace('{word}', searched)}
              </p>
              {meanings.map((m, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => applyMeaning(m)}
                  className="w-full text-left bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 hover:border-[#534AB7] rounded-xl p-3 transition-colors"
                >
                  {m.word_type && (
                    <span className="text-xs font-medium bg-[#EEEDFE] text-[#534AB7] px-2 py-0.5 rounded-full">
                      {m.word_type} · {m.word_type_native}
                    </span>
                  )}
                  {m.meaning_native && <p className="text-sm font-medium text-[#185FA5] mt-1.5">{m.meaning_native}</p>}
                  {m.meaning_target && <p className="text-xs text-gray-600 dark:text-slate-400 mt-0.5">{m.meaning_target}</p>}
                  {m.examples?.[0] && <p className="text-xs text-gray-400 dark:text-slate-500 italic mt-1">{m.examples[0]}</p>}
                </button>
              ))}
            </div>
          )}

          {/* Diğer alanlar */}
          {textFields.map(({ field, label, ph }) => (
            <div key={field}>
              <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1">{label}</label>
              <input
                type="text"
                value={(form as unknown as Record<string, string>)[field] ?? ''}
                onChange={(e) => set(field, e.target.value)}
                placeholder={ph}
                className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#378ADD] focus:border-transparent transition"
              />
            </div>
          ))}

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1">{t('listLabel')}</label>
            <select
              value={form.list_type}
              onChange={(e) => set('list_type', e.target.value)}
              className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#378ADD] focus:border-transparent transition"
            >
              <option value="active">{t('listActive')}</option>
              <option value="passive">{t('listPassive')}</option>
            </select>
          </div>

          {error && <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 rounded-xl px-3 py-2">{error}</p>}
        </form>

        <div className="flex gap-3 px-6 pb-6">
          <button type="button" onClick={onClose} className="flex-1 border border-gray-200 dark:border-slate-700 rounded-xl py-2.5 text-sm font-medium text-gray-600 dark:text-slate-400 hover:bg-gray-50 hover:dark:bg-slate-800 transition-colors">{t('cancelBtn')}</button>
          <button onClick={handleSubmit as never} disabled={saving} className="flex-1 bg-[#378ADD] hover:bg-[#2d73c4] disabled:opacity-50 text-white rounded-xl py-2.5 text-sm font-medium transition-colors">
            {saving ? t('savingBtn') : t('saveBtn')}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Ana Sayfa ─────────────────────────────────────────────────
export default function WordsPage() {
  const { user } = useAuth();
  const { t, locale } = useLocale();
  const [langNames, setLangNames] = useState<Record<string, string>>({});
  useEffect(() => {
    languagesApi.getAll()
      .then((langs: Language[]) => setLangNames(Object.fromEntries(langs.map((l) => [l.code, l.name_native]))))
      .catch(() => {});
  }, []);
  const nativeLabel = langNames[user?.native_lang || 'tr'] || (user?.native_lang || 'tr').toUpperCase();

  const [words, setWords] = useState<Word[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatus] = useState('');
  const [listFilter, setList] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editWord, setEditWord] = useState<Word | null>(null);

  const PER_PAGE = 20;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await wordsApi.getAll({
        page, per_page: PER_PAGE,
        search: search || undefined,
        status: statusFilter || undefined,
        list_type: listFilter || undefined,
      });
      setWords(res.items);
      setTotal(res.total);
    } finally { setLoading(false); }
  }, [page, search, statusFilter, listFilter]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- mount/parametre değişiminde veri çekme (fetch-on-effect) deseni; senkron setState çağrısı kasıtlı, davranış değiştirilmedi
  useEffect(() => { load(); }, [load]);

  const handleCreate = async (data: WordCreate) => { await wordsApi.create(data); setPage(1); load(); };
  const handleUpdate = async (data: WordCreate) => { if (!editWord) return; await wordsApi.update(editWord.id, data as WordUpdate); load(); };
  const handleDelete = async (id: string) => {
    if (!confirm(t('deleteWordConfirm'))) return;
    await wordsApi.delete(id); load();
  };

  const pages = Math.ceil(total / PER_PAGE);
  const learned = words.filter((w) => w.status === 'learned').length;
  const learning = words.filter((w) => w.status === 'learning').length;
  const archived = words.filter((w) => w.status === 'archived').length;

  const STAT = [
    { label: t('learnedWordsLabel'), value: learned, from: '#10B981', to: '#047857', icon: <CheckCircle2 className="w-5 h-5" /> },
    { label: t('learningLabel'), value: learning, from: '#F59E0B', to: '#D97706', icon: <RefreshCw className="w-5 h-5" /> },
    { label: t('archivedWordsLabel'), value: archived, from: '#64748B', to: '#334155', icon: <Archive className="w-5 h-5" /> },
  ];
  const EDGE: Record<string, string> = { learned: '#10B981', learning: '#F59E0B', archived: '#94A3B8' };

  return (
    <div className="mx-auto w-full max-w-6xl p-4 md:p-6 space-y-6 pb-10">
      <GameStyles />
      {/* Başlık şeridi (16 Aralık 2026 yeniden tasarım): maskot, sayı, hızlı eylemler */}
      <div className="relative overflow-hidden rounded-3xl p-5 md:p-6 text-white shadow-md" style={{ background: 'linear-gradient(120deg,#378ADD 0%,#6D5BD0 60%,#8B5CF6 100%)' }}>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex -space-x-3 shrink-0">
            <Mascot who="lexo" pose="merhaba" size={64} className="lx-float" />
            <Mascot who="lexa" pose="mutlu" size={64} className="lx-float" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl md:text-3xl font-extrabold leading-tight">{t('words')}</h1>
            <p className="text-sm text-white/85 mt-0.5">{t('totalWordsCountTpl').replace('{n}', String(total))}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Kelime Kartı Oluştur (Aralık 2026) — basılabilir kart PDF'i */}
            <Link href="/word-cards" className="flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 px-4 py-2.5 text-sm font-semibold transition-colors">
              <Printer className="w-4 h-4" />{WORD_CARDS_NAV_LABEL[locale]}
            </Link>
            <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 rounded-xl bg-white text-[#3B3A9E] hover:bg-white/90 px-4 py-2.5 text-sm font-bold shadow-sm transition-colors">
              <Plus className="w-4 h-4" />{t('addWordBtn')}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 md:gap-4">
        {STAT.map((s) => (
          <div key={s.label} className="rounded-2xl p-3 md:p-4 text-white shadow-sm flex items-center gap-3" style={{ background: `linear-gradient(135deg,${s.from},${s.to})` }}>
            <div className="hidden sm:flex w-10 h-10 shrink-0 rounded-xl bg-white/20 items-center justify-center">{s.icon}</div>
            <div className="min-w-0"><p className="text-2xl md:text-3xl font-extrabold leading-none">{s.value}</p><p className="mt-1 text-[11px] md:text-xs font-semibold text-white/90 truncate">{s.label}</p></div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
          <input type="text" placeholder={t('searchPlaceholder')} value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-full text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#378ADD] focus:border-transparent transition" />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-full px-4 py-2.5 text-sm text-gray-700 dark:text-slate-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#378ADD] focus:border-transparent transition">
          <option value="">{t('allStatuses')}</option>
          <option value="learning">{t('learningLabel')}</option>
          <option value="learned">{t('learnedLabel')}</option>
          <option value="archived">{t('statusArchivedOption')}</option>
        </select>
        <select value={listFilter} onChange={(e) => { setList(e.target.value); setPage(1); }}
          className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-full px-4 py-2.5 text-sm text-gray-700 dark:text-slate-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#378ADD] focus:border-transparent transition">
          <option value="">{t('allLists')}</option>
          <option value="active">{t('listActive')}</option>
          <option value="passive">{t('listPassive')}</option>
        </select>
      </div>

      {loading ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-12 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-gray-400 dark:text-slate-500"><RefreshCw className="w-6 h-6 animate-spin" /><span className="text-sm">{t('loading')}</span></div>
        </div>
      ) : words.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-12 flex flex-col items-center justify-center gap-3 text-gray-400 dark:text-slate-500">
          <Mascot who="lexo" pose="bekliyor" size={72} />
          <p className="text-sm font-medium">{t('noWordsFound')}</p>
          <p className="text-xs text-gray-400 dark:text-slate-500">{t('noWordsFoundSub')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {words.map((w) => (
            <div key={w.id} className="group relative rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md" style={{ borderLeft: `4px solid ${EDGE[w.status] ?? EDGE.archived}` }}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-lg font-extrabold leading-tight text-gray-900 dark:text-slate-100 break-words">{w.word}</p>
                  {w.word_type && <span className="mt-1 inline-block text-[11px] font-semibold bg-[#EEEDFE] text-[#534AB7] px-2 py-0.5 rounded-full">{w.word_type}</span>}
                </div>
                <StatusBadge status={w.status} />
              </div>
              <p className="mt-2 text-sm text-gray-600 dark:text-slate-300 line-clamp-2">{w.meaning}</p>
              {w.meaning_native && w.meaning_native !== w.meaning && (
                <p className="mt-1 text-sm font-semibold text-[#378ADD] line-clamp-1"><span className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-slate-500 mr-1.5">{nativeLabel}</span>{w.meaning_native}</p>
              )}
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 dark:border-slate-800 pt-2.5">
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
                  <span title={t('colRepeat')} className="inline-flex items-center gap-1 rounded-full bg-gray-100 dark:bg-slate-800 px-2 py-0.5 font-bold text-gray-700 dark:text-slate-300"><RefreshCw className="w-3 h-3" />{w.repetition_count}</span>
                  <span title={t('colNext')}>{w.next_review_at ? new Date(w.next_review_at).toLocaleDateString(locale, { day: 'numeric', month: 'short' }) : '—'}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => setEditWord(w)} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 dark:text-slate-500 hover:text-[#185FA5] hover:bg-[#E6F1FB] transition-colors" title={t('editWordModalTitle')}><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(w.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 dark:text-slate-500 hover:text-red-500 hover:bg-red-50 hover:dark:bg-red-500/10 transition-colors" title={t('cancelBtn')}><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500 dark:text-slate-400">{t('paginationTpl').replace('{n}', String(total)).replace('{page}', String(page)).replace('{pages}', String(pages))}</span>
          <div className="flex gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 border border-gray-200 dark:border-slate-700 rounded-xl text-sm text-gray-600 dark:text-slate-400 hover:bg-gray-50 hover:dark:bg-slate-800 disabled:opacity-40 transition-colors">{t('prevPage')}</button>
            <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages} className="px-3 py-1.5 border border-gray-200 dark:border-slate-700 rounded-xl text-sm text-gray-600 dark:text-slate-400 hover:bg-gray-50 hover:dark:bg-slate-800 disabled:opacity-40 transition-colors">{t('nextPage')}</button>
          </div>
        </div>
      )}

      {showCreate && (
        <WordFormModal title={t('addWordModalTitle')} allowLookup onSave={handleCreate} onClose={() => setShowCreate(false)} />
      )}
      {editWord && (
        <WordFormModal
          title={t('editWordModalTitle')}
          allowLookup
          initial={{
            word: editWord.word, meaning: editWord.meaning,
            meaning_native: editWord.meaning_native ?? '', meaning_target: editWord.meaning_target ?? '',
            example: editWord.example ?? '', word_type: editWord.word_type ?? '',
            list_type: editWord.list_type,
          }}
          onSave={handleUpdate}
          onClose={() => setEditWord(null)}
        />
      )}
    </div>
  );
}
