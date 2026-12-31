import type { ReactNode } from 'react';
import type { AccessibilityRole } from 'react-native';
import { Text } from 'react-native';

import { useTheme, type ColorName, type TypeName } from '@/theme/use-theme';

export type AppTextProps = {
  children?: ReactNode;
  type?: TypeName;
  tone?: ColorName;
  align?: 'left' | 'center' | 'right' | 'auto';
  lines?: number;
  role?: AccessibilityRole;
  label?: string;
};

export function AppText({
  children,
  type = 'body',
  tone = 'text',
  align,
  lines,
  role,
  label,
}: AppTextProps) {
  const theme = useTheme();
  const style = {
    ...theme.type[type],
    color: theme.color[tone],
    textAlign: align,
  };

  return (
    <Text
      style={style}
      numberOfLines={lines}
      accessibilityRole={role}
      accessibilityLabel={label}
      allowFontScaling
    >
      {children}
    </Text>
  );
}
