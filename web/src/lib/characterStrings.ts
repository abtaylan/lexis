// Karakterim metinleri — 13 dil. {n} = XP sayısı.
import type { Locale } from '@/lib/i18n';
import type { Slot } from '@/lib/character';

export type CharacterStrings = {
  nav: string; title: string; subtitle: string; save: string; saving: string; saved: string; error: string;
  yourXp: string; unlockAt: string; locked: string; hint: string; slots: Record<Slot, string>;
};
const mk = (nav: string, subtitle: string, save: string, saving: string, saved: string, error: string, yourXp: string, unlockAt: string, locked: string, hint: string,
  s: [string, string, string, string, string, string, string, string, string]): CharacterStrings => ({
  nav, title: nav, subtitle, save, saving, saved, error, yourXp, unlockAt, locked, hint,
  slots: { skin: s[0], hairStyle: s[1], hairColor: s[2], topStyle: s[3], topColor: s[4], hat: s[5], glasses: s[6], ears: s[7], deskItem: s[8] },
});

export const CHARACTER_STRINGS: Record<Locale, CharacterStrings> = {
  tr: mk('Karakterim', 'Birlikte Çalış odasında seni temsil eden karakteri tasarla.', 'Kaydet', 'Kaydediliyor…', 'Kaydedildi ✓', 'Kaydedilemedi, tekrar dene.', 'Toplam XP: {n}', '{n} XP ile açılır', 'Kilitli', 'Sürükleyerek karakteri döndür.', ['Ten rengi', 'Saç modeli', 'Saç rengi', 'Üst giysi', 'Giysi rengi', 'Şapka', 'Gözlük', 'Kulaklık / kulak', 'Masa eşyası']),
  en: mk('My Character', 'Design the character that represents you in the Study Together room.', 'Save', 'Saving…', 'Saved ✓', 'Could not save, try again.', 'Total XP: {n}', 'Unlocks at {n} XP', 'Locked', 'Drag to rotate the character.', ['Skin tone', 'Hair style', 'Hair color', 'Top', 'Top color', 'Hat', 'Glasses', 'Headphones / ears', 'Desk item']),
  es: mk('Mi personaje', 'Diseña el personaje que te representa en la sala Estudiar juntos.', 'Guardar', 'Guardando…', 'Guardado ✓', 'No se pudo guardar, inténtalo de nuevo.', 'XP total: {n}', 'Se desbloquea con {n} XP', 'Bloqueado', 'Arrastra para girar el personaje.', ['Tono de piel', 'Peinado', 'Color de pelo', 'Prenda superior', 'Color de la prenda', 'Sombrero', 'Gafas', 'Auriculares / orejas', 'Objeto de escritorio']),
  fr: mk('Mon personnage', 'Crée le personnage qui te représente dans la salle Étudier ensemble.', 'Enregistrer', 'Enregistrement…', 'Enregistré ✓', 'Échec de l’enregistrement, réessaie.', 'XP total : {n}', 'Débloqué à {n} XP', 'Verrouillé', 'Fais glisser pour tourner le personnage.', ['Teint', 'Coiffure', 'Couleur des cheveux', 'Haut', 'Couleur du haut', 'Chapeau', 'Lunettes', 'Casque / oreilles', 'Objet de bureau']),
  de: mk('Mein Charakter', 'Gestalte die Figur, die dich im Raum „Gemeinsam lernen“ vertritt.', 'Speichern', 'Speichert…', 'Gespeichert ✓', 'Speichern fehlgeschlagen, versuche es erneut.', 'Gesamt-XP: {n}', 'Ab {n} XP freigeschaltet', 'Gesperrt', 'Ziehen, um die Figur zu drehen.', ['Hautton', 'Frisur', 'Haarfarbe', 'Oberteil', 'Farbe des Oberteils', 'Hut', 'Brille', 'Kopfhörer / Ohren', 'Schreibtischobjekt']),
  it: mk('Il mio personaggio', 'Crea il personaggio che ti rappresenta nella stanza Studiare insieme.', 'Salva', 'Salvataggio…', 'Salvato ✓', 'Salvataggio non riuscito, riprova.', 'XP totali: {n}', 'Si sblocca a {n} XP', 'Bloccato', 'Trascina per ruotare il personaggio.', ['Carnagione', 'Acconciatura', 'Colore dei capelli', 'Capo superiore', 'Colore del capo', 'Cappello', 'Occhiali', 'Cuffie / orecchie', 'Oggetto da scrivania']),
  pt: mk('Meu personagem', 'Crie o personagem que representa você na sala Estudar juntos.', 'Salvar', 'Salvando…', 'Salvo ✓', 'Não foi possível salvar, tente de novo.', 'XP total: {n}', 'Desbloqueia com {n} XP', 'Bloqueado', 'Arraste para girar o personagem.', ['Tom de pele', 'Penteado', 'Cor do cabelo', 'Parte de cima', 'Cor da roupa', 'Chapéu', 'Óculos', 'Fones / orelhas', 'Item de mesa']),
  nl: mk('Mijn personage', 'Ontwerp het personage dat jou vertegenwoordigt in de kamer Samen studeren.', 'Opslaan', 'Opslaan…', 'Opgeslagen ✓', 'Opslaan mislukt, probeer het opnieuw.', 'Totaal XP: {n}', 'Ontgrendelt bij {n} XP', 'Vergrendeld', 'Sleep om het personage te draaien.', ['Huidskleur', 'Kapsel', 'Haarkleur', 'Bovenstuk', 'Kleur bovenstuk', 'Hoed', 'Bril', 'Koptelefoon / oren', 'Bureauvoorwerp']),
  ru: mk('Мой персонаж', 'Создай персонажа, который представляет тебя в комнате «Учиться вместе».', 'Сохранить', 'Сохранение…', 'Сохранено ✓', 'Не удалось сохранить, попробуй снова.', 'Всего XP: {n}', 'Открывается за {n} XP', 'Закрыто', 'Перетащи, чтобы повернуть персонажа.', ['Цвет кожи', 'Причёска', 'Цвет волос', 'Верх одежды', 'Цвет одежды', 'Шапка', 'Очки', 'Наушники / ушки', 'Предмет на столе']),
  ar: mk('شخصيتي', 'صمّم الشخصية التي تمثّلك في غرفة «ندرس معًا».', 'حفظ', 'جارٍ الحفظ…', 'تم الحفظ ✓', 'تعذّر الحفظ، حاول مرة أخرى.', 'إجمالي XP: {n}', 'يُفتح عند {n} XP', 'مقفل', 'اسحب لتدوير الشخصية.', ['لون البشرة', 'تسريحة الشعر', 'لون الشعر', 'الملابس العلوية', 'لون الملابس', 'القبعة', 'النظارة', 'سماعات / آذان', 'غرض المكتب']),
  ja: mk('マイキャラクター', '「いっしょに勉強」ルームであなたを表すキャラクターをデザインしよう。', '保存', '保存中…', '保存しました ✓', '保存できませんでした。もう一度お試しください。', '合計XP：{n}', '{n} XPで解放', 'ロック中', 'ドラッグでキャラクターを回転できます。', ['肌の色', '髪型', '髪の色', 'トップス', 'トップスの色', '帽子', 'メガネ', 'ヘッドホン／耳', '机の小物']),
  ko: mk('내 캐릭터', '‘함께 공부’ 방에서 나를 대표할 캐릭터를 꾸며 보세요.', '저장', '저장 중…', '저장됨 ✓', '저장하지 못했어요. 다시 시도해 주세요.', '총 XP: {n}', '{n} XP에 해금', '잠김', '드래그해서 캐릭터를 돌려 보세요.', ['피부색', '헤어스타일', '머리색', '상의', '상의 색', '모자', '안경', '헤드폰 / 귀', '책상 소품']),
  zh: mk('我的角色', '设计在“一起学习”房间里代表你的角色。', '保存', '保存中…', '已保存 ✓', '保存失败，请重试。', '总经验值：{n}', '达到 {n} XP 解锁', '未解锁', '拖动可旋转角色。', ['肤色', '发型', '发色', '上衣', '上衣颜色', '帽子', '眼镜', '耳机 / 耳朵', '桌面小物']),
};
