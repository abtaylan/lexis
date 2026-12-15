'use client';

// app/(app)/stickers/page.tsx — "Sticker & Atölye" mağazası (15 Aralık 2026): hikâye vitrini + tür filtresi + ürün kartları.
// Paketler /stickers/packs.json'dan gelir (yeni hikâye dosyaları build'de kendiliğinden eklenir). Mobil: lexo-stickers.tsx.
import { useEffect, useMemo, useState } from 'react';
import { Download, X, ChevronRight, Sparkles } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { Mascot } from '@/components/Mascot';
import { ScrollRow } from '@/components/ScrollRow';
import { PACKS, WALLPAPERS, KIND_EMOJI, KIND_GRAD, KIND_ORDER, STORY_GRADS, loadStore, stickerT, storeT, type StickerItem, type StorePack } from '@/lib/stickerPacks';

const thumbOf = (it: StickerItem) => (it.kind === 'wallpaper' ? `/stickers/${it.file}-thumb.jpg` : `/stickers/${it.file}.jpg`);

function Product({ item, label, dl, onOpen }: { item: StickerItem; label: string; dl: string; onOpen: () => void }) {
  const [a, b] = KIND_GRAD[item.kind] ?? KIND_GRAD.sticker;
  return (
    <div className="group flex w-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-800">
      <button type="button" onClick={onOpen} className="relative block overflow-hidden" style={{ background: `linear-gradient(135deg, ${a}22, ${b}22)` }} aria-label={label}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={thumbOf(item)} alt={label} loading="lazy" className="aspect-[3/4] w-full object-cover transition duration-300 group-hover:scale-105" />
        <span className="absolute left-2 top-2 rounded-full px-2 py-0.5 text-[11px] font-bold text-white shadow" style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}>
          {KIND_EMOJI[item.kind]} {item.tag ?? ''}
        </span>
      </button>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="text-sm font-bold leading-snug text-gray-900 dark:text-white">{label}</p>
        <a href={`/stickers/${item.file}.${item.ext}`} download target="_blank" rel="noopener noreferrer"
          className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-white transition hover:opacity-90"
          style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}>
          <Download size={14} /> {dl}
        </a>
      </div>
    </div>
  );
}

export default function StickersPage() {
  const { locale } = useLocale();
  const t = stickerT(locale);
  const s = storeT(locale);
  const [packs, setPacks] = useState<StorePack[]>(PACKS);
  const [walls, setWalls] = useState<StickerItem[]>(WALLPAPERS);
  const [upcoming, setUpcoming] = useState(0);
  const [sel, setSel] = useState<string>('all'); // 'all' | pack id | 'wallpapers'
  const [kind, setKind] = useState<string>('all');
  const [open, setOpen] = useState<{ item: StickerItem; label: string } | null>(null);

  useEffect(() => {
    let live = true;
    loadStore('/stickers').then((d) => { if (live) { setPacks(d.packs); setWalls(d.wallpapers); setUpcoming(d.upcoming ?? 0); } });
    return () => { live = false; };
  }, []);

  const name = (p: StorePack) => (locale === 'tr' ? p.tr : p.en);
  const label = (it: StickerItem) => (it.kind === 'wallpaper' ? t.wallpaper : it.tag ? `${t[it.kind]} · ${it.tag}` : t[it.kind]);
  const ready = useMemo(() => packs.filter((p) => !p.soon && p.items.length > 0), [packs]);
  const soonPacks = useMemo(() => packs.filter((p) => p.soon || p.items.length === 0), [packs]);
  const totalItems = ready.reduce((n, p) => n + p.items.length, 0) + walls.length;
  const kinds = useMemo(() => {
    const c: Record<string, number> = {};
    ready.forEach((p) => p.items.forEach((i) => { c[i.kind] = (c[i.kind] ?? 0) + 1; }));
    if (walls.length) c.wallpaper = walls.length;
    return KIND_ORDER.filter((k) => c[k]).map((k) => ({ k, n: c[k] }));
  }, [ready, walls]);
  const pass = (it: StickerItem) => kind === 'all' || it.kind === kind;
  const newest = ready.find((p) => p.isNew)?.id ?? null;

  const selPack = packs.find((p) => p.id === sel);
  const grid = (items: StickerItem[]) => (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((it) => <Product key={it.file} item={it} label={label(it)} dl={t.download} onOpen={() => setOpen({ item: it, label: label(it) })} />)}
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-10">
      {/* Vitrin */}
      <div className="relative overflow-hidden rounded-3xl p-5 text-white sm:p-7" style={{ background: 'linear-gradient(135deg,#0B1330 0%,#4C6FFF 60%,#EC4899 120%)' }}>
        <div className="flex items-center gap-4">
          <div className="flex -space-x-3 shrink-0">
            <Mascot who="lexo" pose="mutlu" size={72} />
            <Mascot who="lexa" pose="merhaba" size={72} />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold sm:text-3xl">{t.title}</h1>
            <p className="mt-1 text-sm text-white/80">{s.storeSub}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
          <span className="rounded-full bg-white/15 px-3 py-1">{ready.length} {s.stories}</span>
          {soonPacks.length + upcoming > 0 && <span className="rounded-full bg-white/15 px-3 py-1">🚀 +{soonPacks.length + upcoming} {s.moreComing}</span>}
          <span className="rounded-full bg-white/15 px-3 py-1">{totalItems} {s.items}</span>
          <span className="rounded-full bg-white/15 px-3 py-1">🎁 {s.free}</span>
          <span className="rounded-full bg-white/15 px-3 py-1">🖨️ {t.tip}</span>
        </div>
      </div>

      {/* Hikâye vitrini */}
      <ScrollRow gap="gap-3" className="px-0.5">
        {[
          { id: 'all', title: s.all, sub: `${ready.length} ${s.stories}`, icon: '✨', soon: false },
          ...ready.map((p) => ({ id: p.id, title: name(p), sub: `${p.items.length} ${s.items}`, icon: p.icon ?? '📖', soon: false })),
          ...soonPacks.map((p) => ({ id: p.id, title: name(p), sub: s.soon, icon: p.icon ?? '📖', soon: true })),
          ...(upcoming > 0 ? [{ id: 'more', title: '', sub: '', icon: '', soon: true }] : []),
          ...(walls.length ? [{ id: 'wallpapers', title: t.wallpapers, sub: `${walls.length} ${s.items}`, icon: '📱', soon: false }] : []),
        ].map((c, i) => {
          if (c.id === 'more') {
            return (
              <div key="more" className="flex h-28 w-36 shrink-0 snap-start flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 text-center dark:border-slate-600">
                <span className="text-2xl font-extrabold text-gray-400 dark:text-slate-500">+{upcoming}</span>
                <span className="px-2 text-[10px] font-bold text-gray-400 dark:text-slate-500">{s.moreComing}</span>
              </div>
            );
          }
          const [g1, g2] = c.id === 'all' ? ['#4C6FFF', '#EC4899'] : c.id === 'wallpapers' ? ['#6366F1', '#EC4899'] : STORY_GRADS[i % STORY_GRADS.length];
          const on = sel === c.id;
          return (
            <button key={c.id} type="button" onClick={() => { setSel(c.id); setKind('all'); }}
              className={`relative h-28 w-36 shrink-0 snap-start overflow-hidden rounded-2xl p-3 text-left text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${on ? 'ring-4 ring-[#4C6FFF]/40' : ''} ${c.soon ? 'opacity-70' : ''}`}
              style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }}>
              <span className="absolute -right-2 -top-1 text-6xl opacity-30">{c.icon}</span>
              <span className="text-3xl drop-shadow">{c.icon}</span>
              <p className="mt-1 line-clamp-2 text-[13px] font-extrabold leading-tight">{c.title}</p>
              <p className="mt-0.5 text-[10px] font-bold text-white/85">{c.sub}</p>
              {c.id === newest && <span className="absolute right-2 top-2 rounded-full bg-white px-1.5 py-0.5 text-[9px] font-extrabold text-[#EF4444]">{s.isNew}</span>}
              {c.soon && <span className="absolute right-2 top-2 rounded-full bg-black/40 px-1.5 py-0.5 text-[9px] font-extrabold">⏳</span>}
            </button>
          );
        })}
      </ScrollRow>

      {/* Tür filtresi */}
      {sel !== 'wallpapers' && (
        <ScrollRow gap="gap-2" className="px-0.5">
          {[{ k: 'all', n: 0 }, ...kinds.filter((x) => x.k !== 'wallpaper')].map((x) => (
            <button key={x.k} type="button" onClick={() => setKind(x.k)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${kind === x.k ? 'bg-[#4C6FFF] text-white' : 'bg-white text-gray-700 hover:bg-gray-100 dark:bg-slate-800 dark:text-slate-200'} border border-gray-200 dark:border-slate-700`}>
              {x.k === 'all' ? s.all : `${KIND_EMOJI[x.k]} ${t[x.k]}`}
            </button>
          ))}
        </ScrollRow>
      )}

      {/* İçerik */}
      {sel === 'all' && (
        <div className="space-y-7">
          {ready.map((p) => {
            const items = p.items.filter(pass);
            if (!items.length) return null;
            return (
              <section key={p.id} className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-gray-900 dark:text-white">
                    {name(p)} {p.id === newest && <span className="inline-flex items-center gap-1 rounded-full bg-[#EF4444] px-2 py-0.5 text-[10px] font-extrabold text-white"><Sparkles size={10} />{s.isNew}</span>}
                  </h2>
                  <button type="button" onClick={() => setSel(p.id)} className="inline-flex shrink-0 items-center gap-0.5 text-xs font-bold text-[#4C6FFF]">{s.seeAll} <ChevronRight size={14} /></button>
                </div>
                <ScrollRow className="px-0.5">
                  {items.map((it) => (
                    <div key={it.file} className="w-40 shrink-0 snap-start sm:w-44">
                      <Product item={it} label={label(it)} dl={t.download} onOpen={() => setOpen({ item: it, label: label(it) })} />
                    </div>
                  ))}
                </ScrollRow>
              </section>
            );
          })}
          {(kind === 'all' || kind === 'wallpaper') && walls.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{t.wallpapers}</h2>
              <ScrollRow className="px-0.5">
                {walls.map((it) => (
                  <div key={it.file} className="w-40 shrink-0 snap-start sm:w-44">
                    <Product item={it} label={label(it)} dl={t.download} onOpen={() => setOpen({ item: it, label: label(it) })} />
                  </div>
                ))}
              </ScrollRow>
            </section>
          )}
        </div>
      )}
      {selPack && (
        <section className="space-y-3">
          <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-[#4C6FFF]/10 to-[#EC4899]/10 p-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-white text-4xl dark:bg-slate-800">{selPack.icon ?? '📖'}</span>
            <div>
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">{name(selPack)}</h2>
              <p className="text-xs text-gray-500 dark:text-slate-400">{selPack.items.length ? `${selPack.items.length} ${s.items}` : s.soon}</p>
            </div>
          </div>
          {selPack.items.length ? grid(selPack.items.filter(pass)) : (
            <div className="rounded-2xl border-2 border-dashed border-gray-300 p-8 text-center dark:border-slate-600">
              <p className="text-4xl">{selPack.icon ?? '📖'}</p>
              <p className="mt-2 text-sm font-bold text-gray-600 dark:text-slate-300">{s.soonText}</p>
            </div>
          )}
        </section>
      )}
      {sel === 'wallpapers' && (
        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">{t.wallpapers}</h2>
          {grid(walls)}
        </section>
      )}

      {/* Önizleme */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setOpen(null)}>
          <div className="relative max-h-[90vh] max-w-md overflow-auto rounded-2xl bg-white p-3 dark:bg-slate-800" onClick={(e) => e.stopPropagation()}>
            <button type="button" aria-label={s.close} onClick={() => setOpen(null)} className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5 text-white"><X size={16} /></button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumbOf(open.item)} alt={open.label} className="w-full rounded-xl" />
            <p className="mt-2 text-sm font-bold text-gray-900 dark:text-white">{open.label}</p>
            <a href={`/stickers/${open.item.file}.${open.item.ext}`} download target="_blank" rel="noopener noreferrer"
              className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#4C6FFF] px-3 py-2.5 text-sm font-bold text-white"><Download size={15} /> {t.download}</a>
          </div>
        </div>
      )}
    </div>
  );
}
