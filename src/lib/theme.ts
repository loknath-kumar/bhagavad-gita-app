export type ThemeName = 'light' | 'sepia' | 'dark';

export type Palette = {
  bg: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  muted: string;
  line: string;
  gold: string;
  goldText: string;
  saffron: string;
  teal: string;
  tealBg: string;
  ornament: string;
  heart: string;
  hero: string;
  heroInk: string;
  heroMuted: string;
  heroAccent: string;
};

export const palettes: Record<ThemeName, Palette> = {
  light: {
    bg: '#F7F1E3',
    surface: '#FFFBF2',
    surfaceAlt: '#EFE3C8',
    ink: '#2B1D14',
    muted: '#6B5644',
    line: '#E6D9BE',
    gold: '#B0812A',
    goldText: '#7A5312',
    saffron: '#A8461A',
    teal: '#1F5E5B',
    tealBg: '#E7EFEA',
    ornament: '#7FA99A',
    heart: '#B3412F',
    hero: '#2E2018',
    heroInk: '#F7F1E3',
    heroMuted: '#D9CBB0',
    heroAccent: '#E2C27A',
  },
  sepia: {
    bg: '#F4EAD5',
    surface: '#F9F1E0',
    surfaceAlt: '#E9DAB8',
    ink: '#2E2014',
    muted: '#66503B',
    line: '#E0D0B0',
    gold: '#A8792A',
    goldText: '#6F4A10',
    saffron: '#9A3F17',
    teal: '#1F5E5B',
    tealBg: '#E6E6D2',
    ornament: '#A88B4A',
    heart: '#A83A28',
    hero: '#3A2A1E',
    heroInk: '#F7F1E3',
    heroMuted: '#D9CBB0',
    heroAccent: '#E2C27A',
  },
  dark: {
    bg: '#1C1510',
    surface: '#251C15',
    surfaceAlt: '#33271D',
    ink: '#EFE6D4',
    muted: '#BFAE92',
    line: '#3A2E24',
    gold: '#C9A24D',
    goldText: '#E2C27A',
    saffron: '#F0A46A',
    teal: '#7CC2BC',
    tealBg: '#1F2A27',
    ornament: '#B8964F',
    heart: '#E07A66',
    hero: '#2A2019',
    heroInk: '#F2E9D8',
    heroMuted: '#BFAE92',
    heroAccent: '#E2C27A',
  },
};

export const fonts = {
  display: 'CormorantGaramond_700Bold',
  displaySemi: 'CormorantGaramond_600SemiBold',
  displayItalic: 'CormorantGaramond_500Medium_Italic',
  ui: 'Inter_400Regular',
  uiMedium: 'Inter_500Medium',
  uiBold: 'Inter_600SemiBold',
  sanskrit: 'TiroDevanagariSanskrit_400Regular',
  hindi: 'NotoSerifDevanagari_400Regular',
};

export const FONT_SIZES = [14, 16, 18, 20, 22] as const;
