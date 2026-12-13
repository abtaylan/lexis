'use client';

// components/kids/KidBackBar.tsx — çocuk modu Geri çubuğu: sayfanın ALTINDA, tam genişlik, turuncu; menü hiyerarşisinde BİR ÜST sayfaya gider
// (geçmişe değil). Sayfa üstüne ayrı "← Geri" bağlantısı konmaz (standart).
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export function KidBackBar({ href, label }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      aria-label={label ?? 'Back'}
      className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-[#C85F1F] bg-[#FF8A3D] py-4 text-base font-extrabold text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D] active:translate-y-0.5"
    >
      <ArrowLeft size={20} aria-hidden="true" />
      {label}
    </Link>
  );
}
