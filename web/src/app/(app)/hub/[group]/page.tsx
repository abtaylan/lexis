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
import { useLocale } from '@/lib/i18n';

// Sınavlar grubu kartlarının kısa açıklamaları (tr/en; diğer dillerde açıklama gösterilmez).
const DESC: Record<string, { tr: string; en: string }> = {
  '/live-exams': { tr: 'Herkesle aynı anda, sabit saatte sınav', en: 'Sit the exam with everyone at the same time' },
  '/mock/yds': { tr: '25 deneme · 80 soru · 180 dk', en: '25 mocks · 80 questions · 180 min' },
  '/mock/yokdil': { tr: 'Fen, Sağlık, Sosyal alanları', en: 'Natural, Health, Social fields' },
  '/exams': { tr: 'IELTS, TOEFL ve diğer sınavlar', en: 'IELTS, TOEFL and other exams' },
  '/exam-results': { tr: 'Grafikler, sıralama ve gelişimin', en: 'Charts, ranking and your progress' },
};

export default function GroupHub() {
  const { group } = useParams<{ group: string }>();
  const { navGroups } = useNavGroups();
  const { locale } = useLocale();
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
          <Link key={href} href={href} target={href.startsWith('http') ? '_blank' : undefined} className={`${WL_CARD} flex items-center gap-3 p-4 transition-colors hover:border-[#378ADD]`}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#378ADD] dark:bg-blue-500/10">
              <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block font-extrabold text-gray-900 dark:text-white">{label}</span>
              {(locale === 'tr' || locale === 'en') && DESC[href] && <span className="block text-xs text-gray-400">{DESC[href][locale]}</span>}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
