import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

export function RailLine({ hidden }: { hidden?: boolean }) {
  const theme = useTheme();

  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={[
        styles.line,
        {
          width: theme.size.timelineLine,
          borderRadius: theme.radius.timelineLine,
          backgroundColor: hidden ? undefined : theme.color.timelineLine,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  line: {
    flex: 1,
    alignSelf: 'center',
  },
});
