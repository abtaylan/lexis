// mobile/src/lib/kidWardrobeStrings.ts — Gardırop metinleri (13 dil).
export interface WardStrings { title: string; sub: string; hat: string; glasses: string; neck: string; extra: string; locked: string }
const W: Record<string, WardStrings> = {
  tr: { title: 'Gardırop', sub: 'XP topla, yeni parçaları aç', hat: 'Şapka', glasses: 'Gözlük', neck: 'Boyun', extra: 'Yetenek', locked: 'XP gerekli' },
  en: { title: 'Wardrobe', sub: 'Earn XP to unlock new items', hat: 'Hat', glasses: 'Glasses', neck: 'Neck', extra: 'Skill', locked: 'XP needed' },
  ar: { title: 'الخزانة', sub: 'اجمع النقاط لفتح قطع جديدة', hat: 'قبعة', glasses: 'نظارة', neck: 'الرقبة', extra: 'مهارة', locked: 'نقاط مطلوبة' },
  ru: { title: 'Гардероб', sub: 'Копи XP и открывай вещи', hat: 'Шапка', glasses: 'Очки', neck: 'Шея', extra: 'Умение', locked: 'нужно XP' },
  de: { title: 'Kleiderschrank', sub: 'Sammle XP und schalte Teile frei', hat: 'Hut', glasses: 'Brille', neck: 'Hals', extra: 'Fähigkeit', locked: 'XP nötig' },
  fr: { title: 'Garde-robe', sub: "Gagne de l'XP pour débloquer des objets", hat: 'Chapeau', glasses: 'Lunettes', neck: 'Cou', extra: 'Pouvoir', locked: 'XP requis' },
  es: { title: 'Armario', sub: 'Gana XP para desbloquear prendas', hat: 'Sombrero', glasses: 'Gafas', neck: 'Cuello', extra: 'Habilidad', locked: 'XP necesarios' },
  it: { title: 'Guardaroba', sub: 'Guadagna XP per sbloccare oggetti', hat: 'Cappello', glasses: 'Occhiali', neck: 'Collo', extra: 'Abilità', locked: 'XP richiesti' },
  pt: { title: 'Guarda-roupa', sub: 'Ganhe XP para desbloquear itens', hat: 'Chapéu', glasses: 'Óculos', neck: 'Pescoço', extra: 'Habilidade', locked: 'XP necessário' },
  nl: { title: 'Kledingkast', sub: 'Verdien XP om items te ontgrendelen', hat: 'Hoed', glasses: 'Bril', neck: 'Nek', extra: 'Talent', locked: 'XP nodig' },
  ja: { title: 'おきがえ', sub: 'XPをためて、あたらしいアイテムをひらこう', hat: 'ぼうし', glasses: 'めがね', neck: 'くび', extra: 'とくぎ', locked: 'XPがひつよう' },
  ko: { title: '옷장', sub: 'XP를 모아 새 아이템을 열어요', hat: '모자', glasses: '안경', neck: '목', extra: '능력', locked: 'XP 필요' },
  zh: { title: '衣橱', sub: '赚取XP，解锁新装扮', hat: '帽子', glasses: '眼镜', neck: '脖子', extra: '技能', locked: '需要XP' },
};
export const wardT = (l: string): WardStrings => W[l] ?? W.en;
