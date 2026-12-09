'use client';

// app/(admin)/admin/subscribers/page.tsx — Abone (premium) kullanıcıları görüntüleme ve kontrol sayfası.
// Premium Kodları ve Takip Onayları sayfasının (admin/premium) yanında.
// Backend: GET /api/v1/premium-program/admin/subscribers (görüntüleme), POST .../{user_id}/revoke (üyeliği kaldır — tam yetkili admin).
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { premiumProgramApi, type AdminSubscriber, type AdminSubscribersResponse } from '@/lib/api';

const TIER_TR: Record<string, string> = { bronze: 'Bronz', silver: 'Gümüş', gold: 'Altın', '-': 'Belirsiz' };
const SOURCE_TR: Record<string, string> = {
  store: 'Mağaza aboneliği', institution_code: 'Kurum kodu', code: 'Kurum kodu',
  social: 'Sosyal medya', admin: 'Elle (admin)', gift: 'Hediye', '-': 'Belirsiz',
};
const STATE_TR: Record<string, { label: string; cls: string }> = {
  active: { label: 'Aktif', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' },
  expiring: { label: 'Yakında bitiyor', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' },
  expired: { label: 'Süresi dolmuş', cls: 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300' },
};
const STORE_TR: Record<string, string> = { android: 'Google Play', ios: 'App Store', web: 'Web' };

function fmtDate(v?: string | null): string {
  if (!v) return '—';
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' });
}
function daysLeft(v?: string | null): string {
  if (!v) return 'Süresiz';
  const diff = Math.ceil((new Date(v).getTime() - Date.now()) / 86_400_000);
  if (Number.isNaN(diff)) return '—';
  return diff >= 0 ? `${diff} gün kaldı` : `${-diff} gün önce bitti`;
}

export default function AdminSubscribersPage() {
  const [data, setData] = useState<AdminSubscribersResponse | null>(null);
  const [q, setQ] = useState('');
  const [tier, setTier] = useState('');
  const [source, setSource] = useState('');
  const [state, setState] = useState('active');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setMsg('');
    try {
      setData(await premiumProgramApi.adminSubscribers({ q, tier, source, state }));
    } catch {
      setMsg('Liste yüklenemedi (yetki?).');
    } finally { setLoading(false); }
  }, [q, tier, source, state]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const revoke = async (userId: string, name: string) => {
    if (!window.confirm(`${name} kullanıcısının premium üyeliği kaldırılsın mı?\n\nKurum kodu kaydı ve takip kanıtları da silinir (kod yeniden kullanılabilir).`)) return;
    setRevoking(userId); setMsg('');
    try {
      const r = await premiumProgramApi.adminRevokePremium(userId, true);
      setMsg(r.store_active
        ? 'Üyelik kaldırıldı. Not: mağaza aboneliği mağazada yenilenmeye devam eder; mağazadan iptal edilmeli.'
        : 'Üyelik kaldırıldı.');
      await load();
    } catch {
      setMsg('Üyelik kaldırılamadı (yetki?).');
    } finally { setRevoking(null); }
  };

  const box = 'rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-white dark:bg-slate-900';
  const inp = 'rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm';
  const s = data?.summary;
  const items: AdminSubscriber[] = data?.items ?? [];

  return (
    <div className="p-6 max-w-6xl space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Aboneler</h1>
        <Link href="/admin/premium" className="text-sm font-semibold text-indigo-600 underline">← Premium Kodları ve Takip Onayları</Link>
      </div>
      {msg && <p className="text-sm text-rose-600">{msg}</p>}

      {s && (
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { k: 'Aktif abone', v: s.active },
            { k: '14 gün içinde bitecek', v: s.expiring },
            { k: 'Süresi dolmuş', v: s.expired },
            { k: 'Toplam kayıt', v: s.total },
          ].map((c) => (
            <div key={c.k} className={box}>
              <p className="text-xs text-slate-500">{c.k}</p>
              <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{c.v}</p>
            </div>
          ))}
        </section>
      )}

      {s && (
        <section className="grid sm:grid-cols-2 gap-3">
          <div className={box}>
            <h2 className="font-semibold mb-2 text-sm">Seviyeye göre (aktif)</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {Object.keys(s.by_tier).length === 0 ? 'Henüz yok.' : Object.entries(s.by_tier).map(([k, v]) => `${TIER_TR[k] ?? k}: ${v}`).join(' · ')}
            </p>
          </div>
          <div className={box}>
            <h2 className="font-semibold mb-2 text-sm">Kaynağa göre (aktif)</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {Object.keys(s.by_source).length === 0 ? 'Henüz yok.' : Object.entries(s.by_source).map(([k, v]) => `${SOURCE_TR[k] ?? k}: ${v}`).join(' · ')}
            </p>
          </div>
        </section>
      )}

      <section className={box}>
        <div className="flex flex-wrap gap-2 items-end mb-4">
          <input className={`${inp} w-64`} placeholder="Ad, kullanıcı adı veya e-posta ara" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={inp} value={state} onChange={(e) => setState(e.target.value)}>
            <option value="active">Aktif</option>
            <option value="expiring">Yakında bitecek</option>
            <option value="expired">Süresi dolmuş</option>
            <option value="all">Hepsi</option>
          </select>
          <select className={inp} value={tier} onChange={(e) => setTier(e.target.value)}>
            <option value="">Tüm seviyeler</option>
            <option value="bronze">Bronz</option><option value="silver">Gümüş</option><option value="gold">Altın</option>
          </select>
          <select className={inp} value={source} onChange={(e) => setSource(e.target.value)}>
            <option value="">Tüm kaynaklar</option>
            <option value="store">Mağaza aboneliği</option>
            <option value="institution_code">Kurum kodu</option>
            <option value="admin">Elle (admin)</option>
          </select>
          <button onClick={load} className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold">Yenile</button>
        </div>

        {loading && <p className="text-sm text-slate-500">Yükleniyor…</p>}
        {!loading && items.length === 0 && <p className="text-sm text-slate-500">Bu filtreyle abone bulunamadı.</p>}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="py-1 pr-3">Kullanıcı</th><th className="pr-3">Seviye</th><th className="pr-3">Kaynak</th>
                <th className="pr-3">Bitiş</th><th className="pr-3">Durum</th><th />
              </tr>
            </thead>
            <tbody>
              {items.map((i) => {
                const st = STATE_TR[i.state];
                const isOpen = open === i.user_id;
                return (
                  <FragmentRow key={i.user_id}
                    row={(
                      <tr className="border-t border-slate-100 dark:border-slate-800">
                        <td className="py-2 pr-3">
                          <p className="font-medium">{i.display_name || i.username || i.user_id.slice(0, 8)}</p>
                          <p className="text-xs text-slate-500">{i.email || (i.username ? `@${i.username}` : '')}</p>
                        </td>
                        <td className="pr-3">{TIER_TR[i.tier ?? '-']}</td>
                        <td className="pr-3">
                          {SOURCE_TR[i.source ?? '-'] ?? i.source}
                          {i.subscription?.store ? <span className="text-xs text-slate-500"> · {STORE_TR[i.subscription.store] ?? i.subscription.store}</span> : null}
                          {i.redemption?.org_name ? <span className="text-xs text-slate-500"> · {i.redemption.org_name}</span> : null}
                        </td>
                        <td className="pr-3">{fmtDate(i.premium_until)}<span className="block text-xs text-slate-500">{daysLeft(i.premium_until)}</span></td>
                        <td className="pr-3"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${st.cls}`}>{st.label}</span></td>
                        <td><button onClick={() => setOpen(isOpen ? null : i.user_id)} className="underline text-indigo-600">{isOpen ? 'Gizle' : 'Detay'}</button></td>
                      </tr>
                    )}
                    detail={isOpen ? (
                      <tr className="bg-slate-50 dark:bg-slate-800/40">
                        <td colSpan={6} className="p-3 text-xs space-y-1">
                          <p><b>Kullanıcı ID:</b> <span className="font-mono">{i.user_id}</span> · <b>Kayıt:</b> {fmtDate(i.created_at)}</p>
                          {i.subscription ? (
                            <p>
                              <b>Mağaza aboneliği:</b> {STORE_TR[i.subscription.store ?? ''] ?? i.subscription.store ?? '—'} · plan: {i.subscription.plan_code ?? '—'}
                              {i.subscription.product_id ? ` (${i.subscription.product_id})` : ''} · durum: {i.subscription.status ?? '—'}
                              {' '}· dönem sonu: {fmtDate(i.subscription.current_period_end)}
                              {i.subscription.cancelled_at ? ` · iptal: ${fmtDate(i.subscription.cancelled_at)}` : ''}
                              {i.subscription_count > 1 ? ` · toplam ${i.subscription_count} abonelik kaydı` : ''}
                            </p>
                          ) : <p><b>Mağaza aboneliği:</b> yok</p>}
                          {i.redemption ? (
                            <p>
                              <b>Kurum kodu:</b> <span className="font-mono">{i.redemption.code ?? '—'}</span> · {i.redemption.org_name ?? '—'} · durum: {i.redemption.status}
                              {' '}· kullanım: {fmtDate(i.redemption.redeemed_at)} · açılış: {fmtDate(i.redemption.activated_at)}
                            </p>
                          ) : <p><b>Kurum kodu:</b> yok</p>}
                          <div className="pt-2">
                            <button
                              onClick={() => revoke(i.user_id, i.display_name || i.username || i.email || i.user_id.slice(0, 8))}
                              disabled={revoking === i.user_id}
                              className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold disabled:opacity-60"
                            >
                              {revoking === i.user_id ? 'Kaldırılıyor…' : 'Üyeliği kaldır'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : null}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500 mt-3">Kod üretimi ve takip kanıtı onayı için “Premium Kodları” sayfasını kullan. En fazla 500 kayıt gösterilir.</p>
      </section>
    </div>
  );
}

// <tbody> içinde ana satır + detay satırını anahtarlı bir grup olarak döndürür.
function FragmentRow({ row, detail }: { row: React.ReactNode; detail: React.ReactNode }) {
  return (<>{row}{detail}</>);
}
