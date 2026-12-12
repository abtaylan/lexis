'use client';

// app/(app)/image-scan/page.tsx — "Görsel Tara" şimdilik KAPALI ("Yakında").
// Karar (12 Aralık 2026, Behçet): özellik Anthropic token harcadığı için, uygulama
// gelirleri artana kadar Gold dahil herkese kapalı. Eski ekran bozulmadan
// components/image-scan/ImageScanFull.tsx içinde duruyor.
// AÇMAK İÇİN: IMAGE_SCAN_ENABLED = true yap + backend ortam değişkeni IMAGE_SCAN_ENABLED=true.
import { Mascot } from '@/components/Mascot';
import { useLocale } from '@/lib/i18n';
import ImageScanFull from '@/components/image-scan/ImageScanFull';

const IMAGE_SCAN_ENABLED = false;

const SOON: Record<string, string> = {
  tr: 'Yakında',
  en: 'Coming soon',
  es: 'Próximamente',
  fr: 'Bientôt disponible',
  de: 'Demnächst',
  it: 'Prossimamente',
  pt: 'Em breve',
  nl: 'Binnenkort',
  ru: 'Скоро',
  ja: '近日公開',
  ko: '곧 출시',
  zh: '即将推出',
  ar: 'قريبًا',
};
const TITLE: Record<string, string> = {
  tr: 'Görsel Tara',
  en: 'Scan Image',
  es: 'Escanear imagen',
  fr: 'Scanner une image',
  de: 'Bild scannen',
  it: 'Scansiona immagine',
  pt: 'Digitalizar imagem',
  nl: 'Afbeelding scannen',
  ru: 'Сканирование изображения',
  ja: '画像スキャン',
  ko: '이미지 스캔',
  zh: '图片扫描',
  ar: 'مسح الصور',
};
const DESC: Record<string, string> = {
  tr: 'Fotoğraftaki metni okuyup çevirecek ve kelimeleri çıkaracak. Çok yakında burada!',
  en: 'It will read the text in a photo, translate it and pull out the words. Coming very soon!',
  es: 'Leerá el texto de una foto, lo traducirá y extraerá las palabras. ¡Muy pronto!',
  fr: "Il lira le texte d'une photo, le traduira et en extraira les mots. Très bientôt !",
  de: 'Liest den Text auf einem Foto, übersetzt ihn und zieht die Wörter heraus. Bald verfügbar!',
  it: 'Leggerà il testo in una foto, lo tradurrà ed estrarrà le parole. Molto presto!',
  pt: 'Vai ler o texto de uma foto, traduzi-lo e extrair as palavras. Em breve!',
  nl: 'Leest de tekst op een foto, vertaalt hem en haalt de woorden eruit. Binnenkort!',
  ru: 'Прочитает текст на фото, переведёт его и выделит слова. Совсем скоро!',
  ja: '写真の文字を読み取り、翻訳して単語を抜き出します。もうすぐ登場！',
  ko: '사진 속 글자를 읽고 번역하고 단어를 추려냅니다. 곧 만나요!',
  zh: '将识别照片中的文字、翻译并提取单词。敬请期待！',
  ar: 'سيقرأ النص في الصورة ويترجمه ويستخرج الكلمات. قريبًا جدًا!',
};

export default function ImageScanPage() {
  const { locale } = useLocale();
  if (IMAGE_SCAN_ENABLED) return <ImageScanFull />;
  return (
    <div className="max-w-xl mx-auto p-8 text-center">
      <Mascot who="lexo" pose="merhaba" size={90} className="mx-auto" />
      <h1 className="text-xl font-bold mt-3 text-slate-900 dark:text-white">{TITLE[locale] ?? TITLE.en}</h1>
      <span className="inline-block mt-2 rounded-full bg-amber-100 text-amber-700 px-3 py-1 text-xs font-extrabold">{SOON[locale] ?? SOON.en}</span>
      <p className="text-sm text-slate-500 mt-3">{DESC[locale] ?? DESC.en}</p>
    </div>
  );
}
