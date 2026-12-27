// lib/teachDates.ts — Teach tarih yardımcıları.

/** 0 = Pazar (JS getDay) için yerel gün adı. 3 Ocak 2027 Pazar'dır. */
export const weekdayName = (day: number, locale: string) =>
  new Date(2027, 0, 3 + day).toLocaleDateString(locale, { weekday: 'long' });

export const daysLeft = (iso: string) => Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000));

export const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
