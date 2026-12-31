// Geri butonu kuralı (12 Aralık 2026, Behçet'in tarifi):
// Geri butonu HER ZAMAN o sayfanın bir ÜST sayfasına döner — tarayıcı geçmişine
// ya da Dashboard'a değil. Örn: Dashboard → Kelime Oyunu → Adam Asmaca: Geri →
// Kelime Oyunu. Dashboard → Kelime Oyunu iken Diyalog Pratiği açılırsa, Diyalog'un
// üstü Dashboard'dur (geçmişe değil, menü hiyerarşisine bakılır).
//
// Bu dosya menü ağacının (üst sayfa) TEK kaynağıdır. Yeni bir sayfa eklenince
// buraya bir kural eklenmezse varsayılan davranış: yolun son parçası atılır,
// kalan yok ise /dashboard.
//
// Sayfa İÇİ aşamalar (örn. /game içinde mod listesi → havuz seçimi) için bkz.
// lib/navBack.ts → useBackHandler().

type Rule = [RegExp, string | ((m: RegExpMatchArray) => string)];

const RULES: Rule[] = [
  // Dashboard'un kendisi: üstü yok
  [/^\/dashboard\/?$/, '/dashboard'],

  // Kelime Oyunu ailesi
  [/^\/crossword\/[^/]+\/?$/, '/crossword'],
  [/^\/crossword\/?$/, '/game'],
  [/^\/clip\/?$/, '/game'],
  [/^\/harf\/?$/, '/game'],
  [/^\/telaffuz\/?$/, '/game'],

  // Makaleler
  [/^\/articles\/archive\/?$/, '/articles'],
  [/^\/reading-lab\/library\/?$/, '/reading-lab'],

  // Birlikte Çalış (Pekiştir grubu)
  [/^\/focus\/?$/, '/word-lab'],
  [/^\/character\/?$/, '/focus'],

  // Kelime Atölyesi
  // Pekiştir > Kelime Setlerim (24 Aralık 2026): çalış → set → Kelime Setlerim → Pekiştir (mobil: word-set-study → word-set → word-sets → dashboard)
  [/^\/word-lab\/sets\/([^/]+)\/study\/[^/]+\/?$/, (m) => `/word-lab/sets/${m[1]}`],
  [/^\/word-lab\/sets\/[^/]+\/?$/, '/word-lab/sets'],
  [/^\/word-lab\/plans\/[^/]+\/?$/, '/word-lab/sets'],
  [/^\/word-lab\/[^/]+\/?$/, '/word-lab'], // Kelime Atölyesi giriş sayfası

  // Sınav Çalışmaları
  [/^\/exam-grammar\/[^/]+\/?$/, '/exam-grammar'],
  [/^\/exam-grammar\/?$/, '/exam-prep'],
  [/^\/exam-tactics\/?$/, '/exam-prep'],
  [/^\/exam-suggest\/?$/, '/exam-prep'],
  [/^\/exam-topic-practice\/?$/, '/exam-prep'],
  // Yazma Atölyesi (mobil: essay-write → essay-templates → essay-home → exam-prep)
  [/^\/essay\/yaz\/?$/, '/essay/sablonlar'],
  [/^\/essay\/[^/]+\/?$/, '/essay'],
  [/^\/essay\/?$/, '/exam-prep'],
  [/^\/study-notes\/[^/]+\/?$/, '/study-notes'],

  // Sosyal & Yarışma
  [/^\/duels\/[^/]+\/?$/, '/duels'],
  [/^\/fishing\/?$/, '/duels'], // Olta Düellosu yol haritası (15 Aralık 2026)
  [/^\/bluff\/?$/, '/duels'], // Kandır Beni (26 Aralık 2026)
  [/^\/arena\/?$/, '/duels'], // Kelime Arenası (26 Aralık 2026)
  [/^\/babel\/?$/, '/duels'], // Babil Düellosu (26 Aralık 2026)
  [/^\/gold\/?$/, '/duels'], // Altın Avı (26 Aralık 2026)
  [/^\/team-live\/?$/, '/duels'], // Takım Canlı (26 Aralık 2026)
  [/^\/lava\/?$/, '/duels'], // Lav Kaçışı (26 Aralık 2026)
  [/^\/escape\/?$/, '/duels'], // Ortak Kaçış Odası (26 Aralık 2026)
  [/^\/phone\/?$/, '/duels'], // Bozuk Telefon (26 Aralık 2026)
  [/^\/match\/?$/, '/game'], // Eşleştirme Çılgınlığı (26 Aralık 2026)
  [/^\/league\/custom\/[^/]+\/?$/, '/league/custom'],
  [/^\/league\/custom\/?$/, '/league'],
  [/^\/league\/[^/]+\/?$/, '/league'],
  [/^\/messages\/[^/]+\/?$/, '/messages'],
  [/^\/u\/[^/]+\/?$/, '/friends'],

  // Lexo & Lexa
  [/^\/lexo-lexa\/roadmap\/?$/, '/lexo-lexa'],
  [/^\/lexo-games\/[^/]+\/?$/, '/lexo-games'],
  [/^\/digital-book\/([^/]+)\/([^/]+)\/[^/]+\/?$/, (m) => `/digital-book/${m[1]}/${m[2]}`],
  [/^\/digital-book\/([^/]+)\/[^/]+\/?$/, (m) => `/digital-book/${m[1]}`],
  [/^\/digital-book\/[^/]+\/?$/, '/digital-book'],

  // Lexis Teach (27 Aralık 2026)
  [/^\/teach\/classes\/[^/]+\/?$/, '/teach/classes'],
  [/^\/teach\/assignments\/[^/]+\/?$/, '/teach/assignments'],
  [/^\/teach\/soon\/[^/]+\/?$/, '/teach'],
  [/^\/teach\/[^/]+\/?$/, '/teach'],
  [/^\/homework\/[^/]+\/?$/, '/homework'],
  [/^\/join\/[^/]+\/?$/, '/homework'],

  // Kurumlar
  [/^\/organizations\/([^/]+)\/[^/]+\/?$/, (m) => `/organizations/${m[1]}`],
  [/^\/organizations\/[^/]+\/?$/, '/organizations'],

  // Ana menü grupları: grubun alt sayfalarının üstü, o grubun giriş sayfasıdır
  // (hub). Sol menüdeki NAV grupları ile aynı liste (components/layout/Sidebar.tsx).
  [/^\/(words|word-cards|flashcards|quiz|game|image-scan|roleplay|articles)\/?$/, '/hub/learn'],
  [/^\/(exam-prep|roadmap|study-notes|schedule)\/?$/, '/hub/exam'],
  [/^\/(exams|live-exams|exam-results|error-workshop)\/?$/, '/hub/exams'],
  [/^\/mock\/[^/]+\/?$/, '/hub/exams'],
  [/^\/(duels|league|quests|friends|messages)\/?$/, '/hub/social'],
  [/^\/(lexo-lexa|digital-book|lexo-games|stickers)\/?$/, '/hub/lexo'],
  [/^\/(report|stats|rewards)\/?$/, '/hub/progress'],
  [/^\/(profile|social|organizations)\/?$/, '/hub/account'],

  // Yönetim paneli
  [/^\/admin\/overview\/?$/, '/dashboard'],
  [/^\/admin\/?$/, '/dashboard'],
  [/^\/admin\/[^/]+\/?$/, '/admin/overview'],
];

/** Verilen yolun bir üst sayfası (menü hiyerarşisine göre). */
export function getParentRoute(pathname: string | null | undefined): string {
  const p = (pathname || '/dashboard').split('?')[0];
  for (const [re, target] of RULES) {
    const m = p.match(re);
    if (m) return typeof target === 'function' ? target(m) : target;
  }
  // Varsayılan: ana menü ögeleri (Kelimeler, Quiz, Düello, Profil…) Dashboard'un altındadır.
  return '/dashboard';
}

/** Ana Menü butonunun hedefi. */
export function getHomeRoute(pathname: string | null | undefined): string {
  const p = pathname || '';
  if (p === '/teach' || p.startsWith('/teach/')) return '/teach';
  return p.startsWith('/admin') ? '/admin/overview' : '/dashboard';
}
