// Uygulamanın (web/) barındırıldığı adres. Vercel env var tanımlıysa onu, değilse
// gerçek production adresini kullanır (21 Ağustos 2026'da lexis-web olarak deploy edildi).
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://lexis-web.vercel.app';

// Bu landing sitesinin kendi adresi (SEO metadata'sı — Open Graph, JSON-LD,
// sitemap.xml, robots.txt — için tek kaynak, 4 Eylül 2026). Özel alan adı
// lexiswords.com satın alınıp Vercel'e bağlandı (doğrulandı: site şu an
// bu adresten yayında); Vercel'de env değişkeni tanımlıysa onu, tanımlı
// değilse bu gerçek marka adresini kullanır.
// 17 Aralık 2026: Vercel'de lexiswords.com (apex) 308 ile www.lexiswords.com'a yönleniyor;
// yani sitenin gerçek (kanonik) adresi www'dur. canonical / sitemap / OG / JSON-LD hep
// bu adresi göstermeli, aksi halde Google "yönlendirilen sayfa" uyarısı verir.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.lexiswords.com';

export const LOGIN_URL = `${APP_URL}/login`;
export const REGISTER_URL = `${APP_URL}/register`;
// Lexis Teach: öğretmen girişi özel alan adından (27 Aralık 2026).
export const TEACHER_LOGIN_URL = 'https://app.lexiswords.com/teach/login';

// Mobil uygulama mağaza adresleri (web/ tarafındaki premium sayfasıyla aynı; uygulama
// App Store ve Google Play'de yayında — 2 Aralık 2026'da landing'deki "geliştirme
// aşamasında" ifadesi bu yüzden kaldırıldı).
export const APP_STORE_URL = process.env.NEXT_PUBLIC_APP_STORE_URL || 'https://apps.apple.com/app/id6806612758';
export const PLAY_STORE_URL = process.env.NEXT_PUBLIC_PLAY_STORE_URL || 'https://play.google.com/store/apps/details?id=app.lexis.mobile';

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'lexisappinfo@gmail.com';

export interface SocialLink {
  key: 'youtube' | 'instagram' | 'x' | 'telegram' | 'slack' | 'linkedin' | 'facebook' | 'tiktok' | 'whatsapp' | 'threads' | 'pinterest';
  label: string;
  href: string | null; // null => hesap henüz açılmadı, "yakında" olarak gösterilir
}

// Tüm sosyal medya hesapları hazır (21 Ağustos 2026; 14 Eylül 2026'da Facebook/
// TikTok/WhatsApp Kanalı/Threads/Pinterest eklendi + YouTube/LinkedIn/Slack
// adresleri düzeltildi — eskiden yanlış/eski adreslere işaret ediyorlardı).
// env değişkeni tanımlıysa onu, tanımlı değilse burada sabitlenen gerçek
// adresi kullanır.
// NOT (14 Eylül 2026): Slack linki lexisappinfo workspace'inin DAVET linki —
// 14 Ekim 2026'da sona eriyor, o tarihte Slack admin panelinden yeni bir
// davet linki alınıp buraya (veya NEXT_PUBLIC_SLACK_URL env değişkenine)
// güncellenmesi gerekiyor.
export const SOCIAL_LINKS: SocialLink[] = [
  { key: 'telegram', label: 'Telegram', href: process.env.NEXT_PUBLIC_TELEGRAM_URL || 'https://t.me/lexis_words' },
  { key: 'slack', label: 'Slack', href: process.env.NEXT_PUBLIC_SLACK_URL || 'https://join.slack.com/t/lexisappinfo/shared_invite/zt-49wjqh3ec-4D2Xn5X04h9xDm7OQ_duVw' },
  { key: 'youtube', label: 'YouTube', href: process.env.NEXT_PUBLIC_YOUTUBE_URL || 'https://www.youtube.com/@lexiswordsapp' },
  { key: 'instagram', label: 'Instagram', href: process.env.NEXT_PUBLIC_INSTAGRAM_URL || 'https://www.instagram.com/lexisappinfo/' },
  { key: 'x', label: 'X', href: process.env.NEXT_PUBLIC_X_URL || 'https://x.com/lexis_words' },
  { key: 'linkedin', label: 'LinkedIn', href: process.env.NEXT_PUBLIC_LINKEDIN_URL || 'https://www.linkedin.com/company/lexiswords/' },
  { key: 'facebook', label: 'Facebook', href: process.env.NEXT_PUBLIC_FACEBOOK_URL || 'https://www.facebook.com/profile.php?id=61594442907047' },
  { key: 'tiktok', label: 'TikTok', href: process.env.NEXT_PUBLIC_TIKTOK_URL || 'https://www.tiktok.com/@lexiswordsapp' },
  { key: 'whatsapp', label: 'WhatsApp Kanalı', href: process.env.NEXT_PUBLIC_WHATSAPP_URL || 'https://whatsapp.com/channel/0029VbE0RHbKrWR55ZdnoE3n' },
  { key: 'threads', label: 'Threads', href: process.env.NEXT_PUBLIC_THREADS_URL || 'https://www.threads.com/@lexisappinfo' },
  { key: 'pinterest', label: 'Pinterest', href: process.env.NEXT_PUBLIC_PINTEREST_URL || 'https://www.pinterest.com/lexisappinfo/' },
];

// ─────────────────────────────────────────────────────────────────────────
// İşletme / yasal bilgiler (KVKK, Mesafeli Sözleşmeler Yönetmeliği ve iyzico
// üye iş yeri başvurusu için zorunlu).
//
// 4 Eylül 2026 KARARI: Lexis artık Arif Emre Taylan'ın şahıs işletmesi
// üzerinden değil, Behçet'in kendi adına başvurduğu GVK mükerrer 20/B
// "mobil uygulama geliştiriciliği" kazanç istisnası üzerinden yürütülüyor
// (bkz. Küçükköy Vergi Dairesi Müdürlüğü'ne sunulan dilekçe, işlem no
// 1dmtmujj741x4u — sonuç bekleniyor). Bu yüzden aşağıdaki bilgiler Arif
// Emre'den Behçet'in kendi bilgilerine çevrildi:
//   - legalName/ownerName: Ahmet Behçet Taylan
//   - address: App Store Connect'teki (Business > Agreements > Legal Entity)
//     kayıtlı adresle aynı — Google Play Console'daki "Yasal ad ve adres" da
//     bununla uyumlu, sadece Apple'daki kayıt bina no + ilçe dahil daha tam.
//   - phone: Google Play Console'daki doğrulanmış iletişim numarasıyla aynı.
//   - taxNumber: HENÜZ BOŞ — dilekçe onaylanıp Behçet'in kendi vergi/istisna
//     kaydı netleşmeden geçerli bir numara yok. Dilekçe sonuçlanınca
//     doldurulmalı (bkz. LEXIS_DEVIR notları).
// ─────────────────────────────────────────────────────────────────────────
export const COMPANY_INFO = {
  // Şahıs mükellefinde ad-soyad unvan yerine geçer (Ticaret Ünvanı yok).
  legalName: 'Ahmet Behçet Taylan',
  ownerName: 'Ahmet Behçet Taylan', // İşletme sahibi / vergi mükellefi
  taxOffice: 'Sultanbeyli Vergi Dairesi Müdürlüğü',
  taxNumber: '', // TBD — GVK mükerrer 20/B istisna dilekçesi onaylanınca doldurulacak
  mersisNo: '', // Şahıs işletmeleri için MERSİS zorunlu değildir, tüzel kişiliğe geçilirse doldurulur.
  address: 'Mimar Sinan Mahallesi Itır Sokak No 13, Sultanbeyli / İstanbul - 34000',
  phone: '+90 545 490 18 79',
  kepAddress: '', // Opsiyonel — Kayıtlı Elektronik Posta adresiniz varsa buraya girin.
  email: CONTACT_EMAIL,
};

export const LEGAL_URLS = {
  privacy: '/gizlilik-politikasi',
  kvkk: '/kvkk',
  termsOfUse: '/kullanim-sartlari',
  distanceSales: '/mesafeli-satis-sozlesmesi',
  deliveryRefund: '/teslimat-iade-sartlari',
  about: '/hakkimizda',
  // Google Play "Veri güvenliği" beyanının zorunlu kıldığı hesap silme
  // talimatları sayfası (bkz. app-content/data-privacy-security).
  deleteAccount: '/hesap-silme',
};
