// mobile/src/lib/kidText.ts — Büyük harfe çevirme (Türkçe i/İ ve ı/I kurallarıyla). textTransform:'uppercase' Türkçede 'pekiştir'i 'PEKIŞTIR' yapar; bunun yerine upper() kullanılır.
export function upper(text: string, locale: string): string {
  if (locale === 'tr' || locale === 'az') return text.replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase();
  return text.toUpperCase();
}
