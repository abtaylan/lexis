// YDS/YÖKDİL ve sınav analizi şimdilik tr/en; diğer arayüz dillerinde "yakında" gösterilir (13 dil kuralı).
export const EXAM_SOON: Record<string, { soon: string; title: string; text: string }> = {
  tr: { soon: 'Yakında', title: 'Çok yakında', text: 'Bu sınav bölümü senin dilin için hazırlanıyor.' },
  en: { soon: 'Soon', title: 'Coming soon', text: 'This exam section is being prepared for your language.' },
  ar: { soon: 'قريبًا', title: 'قريبًا جدًا', text: 'قسم الاختبارات هذا قيد الإعداد للغتك.' },
  ru: { soon: 'Скоро', title: 'Скоро', text: 'Этот раздел экзаменов готовится для вашего языка.' },
  de: { soon: 'Bald', title: 'Demnächst', text: 'Dieser Prüfungsbereich wird für deine Sprache vorbereitet.' },
  fr: { soon: 'Bientôt', title: 'Bientôt disponible', text: 'Cette section d’examens est en préparation pour votre langue.' },
  es: { soon: 'Próximamente', title: 'Muy pronto', text: 'Esta sección de exámenes se está preparando para tu idioma.' },
  it: { soon: 'In arrivo', title: 'Prossimamente', text: 'Questa sezione di esami è in preparazione per la tua lingua.' },
  ja: { soon: '近日公開', title: 'まもなく公開', text: 'この試験セクションはお使いの言語向けに準備中です。' },
  pt: { soon: 'Em breve', title: 'Em breve', text: 'Esta seção de exames está sendo preparada para o seu idioma.' },
  nl: { soon: 'Binnenkort', title: 'Binnenkort beschikbaar', text: 'Dit examengedeelte wordt voorbereid voor jouw taal.' },
  ko: { soon: '곧 출시', title: '곧 만나요', text: '이 시험 섹션은 회원님의 언어로 준비 중입니다.' },
  zh: { soon: '即将推出', title: '敬请期待', text: '此考试板块正在为您的语言准备中。' },
};
export const examSoon = (l: string) => EXAM_SOON[l] ?? EXAM_SOON.en;
export const isExamLocale = (l: string) => l === 'tr' || l === 'en';
