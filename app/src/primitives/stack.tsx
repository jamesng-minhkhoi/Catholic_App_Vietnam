import type { ReactNode } from 'react';
import { useLargeText } from './parts/use-large-text';
import { View } from 'react-native';

import { tokens } from '@/theme/tokens.generated';
import { useTheme, type SpaceName, type Theme } from '@/theme/use-theme';

type StackAlign = 'flex-start' | 'center' | 'flex-end' | 'stretch' | 'baseline';
type StackJustify = 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around' | 'space-evenly';
type GapName = 'reading' | keyof typeof tokens.gap | SpaceName;

type PadName =
  | SpaceName
  | 'tabBar'
  | 'floatingSheetInset'
  | 'chipEmojiLeft'
  | 'chipEmojiRight'
  | 'groupHorizontal'
  | 'chipHorizontal'
  | 'buttonHorizontal'
  | 'sheetTop';

export type StackProps = {
  children?: ReactNode;
  direction?: 'row' | 'column';
  gap?: GapName;
  pad?: PadName;
  padX?: PadName;
  padY?: PadName;
  align?: StackAlign;
  justify?: StackJustify;
  wrap?: boolean;
  stackAtLargeText?: boolean;
  stackAlign?: StackAlign;
  fill?: boolean;
};

function paddingValue(pad: PadName): number {
  if (pad in tokens.space) return tokens.space[pad as SpaceName];
  return tokens.padding[pad as Exclude<PadName, SpaceName>];
}

function gapValue(gap: GapName, theme: Theme): number {
  if (gap === 'reading') return theme.space.s16 + theme.space.s2;
  if (gap in tokens.space) return tokens.space[gap as SpaceName];
  return theme.gap[gap as keyof typeof tokens.gap];
}

function arrangement(direction: StackProps['direction'], collapse: boolean, fill?: boolean) {
  const flexDirection: StackProps['direction'] = collapse ? 'column' : direction;
  return { flexDirection, flex: fill && !collapse ? 1 : undefined };
}

export function Stack({
  children,
  direction = 'column',
  gap,
  pad,
  padX,
  padY,
  align,
  justify,
  wrap,
  stackAtLargeText,
  stackAlign,
  fill,
}: StackProps) {
  const theme = useTheme();
  const large = useLargeText();
  const collapse = Boolean(large && stackAtLargeText);
  const style = {
    ...arrangement(direction, collapse, fill),
    gap: gap ? gapValue(gap, theme) : undefined,
    padding: pad ? paddingValue(pad) : undefined,
    paddingHorizontal: padX ? paddingValue(padX) : undefined,
    paddingVertical: padY ? paddingValue(padY) : undefined,
    alignItems: collapse && stackAlign ? stackAlign : align,
    justifyContent: justify,
    flexWrap: wrap ? ('wrap' as const) : undefined,
  };

  return <View style={style}>{children}</View>;
}
