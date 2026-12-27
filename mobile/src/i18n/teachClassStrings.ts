// src/i18n/teachClassStrings.ts — Teach yoklama, duyuru ve öğrenci listesi metinleri, 13 dil.
import type { Locale } from '@/i18n';

const KEYS = ['present', 'absent', 'late', 'excused', 'allPresent', 'save', 'saved', 'date', 'annTitle', 'annBody', 'send', 'noAnn', 'inactive', 'noInvite', 'newGroup', 'noGroup', 'noGroups', 'note', 'myReport'] as const;
export type TeachClassStrings = Record<(typeof KEYS)[number], string>;

const V: Record<Locale, string[]> = {
  tr: ['Geldi', 'Gelmedi', 'Geç', 'İzinli', 'Hepsi geldi', 'Kaydet', 'Kaydedildi', 'Tarih', 'Başlık', 'Mesaj', 'Duyuruyu gönder', 'Henüz duyuru yok.', '7+ gündür girmedi', 'Kod yok', 'Yeni grup adı', 'Grupsuz', 'Henüz grup yok.', 'Öğretmen notu', 'Karnem'],
  en: ['Present', 'Absent', 'Late', 'Excused', 'All present', 'Save', 'Saved', 'Date', 'Title', 'Message', 'Send announcement', 'No announcements yet.', 'Inactive 7+ days', 'No code', 'New group name', 'No group', 'No groups yet.', 'Teacher’s note', 'My report card'],
  ar: ['حاضر', 'غائب', 'متأخر', 'بعذر', 'الكل حاضر', 'حفظ', 'تم الحفظ', 'التاريخ', 'العنوان', 'الرسالة', 'إرسال الإعلان', 'لا إعلانات بعد.', 'لم يدخل منذ 7 أيام+', 'لا يوجد رمز', 'اسم المجموعة الجديدة', 'بلا مجموعة', 'لا توجد مجموعات بعد.', 'ملاحظة المعلم', 'تقريري'],
  ru: ['Был', 'Не был', 'Опоздал', 'Уважит.', 'Все присутствуют', 'Сохранить', 'Сохранено', 'Дата', 'Заголовок', 'Сообщение', 'Отправить объявление', 'Объявлений пока нет.', 'Не заходил 7+ дней', 'Нет кода', 'Название новой группы', 'Без группы', 'Групп пока нет.', 'Заметка учителя', 'Мой табель'],
  de: ['Anwesend', 'Fehlt', 'Zu spät', 'Entschuldigt', 'Alle anwesend', 'Speichern', 'Gespeichert', 'Datum', 'Titel', 'Nachricht', 'Ankündigung senden', 'Noch keine Ankündigungen.', '7+ Tage inaktiv', 'Kein Code', 'Neuer Gruppenname', 'Ohne Gruppe', 'Noch keine Gruppen.', 'Notiz der Lehrkraft', 'Mein Zeugnis'],
  fr: ['Présent', 'Absent', 'En retard', 'Excusé', 'Tous présents', 'Enregistrer', 'Enregistré', 'Date', 'Titre', 'Message', 'Envoyer l’annonce', 'Aucune annonce.', 'Inactif 7+ jours', 'Pas de code', 'Nom du nouveau groupe', 'Sans groupe', 'Aucun groupe.', 'Note du professeur', 'Mon bulletin'],
  es: ['Presente', 'Ausente', 'Tarde', 'Justificado', 'Todos presentes', 'Guardar', 'Guardado', 'Fecha', 'Título', 'Mensaje', 'Enviar anuncio', 'Aún no hay anuncios.', 'Inactivo 7+ días', 'Sin código', 'Nombre del grupo nuevo', 'Sin grupo', 'Aún no hay grupos.', 'Nota del profesor', 'Mi boletín'],
  it: ['Presente', 'Assente', 'In ritardo', 'Giustificato', 'Tutti presenti', 'Salva', 'Salvato', 'Data', 'Titolo', 'Messaggio', 'Invia annuncio', 'Nessun annuncio.', 'Inattivo da 7+ giorni', 'Nessun codice', 'Nome del nuovo gruppo', 'Senza gruppo', 'Nessun gruppo.', 'Nota dell’insegnante', 'La mia pagella'],
  ja: ['出席', '欠席', '遅刻', '公欠', '全員出席', '保存', '保存しました', '日付', 'タイトル', 'メッセージ', 'お知らせを送る', 'お知らせはまだありません。', '7日以上未ログイン', 'コードなし', '新しいグループ名', 'グループなし', 'グループはまだありません。', '先生のコメント', '私の成績表'],
  pt: ['Presente', 'Ausente', 'Atrasado', 'Justificado', 'Todos presentes', 'Salvar', 'Salvo', 'Data', 'Título', 'Mensagem', 'Enviar aviso', 'Ainda não há avisos.', 'Inativo há 7+ dias', 'Sem código', 'Nome do novo grupo', 'Sem grupo', 'Ainda não há grupos.', 'Nota do professor', 'Meu boletim'],
  zh: ['出勤', '缺勤', '迟到', '请假', '全部出勤', '保存', '已保存', '日期', '标题', '内容', '发送公告', '暂无公告。', '7天以上未登录', '无邀请码', '新小组名称', '未分组', '暂无小组。', '老师评语', '我的成绩单'],
  ko: ['출석', '결석', '지각', '사유', '전원 출석', '저장', '저장됨', '날짜', '제목', '내용', '공지 보내기', '아직 공지가 없습니다.', '7일 이상 미접속', '코드 없음', '새 모둠 이름', '모둠 없음', '아직 모둠이 없습니다.', '선생님 의견', '내 성적표'],
  nl: ['Aanwezig', 'Afwezig', 'Te laat', 'Verontschuldigd', 'Iedereen aanwezig', 'Opslaan', 'Opgeslagen', 'Datum', 'Titel', 'Bericht', 'Mededeling versturen', 'Nog geen mededelingen.', '7+ dagen inactief', 'Geen code', 'Naam nieuwe groep', 'Geen groep', 'Nog geen groepen.', 'Notitie van de docent', 'Mijn rapport'],
};

export const teachClassT = (locale: Locale): TeachClassStrings =>
  Object.fromEntries(KEYS.map((k, i) => [k, (V[locale] ?? V.en)[i]])) as TeachClassStrings;
