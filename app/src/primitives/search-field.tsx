import Animated, { useAnimatedStyle, useSharedValue, withTiming, runOnJS } from 'react-native-reanimated';
import { timingConfig, useReducedMotionSafe } from '@/theme/motion';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { GlassSurface } from './glass-surface';
import { Icon } from './icon';
import { Press } from './press';
import { focusRingStyle } from './parts/focus';
import { useLargeText } from './parts/use-large-text';
import { displayHeadingScale } from './parts/text-scale-context';

export type SearchFieldVariant = 'bible' | 'churches' | 'preview';

export type SearchFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  largePlaceholder?: string;
  label?: string;
  clearLabel: string;
  variant?: SearchFieldVariant;
  onClear?: () => void;
  editable?: boolean;
  autoFocus?: boolean;
};

function useClearMotion(value: string) {
  const theme = useTheme();
  const reduced = useReducedMotionSafe();
  const [leaving, setLeaving] = useState('');
  const fade = useSharedValue(0);
  const exitStyle = useAnimatedStyle(() => ({
    opacity: fade.get(),
    transform: [{ translateX: (fade.get() - 1) * theme.gap.searchIcon }],
  }));
  const leave = () => {
    if (!reduced) {
      setLeaving(value);
      fade.set(1);
      fade.set(withTiming(0, timingConfig('slow'), finished => {
        if (finished) runOnJS(setLeaving)('');
      }));
    }
  };
  return { leaving: reduced ? '' : leaving, exitStyle, leave };
}

function previewField(value: string, theme: ReturnType<typeof useTheme>) {
  return (
    <View style={{ marginBottom: theme.size.iconClear }}>
      <GlassSurface variant="welcome" radius="pill">
        <View style={[styles.field, { minHeight: theme.size.search, paddingHorizontal: theme.size.iconClear, gap: theme.space.s12 }]}>
          <Icon name="search" size="iconSmall" />
          <View style={{ flex: 1 }}><AppText>{value}</AppText></View>
          <Icon name="close" size="iconClear" />
        </View>
      </GlassSurface>
    </View>
  );
}

function useSearchText(placeholder: string, largePlaceholder?: string) {
  const large = useLargeText();
  return { visiblePlaceholder: large && largePlaceholder ? largePlaceholder : placeholder,
    textScale: largePlaceholder ? displayHeadingScale : {} };
}

function clearButton(enabled: boolean, label: string, clear: () => void) {
  return enabled ? <Press label={label} onPress={clear} scale="round" square>
    <Icon name="close" size="iconClear" tone="iconMuted" />
  </Press> : null;
}

export function SearchField({
  value, onChangeText, placeholder, largePlaceholder, label, clearLabel, variant = 'bible', onClear, editable = true, autoFocus,
}: SearchFieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const radius = theme.radius.pill;
  const { visiblePlaceholder, textScale } = useSearchText(placeholder, largePlaceholder);
  const focusStyle = focusRingStyle(focused, theme.dark);

  const { leaving, exitStyle, leave } = useClearMotion(value);
  if (variant === 'preview') return previewField(value, theme);
  const clear = () => {
    leave();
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
      {leaving && !value ? (
        <Animated.Text numberOfLines={1} accessible={false} pointerEvents="none" {...textScale}
          style={[styles.ghost, theme.type.body, { color: theme.color.text,
            left: theme.padding.buttonHorizontal + theme.size.iconSmall + theme.gap.searchIcon }, exitStyle]}>{leaving}</Animated.Text>
      ) : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={leaving ? undefined : visiblePlaceholder}
        allowFontScaling
        {...textScale}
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
      {clearButton(editable && value.length > 0, clearLabel, clear)}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  ghost: { position: 'absolute', right: 0 },
  input: { flex: 1, paddingVertical: 0 },
});
