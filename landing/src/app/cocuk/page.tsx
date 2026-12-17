import type { Metadata } from 'next';
import { KidsLanding } from '@/components/KidsLanding';

export const metadata: Metadata = {
  title: { absolute: 'Lexis Çocuk — Lexo ve Lexa ile kelime öğren' },
  description:
    'Çizgi film izleyerek, saklı kelimeleri bularak ve oyun oynayarak 13 dilde kelime öğrenin. Reklamsız, sosyal özelliksiz ve ebeveyn PIN\'li çocuk modu. 9 yaş ve üzeri için tasarlandı.',
  alternates: { canonical: '/cocuk' },
  icons: { icon: [{ url: '/kids/icon-32.png', sizes: '32x32', type: 'image/png' }, { url: '/kids/icon-192.png', sizes: '192x192', type: 'image/png' }], apple: '/kids/icon-180.png' },
};

export default function KidsPage() {
  return <KidsLanding />;
}
