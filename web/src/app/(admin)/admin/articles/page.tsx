'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Newspaper, Loader2, CheckCircle2, Clock, FileEdit, ArrowLeft, Rocket, EyeOff, Trash2,
  AlertTriangle, BookOpen, HelpCircle, Languages,
} from 'lucide-react';
import { articlesApi, type AdminArticleDetail, type AdminArticleItem } from '@/lib/api';
import { useAuth } from '@/store/auth';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
const LANG_LABEL: Record<string, string> = {
  en: 'English', ar: 'العربية', fr: 'Français', de: 'Deutsch', es: 'Español', ru: 'Русский', zh: '中文', it: 'Italiano',
};
const RTL = new Set(['ar']);

function StatusBadge({ status }: { status: AdminArticleItem['status'] }) {
  const map = {
    published: { t: 'Yayında', c: 'bg-[#EAF3DE] text-[#3B6D11]', I: CheckCircle2 },
    approved_tr: { t: 'Onaylı', c: 'bg-sky-50 text-sky-700', I: Clock },
    draft_tr: { t: 'Onay bekliyor', c: 'bg-amber-50 text-amber-700', I: FileEdit },
  }[status];
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${map.c}`}>
      <map.I className="w-3 h-3" />{map.t}
    </span>
  );
}

function errText(e: unknown): string {
  const d = (e as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
  if (!d) return 'İşlem başarısız.';
  if (typeof d === 'string') return d;
  const o = d as { message?: string; missing?: string[]; issues?: string[] };
  const parts = [o.message || 'İşlem başarısız.'];
  if (o.missing?.length) parts.push(`Eksik diller: ${o.missing.join(', ')}`);
  if (o.issues?.length) parts.push(o.issues.slice(0, 6).join('; '));
  return parts.join(' — ');
}

export default function ArticlesAdminPage() {
  const { user } = useAuth();
  const readonly = user?.role === 'admin_readonly';
  const [items, setItems] = useState<AdminArticleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [slug, setSlug] = useState<string | null>(null);

  const load = useCallback(async () => {
    try { setItems((await articlesApi.adminList()).items); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (slug) return <Detail slug={slug} readonly={readonly} onBack={() => { setSlug(null); load(); }} />;

  const pending = items.filter((i) => i.status !== 'published');
  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100 flex items-center gap-2"><Newspaper className="w-6 h-6" />Makale Yönetimi</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
          Haftalık makale taslakları burada onayına düşer. Okuyup <strong>Onayla ve Yayınla</strong>&apos;ya bastığında makale yayına alınır; ayrıca zamanlanmış göreve gerek yoktur.
        </p>
      </div>

      {pending.length > 0 && (
        <div className="rounded-2xl px-4 py-3 text-sm bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400">
          <strong>{pending.length}</strong> makale onay bekliyor.
        </div>
      )}

      {loading ? (
        <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-slate-800">
                {['Hafta', 'Yayın tarihi', 'Başlık', 'Konu', 'Diller', 'Durum'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-400">Henüz makale yok.</td></tr>
              ) : items.map((a) => (
                <tr key={a.slug} onClick={() => setSlug(a.slug)} className="border-b border-gray-50 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                  <td className="px-4 py-3 text-xs text-gray-500">{a.week_no}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{new Date(a.publish_date + 'T00:00:00').toLocaleDateString('tr-TR')}</td>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-slate-100">{a.title_tr}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{a.topic}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className={a.ready ? 'text-[#3B6D11]' : 'text-amber-600'}>{a.langs_ready}/{a.langs_total}</span>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Detail({ slug, readonly, onBack }: { slug: string; readonly: boolean; onBack: () => void }) {
  const [art, setArt] = useState<AdminArticleDetail | null>(null);
  const [lang, setLang] = useState('en');
  const [level, setLevel] = useState<(typeof LEVELS)[number]>('B1');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [confirm, setConfirm] = useState<null | 'publish' | 'delete' | 'unpublish'>(null);
  const [now, setNow] = useState(false);

  const load = useCallback(async () => { setArt(await articlesApi.adminGet(slug)); }, [slug]);
  useEffect(() => {
    let alive = true;
    articlesApi.adminGet(slug).then((a) => { if (alive) setArt(a); });
    return () => { alive = false; };
  }, [slug]);

  const body = art?.content?.[lang];
  const lines = body?.levels?.[level] ?? [];
  const trLines = art?.draft_tr?.levels_tr?.[level] ?? [];
  const langs = useMemo(() => Object.keys(LANG_LABEL), []);

  async function run(fn: () => Promise<unknown>, okText: string, after?: () => void) {
    setBusy(true); setMsg(null);
    try { await fn(); setMsg({ ok: true, t: okText }); setConfirm(null); await load(); after?.(); }
    catch (e) { setMsg({ ok: false, t: errText(e) }); setConfirm(null); }
    finally { setBusy(false); }
  }

  if (!art) return <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>;
  const published = art.status === 'published';

  return (
    <div className="p-8 space-y-6 max-w-5xl">
      <button onClick={onBack} className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 dark:hover:text-slate-200"><ArrowLeft className="w-4 h-4" />Makaleler</button>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1"><StatusBadge status={art.status} /><span className="text-xs text-gray-400">{art.slug} · Hafta {art.week_no} · {art.topic}</span></div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">{art.title_tr}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{art.draft_tr?.title_en || body?.title} · Yayın tarihi: {new Date(art.publish_date + 'T00:00:00').toLocaleDateString('tr-TR')}</p>
        </div>

        {!readonly && (
          <div className="flex flex-wrap gap-2">
            {!published && (
              <button disabled={busy || !art.check.ready} onClick={() => setConfirm('publish')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3B6D11] text-white text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed">
                <Rocket className="w-4 h-4" />Onayla ve Yayınla
              </button>
            )}
            {published && (
              <button disabled={busy} onClick={() => setConfirm('unpublish')} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-medium text-gray-700 dark:text-slate-300">
                <EyeOff className="w-4 h-4" />Yayından Kaldır
              </button>
            )}
            {!published && (
              <button disabled={busy} onClick={() => setConfirm('delete')} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 text-red-600 text-sm font-medium">
                <Trash2 className="w-4 h-4" />Taslağı Sil
              </button>
            )}
          </div>
        )}
      </div>

      {!art.check.ready && (
        <div className="rounded-2xl px-4 py-3 text-sm bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 flex gap-2">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <div>
            Yayın için içerik henüz eksik; <strong>Onayla ve Yayınla</strong> kapalı.
            {art.check.missing.length > 0 && <> Eksik diller: <strong>{art.check.missing.join(', ')}</strong>.</>}
            {art.check.issues.length > 0 && <> Sorunlar: {art.check.issues.slice(0, 6).join('; ')}.</>}
          </div>
        </div>
      )}

      {confirm && (
        <div className="rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
          {confirm === 'publish' && (
            <>
              <p className="text-sm text-gray-800 dark:text-slate-200">
                <strong>{art.title_tr}</strong> {LEVELS.length} seviye ve {art.check.missing.length === 0 ? '8' : '?'} dilde yayına alınacak. Kullanıcılar makaleyi <strong>{new Date(art.publish_date + 'T00:00:00').toLocaleDateString('tr-TR')}</strong> tarihinden itibaren görür.
              </p>
              <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
                <input type="checkbox" checked={now} onChange={(e) => setNow(e.target.checked)} />Hemen görünür yap (yayın tarihini bugüne çek)
              </label>
              <div className="flex gap-2">
                <button disabled={busy} onClick={() => run(() => articlesApi.adminPublish(art.slug, now), 'Makale yayınlandı.')} className="px-4 py-2 rounded-xl bg-[#3B6D11] text-white text-sm font-medium">{busy ? 'Yayınlanıyor…' : 'Evet, yayınla'}</button>
                <button onClick={() => setConfirm(null)} className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm">Vazgeç</button>
              </div>
            </>
          )}
          {confirm === 'unpublish' && (
            <>
              <p className="text-sm text-gray-800 dark:text-slate-200">Makale yayından kalkacak ve taslağa dönecek. Kullanıcılar artık göremez.</p>
              <div className="flex gap-2">
                <button disabled={busy} onClick={() => run(() => articlesApi.adminUnpublish(art.slug), 'Makale yayından kaldırıldı.')} className="px-4 py-2 rounded-xl bg-gray-800 text-white text-sm font-medium">Evet, kaldır</button>
                <button onClick={() => setConfirm(null)} className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm">Vazgeç</button>
              </div>
            </>
          )}
          {confirm === 'delete' && (
            <>
              <p className="text-sm text-gray-800 dark:text-slate-200">Taslak kalıcı olarak silinecek. Bu geri alınamaz.</p>
              <div className="flex gap-2">
                <button disabled={busy} onClick={() => run(() => articlesApi.adminDelete(art.slug), 'Taslak silindi.', onBack)} className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-medium">Evet, sil</button>
                <button onClick={() => setConfirm(null)} className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm">Vazgeç</button>
              </div>
            </>
          )}
        </div>
      )}

      {msg && (
        <div className={`rounded-2xl px-4 py-3 text-sm ${msg.ok ? 'bg-[#EAF3DE] text-[#3B6D11]' : 'bg-red-50 text-red-700'}`}>{msg.t}</div>
      )}

      {art.draft_tr?.summary_tr && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-5 space-y-2">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-300">Özet (Türkçe)</h2>
          <p className="text-sm text-gray-700 dark:text-slate-300">{art.draft_tr.summary_tr}</p>
          {art.sources && <p className="text-xs text-gray-400">Kaynaklar: {art.sources}</p>}
        </div>
      )}

      {art.draft_tr?.notes_tr && (
        <div className="rounded-2xl px-4 py-3 text-sm bg-slate-50 dark:bg-slate-800 text-gray-700 dark:text-slate-300 whitespace-pre-line">
          <strong>Hassasiyet / doğrulama notu:</strong>{'\n'}{art.draft_tr.notes_tr}
        </div>
      )}

      {/* Önizleme */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100 dark:border-slate-800 flex flex-wrap items-center gap-3">
          <Languages className="w-4 h-4 text-gray-400" />
          <div className="flex flex-wrap gap-1">
            {langs.map((l) => (
              <button key={l} onClick={() => setLang(l)} disabled={!art.content?.[l]}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium ${lang === l ? 'bg-[#534AB7] text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400'} disabled:opacity-30`}>
                {LANG_LABEL[l]}
              </button>
            ))}
          </div>
          <div className="ml-auto flex gap-1">
            {LEVELS.map((lv) => (
              <button key={lv} onClick={() => setLevel(lv)} className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${level === lv ? 'bg-gray-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400'}`}>{lv}</button>
            ))}
          </div>
        </div>

        {!body ? (
          <p className="p-8 text-sm text-gray-400 text-center">Bu dilde içerik henüz yok.</p>
        ) : (
          <div className="p-5 space-y-5">
            <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100" dir={RTL.has(lang) ? 'rtl' : 'ltr'}>{body.title}</h3>
            <p className="text-xs text-gray-400">{level}: {lines.length} satır</p>
            <ol className="space-y-2">
              {lines.map((l, i) => (
                <li key={i} className="grid md:grid-cols-2 gap-x-6 gap-y-1 text-sm">
                  <span className="text-gray-900 dark:text-slate-100" dir={RTL.has(lang) ? 'rtl' : 'ltr'}><span className="text-gray-300 mr-2">{i + 1}</span>{l}</span>
                  <span className="text-gray-500 dark:text-slate-400">{trLines[i] ?? ''}</span>
                </li>
              ))}
            </ol>

            <div className="grid md:grid-cols-2 gap-5 pt-2">
              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2 flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" />Anahtar kelimeler</h4>
                <ul className="space-y-1 text-sm">
                  {body.keywords.map((k, i) => (
                    <li key={i}><strong dir={RTL.has(lang) ? 'rtl' : 'ltr'}>{k.word}</strong> <span className="text-gray-500">— {k.meanings?.tr}</span></li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2 flex items-center gap-1.5"><HelpCircle className="w-3.5 h-3.5" />Quiz</h4>
                <ol className="space-y-3 text-sm">
                  {body.quiz.map((q, i) => (
                    <li key={i} dir={RTL.has(lang) ? 'rtl' : 'ltr'}>
                      <p className="font-medium text-gray-900 dark:text-slate-100">{i + 1}. {q.q}</p>
                      <ul className="mt-1 space-y-0.5">
                        {q.options.map((o, j) => (
                          <li key={j} className={j === q.answer ? 'text-[#3B6D11] font-medium' : 'text-gray-600 dark:text-slate-400'}>{j === q.answer ? '✓ ' : '• '}{o}</li>
                        ))}
                      </ul>
                      <p className="text-xs text-gray-400 mt-1" dir="ltr">{q.why?.tr}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            {body.closing && <p className="text-sm italic text-gray-600 dark:text-slate-400 border-t border-gray-100 dark:border-slate-800 pt-4" dir={RTL.has(lang) ? 'rtl' : 'ltr'}>{body.closing}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
