import { afterEach, beforeEach, jest } from '@jest/globals';
import { impactAsync } from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { fireEvent, screen } from '@testing-library/react-native';
export { AccessibilityInfo, Dimensions, StyleSheet } from 'react-native';
export { SafeAreaInsetsContext } from 'react-native-safe-area-context';
export { tokens } from '@/theme/tokens.generated';
export { act, fireEvent, render, screen } from '@testing-library/react-native';
export { expect, jest, test } from '@jest/globals';

jest.mock('expo-network', () => ({
  getNetworkStateAsync: async () => ({}),
  addNetworkStateListener: () => ({ remove: jest.fn() }),
  NetworkStateType: { UNKNOWN: 'UNKNOWN', NONE: 'NONE' },
}));
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => void | (() => void)) => jest.requireActual<typeof import('react')>('react').useEffect(effect, [effect]),
  Redirect: jest.fn(() => null),
  router: { push: jest.fn(), replace: jest.fn(), navigate: jest.fn(), canGoBack: jest.fn(), back: jest.fn() },
  useLocalSearchParams: jest.fn(),
  useIsFocused: () => true,
  useNavigation: () => mockNavigation,
}));
jest.mock('expo-localization', () => ({ useLocales: () => [{ languageCode: 'vi' }] }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(), ImpactFeedbackStyle: { Light: 'light' } }));
jest.mock('expo-status-bar', () => ({ StatusBar: () => null }));
jest.mock('expo-image', () => ({ Image: jest.requireActual<typeof import('react-native')>('react-native').View }));
jest.mock('expo-blur', () => ({ BlurView: jest.requireActual<typeof import('react-native')>('react-native').View }));
jest.mock('expo-linear-gradient', () => ({
  LinearGradient: jest.requireActual<typeof import('react-native')>('react-native').View,
}));
jest.mock('react-native-gesture-handler/lib/module/RNGestureHandlerModule', () =>
  jest.requireActual('react-native-gesture-handler/lib/module/mocks/module'));

jest.mock('react-native-reanimated', () => {
  const { View, Text } = jest.requireActual<typeof import('react-native')>('react-native');
  const { useState } = jest.requireActual<typeof import('react')>('react');
  const Animated = { View, Text, createAnimatedComponent: (component: unknown) => component };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    Easing: { bezier: () => (value: number) => value, inOut: () => (value: number) => value, ease: (value: number) => value },
    FadeIn: { duration: () => ({ reduceMotion: () => undefined }) },
    ReduceMotion: { System: 'system' },
    cancelAnimation: jest.fn(),
    useEvent: jest.fn(),
    useAnimatedStyle: (read: () => object) => read(),
    useReducedMotion: () => true,
    useSharedValue(initial: unknown) {
      const [shared] = useState(() => ({
        get: () => initial,
        set: (value: unknown) => { initial = value; },
      }));
      return shared;
    },
    withDelay: (_delay: number, value: number) => value,
    withRepeat: (value: number) => value,
    withSequence: (value: number) => value,
    withTiming: jest.fn((value: number) => value),
  };
});

export const impact = jest.mocked(impactAsync);
export const nav = jest.mocked(router);
export const params = jest.mocked(useLocalSearchParams);
let reselect: () => void;
const mockNavigation = {
  addListener: (_: string, handler: () => void) => {
    reselect = handler;
    return () => {};
  },
};
export const retap = () => reselect();
export const offline = (): import('../../services/network').NetworkService => ({
  getStatus: async () => 'offline',
  isWifi: async () => false,
  subscribe: () => () => {},
});
export const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));

beforeEach(() => {
  jest.useFakeTimers({ now: Date.parse('2026-12-30T10:15:00Z') });
  params.mockReturnValue({ date: '2026-12-30' });
});

afterEach(() => {
  jest.clearAllMocks();
  jest.useRealTimers();
});

export const mockOpen = jest.fn();
jest.mock('expo-linking', () => ({ openURL: (url: string) => mockOpen(url) }));

export const mockPicker = jest.fn<(_: { value: Date; onValueChange: (event: object, date: Date) => void }) => null>(() => null);
jest.mock('@react-native-community/datetimepicker', () => (props: Parameters<typeof mockPicker>[0]) => mockPicker(props));

export const mockWrite = jest.fn<() => Promise<void>>();
jest.mock('expo-brightness', () => ({
  isAvailableAsync: async () => true,
  getBrightnessAsync: async () => 0.5,
  setBrightnessAsync: () => mockWrite(),
}));

export { createMemoryStorage } from '../../services/storage';

export { dispatchGuide, getGuideStep } from '../../services/guide-context';
