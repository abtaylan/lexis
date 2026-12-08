// Herkese açık makale (Aralık 2026) — paylaşılan bağlantı: /a/<slug>. (app) grubunun DIŞINDA: giriş yönlendirmesi ve sol menü yok.
// Sunucu bileşeni Open Graph/Twitter meta etiketlerini üretir (WhatsApp/X önizlemesi); gövde PublicArticle (istemci) içinde.
import type { Metadata } from 'next';
import { PublicArticle } from './PublicArticle';

const API = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1`;

export async function generateMetadata({ params }: { params: Promise<{ week: string }> }): Promise<Metadata> {
  const { week } = await params;
  let title = 'Lexis — Haftalık Makale';
  try {
    const r = await fetch(`${API}/articles/public/${week}?level=A2&lang=en`, { next: { revalidate: 600 } });
    if (r.ok) { const d = await r.json(); if (d.title) title = `${d.title} — Lexis`; }
  } catch { /* varsayılan başlık */ }
  const description = 'Bu haftanın makalesini seviyene göre oku, kelimeleri kaydet, mini quizi çöz. A1’den C2’ye.';
  return {
    title, description,
    openGraph: { title, description, url: `https://lexiswords.com/a/${week}`, siteName: 'Lexis', type: 'article', images: [{ url: '/mascots/lexo-merhaba.png' }] },
    twitter: { card: 'summary', title, description, images: ['/mascots/lexo-merhaba.png'] },
  };
}

export default async function Page({ params }: { params: Promise<{ week: string }> }) {
  const { week } = await params;
  return <PublicArticle slug={week} />;
}
