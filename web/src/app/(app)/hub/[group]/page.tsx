'use client';

// app/(app)/hub/[group]/page.tsx — ana menü grubu GİRİŞ sayfası (12 Aralık 2026).
// Sol menüde grup başlığına (Öğren, Sınav Çalışmaları, Sosyal & Yarışma, Lexo & Lexa,
// İlerleme, Hesap) tıklayınca bu sayfa açılmaz; alt menüler açılır. Alt sayfada alttaki
// Geri'ye basınca BURASI gelir (bkz. lib/navParent.ts). Kelime Atölyesi'nin karşılığı
// ayrı: /word-lab. Kartlar sol menüdeki alt öğelerle aynı kaynaktan gelir (useNavGroups).
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { useNavGroups } from '@/components/layout/Sidebar';
import { WL_CARD } from '@/components/wordlab/WLPage';

export default function GroupHub() {
  const { group } = useParams<{ group: string }>();
  const { navGroups } = useNavGroups();
  const g = navGroups.find((x) => x.hub === `/hub/${group}`);
  if (!g) {
    // Bilinmeyen grup adı (id'ler sabit; yükleme sırasında da grup listesi hemen hazır).
    notFound();
  }
  const GroupIcon = g.icon;
  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-[#378ADD] dark:bg-blue-500/10">
          <GroupIcon className="h-6 w-6" />
        </span>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{g.label}</h1>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {g.items.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className={`${WL_CARD} flex items-center gap-3 p-4 transition-colors hover:border-[#378ADD]`}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#378ADD] dark:bg-blue-500/10">
              <Icon className="h-5 w-5" />
            </span>
            <span className="font-extrabold text-gray-900 dark:text-white">{label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
