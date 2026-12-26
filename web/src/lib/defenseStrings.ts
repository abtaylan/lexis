// defenseStrings.ts — E4 "Kule Savunma" metinleri (13 dil). Mobil ve web kopyası birebir aynıdır.
export type DefenseStr = Record<'wave' | 'archer' | 'ice' | 'ask' | 'wrong' | 'full' | 'won' | 'lost' | 'summary', string>;
const S: Record<string, DefenseStr> = {
  tr: {"wave": "Dalga {n}/{total}", "archer": "Okçu", "ice": "Buz", "ask": "Doğru bil, kule kur!", "wrong": "{word} = {meaning}", "full": "Tüm kuleler en üst seviyede!", "won": "Kale kurtuldu!", "lost": "Kale düştü", "summary": "{n} düşman durduruldu"},
  en: {"wave": "Wave {n}/{total}", "archer": "Archer", "ice": "Ice", "ask": "Answer right to build!", "wrong": "{word} = {meaning}", "full": "All towers are maxed!", "won": "The castle is safe!", "lost": "The castle fell", "summary": "{n} enemies stopped"},
  ar: {"wave": "الموجة {n}/{total}", "archer": "رامٍ", "ice": "جليد", "ask": "أجب صحيحًا لتبني!", "wrong": "{word} = {meaning}", "full": "كل الأبراج في أعلى مستوى!", "won": "نجت القلعة!", "lost": "سقطت القلعة", "summary": "أوقفت {n} أعداء"},
  ru: {"wave": "Волна {n}/{total}", "archer": "Лучник", "ice": "Лёд", "ask": "Ответьте верно и стройте!", "wrong": "{word} = {meaning}", "full": "Все башни на максимуме!", "won": "Замок спасён!", "lost": "Замок пал", "summary": "Остановлено врагов: {n}"},
  de: {"wave": "Welle {n}/{total}", "archer": "Bogenschütze", "ice": "Eis", "ask": "Richtig antworten und bauen!", "wrong": "{word} = {meaning}", "full": "Alle Türme sind maximal!", "won": "Die Burg ist sicher!", "lost": "Die Burg ist gefallen", "summary": "{n} Gegner gestoppt"},
  fr: {"wave": "Vague {n}/{total}", "archer": "Archer", "ice": "Glace", "ask": "Réponds juste pour construire !", "wrong": "{word} = {meaning}", "full": "Toutes les tours sont au maximum !", "won": "Le château est sauvé !", "lost": "Le château est tombé", "summary": "{n} ennemis arrêtés"},
  es: {"wave": "Oleada {n}/{total}", "archer": "Arquero", "ice": "Hielo", "ask": "¡Acierta y construye!", "wrong": "{word} = {meaning}", "full": "¡Todas las torres al máximo!", "won": "¡Castillo a salvo!", "lost": "El castillo cayó", "summary": "{n} enemigos detenidos"},
  it: {"wave": "Ondata {n}/{total}", "archer": "Arciere", "ice": "Ghiaccio", "ask": "Rispondi bene e costruisci!", "wrong": "{word} = {meaning}", "full": "Tutte le torri sono al massimo!", "won": "Il castello è salvo!", "lost": "Il castello è caduto", "summary": "{n} nemici fermati"},
  ja: {"wave": "ウェーブ {n}/{total}", "archer": "弓", "ice": "氷", "ask": "正解して塔を建てよう！", "wrong": "{word} = {meaning}", "full": "すべての塔が最大レベル！", "won": "城を守った！", "lost": "城が落ちた", "summary": "{n}体を撃退"},
  pt: {"wave": "Onda {n}/{total}", "archer": "Arqueiro", "ice": "Gelo", "ask": "Acerte e construa!", "wrong": "{word} = {meaning}", "full": "Todas as torres no máximo!", "won": "Castelo salvo!", "lost": "O castelo caiu", "summary": "{n} inimigos detidos"},
  nl: {"wave": "Golf {n}/{total}", "archer": "Boogschutter", "ice": "IJs", "ask": "Antwoord goed en bouw!", "wrong": "{word} = {meaning}", "full": "Alle torens zijn maximaal!", "won": "Het kasteel is veilig!", "lost": "Het kasteel is gevallen", "summary": "{n} vijanden gestopt"},
  ko: {"wave": "웨이브 {n}/{total}", "archer": "궁수", "ice": "얼음", "ask": "맞히고 탑을 세워요!", "wrong": "{word} = {meaning}", "full": "모든 탑이 최고 레벨!", "won": "성을 지켰어요!", "lost": "성이 무너졌어요", "summary": "적 {n}마리 저지"},
  zh: {"wave": "第{n}/{total}波", "archer": "弓箭", "ice": "寒冰", "ask": "答对即可建塔！", "wrong": "{word} = {meaning}", "full": "所有塔已满级！", "won": "城堡守住了！", "lost": "城堡失守了", "summary": "阻挡了{n}个敌人"},
};
export function defenseT(locale: string): DefenseStr {
  return S[locale] ?? S.en;
}
export const defenseFill = (text: string, v: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (m, k: string) => String(v[k] ?? m));
