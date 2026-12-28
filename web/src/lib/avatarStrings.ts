// Profil resmi metinleri (13 dil).
import type { Locale } from '@/lib/i18n';

type AvatarStrings = { add: string; change: string; remove: string; fail: string; permission: string };

const STRINGS: Record<string, AvatarStrings> = {
  tr: { add: 'Fotoğraf ekle', change: 'Fotoğrafı değiştir', remove: 'Kaldır', fail: 'Profil resmi yüklenemedi.', permission: 'Galeri erişim izni vermelisin.' },
  en: { add: 'Add photo', change: 'Change photo', remove: 'Remove', fail: 'Could not upload the photo.', permission: 'Please allow access to your photos.' },
  ar: { add: 'إضافة صورة', change: 'تغيير الصورة', remove: 'إزالة', fail: 'تعذّر رفع الصورة.', permission: 'يرجى السماح بالوصول إلى الصور.' },
  ru: { add: 'Добавить фото', change: 'Изменить фото', remove: 'Удалить', fail: 'Не удалось загрузить фото.', permission: 'Разрешите доступ к фотографиям.' },
  de: { add: 'Foto hinzufügen', change: 'Foto ändern', remove: 'Entfernen', fail: 'Foto konnte nicht hochgeladen werden.', permission: 'Bitte erlaube den Zugriff auf deine Fotos.' },
  fr: { add: 'Ajouter une photo', change: 'Changer la photo', remove: 'Supprimer', fail: "Impossible d'envoyer la photo.", permission: 'Autorise l’accès à tes photos.' },
  es: { add: 'Añadir foto', change: 'Cambiar foto', remove: 'Quitar', fail: 'No se pudo subir la foto.', permission: 'Permite el acceso a tus fotos.' },
  it: { add: 'Aggiungi foto', change: 'Cambia foto', remove: 'Rimuovi', fail: 'Impossibile caricare la foto.', permission: "Consenti l'accesso alle foto." },
  ja: { add: '写真を追加', change: '写真を変更', remove: '削除', fail: '写真をアップロードできませんでした。', permission: '写真へのアクセスを許可してください。' },
  pt: { add: 'Adicionar foto', change: 'Alterar foto', remove: 'Remover', fail: 'Não foi possível enviar a foto.', permission: 'Permita o acesso às suas fotos.' },
  nl: { add: 'Foto toevoegen', change: 'Foto wijzigen', remove: 'Verwijderen', fail: 'Foto uploaden mislukt.', permission: "Geef toegang tot je foto's." },
  ko: { add: '사진 추가', change: '사진 변경', remove: '삭제', fail: '사진을 업로드하지 못했습니다.', permission: '사진 접근을 허용해 주세요.' },
  zh: { add: '添加照片', change: '更换照片', remove: '移除', fail: '无法上传照片。', permission: '请允许访问照片。' },
};

export function avatarT(locale: Locale): AvatarStrings {
  return STRINGS[locale] ?? STRINGS.en;
}
