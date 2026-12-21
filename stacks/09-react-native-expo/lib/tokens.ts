// Semantic tokens — the ONLY file in this starter where raw colour values
// may live (native form of core/tokens.css; values are the sRGB renderings
// in core/tokens.json, which is generated from the OKLCH source of truth).
// Dark status-foregrounds are absent from tokens.json; they use the dark
// background value, matching tokens.css dark --*-foreground (near-black).
// Regenerate when the palette changes; screens use className tokens
// (bg-background, text-foreground, border-border, ...) or `tokens` below
// for non-className props (icon colour, navigation header).
export const lightTokens = {
  background: '#f9fafc',
  surface: '#f1f4f6',
  card: '#ffffff',
  cardForeground: '#0c1015',
  elevated: '#f5f7f9',
  popover: '#ffffff',
  popoverForeground: '#0c1015',
  foreground: '#0c1015',
  muted: '#eef0f3',
  mutedForeground: '#575e67',
  primary: '#1069da',
  primaryForeground: '#fcfcfc',
  secondary: '#eef0f3',
  secondaryForeground: '#12161b',
  accent: '#ebeff2',
  accentForeground: '#12161b',
  success: '#017944',
  successForeground: '#fcfcfc',
  warning: '#8c6101',
  warningForeground: '#fcfcfc',
  destructive: '#bd3933',
  destructiveForeground: '#fcfcfc',
  info: '#026eae',
  infoForeground: '#fcfcfc',
  border: '#dbdee2',
  borderStrong: '#c0c5c9',
  input: '#d4d8dc',
  ring: '#1069da',
  primarySubtle: '#e2ecfa',
  primaryBorder: '#acc9f4',
  successSubtle: '#e3ede6',
  successBorder: '#adcdb7',
  warningSubtle: '#f0eae1',
  warningBorder: '#d4c3a9',
  destructiveSubtle: '#f8e7e4',
  destructiveBorder: '#edb8b2',
  infoSubtle: '#e2ecf5',
  infoBorder: '#acc9e2',
} as const;

export const darkTokens = {
  background: '#05080c',
  surface: '#090e13',
  card: '#0f141b',
  cardForeground: '#eff2f5',
  elevated: '#181d24',
  popover: '#0f141b',
  popoverForeground: '#eff2f5',
  foreground: '#eff2f5',
  muted: '#151a20',
  mutedForeground: '#969ca3',
  primary: '#3f93f7',
  primaryForeground: '#fcfcfc',
  secondary: '#151a20',
  secondaryForeground: '#eff2f5',
  accent: '#181d24',
  accentForeground: '#eff2f5',
  success: '#57bc80',
  successForeground: '#05080c',
  warning: '#d19936',
  warningForeground: '#120c04',
  destructive: '#fd7468',
  destructiveForeground: '#05080c',
  info: '#56acf0',
  infoForeground: '#05080c',
  border: '#22272e',
  borderStrong: '#343b44',
  input: '#2d333b',
  ring: '#3f93f7',
  primarySubtle: '#0b1522',
  primaryBorder: '#1b395e',
  successSubtle: '#0b1910',
  successBorder: '#224730',
  warningSubtle: '#1c1407',
  warningBorder: '#4f3a16',
  destructiveSubtle: '#21100e',
  destructiveBorder: '#5f2d28',
  infoSubtle: '#0b1620',
  infoBorder: '#21415b',
} as const;

export type ThemeName = 'light' | 'dark';
export type Tokens = Record<keyof typeof lightTokens, string>;
export const tokensByTheme: Record<ThemeName, Tokens> = {
  light: lightTokens,
  dark: darkTokens,
};
// CSS-variable form for NativeWind vars(): tailwind.config.js maps every
// semantic colour to rgb(var(--color-<name>) / <alpha-value>).
function rgbTriplet(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}
export function tokenVars(theme: ThemeName): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(tokensByTheme[theme])) {
    const kebab = key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
    out[`--color-${kebab}`] = rgbTriplet(value);
  }
  return out;
}
export const radius = { sm: 6, md: 8, lg: 12, xl: 16 } as const;
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48 } as const;
