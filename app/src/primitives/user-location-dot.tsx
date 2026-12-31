import { View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

export type UserLocationDotProps = {
  visible?: boolean;
  label?: string;
};

export function UserLocationDot({ visible = true, label }: UserLocationDotProps) {
  const theme = useTheme();

  if (!visible) return null;

  const side = theme.size.userLocationDot;

  return (
    <View
      accessible={Boolean(label)}
      accessibilityRole="image"
      accessibilityLabel={label}
      style={{
        width: side,
        height: side,
        borderRadius: theme.radius.circle,
        backgroundColor: theme.color.userLocation,
        borderWidth: theme.size.userLocationBorder,
        borderColor: theme.color.onPhoto,
        boxShadow: theme.shadow.userLocationHalo,
      }}
    />
  );
}
