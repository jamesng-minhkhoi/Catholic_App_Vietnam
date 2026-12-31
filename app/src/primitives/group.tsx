import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

export type GroupVariant = 'page' | 'glass';

export type GroupProps = {
  children?: ReactNode;
  variant?: GroupVariant;
};

export function Group({ children, variant = 'page' }: GroupProps) {
  const theme = useTheme();
  const backgroundColor = variant === 'glass' ? theme.color.glassGroupLight : theme.color.group;

  return (
    <View
      style={[
        styles.group,
        {
          borderRadius: theme.radius.group,
          paddingHorizontal: theme.padding.groupHorizontal,
          backgroundColor,
        },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    width: '100%',
    overflow: 'hidden',
  },
});
