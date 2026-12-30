import { NativeTabs } from 'expo-router/native-tabs';
import { DynamicColorIOS, Platform } from 'react-native';

import { calendarIcons } from '@/data/calendar-icons';
import { parts } from '@/data/dates';
import { TODAY } from '@/data/sample';

const strong = Platform.OS === 'ios' ? DynamicColorIOS({ light: '#1D1D1F', dark: '#FFFFFF' }) : '#1D1D1F';

/** The phone's own tab bar, so iOS 26 gives it real Liquid Glass. */
export default function TabsLayout() {
  return (
    <NativeTabs tintColor={strong} labelStyle={{ color: strong }} iconColor={strong}>
      <NativeTabs.Trigger name="index" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Icon src={{ default: require('@assets/tabs/today.png'), selected: require('@assets/tabs/today-on.png') }} />
        <NativeTabs.Trigger.Label>Hôm nay</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="calendar" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Icon src={calendarIcons[parts(TODAY).d]} />
        <NativeTabs.Trigger.Label>Lịch</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="bible">
        <NativeTabs.Trigger.Icon src={{ default: require('@assets/tabs/bible.png'), selected: require('@assets/tabs/bible-on.png') }} />
        <NativeTabs.Trigger.Label>Kinh Thánh</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="churches">
        <NativeTabs.Trigger.Icon src={{ default: require('@assets/tabs/churches.png'), selected: require('@assets/tabs/churches-on.png') }} />
        <NativeTabs.Trigger.Label>Nhà thờ</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="more">
        <NativeTabs.Trigger.Icon src={{ default: require('@assets/tabs/more.png'), selected: require('@assets/tabs/more-on.png') }} />
        <NativeTabs.Trigger.Label>Thêm</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
