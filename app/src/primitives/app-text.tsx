import { TextScaleContext } from './parts/text-scale-context';
import { useLargeText } from '@/primitives/parts/use-large-text';
import { useContext, type ReactNode } from 'react';
import type { AccessibilityRole } from 'react-native';
import { Text } from 'react-native';
import { useAccessibilityFocus, useAnnounceText } from './parts/use-accessibility-focus';

import { useTheme, type ColorName, type TypeName, type Theme } from '@/theme/use-theme';

export function readingStyle(theme: Theme, step = 0) {
  const { reading, cardTitle, section } = theme.type;
  if (!step) return reading;
  const fontSize = step < 0 ? cardTitle.fontSize : section.fontSize;
  return { ...reading, fontSize, lineHeight: reading.lineHeight * fontSize / reading.fontSize };
}

export type AppTextProps = {
  textStep?: number;
  children?: ReactNode;
  type?: TypeName;
  tone?: ColorName;
  align?: 'left' | 'center' | 'right' | 'auto';
  underline?: boolean;
  fitNumber?: boolean;
  lines?: number;
  role?: AccessibilityRole;
  label?: string;
  requestAccessibilityFocus?: boolean;
  live?: boolean;
};

function messageFor(live: boolean | undefined, label: string | undefined, children: ReactNode) {
  return live ? (label ?? (typeof children === 'string' ? children : undefined)) : undefined;
}

function stylesFor(props: AppTextProps, large: boolean, theme: Theme) {
  const { type = 'body', textStep, tone = 'text', align, underline, fitNumber } = props;
  return {
    ...(type === 'reading' ? readingStyle(theme, textStep) : theme.type[type]),
    ...(large && (fitNumber || type === 'textSizeLargeGlyph') ? { lineHeight: undefined } : {}),
    top: type === 'number' && !large ? (theme.type.number.lineHeight - theme.type.number.fontSize) / 2 : undefined,
    color: theme.color[tone],
    textAlign: align,
    ...(underline ? { textDecorationLine: 'underline' as const, textDecorationColor: theme.color.iconMuted } : {}),
  };
}

export function AppText(props: AppTextProps) {
  const { children, fitNumber, lines, role, label, requestAccessibilityFocus, live } = props;
  const focusRef = useAccessibilityFocus(requestAccessibilityFocus);
  useAnnounceText(messageFor(live, label, children));
  const large = useLargeText();
  const theme = useTheme();
  const style = stylesFor(props, large, theme);
  return (
    <Text
      ref={requestAccessibilityFocus ? focusRef : undefined}
      accessible={requestAccessibilityFocus || undefined}
      accessibilityLiveRegion={live ? "polite" : undefined}
      style={style}
      numberOfLines={fitNumber ? 1 : lines}
      adjustsFontSizeToFit={fitNumber}
      accessibilityRole={role}
      accessibilityLabel={label}
      allowFontScaling
      {...useContext(TextScaleContext)}
    >
      {children}
    </Text>
  );
}
