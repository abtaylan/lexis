// src/i18n/notificationsStrings.ts — Bildirimler ekranı sözlüğü.
// FRIENDS_STRINGS / MESSAGES_STRINGS ile aynı standalone desen: ekran
// bunu doğrudan import edip `NOTIFICATIONS_STRINGS[locale] ?? .tr` ile
// kullanır (bkz. dashboard.tsx / messages.tsx).
import type { Locale } from './locales';

export interface NotificationsStrings {
  title: string;
  markAllRead: string;
  empty: string;
  emptySub: string;
  error: string;
  clearAll: string;
  clearAllConfirm: string;
  clearAllBtn: string;
  deleteBtn: string;
}

export const NOTIFICATIONS_STRINGS: Record<Locale, NotificationsStrings> = {
  tr: {
    title: 'Bildirimler',
    markAllRead: 'Tümünü okundu işaretle',
    empty: 'Henüz bildirimin yok',
    emptySub: 'Yeni mesaj, arkadaşlık isteği ve ödüller burada görünecek.',
    error: 'Bildirimler yüklenemedi.',
    clearAll: 'Tümünü temizle',
    clearAllConfirm: 'Tüm bildirimler kalıcı olarak silinsin mi?',
    clearAllBtn: 'Temizle',
    deleteBtn: 'Sil',
  },
  en: {
    title: 'Notifications',
    markAllRead: 'Mark all as read',
    empty: 'No notifications yet',
    emptySub: 'New messages, friend requests, and rewards will show up here.',
    error: 'Could not load notifications.',
    clearAll: 'Clear all',
    clearAllConfirm: 'Permanently delete all notifications?',
    clearAllBtn: 'Clear',
    deleteBtn: 'Delete',
  },
  nl: { title: "Meldingen", markAllRead: "Alles als gelezen markeren", empty: "Nog geen meldingen", emptySub: "Nieuwe berichten, vriendschapsverzoeken en beloningen verschijnen hier.", error: "Meldingen konden niet worden geladen.", clearAll: "Alles wissen", clearAllConfirm: "Alle meldingen definitief verwijderen?", clearAllBtn: "Wissen", deleteBtn: "Verwijderen" },
  de: {
    title: 'Benachrichtigungen',
    markAllRead: 'Alle als gelesen markieren',
    empty: 'Noch keine Benachrichtigungen',
    emptySub: 'Neue Nachrichten, Freundschaftsanfragen und Belohnungen erscheinen hier.',
    error: 'Benachrichtigungen konnten nicht geladen werden.',
    clearAll: 'Alle löschen',
    clearAllConfirm: 'Sollen alle Benachrichtigungen dauerhaft gelöscht werden?',
    clearAllBtn: 'Löschen',
    deleteBtn: 'Löschen',
  },
  fr: {
    title: 'Notifications',
    markAllRead: 'Tout marquer comme lu',
    empty: 'Aucune notification pour le moment',
    emptySub: 'Les nouveaux messages, demandes d’ami et récompenses apparaîtront ici.',
    error: 'Impossible de charger les notifications.',
    clearAll: 'Tout effacer',
    clearAllConfirm: 'Supprimer définitivement toutes les notifications ?',
    clearAllBtn: 'Effacer',
    deleteBtn: 'Supprimer',
  },
  es: {
    title: 'Notificaciones',
    markAllRead: 'Marcar todo como leído',
    empty: 'Aún no tienes notificaciones',
    emptySub: 'Los nuevos mensajes, solicitudes de amistad y recompensas aparecerán aquí.',
    error: 'No se pudieron cargar las notificaciones.',
    clearAll: 'Borrar todo',
    clearAllConfirm: '¿Eliminar permanentemente todas las notificaciones?',
    clearAllBtn: 'Borrar',
    deleteBtn: 'Eliminar',
  },
  it: {
    title: 'Notifiche',
    markAllRead: 'Segna tutte come lette',
    empty: 'Nessuna notifica per ora',
    emptySub: 'Nuovi messaggi, richieste di amicizia e premi appariranno qui.',
    error: 'Impossibile caricare le notifiche.',
    clearAll: 'Cancella tutto',
    clearAllConfirm: 'Eliminare definitivamente tutte le notifiche?',
    clearAllBtn: 'Cancella',
    deleteBtn: 'Elimina',
  },
  ar: {
    title: 'الإشعارات',
    markAllRead: 'وضع علامة مقروء على الكل',
    empty: 'لا توجد إشعارات بعد',
    emptySub: 'ستظهر هنا الرسائل الجديدة وطلبات الصداقة والمكافآت.',
    error: 'تعذّر تحميل الإشعارات.',
    clearAll: 'مسح الكل',
    clearAllConfirm: 'هل تريد حذف جميع الإشعارات نهائيًا؟',
    clearAllBtn: 'مسح',
    deleteBtn: 'حذف',
  },
  ru: {
    title: 'Уведомления',
    markAllRead: 'Отметить всё как прочитанное',
    empty: 'Пока нет уведомлений',
    emptySub: 'Здесь будут появляться новые сообщения, заявки в друзья и награды.',
    error: 'Не удалось загрузить уведомления.',
    clearAll: 'Очистить всё',
    clearAllConfirm: 'Удалить все уведомления без возможности восстановления?',
    clearAllBtn: 'Очистить',
    deleteBtn: 'Удалить',
  },
  ja: {
    title: '通知',
    markAllRead: 'すべて既読にする',
    empty: 'まだ通知はありません',
    emptySub: '新着メッセージ、フレンド申請、報酬がここに表示されます。',
    error: '通知を読み込めませんでした。',
    clearAll: 'すべて削除',
    clearAllConfirm: 'すべての通知を完全に削除しますか?',
    clearAllBtn: '削除',
    deleteBtn: '削除',
  },
  pt: {
    title: 'Notificações',
    markAllRead: 'Marcar tudo como lido',
    empty: 'Ainda não tens notificações',
    emptySub: 'As novas mensagens, pedidos de amizade e recompensas vão aparecer aqui.',
    error: 'Não foi possível carregar as notificações.',
    clearAll: 'Limpar tudo',
    clearAllConfirm: 'Eliminar permanentemente todas as notificações?',
    clearAllBtn: 'Limpar',
    deleteBtn: 'Eliminar',
  },
};
