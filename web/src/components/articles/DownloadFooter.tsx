// components/articles/DownloadFooter.tsx — makale sonu: site adresi + uygulama indirme QR kodu (/indir sayfasına gider).
import { DOWNLOAD_URL, QR_N, QR_PATH } from '@/lib/qr';
import { ARTICLES_SITE } from '@/lib/weeklyArticle';

export function DownloadFooter() {
  return (
    <div className="flex flex-wrap items-center gap-5 rounded-2xl bg-[#0F1F4D] p-5 text-white">
      <a href={DOWNLOAD_URL} className="shrink-0 rounded-xl bg-white p-2" aria-label="Uygulamayı indir (QR kod)">
        <svg width="92" height="92" viewBox={`0 0 ${QR_N} ${QR_N}`} shapeRendering="crispEdges" role="img"><rect width={QR_N} height={QR_N} fill="#fff" /><path d={QR_PATH} fill="#0F172A" /></svg>
      </a>
      <div className="flex-1 min-w-[220px]">
        <div className="text-lg font-extrabold">Lexis</div>
        <p className="text-sm text-indigo-200">Her hafta seviyene göre yeni makale. Kelimelerini öğren, Lexo &amp; Lexa ile ilerle.</p>
        <a href={`https://${ARTICLES_SITE}`} className="mt-1 inline-block font-extrabold text-amber-300">{ARTICLES_SITE}</a>
      </div>
      <p className="max-w-[210px] text-xs text-indigo-200">QR kodu okut: App Store veya Google Play indirme sayfası açılır.</p>
    </div>
  );
}
