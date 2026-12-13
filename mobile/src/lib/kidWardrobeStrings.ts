// mobile/src/lib/kidWardrobeStrings.ts — Gardırop metinleri (13 dil).
export interface WardStrings { title: string; sub: string; hat: string; glasses: string; neck: string; top: string; shoes: string; pet: string; bg: string; extra: string; locked: string }
const W: Record<string, WardStrings> = {
  tr: { title: 'Gardırop', sub: 'XP topla, yeni parçaları aç', hat: 'Şapka', glasses: 'Gözlük', neck: 'Boyun', top: 'Kıyafet', shoes: 'Ayakkabı', pet: 'Arkadaş', bg: 'Arka plan', extra: 'Yetenek', locked: 'XP gerekli' },
  en: { title: 'Wardrobe', sub: 'Earn XP to unlock new items', hat: 'Hat', glasses: 'Glasses', neck: 'Neck', top: 'Clothes', shoes: 'Shoes', pet: 'Pet', bg: 'Background', extra: 'Skill', locked: 'XP needed' },
  ar: { title: 'الخزانة', sub: 'اجمع النقاط لفتح قطع جديدة', hat: 'قبعة', glasses: 'نظارة', neck: 'الرقبة', top: 'ملابس', shoes: 'حذاء', pet: 'حيوان أليف', bg: 'الخلفية', extra: 'مهارة', locked: 'نقاط مطلوبة' },
  ru: { title: 'Гардероб', sub: 'Копи XP и открывай вещи', hat: 'Шапка', glasses: 'Очки', neck: 'Шея', top: 'Одежда', shoes: 'Обувь', pet: 'Питомец', bg: 'Фон', extra: 'Умение', locked: 'нужно XP' },
  de: { title: 'Kleiderschrank', sub: 'Sammle XP und schalte Teile frei', hat: 'Hut', glasses: 'Brille', neck: 'Hals', top: 'Kleidung', shoes: 'Schuhe', pet: 'Haustier', bg: 'Hintergrund', extra: 'Fähigkeit', locked: 'XP nötig' },
  fr: { title: 'Garde-robe', sub: "Gagne de l'XP pour débloquer des objets", hat: 'Chapeau', glasses: 'Lunettes', neck: 'Cou', top: 'Vêtements', shoes: 'Chaussures', pet: 'Animal', bg: 'Arrière-plan', extra: 'Pouvoir', locked: 'XP requis' },
  es: { title: 'Armario', sub: 'Gana XP para desbloquear prendas', hat: 'Sombrero', glasses: 'Gafas', neck: 'Cuello', top: 'Ropa', shoes: 'Zapatos', pet: 'Mascota', bg: 'Fondo', extra: 'Habilidad', locked: 'XP necesarios' },
  it: { title: 'Guardaroba', sub: 'Guadagna XP per sbloccare oggetti', hat: 'Cappello', glasses: 'Occhiali', neck: 'Collo', top: 'Vestiti', shoes: 'Scarpe', pet: 'Animale', bg: 'Sfondo', extra: 'Abilità', locked: 'XP richiesti' },
  pt: { title: 'Guarda-roupa', sub: 'Ganhe XP para desbloquear itens', hat: 'Chapéu', glasses: 'Óculos', neck: 'Pescoço', top: 'Roupa', shoes: 'Sapatos', pet: 'Bichinho', bg: 'Fundo', extra: 'Habilidade', locked: 'XP necessário' },
  nl: { title: 'Kledingkast', sub: 'Verdien XP om items te ontgrendelen', hat: 'Hoed', glasses: 'Bril', neck: 'Nek', top: 'Kleren', shoes: 'Schoenen', pet: 'Huisdier', bg: 'Achtergrond', extra: 'Talent', locked: 'XP nodig' },
  ja: { title: 'おきがえ', sub: 'XPをためて、あたらしいアイテムをひらこう', hat: 'ぼうし', glasses: 'めがね', neck: 'くび', top: 'ふく', shoes: 'くつ', pet: 'ペット', bg: 'はいけい', extra: 'とくぎ', locked: 'XPがひつよう' },
  ko: { title: '옷장', sub: 'XP를 모아 새 아이템을 열어요', hat: '모자', glasses: '안경', neck: '목', top: '옷', shoes: '신발', pet: '반려동물', bg: '배경', extra: '능력', locked: 'XP 필요' },
  zh: { title: '衣橱', sub: '赚取XP，解锁新装扮', hat: '帽子', glasses: '眼镜', neck: '脖子', top: '衣服', shoes: '鞋子', pet: '宠物', bg: '背景', extra: '技能', locked: '需要XP' },
};
export const wardT = (l: string): WardStrings => W[l] ?? W.en;
