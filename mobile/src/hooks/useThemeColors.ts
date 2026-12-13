import { colors, kidPalette, type ThemeColors } from '@/constants/theme';
import { useThemeMode } from '@/store/theme';
import { useIsKidMode } from '@/store/kidMode';
import { useKidTint } from '@/store/kidTint';

/** Çocuk modunda tüm ekranlar (alt menüler dahil) çocuk paletini kullanır; menü rengi varsa o tonlarda. */
export function useThemeColors(): ThemeColors {
  const { scheme } = useThemeMode();
  const kid = useIsKidMode();
  const tint = useKidTint();
  return kid ? kidPalette(tint) : colors[scheme];
}
