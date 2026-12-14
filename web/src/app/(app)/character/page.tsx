'use client';
// Karakterim — Birlikte Çalış odasındaki 3D karakteri özelleştirme (14 Aralık 2026). Alt Geri/Ana Menü çubuğu layout'tan gelir.
import dynamic from 'next/dynamic';
import { Check, Save } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '@/lib/i18n';
import { characterApi } from '@/lib/api';
import { CHARACTER_STRINGS } from '@/lib/characterStrings';
import { DEFAULT_CONFIG, OPTIONS, SLOTS, type CharacterConfig, type Slot } from '@/lib/character';

const Preview = dynamic(() => import('@/components/focus/CharacterPreview3D'), { ssr: false });

export default function CharacterPage() {
  const { locale } = useLocale();
  const t = CHARACTER_STRINGS[locale] ?? CHARACTER_STRINGS.en;
  const [cfg, setCfg] = useState<CharacterConfig>(DEFAULT_CONFIG);
  const [xp, setXp] = useState(0);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const dark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

  useEffect(() => {
    characterApi
      .get()
      .then((r) => {
        setCfg({ ...DEFAULT_CONFIG, ...r.config } as CharacterConfig);
        setXp(r.total_xp);
      })
      .catch(() => setStatus('error'));
  }, []);

  const pick = useCallback((slot: Slot, id: string) => {
    setCfg((c) => ({ ...c, [slot]: id }));
    setStatus('idle');
  }, []);
  const save = async () => {
    setStatus('saving');
    try {
      await characterApi.save(cfg as unknown as Record<string, string>);
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div dir={locale === 'ar' ? 'rtl' : 'ltr'} className="mx-auto max-w-3xl space-y-4 p-4 sm:p-6">
      <div>
        <h1 className="display text-2xl font-bold text-gray-900 dark:text-white">{t.title}</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">{t.subtitle}</p>
      </div>
      <div className="sticky top-14 md:top-0 z-20 -mx-4 bg-white/95 px-4 pb-2 pt-2 backdrop-blur dark:bg-gray-950/95 sm:-mx-6 sm:px-6">
        <Preview config={cfg} dark={dark} />
        <p className="mt-1 text-center text-xs text-gray-400">
          {t.hint} · {t.yourXp.replace('{n}', String(xp))}
        </p>
      </div>
      {SLOTS.map((slot) => (
        <section key={slot}>
          <h2 className="mb-1.5 text-sm font-semibold text-gray-700 dark:text-gray-200">{t.slots[slot]}</h2>
          <div className="flex flex-wrap gap-2">
            {OPTIONS[slot].map((o) => {
              const locked = o.minXp > xp;
              const selected = cfg[slot] === o.id;
              const isColor = o.label.startsWith('#');
              return (
                <button
                  key={o.id}
                  type="button"
                  disabled={locked}
                  onClick={() => pick(slot, o.id)}
                  title={locked ? t.unlockAt.replace('{n}', String(o.minXp)) : undefined}
                  aria-label={`${t.slots[slot]} ${o.id}`}
                  aria-pressed={selected}
                  className={`relative flex h-12 w-12 items-center justify-center rounded-xl border-2 text-xl transition ${
                    selected ? 'border-indigo-600 ring-2 ring-indigo-300' : 'border-gray-200 dark:border-gray-700'
                  } ${locked ? 'opacity-45' : 'hover:scale-105'}`}
                  style={isColor ? { background: o.label } : undefined}
                >
                  {!isColor && o.label}
                  {locked && (
                    <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded bg-gray-800 px-1 text-[9px] font-bold text-white">
                      🔒{o.minXp}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      ))}
      <div className="sticky bottom-20 z-10 flex items-center gap-3 rounded-2xl border border-gray-100 bg-white/95 p-2.5 pl-4 shadow-xl shadow-indigo-500/10 backdrop-blur dark:border-gray-800 dark:bg-gray-900/95">
        <div className="min-w-0 flex-1 text-sm" aria-live="polite">
          {status === 'saved' ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600">
              <Check className="h-4 w-4" /> {t.saved.replace(' ✓', '')}
            </span>
          ) : status === 'error' ? (
            <span className="font-medium text-rose-600">{t.error}</span>
          ) : status === 'saving' ? (
            <span className="text-gray-500">{t.saving}</span>
          ) : (
            <span className="text-gray-400">{t.yourXp.replace('{n}', String(xp))}</span>
          )}
        </div>
        <button
          onClick={save}
          disabled={status === 'saving'}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-7 py-3 font-semibold text-white shadow-md transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
        >
          <Save className="h-4 w-4" /> {t.save}
        </button>
      </div>
    </div>
  );
}
