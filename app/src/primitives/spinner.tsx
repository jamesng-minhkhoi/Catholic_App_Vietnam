import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { tokens } from '@/theme/tokens.generated';
import { useTheme, type ColorName } from '@/theme/use-theme';

export type SpinnerProps = {
  tone?: ColorName;
  active?: boolean;
};

export function Spinner({ tone = 'text', active = true }: SpinnerProps) {
  const theme = useTheme();
  const [visible, setVisible] = useState(false);
  const size = theme.size.iconSmall;

  useEffect(() => {
    if (!active) return undefined;
    const timer = setTimeout(() => setVisible(true), tokens.motion.spinnerDelayMs);
    return () => {
      clearTimeout(timer);
      setVisible(false);
    };
  }, [active]);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {active && visible ? (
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
