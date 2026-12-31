import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

import { FieldError } from './field-error';
import { focusRingStyle } from './parts/focus';

export type LongTextFieldVariant = 'note' | 'grouped';

export type LongTextFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  label?: string;
  variant?: LongTextFieldVariant;
  error?: string;
  editable?: boolean;
};

export function LongTextField({
  value,
  onChangeText,
  placeholder,
  label,
  variant = 'note',
  error,
  editable = true,
}: LongTextFieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const grouped = variant === 'grouped';
  const focusStyle = focusRingStyle(focused, theme.dark);
  const type = grouped ? theme.type.body : theme.type.reading;
  const fieldStyle = [
    styles.field,
    {
      minHeight: theme.size.textAreaMin,
      borderRadius: grouped ? theme.radius.group : undefined,
      backgroundColor: grouped ? theme.color.group : undefined,
      paddingVertical: grouped ? theme.padding.textArea[0] : undefined,
      paddingHorizontal: grouped ? theme.padding.textArea[1] : undefined,
    },
    focusStyle,
  ];

  return (
    <View style={[styles.wrap, { gap: theme.gap.pairTight }]}>
      <View style={fieldStyle}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.color.textQuiet}
          accessibilityLabel={label ?? placeholder}
          editable={editable}
          multiline
          textAlignVertical="top"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, { ...type, color: theme.color.text }]}
        />
      </View>
      <FieldError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%' },
  field: { width: '100%' },
  input: { flex: 1, padding: 0 },
});
