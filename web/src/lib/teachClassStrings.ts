// lib/teachClassStrings.ts — Teach yoklama, duyuru ve öğrenci listesi metinleri, 13 dil.
import type { Locale } from '@/lib/i18n';

const KEYS = ['present', 'absent', 'late', 'excused', 'allPresent', 'save', 'saved', 'date', 'annTitle', 'annBody', 'send', 'noAnn', 'inactive', 'noInvite'] as const;
export type TeachClassStrings = Record<(typeof KEYS)[number], string>;

const V: Record<Locale, string[]> = {
  tr: ['Geldi', 'Gelmedi', 'Geç', 'İzinli', 'Hepsi geldi', 'Kaydet', 'Kaydedildi', 'Tarih', 'Başlık', 'Mesaj', 'Duyuruyu gönder', 'Henüz duyuru yok.', '7+ gündür girmedi', 'Kod yok'],
  en: ['Present', 'Absent', 'Late', 'Excused', 'All present', 'Save', 'Saved', 'Date', 'Title', 'Message', 'Send announcement', 'No announcements yet.', 'Inactive 7+ days', 'No code'],
  ar: ['حاضر', 'غائب', 'متأخر', 'بعذر', 'الكل حاضر', 'حفظ', 'تم الحفظ', 'التاريخ', 'العنوان', 'الرسالة', 'إرسال الإعلان', 'لا إعلانات بعد.', 'لم يدخل منذ 7 أيام+', 'لا يوجد رمز'],
  ru: ['Был', 'Не был', 'Опоздал', 'Уважит.', 'Все присутствуют', 'Сохранить', 'Сохранено', 'Дата', 'Заголовок', 'Сообщение', 'Отправить объявление', 'Объявлений пока нет.', 'Не заходил 7+ дней', 'Нет кода'],
  de: ['Anwesend', 'Fehlt', 'Zu spät', 'Entschuldigt', 'Alle anwesend', 'Speichern', 'Gespeichert', 'Datum', 'Titel', 'Nachricht', 'Ankündigung senden', 'Noch keine Ankündigungen.', '7+ Tage inaktiv', 'Kein Code'],
  fr: ['Présent', 'Absent', 'En retard', 'Excusé', 'Tous présents', 'Enregistrer', 'Enregistré', 'Date', 'Titre', 'Message', 'Envoyer l’annonce', 'Aucune annonce.', 'Inactif 7+ jours', 'Pas de code'],
  es: ['Presente', 'Ausente', 'Tarde', 'Justificado', 'Todos presentes', 'Guardar', 'Guardado', 'Fecha', 'Título', 'Mensaje', 'Enviar anuncio', 'Aún no hay anuncios.', 'Inactivo 7+ días', 'Sin código'],
  it: ['Presente', 'Assente', 'In ritardo', 'Giustificato', 'Tutti presenti', 'Salva', 'Salvato', 'Data', 'Titolo', 'Messaggio', 'Invia annuncio', 'Nessun annuncio.', 'Inattivo da 7+ giorni', 'Nessun codice'],
  ja: ['出席', '欠席', '遅刻', '公欠', '全員出席', '保存', '保存しました', '日付', 'タイトル', 'メッセージ', 'お知らせを送る', 'お知らせはまだありません。', '7日以上未ログイン', 'コードなし'],
  pt: ['Presente', 'Ausente', 'Atrasado', 'Justificado', 'Todos presentes', 'Salvar', 'Salvo', 'Data', 'Título', 'Mensagem', 'Enviar aviso', 'Ainda não há avisos.', 'Inativo há 7+ dias', 'Sem código'],
  zh: ['出勤', '缺勤', '迟到', '请假', '全部出勤', '保存', '已保存', '日期', '标题', '内容', '发送公告', '暂无公告。', '7天以上未登录', '无邀请码'],
  ko: ['출석', '결석', '지각', '사유', '전원 출석', '저장', '저장됨', '날짜', '제목', '내용', '공지 보내기', '아직 공지가 없습니다.', '7일 이상 미접속', '코드 없음'],
  nl: ['Aanwezig', 'Afwezig', 'Te laat', 'Verontschuldigd', 'Iedereen aanwezig', 'Opslaan', 'Opgeslagen', 'Datum', 'Titel', 'Bericht', 'Mededeling versturen', 'Nog geen mededelingen.', '7+ dagen inactief', 'Geen code'],
};

export const teachClassT = (locale: Locale): TeachClassStrings =>
  Object.fromEntries(KEYS.map((k, i) => [k, (V[locale] ?? V.en)[i]])) as TeachClassStrings;
