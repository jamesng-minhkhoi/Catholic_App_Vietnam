import type { ReactElement } from 'react';
import { ScrollView, View } from 'react-native';
import { useTheme } from '@/theme/use-theme';
import { useLargeText } from './use-large-text';
import { Stack } from '../stack';

/** Horizontal content lane, with the existing large-text one-column access path.
 * Uses established feast-card width and horizontal spacing, no new visual tokens. */
export function ScrollRail<T>({ data, keyExtractor, renderItem }: { data: readonly T[]; keyExtractor: (item: T) => string; renderItem: (item: T) => ReactElement }) {
  const theme = useTheme(); const large = useLargeText();
  if (large) return <Stack gap="s8">{data.map(item => <View key={keyExtractor(item)}>{renderItem(item)}</View>)}</Stack>;
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: theme.space.s8 }}>
    {data.map(item => <View key={keyExtractor(item)} style={{ width: theme.size.feastCard }}>{renderItem(item)}</View>)}
  </ScrollView>;
}
