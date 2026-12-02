// src/lib/printPartners.ts — Kelime Kartı Oluştur sayfasında önerilen
// anlaşmalı baskı noktaları.
//
// Anlaşma yapılan her firma için bir kayıt eklemek yeterli; liste boşken
// sayfada "çok yakında" notu görünür. Logo isteğe bağlı (public/ altına
// konan bir görselin yolu). Firma adı/açıklaması öğrenciye gösterilir.

export interface PrintPartner {
  id: string;
  name: string;
  /** Kısa açıklama: ürün, fiyat aralığı, teslim süresi vb. */
  description: string;
  url: string;
  /** Örn. "İstanbul" veya "Türkiye geneli kargo" */
  region?: string;
  /** public/ altındaki logo yolu, örn. "/partners/firma.png" */
  logo?: string;
  /** Lexis kullanıcılarına özel indirim kodu varsa */
  discountCode?: string;
}

export const PRINT_PARTNERS: PrintPartner[] = [];
