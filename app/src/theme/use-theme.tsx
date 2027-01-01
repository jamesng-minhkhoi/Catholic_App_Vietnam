import { createContext, useContext, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { tokens } from './tokens.generated';

type ColorEntry = { readonly light: string; readonly dark?: string };
type Xy = { readonly x: number; readonly y: number };
type RawGradient = { readonly colors: readonly string[]; readonly locations: readonly number[]; readonly start: Xy; readonly end: Xy };
type RawShadow = { readonly x: number; readonly y: number; readonly blur: number; readonly spread: number; readonly color: string; readonly inset: boolean };

export type ColorName = keyof typeof tokens.color;
export type TypeName = keyof typeof tokens.type;
export type SpaceName = keyof typeof tokens.space;
export type RadiusName = keyof typeof tokens.radius;
export type SizeName = keyof typeof tokens.size;
export type GradientName = keyof typeof tokens.gradient;
export type ShadowName = keyof typeof tokens.shadow;

export type TextStyleToken = { readonly fontFamily: string; readonly fontSize: number; readonly lineHeight: number; readonly letterSpacing: number };
export type GradientValue = {
  readonly colors: readonly [string, string, ...string[]];
  readonly locations: readonly [number, number, ...number[]];
  readonly start: Xy;
  readonly end: Xy;
};
export type ShadowValue = readonly {
  readonly offsetX: number;
  readonly offsetY: number;
  readonly blurRadius: number;
  readonly spreadDistance: number;
  readonly color: string;
  readonly inset: boolean;
}[];

const colorEntries = tokens.color as Record<ColorName, ColorEntry>;
const colorNames = Object.keys(colorEntries) as ColorName[];

function pickColors(dark: boolean): Record<ColorName, string> {
  const result = {} as Record<ColorName, string>;
  for (const name of colorNames) {
    const entry = colorEntries[name];
    result[name] = dark ? (entry.dark ?? entry.light) : entry.light;
  }
  return result;
}

const lightColors = pickColors(false);
const darkColors = pickColors(true);
const font = { ...tokens.font, regular: 'HankenGrotesk_400Regular', medium: 'HankenGrotesk_500Medium', editorialRegular: 'SourceSerif4_400Regular', editorialMedium: 'SourceSerif4_500Medium' } as const;
const trackingFor: Partial<Record<TypeName, keyof typeof tokens.font>> = {
  havenMonth: 'titleTracking', havenFeast: 'sectionTracking', havenReading: 'cardTitleTracking', havenLarge: 'cardTitleTracking',
  numberPage: 'numberTracking', number: 'numberTracking', title: 'titleTracking', name: 'titleTracking',
  section: 'sectionTracking', cardTitle: 'cardTitleTracking', dropCap: 'dropCapTracking',
};

function buildType(): Record<TypeName, TextStyleToken> {
  const result = {} as Record<TypeName, TextStyleToken>;
  for (const name of Object.keys(tokens.type) as TypeName[]) {
    const entry = tokens.type[name];
    const isMedium = entry.weight === 500;
    const trackingKey = trackingFor[name];
    const em = trackingKey ? Number.parseFloat(tokens.font[trackingKey]) : 0;
    result[name] = {
      fontFamily: 'family' in entry && entry.family === 'editorial'
        ? (isMedium ? font.editorialMedium : font.editorialRegular)
        : (isMedium ? font.medium : font.regular),
      fontSize: entry.size,
      lineHeight: entry.line,
      letterSpacing: em * entry.size,
    };
  }
  return result;
}

const type = buildType();
const radius = { ...tokens.radius, pill: 9999, circle: 9999 } as const;
const darkGradientReplacement: Partial<Record<GradientName, GradientName>> = {
  buttonSecond: 'buttonSecondDark', buttonChosen: 'buttonChosenDark', edgeTabBarLight: 'edgeTabBarDark',
  edgeStatusBarLight: 'edgeStatusBarDark', edgeReaderNavFadeLight: 'edgeReaderNavFadeDark',
};
const darkShadowReplacement: Partial<Record<ShadowName, ShadowName>> = {
  buttonSecond: 'buttonSecondDark', buttonChosen: 'buttonChosenDark',
};

function buildGradients(dark: boolean): Record<GradientName, GradientValue> {
  const result = {} as Record<GradientName, GradientValue>;
  for (const name of Object.keys(tokens.gradient) as GradientName[]) {
    const sourceName = dark ? (darkGradientReplacement[name] ?? name) : name;
    const source = tokens.gradient[sourceName] as RawGradient;
    result[name] = {
      colors: source.colors as GradientValue['colors'],
      locations: source.locations as GradientValue['locations'],
      start: source.start,
      end: source.end,
    };
  }
  return result;
}

function toShadow(source: readonly RawShadow[]): ShadowValue {
  return source.map((item) => ({
    offsetX: item.x, offsetY: item.y, blurRadius: item.blur, spreadDistance: item.spread,
    color: item.color, inset: item.inset,
  }));
}

function buildShadows(dark: boolean): Record<ShadowName, ShadowValue> {
  const result = {} as Record<ShadowName, ShadowValue>;
  for (const name of Object.keys(tokens.shadow) as ShadowName[]) {
    const sourceName = dark ? (darkShadowReplacement[name] ?? name) : name;
    result[name] = toShadow(tokens.shadow[sourceName] as readonly RawShadow[]);
  }
  return result;
}

const shared = {
  haven: tokens.haven, type, font, radius, size: tokens.size, edge: tokens.edge, space: tokens.space,
  gap: tokens.gap, padding: tokens.padding, blur: tokens.blur, motion: tokens.motion,
} as const;
const lightTheme = { ...shared, dark: false, color: lightColors, gradient: buildGradients(false), shadow: buildShadows(false) } as const;
const darkTheme = { ...shared, dark: true, color: darkColors, gradient: buildGradients(true), shadow: buildShadows(true) } as const;

export type Theme = typeof lightTheme | typeof darkTheme;
export type ThemeScopeMode = 'light' | 'dark' | 'system';
const ThemeScopeContext = createContext<Exclude<ThemeScopeMode, 'system'> | null>(null);

export type ThemeScopeProps = { mode?: ThemeScopeMode; children: ReactNode };
export function ThemeScope({ mode = 'system', children }: ThemeScopeProps) {
  const value = mode === 'system' ? null : mode;
  return <ThemeScopeContext.Provider value={value}>{children}</ThemeScopeContext.Provider>;
}

export function useTheme(): Theme {
  const phone = useColorScheme();
  const forced = useContext(ThemeScopeContext);
  return (forced ? forced === 'dark' : phone === 'dark') ? darkTheme : lightTheme;
}
