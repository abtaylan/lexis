import { colors, kidColors, type ThemeColors } from '@/constants/theme';
import { useThemeMode } from '@/store/theme';
import { useIsKidMode } from '@/store/kidMode';

/** Çocuk modunda tüm ekranlar (alt menüler dahil) çocuk paletini kullanır. */
export function useThemeColors(): ThemeColors {
  const { scheme } = useThemeMode();
  const kid = useIsKidMode();
  return kid ? kidColors : colors[scheme];
}
