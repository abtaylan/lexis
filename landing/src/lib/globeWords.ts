// globeWords.ts — landing "kelime küresi" verisi (12 Aralık 2026): aynı kavramın 13 dildeki karşılığı.
// Sıra LANGS ile aynı: tr, en, ar, ru, de, fr, es, it, ja, pt, nl, ko, zh.
import type { Locale } from './i18n';

export const GLOBE_LANGS: { code: Locale; name: string; color: string }[] = [
  { code: 'tr', name: 'Türkçe', color: '#FF8A7A' },
  { code: 'en', name: 'English', color: '#6D8CFF' },
  { code: 'ar', name: 'العربية', color: '#5DCAA5' },
  { code: 'ru', name: 'Русский', color: '#8F7BFF' },
  { code: 'de', name: 'Deutsch', color: '#FFC83D' },
  { code: 'fr', name: 'Français', color: '#6D8CFF' },
  { code: 'es', name: 'Español', color: '#FF8A3D' },
  { code: 'it', name: 'Italiano', color: '#5DCAA5' },
  { code: 'ja', name: '日本語', color: '#FF8A7A' },
  { code: 'pt', name: 'Português', color: '#8F7BFF' },
  { code: 'nl', name: 'Nederlands', color: '#FFC83D' },
  { code: 'ko', name: '한국어', color: '#6D8CFF' },
  { code: 'zh', name: '中文', color: '#5DCAA5' },
];

export const GLOBE_WORDS: string[][] = [
  ['Merhaba', 'Hello', 'مرحبا', 'Привет', 'Hallo', 'Bonjour', 'Hola', 'Ciao', 'こんにちは', 'Olá', 'Hallo', '안녕하세요', '你好'],
  ['Teşekkürler', 'Thank you', 'شكرا', 'Спасибо', 'Danke', 'Merci', 'Gracias', 'Grazie', 'ありがとう', 'Obrigado', 'Dank je', '감사합니다', '谢谢'],
  ['Arkadaş', 'Friend', 'صديق', 'Друг', 'Freund', 'Ami', 'Amigo', 'Amico', '友達', 'Amigo', 'Vriend', '친구', '朋友'],
  ['Su', 'Water', 'ماء', 'Вода', 'Wasser', 'Eau', 'Agua', 'Acqua', '水', 'Água', 'Water', '물', '水'],
  ['Kitap', 'Book', 'كتاب', 'Книга', 'Buch', 'Livre', 'Libro', 'Libro', '本', 'Livro', 'Boek', '책', '书'],
  ['Güneş', 'Sun', 'شمس', 'Солнце', 'Sonne', 'Soleil', 'Sol', 'Sole', '太陽', 'Sol', 'Zon', '태양', '太阳'],
  ['Ev', 'Home', 'بيت', 'Дом', 'Zuhause', 'Maison', 'Casa', 'Casa', '家', 'Casa', 'Thuis', '집', '家'],
  ['Sevgi', 'Love', 'حب', 'Любовь', 'Liebe', 'Amour', 'Amor', 'Amore', '愛', 'Amor', 'Liefde', '사랑', '爱'],
  ['Okul', 'School', 'مدرسة', 'Школа', 'Schule', 'École', 'Escuela', 'Scuola', '学校', 'Escola', 'School', '학교', '学校'],
  ['Müzik', 'Music', 'موسيقى', 'Музыка', 'Musik', 'Musique', 'Música', 'Musica', '音楽', 'Música', 'Muziek', '음악', '音乐'],
  ['Yolculuk', 'Journey', 'رحلة', 'Путешествие', 'Reise', 'Voyage', 'Viaje', 'Viaggio', '旅', 'Viagem', 'Reis', '여행', '旅行'],
  ['Aile', 'Family', 'عائلة', 'Семья', 'Familie', 'Famille', 'Familia', 'Famiglia', '家族', 'Família', 'Familie', '가족', '家庭'],
];
