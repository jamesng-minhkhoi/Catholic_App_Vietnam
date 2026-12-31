import { useState } from 'react';
import { Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '@/theme/use-theme';
import { Button } from './button';

export type DateWheelProps = {
  value: Date;
  mode?: 'date' | 'time';
  label: string;
  locale: string;
  onChange: (date: Date) => void;
};

export function DateWheel({ value, label, locale, mode = 'date', onChange }: DateWheelProps) {
  const theme = useTheme();
  const [open, show] = useState(false);
  const android = Platform.OS === 'android';
  if (android && !open) return <Button label={label} variant="second" onPress={() => show(true)} />;
  return (
    <DateTimePicker mode={mode} display={android ? 'default' : 'spinner'} value={value} locale={locale}
      accessibilityLabel={label} themeVariant={theme.dark ? 'dark' : 'light'} accentColor={theme.color.red}
      onDismiss={() => show(false)} onValueChange={(_, next) => {
        if (android) show(false);
        onChange(next);
      }} />
  );
}
