import { DynamicColorIOS, Platform } from 'react-native';
import { NativeTabs } from 'expo-router/native-tabs';

import { tokens } from '@/theme/tokens.generated';
import { useTheme } from '@/theme/use-theme';

export type TabBarIcon = { default: number; selected: number };

export type TabBarItem = {
  name: string;
  label: string;
  icon: TabBarIcon;
  badge?: string;
  accessibilityLabel?: string;
};

export type TabBarProps = {
  items: readonly TabBarItem[];
  onTabPress?: (name: string) => void;
};

export function TabBar({ items, onTabPress }: TabBarProps) {
  const theme = useTheme();
  const ios = Platform.OS === 'ios';
  const color = ios
    ? DynamicColorIOS({ light: tokens.color.text.light, dark: tokens.color.text.dark })
    : theme.color.text;

  return (
    <NativeTabs
      screenListeners={({ route }) => ({ tabPress: () => onTabPress?.(route.name) })}
      tintColor={color}
      iconColor={color}
      labelStyle={{ color }}
      backgroundColor={ios ? undefined : theme.color.page}
    >
      {items.map((item) => (
        <NativeTabs.Trigger
          key={item.name}
          name={item.name}
          accessibilityLabel={item.accessibilityLabel ?? item.label}
          disableAutomaticContentInsets
        >
          <NativeTabs.Trigger.Icon src={item.icon} />
          <NativeTabs.Trigger.Label>{item.label}</NativeTabs.Trigger.Label>
          {item.badge ? <NativeTabs.Trigger.Badge>{item.badge}</NativeTabs.Trigger.Badge> : null}
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
