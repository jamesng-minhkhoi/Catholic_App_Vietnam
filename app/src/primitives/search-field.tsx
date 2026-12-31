import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

import { Icon } from './icon';
import { Press } from './press';
import { focusRingStyle } from './parts/focus';

export type SearchFieldVariant = 'bible' | 'churches';

export type SearchFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  label?: string;
  clearLabel: string;
  variant?: SearchFieldVariant;
  onClear?: () => void;
  editable?: boolean;
  autoFocus?: boolean;
};

export function SearchField({
  value,
  onChangeText,
  placeholder,
  label,
  clearLabel,
  variant = 'bible',
  onClear,
  editable = true,
  autoFocus,
}: SearchFieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const radius = theme.radius.pill;
  const focusStyle = focusRingStyle(focused, theme.dark);

  const clear = () => {
    onChangeText('');
    onClear?.();
  };

  return (
    <View
      style={[
        styles.field,
        {
          minHeight: theme.size.search,
          borderRadius: radius,
          backgroundColor: theme.color.searchFieldBg,
          boxShadow: theme.shadow.searchField,
          paddingLeft: theme.padding.buttonHorizontal,
          gap: theme.gap.searchIcon,
        },
        focusStyle,
      ]}
    >
      <Icon name="search" size="iconSmall" tone="text" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.color.textQuiet}
        accessibilityLabel={label ?? placeholder}
        editable={editable}
        autoFocus={autoFocus}
        autoCorrect={variant === 'bible'}
        autoCapitalize="none"
        returnKeyType="search"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, { ...theme.type.body, color: theme.color.text }]}
      />
      {value.length > 0 ? (
        <Press label={clearLabel} onPress={clear} scale="round" square>
          <Icon name="close" size="iconClear" tone="iconMuted" />
        </Press>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  input: { flex: 1, paddingVertical: 0 },
});
