import type { ReactNode } from 'react';
import { Text } from 'react-native';

import { useTheme, type ColorName } from '@/theme/use-theme';

export type SmallTextSize = 'small' | 'label' | 'body';

export type SmallTextProps = {
  children?: ReactNode;
  size?: SmallTextSize;
  tone?: ColorName;
  raised?: boolean;
  label?: string;
};

export function SmallText({ children, size = 'small', tone = 'textQuiet', raised, label }: SmallTextProps) {
  const theme = useTheme();
  const style = {
    ...theme.type[size],
    color: theme.color[tone],
    alignSelf: raised ? ('flex-start' as const) : undefined,
  };

  return (
    <Text style={style} accessibilityLabel={label} allowFontScaling>
      {children}
    </Text>
  );
}
