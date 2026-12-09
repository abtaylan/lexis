'use client';

// app/(admin)/admin/premium/page.tsx — Premium kurum kodları + sosyal medya takip kanıtı onay kuyruğu.
// Backend: /api/v1/premium-program/admin/* (get_current_admin_full).
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { premiumProgramApi } from '@/lib/api';

const TIER_TR: Record<string, string> = { bronze: 'Bronz', silver: 'Gümüş', gold: 'Altın' };
type Codes = Awaited<ReturnType<typeof premiumProgramApi.adminListCodes>>['items'];
type Claims = Awaited<ReturnType<typeof premiumProgramApi.adminListClaims>>['items'];

export default function AdminPremiumPage() {
  const [codes, setCodes] = useState<Codes>([]);
  const [claims, setClaims] = useState<Claims>([]);
  const [org, setOrg] = useState('');
  const [tier, setTier] = useState('silver');
  const [count, setCount] = useState(1);
  const [maxUses, setMaxUses] = useState(100);
  const [requireSocial, setRequireSocial] = useState(false);
  const [made, setMade] = useState<string[]>([]);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    try {
      const [c, cl] = await Promise.all([premiumProgramApi.adminListCodes(), premiumProgramApi.adminListClaims('pending')]);
      setCodes(c.items); setClaims(cl.items);
    } catch { setMsg('Liste yüklenemedi (yetki?).'); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const create = async () => {
    setMsg('');
    try {
      const r = await premiumProgramApi.adminCreateCodes({ org_name: org.trim(), tier, count, max_uses: maxUses, require_social: requireSocial });
      setMade(r.codes); await load();
    } catch { setMsg('Kod üretilemedi.'); }
  };
  const review = async (id: string, approve: boolean) => {
    const note = approve ? undefined : (window.prompt('Red nedeni (kullanıcıya gösterilir):') || 'Kanıt yetersiz');
    try { const r = await premiumProgramApi.adminReview(id, approve, note); setMsg(r.premium_activated ? 'Onaylandı, premium açıldı.' : approve ? 'Onaylandı.' : 'Reddedildi.'); await load(); }
    catch { setMsg('İşlem başarısız.'); }
  };

  const box = 'rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-white dark:bg-slate-900';
  const inp = 'rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm';
  return (
    <div className="p-6 max-w-5xl space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Premium Kodları ve Takip Onayları</h1>
        <Link href="/admin/subscribers" className="text-sm font-semibold text-indigo-600 underline">Aboneleri gör →</Link>
      </div>
      {msg && <p className="text-sm text-indigo-600">{msg}</p>}

      <section className={box}>
        <h2 className="font-semibold mb-3">Yeni kurum kodu üret</h2>
        <div className="flex flex-wrap gap-2 items-end">
          <input className={inp} placeholder="Kurum adı" value={org} onChange={(e) => setOrg(e.target.value)} />
          <select className={inp} value={tier} onChange={(e) => setTier(e.target.value)}>
            <option value="bronze">Bronz</option><option value="silver">Gümüş</option><option value="gold">Altın</option>
          </select>
          <label className="text-xs">Kod sayısı<input type="number" min={1} max={500} className={`${inp} block w-24`} value={count} onChange={(e) => setCount(+e.target.value)} /></label>
          <label className="text-xs">Kod başı kullanım<input type="number" min={1} className={`${inp} block w-28`} value={maxUses} onChange={(e) => setMaxUses(+e.target.value)} /></label>
          <label className="text-sm flex items-center gap-1"><input type="checkbox" checked={requireSocial} onChange={(e) => setRequireSocial(e.target.checked)} />Takip şartı</label>
          <button onClick={create} disabled={org.trim().length < 2} className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold disabled:opacity-50">Üret</button>
        </div>
        <p className="text-xs text-slate-500 mt-2">Süre 365 gün (yıllık). Takip şartı açıksa premium, YouTube + Instagram kanıtı onaylanınca açılır.</p>
        {made.length > 0 && <pre className="mt-3 p-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm select-all whitespace-pre-wrap">{made.join('\n')}</pre>}
      </section>

      <section className={box}>
        <h2 className="font-semibold mb-3">Bekleyen takip kanıtları ({claims.length})</h2>
        {claims.length === 0 && <p className="text-sm text-slate-500">Bekleyen yok.</p>}
        <div className="grid sm:grid-cols-2 gap-3">
          {claims.map((c) => (
            <div key={c.id} className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 text-sm">
              <p className="font-medium">{c.platform === 'youtube' ? 'YouTube' : 'Instagram'} · @{c.handle} <span className="text-slate-500">({c.user?.username ?? c.user_id.slice(0, 6)})</span></p>
              {c.proof_url && <a href={c.proof_url} target="_blank" rel="noopener noreferrer"><img src={c.proof_url} alt="kanıt" className="mt-2 max-h-64 rounded-lg border" /></a>}
              <div className="mt-2 flex gap-2">
                <button onClick={() => review(c.id, true)} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white">Onayla</button>
                <button onClick={() => review(c.id, false)} className="px-3 py-1.5 rounded-lg bg-rose-600 text-white">Reddet</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={box}>
        <h2 className="font-semibold mb-3">Kodlar ({codes.length})</h2>
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead><tr className="text-left text-slate-500"><th className="py-1 pr-3">Kod</th><th className="pr-3">Kurum</th><th className="pr-3">Seviye</th><th className="pr-3">Kullanım</th><th className="pr-3">Takip</th><th>Durum</th></tr></thead>
          <tbody>{codes.map((c) => (
            <tr key={c.id} className="border-t border-slate-100 dark:border-slate-800">
              <td className="py-1 pr-3 font-mono">{c.code}</td><td className="pr-3">{c.org_name}</td><td className="pr-3">{TIER_TR[c.tier]}</td>
              <td className="pr-3">{c.used_count}/{c.max_uses}</td><td className="pr-3">{c.require_social ? 'Evet' : 'Hayır'}</td>
              <td><button onClick={async () => { await premiumProgramApi.adminSetActive(c.id, !c.active); load(); }} className="underline">{c.active ? 'Aktif (kapat)' : 'Kapalı (aç)'}</button></td>
            </tr>))}</tbody>
        </table></div>
      </section>
    </div>
  );
}
