import { ActivityIndicator, View } from 'react-native';

import { useTheme, type ColorName } from '@/theme/use-theme';

export type SpinnerProps = {
  tone?: ColorName;
  active?: boolean;
};

export function SpinnerFace({ tone = 'text', active }: SpinnerProps) {
  const theme = useTheme();
  const size = theme.size.iconSmall;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {active ? (
        <ActivityIndicator
          animating
          color={theme.color[tone]}
          size="small"
          style={{ width: size, height: size }}
          accessible={false}
          importantForAccessibility="no-hide-descendants"
        />
      ) : null}
    </View>
  );
}
