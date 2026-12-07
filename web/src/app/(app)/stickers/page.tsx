'use client';

// app/(app)/stickers/page.tsx — "Sticker & Atölye" (7 Aralık 2026): Lexo & Lexa'nın 4. ana bölümü.
// Hikâye başına yazdırılabilir sticker sayfaları, kitap ayraçları, kartlar, boyama sayfaları, duvar kâğıtları.
import { Download } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { Mascot } from '@/components/Mascot';
import { PACKS, WALLPAPERS, stickerT, type StickerItem } from '@/lib/stickerPacks';

function Card({ item, label, dl }: { item: StickerItem; label: string; dl: string }) {
  const thumb = item.kind === 'wallpaper' ? `/stickers/${item.file}-thumb.jpg` : `/stickers/${item.file}.jpg`;
  return (
    <div className="rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden flex flex-col">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={thumb} alt={label} loading="lazy" className="w-full aspect-[3/4] object-cover bg-gray-50 dark:bg-slate-900" />
      <div className="p-3 flex-1 flex flex-col gap-2">
        <p className="text-sm font-bold text-gray-900 dark:text-white">{label}</p>
        <a
          href={`/stickers/${item.file}.${item.ext}`}
          download
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#378ADD] px-3 py-2 text-xs font-bold text-white hover:opacity-90"
        >
          <Download size={14} /> {dl}
        </a>
      </div>
    </div>
  );
}

export default function StickersPage() {
  const { locale } = useLocale();
  const t = stickerT(locale);
  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10">
      <div className="flex items-center gap-3">
        <div className="flex -space-x-3">
          <Mascot who="lexo" pose="mutlu" size={64} />
          <Mascot who="lexa" pose="merhaba" size={64} />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{t.title}</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">{t.sub}</p>
        </div>
      </div>
      <p className="text-xs text-gray-500 dark:text-slate-400 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-3 py-2">🖨️ {t.tip}</p>

      {PACKS.map((p) => (
        <section key={p.id} className="space-y-3">
          <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{locale === 'tr' ? p.tr : p.en}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {p.items.map((it) => <Card key={it.file} item={it} label={it.tag ? `${t[it.kind]} · ${it.tag}` : t[it.kind]} dl={t.download} />)}
          </div>
        </section>
      ))}

      <section className="space-y-3">
        <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{t.wallpapers}</h2>
        <div className="grid grid-cols-3 gap-3">
          {WALLPAPERS.map((it) => <Card key={it.file} item={it} label={t.wallpaper} dl={t.download} />)}
        </div>
      </section>
    </div>
  );
}
