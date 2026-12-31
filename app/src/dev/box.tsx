import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

export type BoxProps = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  accessible?: boolean;
};

export function Box({ children, style, accessible }: BoxProps) {
  return <View style={style} accessible={accessible}>{children}</View>;
}
