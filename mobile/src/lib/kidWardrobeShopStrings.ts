// mobile/src/lib/kidWardrobeShopStrings.ts — Gardırop satın alma metinleri (13 dil). {n} = XP.
export interface ShopStrings { bal: string; buyQ: string; buy: string; cancel: string; need: string; note: string }
const S: Record<string, ShopStrings> = {
  tr: { bal: 'Bakiye', buyQ: 'Bu parçayı {n} XP harcayarak almak ister misin?', buy: 'Satın al', cancel: 'Vazgeç', need: '{n} XP daha lazım', note: 'Parçaları XP harcayarak alırsın. Liderlik sıran harcamandan etkilenmez.' },
  en: { bal: 'Balance', buyQ: 'Spend {n} XP to get this item?', buy: 'Buy', cancel: 'Cancel', need: '{n} more XP needed', note: 'You buy items with XP. Your leaderboard rank is not affected by spending.' },
  ar: { bal: 'الرصيد', buyQ: 'هل تريد إنفاق {n} نقطة للحصول على هذه القطعة؟', buy: 'شراء', cancel: 'إلغاء', need: 'تحتاج {n} نقطة إضافية', note: 'تشتري القطع بالنقاط. ترتيبك في لوحة الصدارة لا يتأثر بالإنفاق.' },
  ru: { bal: 'Баланс', buyQ: 'Потратить {n} XP на эту вещь?', buy: 'Купить', cancel: 'Отмена', need: 'Нужно ещё {n} XP', note: 'Вещи покупаются за XP. Твоё место в рейтинге не зависит от трат.' },
  de: { bal: 'Guthaben', buyQ: '{n} XP für dieses Teil ausgeben?', buy: 'Kaufen', cancel: 'Abbrechen', need: 'Noch {n} XP nötig', note: 'Teile kaufst du mit XP. Dein Ranglistenplatz bleibt davon unberührt.' },
  fr: { bal: 'Solde', buyQ: 'Dépenser {n} XP pour cet objet ?', buy: 'Acheter', cancel: 'Annuler', need: 'Il manque {n} XP', note: "Tu achètes les objets avec de l'XP. Ton rang au classement n'est pas affecté." },
  es: { bal: 'Saldo', buyQ: '¿Gastar {n} XP en esta prenda?', buy: 'Comprar', cancel: 'Cancelar', need: 'Faltan {n} XP', note: 'Compras las prendas con XP. Tu puesto en la clasificación no cambia al gastar.' },
  it: { bal: 'Saldo', buyQ: 'Spendere {n} XP per questo oggetto?', buy: 'Compra', cancel: 'Annulla', need: 'Mancano {n} XP', note: 'Compri gli oggetti con gli XP. La tua posizione in classifica non cambia.' },
  pt: { bal: 'Saldo', buyQ: 'Gastar {n} XP neste item?', buy: 'Comprar', cancel: 'Cancelar', need: 'Faltam {n} XP', note: 'Você compra itens com XP. Sua posição no ranking não muda ao gastar.' },
  nl: { bal: 'Saldo', buyQ: '{n} XP uitgeven aan dit item?', buy: 'Kopen', cancel: 'Annuleren', need: 'Nog {n} XP nodig', note: 'Je koopt items met XP. Je plek in de ranglijst verandert niet door uitgeven.' },
  ja: { bal: '残高', buyQ: '{n} XPでこのアイテムを買いますか？', buy: '買う', cancel: 'やめる', need: 'あと {n} XP 必要', note: 'アイテムはXPで買います。使ってもランキングは変わりません。' },
  ko: { bal: '잔액', buyQ: '{n} XP로 이 아이템을 살까요?', buy: '구매', cancel: '취소', need: '{n} XP 더 필요해요', note: '아이템은 XP로 사요. 써도 순위는 변하지 않아요.' },
  zh: { bal: '余额', buyQ: '花 {n} XP 买这件物品吗？', buy: '购买', cancel: '取消', need: '还差 {n} XP', note: '物品用 XP 购买。花费不影响排行榜名次。' },
};
export const shopT = (locale: string): ShopStrings => S[locale] ?? S.en;
export const fmtN = (s: string, n: number) => s.replace('{n}', String(n));
