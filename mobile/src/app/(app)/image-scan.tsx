// src/app/(app)/image-scan.tsx — "Görsel Tara" şimdilik KAPALI ("Yakında").
// Karar (12 Aralık 2026, Behçet): Anthropic token harcadığı için gelirler artana kadar Gold dahil herkese kapalı.
// Eski ekran src/components/ImageScanFull.tsx içinde duruyor. AÇMAK İÇİN: IMAGE_SCAN_ENABLED = true
// (+ backend ortam değişkeni IMAGE_SCAN_ENABLED=true). Geri butonu standardı: BackBar (altta, mavi).
import React from 'react';
import { Text, View } from 'react-native';
import { useLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { radius, spacing } from '@/constants/theme';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { BackBar } from '@/components/lexo/BackBar';
import { LexoLexaMascot } from '@/components/LexoLexaMascot';
import ImageScanFull from '@/components/ImageScanFull';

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

export default function ImageScanScreen() {
  const { locale } = useLocale();
  const c = useThemeColors();
  if (IMAGE_SCAN_ENABLED) return <ImageScanFull />;
  return (
    <ScreenContainer>
      <View style={{ alignItems: 'center', marginTop: spacing.xl, gap: spacing.sm }}>
        <LexoLexaMascot who="lexo" pose="merhaba" size={90} />
        <Text style={{ color: c.text, fontSize: 20, fontWeight: '800' }}>{TITLE[locale] ?? TITLE.en}</Text>
        <View style={{ backgroundColor: c.warningSoft as string, borderRadius: radius.lg, paddingHorizontal: 12, paddingVertical: 4 }}>
          <Text style={{ color: c.warning as string, fontWeight: '800', fontSize: 12 }}>{SOON[locale] ?? SOON.en}</Text>
        </View>
        <Text style={{ color: c.textMuted, textAlign: 'center' }}>{DESC[locale] ?? DESC.en}</Text>
      </View>
      <BackBar fallback="/(app)/dashboard" />
    </ScreenContainer>
  );
}
