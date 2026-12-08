'use client';

import { useCallback, useEffect, useState } from 'react';
import { Crown, Gift, Upload } from 'lucide-react';
import { Card } from '@/components/ui';
import { premiumProgramApi, type PremiumProgramStatus } from '@/lib/api';

const TIER_TR: Record<string, string> = { bronze: 'Bronz', silver: 'Gümüş', gold: 'Altın' };
const FEATURE_TR: Record<string, string> = {
  quiz_rounds: 'Quiz ve oyun turu', telaffuz: 'Telaffuz', exam_questions: 'Sınav sorusu', duels: 'Düello',
};
const PLATFORM = { youtube: { label: 'YouTube', hint: 'Lexis kanalına abone ol' }, instagram: { label: 'Instagram', hint: 'Lexis hesabını takip et' } } as const;
const CLAIM_TR: Record<string, string> = { pending: 'İnceleniyor', verified: 'Doğrulandı', rejected: 'Reddedildi' };

export function PremiumProgramSection() {
  const [st, setSt] = useState<PremiumProgramStatus | null>(null);
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [handles, setHandles] = useState<Record<string, string>>({});

  const load = useCallback(async () => { try { setSt(await premiumProgramApi.me()); } catch { /* sessiz */ } }, []);
  useEffect(() => { load(); }, [load]);

  const redeem = async () => {
    setBusy(true); setMsg('');
    try {
      const r = await premiumProgramApi.redeem(code.trim());
      setMsg(r.require_social ? `${r.org_name} kodu kabul edildi. Premium'un açılması için aşağıdaki iki hesabı takip ettiğini doğrulaman gerekiyor.` : `Kod kabul edildi: ${TIER_TR[r.tier]} üyelik açıldı.`);
      setCode(''); await load();
    } catch (e: unknown) {
      const d = (e as { response?: { data?: { detail?: string } } }).response?.data?.detail;
      setMsg(typeof d === 'string' ? d : 'Kod kullanılamadı.');
    } finally { setBusy(false); }
  };

  const upload = async (platform: 'youtube' | 'instagram', file?: File | null) => {
    const handle = (handles[platform] || '').trim();
    if (!handle || !file) { setMsg('Kullanıcı adını yaz ve bir ekran görüntüsü seç.'); return; }
    setBusy(true); setMsg('');
    try { await premiumProgramApi.submitClaim(platform, handle, file); setMsg('Kanıtın gönderildi, inceleniyor.'); await load(); }
    catch (e: unknown) {
      const d = (e as { response?: { data?: { detail?: string } } }).response?.data?.detail;
      setMsg(typeof d === 'string' ? d : 'Gönderilemedi.');
    } finally { setBusy(false); }
  };

  if (!st) return null;
  const quotas = Object.entries(st.features).filter(([k, v]) => FEATURE_TR[k] && v.limit !== undefined);
  const red = st.redemption;

  return (
    <div className="space-y-4 mt-6">
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-3">
          <Crown className="w-5 h-5 text-amber-500" />
          <p className="font-semibold text-slate-800 dark:text-slate-100">Üyelik durumun: {st.tier ? `${TIER_TR[st.tier]}${st.until ? ` (${new Date(st.until).toLocaleDateString('tr-TR')} tarihine kadar)` : ''}` : 'Ücretsiz'}</p>
        </div>
        <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1">
          {quotas.map(([k, v]) => (
            <li key={k}>{FEATURE_TR[k]}: {v.limit == null ? 'Sınırsız' : `${v.used ?? 0}/${v.limit} (${v.period === 'week' ? 'haftalık' : 'günlük'})`}</li>
          ))}
        </ul>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-3"><Gift className="w-5 h-5 text-indigo-500" /><p className="font-semibold text-slate-800 dark:text-slate-100">Kurum kodun var mı?</p></div>
        {!red && (
          <div className="flex gap-2">
            <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Örn. S-1A2B3C-4D5E" className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm" />
            <button disabled={busy || code.trim().length < 4} onClick={redeem} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold disabled:opacity-50">Kodu Kullan</button>
          </div>
        )}
        {red && (
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-3">
            {red.org_name} — {TIER_TR[red.tier]} üyelik{red.status === 'active' ? ' (aktif)' : ' — takip doğrulaması bekleniyor'}
          </p>
        )}
        {red && red.status === 'pending_social' && (
          <div className="space-y-3">
            {(['youtube', 'instagram'] as const).map((p) => {
              const c = st.claims[p];
              return (
                <div key={p} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{PLATFORM[p].label}: {PLATFORM[p].hint} {c && <span className="ml-1 text-xs text-slate-500">· {CLAIM_TR[c.status]}</span>}</p>
                  {c?.note && <p className="text-xs text-rose-500 mt-1">{c.note}</p>}
                  {(!c || c.status !== 'verified') && (
                    <div className="mt-2 flex flex-col sm:flex-row gap-2">
                      <input value={handles[p] || ''} onChange={(e) => setHandles((h) => ({ ...h, [p]: e.target.value }))} placeholder={`${PLATFORM[p].label} kullanıcı adın`} className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm" />
                      <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm cursor-pointer">
                        <Upload className="w-4 h-4" /> Ekran görüntüsü yükle
                        <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={busy} onChange={(e) => upload(p, e.target.files?.[0])} />
                      </label>
                    </div>
                  )}
                </div>
              );
            })}
            <p className="text-xs text-slate-500">Ekran görüntüsünde hesabımızı takip ettiğin (Takip Ediliyor / Abone Olundu) ve kullanıcı adının göründüğü ekran olmalı. İncelemeden sonra üyeliğin açılır.</p>
          </div>
        )}
        {msg && <p className="mt-3 text-sm text-indigo-600 dark:text-indigo-400">{msg}</p>}
      </Card>
    </div>
  );
}
