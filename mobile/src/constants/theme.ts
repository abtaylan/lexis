// src/constants/theme.ts — Lexis marka renkleri (web'deki globals.css'ten
// aktarıldı: sky-blue ana renk + mor XP vurgusu + amber/yeşil/kırmızı durum
// renkleri). İki tema (light/dark) — sistem temasına göre otomatik.
export const colors = {
  light: {
    background: '#F8FAFC',
    surface: '#FFFFFF',
    border: '#F1F1F4',
    text: '#111827',
    textSecondary: '#6B7280',
    textMuted: '#9CA3AF',
    primary: '#378ADD',
    primaryPressed: '#2D73C4',
    primarySoft: '#E6F1FB',
    accent: '#534AB7',
    accentSoft: '#EEEDFE',
    success: '#3B6D11',
    successSoft: '#EAF3DE',
    warning: '#854F0B',
    warningSoft: '#FAEEDA',
    danger: '#DC2626',
    dangerSoft: '#FEF2F2',
    amber: '#D97706',
  },
  dark: {
    background: '#0B0F19',
    surface: '#141A26',
    border: '#232A38',
    text: '#F3F4F6',
    textSecondary: '#9CA3AF',
    textMuted: '#6B7280',
    primary: '#4E9CEE',
    primaryPressed: '#3D82CE',
    primarySoft: '#132335',
    accent: '#8B82E8',
    accentSoft: '#211F3D',
    success: '#7BC24B',
    successSoft: '#182B10',
    warning: '#E3A63F',
    warningSoft: '#2E2210',
    danger: '#F87171',
    dangerSoft: '#2C1414',
    amber: '#F0B549',
  },
};

export type ThemeColors = typeof colors.light;

/** Çocuk modu paleti (13 Aralık 2026): çocuk ana menüleri (lacivert/canlı) ile alt ekranların (Clip, Quiz, Lexo-Lexa bölümü...) aynı görünmesi için. */
export const kidColors: ThemeColors = {
  background: '#14286E',
  surface: '#1F3A8F',
  border: '#2E4FB0',
  text: '#FFFFFF',
  textSecondary: '#C9D3F5',
  textMuted: '#9AA9E0',
  primary: '#4C6FFF',
  primaryPressed: '#3A58D8',
  primarySoft: '#2B3F8F',
  accent: '#B07CFF',
  accentSoft: '#3A2F8F',
  success: '#3DDC97',
  successSoft: '#145A55',
  warning: '#FFC83D',
  warningSoft: '#4A3F1A',
  danger: '#FF7A7A',
  dangerSoft: '#4A2646',
  amber: '#FFC83D',
};

export const radius = { sm: 8, md: 12, lg: 16, xl: 20, full: 999 };
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const mixHex = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [r1, g1, b1] = p(a), [r2, g2, b2] = p(b);
  const f = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, '0');
  return `#${f(r1, r2)}${f(g1, g2)}${f(b1, b2)}`;
};

/** Çocuk modu: girilen menünün kutu rengine (tint) göre renkli palet; tint yoksa lacivert. */
export function kidPalette(tint?: string | null): ThemeColors {
  if (!tint || !/^#[0-9a-fA-F]{6}$/.test(tint)) return kidColors;
  const night = '#0A1240';
  return {
    ...kidColors,
    background: mixHex(tint, night, 0.62),
    surface: mixHex(tint, night, 0.38),
    border: mixHex(tint, '#FFFFFF', 0.28),
    primary: mixHex(tint, '#FFFFFF', 0.12),
    primaryPressed: tint,
    primarySoft: mixHex(tint, night, 0.5),
    accent: mixHex(tint, '#FFFFFF', 0.55),
    accentSoft: mixHex(tint, night, 0.45),
    textSecondary: mixHex(tint, '#FFFFFF', 0.8),
    textMuted: mixHex(tint, '#FFFFFF', 0.6),
  };
}
