import type { ReactNode } from 'react';
import { View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';

export type HelperNoteProps = {
  children?: ReactNode;
  onGlass?: boolean;
};

export function HelperNote({ children, onGlass }: HelperNoteProps) {
  const theme = useTheme();
  const tone = onGlass ? 'textQuietOnGlass' : 'textQuiet';

  return (
    <View style={{ width: '100%', paddingHorizontal: theme.space.s4 }}>
      <AppText type="label" tone={tone}>{children}</AppText>
    </View>
  );
}
