import { palettes, type Palette, FONT_SIZES } from '@/lib/theme';
import { useStore } from '@/lib/store';

export function usePalette(): Palette {
  return palettes[useStore((s) => s.prefs.theme)];
}

/** Base reading size in px from the user's font-size preference. */
export function useReadingSize(): number {
  const i = useStore((s) => s.prefs.fontSizeIndex);
  return FONT_SIZES[Math.min(Math.max(i, 0), FONT_SIZES.length - 1)];
}
