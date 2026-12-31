import { useLargeText } from '@/primitives/parts/use-large-text';
import type { ReactNode } from 'react';
import type { AccessibilityRole } from 'react-native';
import { Text } from 'react-native';

import { useTheme, type ColorName, type TypeName } from '@/theme/use-theme';

export type AppTextProps = {
  children?: ReactNode;
  type?: TypeName;
  tone?: ColorName;
  align?: 'left' | 'center' | 'right' | 'auto';
  fitNumber?: boolean;
  lines?: number;
  role?: AccessibilityRole;
  label?: string;
};

export function AppText({
  children,
  type = 'body',
  tone = 'text',
  align,
  fitNumber,
  lines,
  role,
  label,
}: AppTextProps) {
  const large = useLargeText();
  const theme = useTheme();
  const style = {
    ...theme.type[type],
    ...(large && (fitNumber || type === 'textSizeLargeGlyph') ? { lineHeight: undefined } : {}),
    top: type === 'number' && !large ? (theme.type.number.lineHeight - theme.type.number.fontSize) / 2 : undefined,
    color: theme.color[tone],
    textAlign: align,
  };

  return (
    <Text
      style={style}
      numberOfLines={fitNumber ? 1 : lines}
      adjustsFontSizeToFit={fitNumber}
      accessibilityRole={role}
      accessibilityLabel={label}
      allowFontScaling
    >
      {children}
    </Text>
  );
}
