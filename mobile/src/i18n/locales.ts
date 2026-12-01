export type Locale = 'tr' | 'en' | 'ar' | 'ru' | 'de' | 'fr' | 'es' | 'it' | 'ja' | 'pt' | 'nl';

// 29 Kasım 2026 — Felemenkçe (nl) arayüz dili. `Locale` (tam çevrilmiş 10 dil)
// bilinçli olarak değiştirilmedi: ekran-bazlı sözlükler (gameStrings,
// examStrings, ...) `Record<Locale, …>` ile tutuluyor ve hepsine nl eklenene
// kadar tip/çalışma zamanı hatası çıkarırdı. Bu yüzden:
//   - `uiLocale` : kullanıcının seçtiği arayüz dili (nl dahil) — merkezi sözlük
//                  (`t`), mobil ekler (`mt`) ve seçiciler bunu kullanır.
//   - `locale`   : ekran-bazlı sözlükleri indekslemekte kullanılan "etkin" dil;
//                  nl için İngilizceye düşer.
export type UiLocale = Locale | 'ko' | 'zh';

export const RTL_LOCALES: Locale[] = ['ar'];

export const LOCALE_META: { code: UiLocale; label: string; flag: string }[] = [
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'it', label: 'Italiano', flag: '🇮🇹' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' },
  { code: 'pt', label: 'Português', flag: '🇵🇹' },
  { code: 'nl', label: 'Nederlands', flag: '🇳🇱' },
  { code: 'ko', label: '한국어', flag: '🇰🇷' },
  { code: 'zh', label: '中文', flag: '🇨🇳' },
];
