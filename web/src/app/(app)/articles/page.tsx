'use client';

// Haftalık Makale (Aralık 2026) — bu haftanın makalesi, kullanıcının seviyesinde; alt/üst seviyeler de okunabilir.
// Sol menüde Öğren grubu altında "Makaleler". Alt Geri / Ana Menü çubuğu (app)/layout.tsx'ten gelir; sayfaya ayrıca geri linki konmaz.
// Veri: GET /articles/current (backend articles.py). İçerik yoksa "Çok yakında" gösterilir.
import { useEffect, useState, type ReactElement } from 'react';
import Link from 'next/link';
import { Share2, Check, Plus, Loader2 } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { articlesApi } from '@/lib/api';
import { Mascot } from '@/components/Mascot';
import { DownloadFooter } from '@/components/articles/DownloadFooter';
import {
  ARTICLE_LEVELS, ARTICLE_LINE_COUNT, ARTICLES_COMING_SOON, ARTICLES_SITE, formatArticleDate,
  type ArticleData, type ArticleLevel, type ArticleListItem,
} from '@/lib/weeklyArticle';

const SHARE_TARGETS = [
  { name: 'WhatsApp', url: (u: string, t: string) => `https://wa.me/?text=${encodeURIComponent(t + ' ' + u)}` },
  { name: 'Telegram', url: (u: string, t: string) => `https://t.me/share/url?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}` },
  { name: 'X', url: (u: string, t: string) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(t)}&url=${encodeURIComponent(u)}` },
  { name: 'Facebook', url: (u: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}` },
];

export default function ArticlesPage() {
  const { locale } = useLocale();
  const [art, setArt] = useState<ArticleData | null>(null);
  const [past, setPast] = useState<ArticleListItem[]>([]);
  const [level, setLevel] = useState<ArticleLevel | null>(null);
  const [loading, setLoading] = useState(true);
  const [shareOpen, setShareOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [done, setDone] = useState(false);
  const [msg, setMsg] = useState('');
  const [wantSlug, setWantSlug] = useState<string | null>(null);

  const load = async (lv?: ArticleLevel) => {
    setLoading(true);
    try {
      const slug = wantSlug ?? (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('slug') : null);
      if (slug && !wantSlug) setWantSlug(slug);
      const d: ArticleData = slug ? await articlesApi.get(slug, lv) : await articlesApi.current(lv);
      setArt(d);
      if (d.available) { setLevel(d.level ?? null); setDone(!!d.completed); }
    } catch { setArt({ available: false, slug: '' }); }
    setLoading(false);
  };
  useEffect(() => {
    if (locale !== 'tr') return;
    load();
    articlesApi.archive({}).then((r) => setPast(r.items.slice(1, 4))).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  if (locale !== 'tr') {
    return (
      <div className="max-w-xl mx-auto p-8 text-center">
        <Mascot who="lexo" pose="merhaba" size={90} className="mx-auto" />
        <h1 className="text-xl font-bold mt-3 text-slate-900 dark:text-white">Articles</h1>
        <p className="text-sm text-slate-500 mt-1">{ARTICLES_COMING_SOON[locale] ?? ARTICLES_COMING_SOON.en}</p>
      </div>
    );
  }
  if (loading && !art) return <div className="flex justify-center p-10"><Loader2 className="h-6 w-6 animate-spin text-blue-600" /></div>;
  if (!art?.available) {
    return (
      <div className="max-w-xl mx-auto p-8 text-center">
        <Mascot who="lexo" pose="merhaba" size={90} className="mx-auto" />
        <h1 className="text-xl font-bold mt-3 text-slate-900 dark:text-white">Makaleler</h1>
        <p className="text-sm text-slate-500 mt-1">Bu haftanın makalesi yakında burada olacak. Her Pazartesi yeni makale!</p>
        <Link href="/articles/archive" className="mt-3 inline-block text-sm font-extrabold text-blue-600">Geçmiş makaleler ›</Link>
      </div>
    );
  }

  const a = art;
  const myLevel = (a.my_level ?? 'A1') as ArticleLevel;
  const lv = (level ?? myLevel) as ArticleLevel;
  const lines = a.lines ?? [];
  const keywords = a.keywords ?? [];
  const quiz = a.quiz ?? [];
  const shareUrl = `https://${ARTICLES_SITE}/a/${a.slug}`;
  const card = 'rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm';

  const highlight = (s: string) => {
    let out: (string | ReactElement)[] = [s];
    keywords.forEach((k) => {
      out = out.flatMap((part, i) => {
        if (typeof part !== 'string') return [part];
        const idx = part.toLowerCase().indexOf(k.word.toLowerCase());
        if (idx < 0) return [part];
        return [part.slice(0, idx), <mark key={k.word + i} title={k.meaning} className="rounded bg-amber-100 dark:bg-amber-500/20 px-0.5 text-amber-800 dark:text-amber-300 border-b-2 border-dotted border-amber-400">{part.slice(idx, idx + k.word.length)}</mark>, part.slice(idx + k.word.length)];
      });
    });
    return out;
  };

  const addAll = async () => {
    try { const r = await articlesApi.addWords(a.slug); setMsg(r.added.length ? `${r.added.length} kelime Kelimelerim'e eklendi` : 'Kelimeler zaten ekli'); }
    catch { setMsg('Kelimeler eklenemedi'); }
  };
  const finish = async () => {
    const score = quiz.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0);
    try { const r = await articlesApi.complete(a.slug, lv, score); setDone(true); setMsg(r.already ? 'Bu makaleyi zaten tamamlamıştın' : `+${r.xp_gained} XP kazandın!`); }
    catch { setMsg('Kaydedilemedi'); }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Makaleler</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Bu haftanın makalesi — seviyene göre yazıldı</p>
        </div>
        <div className="relative">
          <button type="button" onClick={() => setShareOpen((v) => !v)} className="flex items-center gap-2 rounded-full border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-bold text-slate-800 dark:text-slate-100">
            <Share2 className="h-4 w-4" /> Paylaş
          </button>
          {shareOpen && (
            <div className="absolute right-0 z-10 mt-2 w-56 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 shadow-xl">
              {SHARE_TARGETS.map((s) => (
                <a key={s.name} href={s.url(shareUrl, a.title ?? '')} target="_blank" rel="noreferrer" className="block rounded-lg px-3 py-2 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800">{s.name}</a>
              ))}
              <button type="button" onClick={() => { navigator.clipboard?.writeText(shareUrl); setMsg('Bağlantı kopyalandı'); setShareOpen(false); }} className="w-full text-left rounded-lg px-3 py-2 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800">Bağlantıyı kopyala</button>
            </div>
          )}
        </div>
      </div>
      {msg && <div className="rounded-xl bg-blue-50 dark:bg-slate-800 px-4 py-2 text-sm font-bold text-blue-700 dark:text-blue-300">{msg}</div>}

      <div className="relative overflow-hidden rounded-2xl border border-blue-200 dark:border-blue-900 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-slate-900 dark:to-slate-800 p-6 min-h-[170px]">
        <div className="relative max-w-md">
          <div className="text-xs font-extrabold tracking-widest text-blue-600">HAFTALIK MAKALE · HAFTA {a.week_no} · {formatArticleDate(a.publish_date).toUpperCase()}</div>
          <h2 className="mt-2 text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white">{a.title}</h2>
          <div className="mt-3 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-extrabold text-white">{lv}</span>
            {lines.length} satır · ~{Math.max(2, Math.round(lines.length / 4))} dk okuma
          </div>
        </div>
        <div className="absolute right-4 bottom-0 flex items-end">
          <Mascot who="lexo" pose="merhaba" size={96} className="-mr-2" />
          <Mascot who="lexa" pose="mutlu" size={96} />
        </div>
      </div>

      <div>
        <p className="text-xs text-slate-500 mb-1.5">Merak ediyorsan başka seviyede oku (★ senin seviyen):</p>
        <div className="grid grid-cols-6 gap-1.5">
          {ARTICLE_LEVELS.map((l) => (
            <button key={l} type="button" onClick={() => { setLevel(l); load(l); }} className={`rounded-xl border px-1 py-2 text-center ${l === lv ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}>
              <div className="text-sm font-extrabold">{l}{l === myLevel ? ' ★' : ''}</div>
              <div className="text-[10px] opacity-80">{ARTICLE_LINE_COUNT[l]} satır</div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px] items-start">
        <div className="space-y-5 min-w-0">
          <div className={`${card} p-5`}>
            <div className="flex justify-between text-xs mb-1"><span className="font-extrabold tracking-wider text-blue-600">METİN · SEVİYE {lv}</span><span className="text-slate-500">Altı çizili kelimenin üstüne gel → anlamı</span></div>
            {lines.map((l, i) => (
              <div key={i} className="flex gap-3 border-b border-slate-100 dark:border-slate-800 py-2.5 last:border-0">
                <span className="w-7 shrink-0 pt-1 text-xs font-extrabold text-slate-400">{String(i + 1).padStart(2, '0')}</span>
                <p className="text-lg leading-relaxed text-slate-800 dark:text-slate-100">{highlight(l)}</p>
              </div>
            ))}
          </div>

          {quiz.length > 0 && (
            <div className={`${card} p-5`}>
              <div className="flex justify-between text-xs"><span className="font-extrabold tracking-wider text-blue-600">MİNİ QUIZ · {quiz.length} SORU</span><span className="text-slate-500">{Object.keys(answers).length} / {quiz.length} cevaplandı</span></div>
              {quiz.map((q, qi) => (
                <div key={qi} className="border-b border-slate-100 dark:border-slate-800 py-3 last:border-0">
                  <div className="font-extrabold text-slate-900 dark:text-white mb-2">{qi + 1}. {q.q}</div>
                  <div className="flex flex-col gap-2">
                    {q.options.map((o, oi) => {
                      const chosen = answers[qi]; const dn = chosen !== undefined;
                      const good = dn && oi === q.answer; const bad = dn && chosen === oi && oi !== q.answer;
                      return (
                        <button key={oi} type="button" disabled={dn} onClick={() => setAnswers((p) => ({ ...p, [qi]: oi }))}
                          className={`rounded-xl border px-3 py-2 text-left text-sm font-semibold ${good ? 'border-green-600 bg-green-50 text-green-800' : bad ? 'border-red-500 bg-red-50 text-red-800' : 'border-slate-300 dark:border-slate-700'}`}>{o}</button>
                      );
                    })}
                  </div>
                  {answers[qi] !== undefined && <p className="mt-2 text-xs font-bold text-slate-600 dark:text-slate-300">{answers[qi] === q.answer ? '✓ Doğru! ' : '✗ Yanlış. '}{q.why}</p>}
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-blue-200 bg-gradient-to-br from-emerald-50 to-blue-100 dark:from-slate-900 dark:to-slate-800 dark:border-slate-700 p-5">
            <div className="flex items-end"><Mascot who="lexo" pose="mutlu" size={64} className="-mr-1" /><Mascot who="lexa" pose="mutlu" size={64} /></div>
            <div className="flex-1 min-w-[200px]"><div className="font-extrabold text-slate-900 dark:text-white">{done ? 'Tamamladın, tebrikler!' : 'Okumayı bitirdin!'}</div><div className="text-sm text-slate-600 dark:text-slate-300">{a.closing || 'Lexo ve Lexa seninle gurur duyuyor. Kelimeleri kaydetmeyi unutma.'}</div></div>
            <button type="button" disabled={done} onClick={finish} className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-50"><Check className="h-4 w-4" /> {done ? 'Tamamlandı' : 'Tamamla'}</button>
          </div>
        </div>

        <div className="space-y-5">
          {keywords.length > 0 && (
            <div className={`${card} p-4`}>
              <div className="text-xs font-extrabold tracking-wider text-blue-600">BU HAFTANIN {keywords.length} KELİMESİ</div>
              {keywords.map((k) => (
                <div key={k.word} className="border-b border-slate-100 dark:border-slate-800 py-2 last:border-0">
                  <div className="font-extrabold text-slate-900 dark:text-white">{k.word}</div><div className="text-sm text-slate-500">{k.meaning}</div>
                </div>
              ))}
              <button type="button" onClick={addAll} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-extrabold text-white"><Plus className="h-4 w-4" /> Hepsini Kelimelerime ekle</button>
            </div>
          )}
          <div className={`${card} p-4`}>
            <div className="text-xs font-extrabold tracking-wider text-blue-600">GEÇMİŞ MAKALELER</div>
            {past.length === 0 && <p className="py-2 text-sm text-slate-500">Henüz geçmiş makale yok.</p>}
            {past.map((p) => (
              <div key={p.slug} className="border-b border-slate-100 dark:border-slate-800 py-2 last:border-0">
                <div className="text-xs font-extrabold text-slate-500">Hafta {p.week_no}</div><div className="font-semibold text-slate-900 dark:text-white">{p.title}</div>
              </div>
            ))}
            <Link href="/articles/archive" className="mt-2 block text-sm font-extrabold text-blue-600">Tümünü gör ›</Link>
          </div>
          {a.sources && <p className="px-1 text-xs leading-relaxed text-slate-500">Kaynaklar: {a.sources}. Metin sade, çocuk dostu ve kaynaklara dayalı yazılmıştır.</p>}
        </div>
      </div>

      <DownloadFooter />
    </div>
  );
}
