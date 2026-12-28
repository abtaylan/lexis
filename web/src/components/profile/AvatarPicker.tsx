'use client';

// Profil şeridindeki yuvarlak: resim varsa gösterir, tıklayınca yeni resim seçtirir.
import { useRef, useState } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useLocale } from '@/lib/i18n';
import { getErrorMessage } from '@/lib/errors';
import { avatarT } from '@/lib/avatarStrings';

export function AvatarPicker({ url, initial, onChange }: { url?: string | null; initial: string; onChange: (url: string | null) => void }) {
  const { locale } = useLocale();
  const s = avatarT(locale);
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (action: () => Promise<string | null>) => {
    setBusy(true);
    setError('');
    try {
      onChange(await action());
    } catch (err) {
      setError(getErrorMessage(err, s.fail));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="shrink-0 flex flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        aria-label={url ? s.change : s.add}
        title={url ? s.change : s.add}
        className="relative w-16 h-16 md:w-20 md:h-20 rounded-full bg-white/20 ring-4 ring-white/40 flex items-center justify-center text-3xl md:text-4xl font-extrabold"
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- Supabase'deki küçük, sabit boyutlu görsel
          <img src={url} alt="" className="w-full h-full rounded-full object-cover" />
        ) : (
          initial
        )}
        <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-white text-[#378ADD] shadow flex items-center justify-center">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
        </span>
      </button>
      {url && (
        <button
          type="button"
          disabled={busy}
          onClick={() => run(async () => { await authApi.removeAvatar(); return null; })}
          className="text-[11px] font-semibold text-white/80 hover:text-white underline"
        >
          {s.remove}
        </button>
      )}
      {error && <p className="max-w-[140px] text-center text-[11px] font-semibold text-white">{error}</p>}
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) run(() => authApi.uploadAvatar(file));
        }}
      />
    </div>
  );
}
