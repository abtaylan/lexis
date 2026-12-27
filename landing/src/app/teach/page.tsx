import type { Metadata } from 'next';
import { TeachLanding } from '@/components/TeachLanding';

export const metadata: Metadata = {
  title: 'Lexis Teach — Öğretmenler ve kurumlar için',
  description: 'Sınıf kurun, ödev verin, ders ve çalışma programı hazırlayın, sınıf raporunu görün. Dershane, okul, kurs ve öğretmenler için.',
  alternates: { canonical: '/teach' },
};

export default function TeachPage() {
  return <TeachLanding />;
}
