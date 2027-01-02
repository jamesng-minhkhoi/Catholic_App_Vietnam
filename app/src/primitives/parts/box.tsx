import type { ReactNode } from 'react';
import {
  View,
  type AccessibilityRole,
  type AccessibilityState,
  type ViewStyle,
} from 'react-native';

import {
  useTheme,
  type ColorName,
  type RadiusName,
  type SizeName,
  type SpaceName,
  type Theme,
} from '@/theme/use-theme';

type GapName = SpaceName | keyof Theme['gap'];
type PadName = SpaceName | keyof Theme['padding'];
type Align = 'flex-start' | 'center' | 'flex-end' | 'stretch' | 'baseline';
type Justify = 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around' | 'space-evenly';
type BorderName = 'none' | 'divider' | 'chosen';
type CornerName = 'bottomRight';

export type BoxProps = {
  children?: ReactNode;
  background?: ColorName;
  radius?: RadiusName;
  radiusTop?: RadiusName;
  width?: SizeName;
  maxWidth?: SizeName;
  height?: SizeName;
  overlapFeastDot?: boolean;
  minHeight?: SizeName;
  direction?: 'row' | 'column';
  align?: Align;
  justify?: Justify;
  gap?: GapName;
  padX?: PadName;
  padY?: PadName;
  fill?: boolean;
  border?: BorderName;
  corner?: CornerName;
  accessible?: boolean;
  accessibilityRole?: AccessibilityRole;
  accessibilityLabel?: string;
  accessibilityValue?: { min?: number; max?: number; now?: number; text?: string };
  accessibilityState?: AccessibilityState;
  accessibilityElementsHidden?: boolean;
  importantForAccessibility?: 'auto' | 'yes' | 'no' | 'no-hide-descendants';
};

function numberSize(theme: Theme, name?: SizeName): number | undefined {
  if (!name) return undefined;
  const value = theme.size[name];
  return typeof value === 'number' ? value : undefined;
}

function spacingValue(theme: Theme, name: GapName): number {
  if (name in theme.space) return theme.space[name as SpaceName];
  return theme.gap[name as keyof Theme['gap']];
}

function paddingValue(theme: Theme, name: PadName): number {
  if (name in theme.space) return theme.space[name as SpaceName];
  return theme.padding[name as keyof Theme['padding']] as number;
}

function borderStyle(theme: Theme, border: BorderName): ViewStyle {
  if (border === 'divider') {
    return { borderBottomWidth: 1, borderBottomColor: theme.color.divider };
  }
  if (border === 'chosen') {
    return { borderWidth: theme.size.iconStrokeLightGlyph, borderColor: theme.color.text };
  }
  return {};
}

function cornerStyle(theme: Theme, corner?: CornerName): ViewStyle {
  if (corner !== 'bottomRight') return {};
  return { position: 'absolute', right: theme.space.s12, bottom: theme.space.s12 };
}

function topRadiusStyle(theme: Theme, radiusTop?: RadiusName): ViewStyle {
  if (!radiusTop) return {};
  const radius = theme.radius[radiusTop];
  return { borderTopLeftRadius: radius, borderTopRightRadius: radius };
}

function buildStyle(props: BoxProps, theme: Theme): ViewStyle {
  return {
    backgroundColor: props.background ? theme.color[props.background] : undefined,
    borderRadius: props.radius ? theme.radius[props.radius] : undefined,
    width: numberSize(theme, props.width),
    maxWidth: numberSize(theme, props.maxWidth),
    height: numberSize(theme, props.height),
    marginTop: props.overlapFeastDot ? -theme.size.feastDot : undefined,
    minHeight: numberSize(theme, props.minHeight),
    flexDirection: props.direction,
    alignItems: props.align,
    justifyContent: props.justify,
    gap: props.gap ? spacingValue(theme, props.gap) : undefined,
    paddingHorizontal: props.padX ? paddingValue(theme, props.padX) : undefined,
    paddingVertical: props.padY ? paddingValue(theme, props.padY) : undefined,
    flex: props.fill ? 1 : undefined,
    alignSelf: props.fill ? 'stretch' : undefined,
    ...borderStyle(theme, props.border ?? 'none'),
    ...cornerStyle(theme, props.corner),
    ...topRadiusStyle(theme, props.radiusTop),
  };
}

export function Box(props: BoxProps) {
  const theme = useTheme();
  return (
    <View
      style={buildStyle(props, theme)}
      accessible={props.accessible}
      accessibilityRole={props.accessibilityRole}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityValue={props.accessibilityValue}
      accessibilityState={props.accessibilityState}
      accessibilityElementsHidden={props.accessibilityElementsHidden}
      importantForAccessibility={props.importantForAccessibility}
    >
      {props.children}
    </View>
  );
}
