'use client';

// News in Lexis admin onay ekranı: taslak haberin Türkçesini oku, tek tıkla 13 dilde yayınla.
import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, EyeOff, FileEdit, Loader2, Newspaper, Rocket } from 'lucide-react';
import { newsAdminApi, type AdminNewsItem } from '@/lib/api';
import { useAuth } from '@/store/auth';

export default function NewsAdminPage() {
  const { user } = useAuth();
  const readonly = user?.role === 'admin_readonly';
  const [items, setItems] = useState<AdminNewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setItems((await newsAdminApi.list()).items);
    } catch {
      setError('Haberler yüklenemedi. Sayfayı yenileyip tekrar dene.');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const run = async (slug: string, action: (s: string) => Promise<unknown>) => {
    setBusy(slug);
    setError('');
    try {
      await action(slug);
      await load();
      window.dispatchEvent(new Event('news-admin-changed')); // menüdeki bekleyen sayısı
    } catch (e) {
      const d = (e as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
      setError(typeof d === 'string' ? d : 'İşlem başarısız.');
    } finally {
      setBusy(null);
    }
  };

  const pending = items.filter((i) => i.status === 'draft').length;

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100 flex items-center gap-2"><Newspaper className="w-6 h-6" />Haberler (News in Lexis)</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
          Haber taslakları burada onayına düşer. Okuyup <strong>Onayla ve Yayınla</strong>&apos;ya bastığında lexiswords.com/news
          sayfasında 13 dilde görünür (en geç birkaç dakika içinde).
        </p>
      </div>

      {pending > 0 && (
        <div className="rounded-2xl px-4 py-3 text-sm bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400">
          <strong>{pending}</strong> haber onay bekliyor.
        </div>
      )}
      {error && <div className="rounded-2xl px-4 py-3 text-sm bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400">{error}</div>}

      {loading ? (
        <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
      ) : items.length === 0 ? (
        !error && <p className="text-sm text-gray-500">Henüz haber yok.</p>
      ) : (
        items.map((n) => (
          <div key={n.slug} className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${n.status === 'published' ? 'bg-[#EAF3DE] text-[#3B6D11]' : 'bg-amber-50 text-amber-700'}`}>
                {n.status === 'published' ? <CheckCircle2 className="w-3 h-3" /> : <FileEdit className="w-3 h-3" />}
                {n.status === 'published' ? 'Yayında' : 'Onay bekliyor'}
              </span>
              <span className="text-xs text-gray-400">{n.publish_date}</span>
              <h2 className="font-semibold text-gray-900 dark:text-slate-100 flex-1">{n.title_tr}</h2>
              {n.status === 'published' && (
                <a href={`https://www.lexiswords.com/news/${n.slug}?lang=tr`} target="_blank" rel="noreferrer" className="text-sm text-[#378ADD] inline-flex items-center gap-1">
                  Sitede gör <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {!readonly && (
                <button
                  type="button"
                  disabled={busy === n.slug}
                  onClick={() => run(n.slug, n.status === 'published' ? newsAdminApi.unpublish : newsAdminApi.publish)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold disabled:opacity-50 ${n.status === 'published' ? 'border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300' : 'bg-[#378ADD] text-white'}`}
                >
                  {busy === n.slug ? <Loader2 className="w-4 h-4 animate-spin" /> : n.status === 'published' ? <EyeOff className="w-4 h-4" /> : <Rocket className="w-4 h-4" />}
                  {n.status === 'published' ? 'Yayından kaldır' : 'Onayla ve Yayınla'}
                </button>
              )}
            </div>
            {n.issues.length > 0 && <p className="mt-2 text-xs text-red-600">Eksik: {n.issues.slice(0, 6).join(', ')}</p>}
            <p className="mt-2 text-xs text-gray-400">Kaynak: {n.sources}</p>
            {n.preview && (
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-medium text-gray-600 dark:text-slate-300">Türkçe metni oku (3 seviye)</summary>
                {['1', '2', '3'].map((lv) => (
                  <div key={lv} className="mt-3 text-sm text-gray-700 dark:text-slate-300">
                    <p className="font-semibold">Seviye {lv}</p>
                    {n.preview?.levels[lv]?.text.map((p, i) => <p key={i} className="mt-1">{p}</p>)}
                  </div>
                ))}
              </details>
            )}
          </div>
        ))
      )}
    </div>
  );
}
