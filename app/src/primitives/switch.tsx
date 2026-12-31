import { Switch as NativeSwitch } from 'react-native';

import { useTheme } from '@/theme/use-theme';

export type SwitchProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
};

export function Switch({ value, onValueChange, label, disabled }: SwitchProps) {
  const theme = useTheme();

  return (
    <NativeSwitch
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      accessibilityLabel={label}
      accessibilityRole="switch"
      trackColor={{ false: theme.color.switchOff, true: theme.color.red }}
      ios_backgroundColor={theme.color.switchOff}
    />
  );
}
