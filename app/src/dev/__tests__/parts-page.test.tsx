import { describe, expect, jest, test } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';

import { PartsPage } from '../parts-page';

let mockParams: Record<string, string> = {};

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => mockParams,
  useIsFocused: () => true,
  useRouter: () => ({ setParams: jest.fn() }),
}));

jest.mock('react-native-gesture-handler/lib/module/RNGestureHandlerModule', () =>
  jest.requireActual('react-native-gesture-handler/lib/module/mocks/module'));

jest.mock('react-native-reanimated', () => {
  const { View, Text } = jest.requireActual<typeof import('react-native')>('react-native');
  const Animated = { View, Text, createAnimatedComponent: (component: unknown) => component };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    Easing: {
      bezier: () => (value: number) => value,
      inOut: () => (value: number) => value,
      ease: (value: number) => value,
    },
    ReduceMotion: { Never: 'never' },
    runOnJS: (callback: unknown) => callback,
    setGestureState: jest.fn(),
    useEvent: jest.fn(),
    cancelAnimation: jest.fn(),
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => false,
    useSharedValue: (value: unknown) => ({ value, get: () => value, set: jest.fn() }),
    withDelay: (_delay: number, value: unknown) => value,
    withRepeat: (value: unknown) => value,
    withSequence: (...values: unknown[]) => values,
    withTiming: (value: unknown) => value,
  };
});

jest.mock('expo-blur', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    BlurView: (props: Record<string, unknown>) => React.createElement(View, { ...props, testID: 'blur-view' }),
  };
});

jest.mock('expo-linear-gradient', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    LinearGradient: (props: Record<string, unknown>) =>
      React.createElement(View, { ...props, testID: 'linear-gradient' }),
  };
});

jest.mock('expo-glass-effect', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    GlassView: (props: Record<string, unknown>) => React.createElement(View, props),
    isGlassEffectAPIAvailable: () => false,
    isLiquidGlassAvailable: () => false,
  };
});

jest.mock('expo-image', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  const Image = (props: Record<string, unknown>) => React.createElement(View, { ...props, testID: 'expo-image' });
  return { __esModule: true, Image, default: Image };
});

jest.mock('@/primitives/parts/use-reduced-transparency', () => ({
  useReducedTransparency: () => false,
}));

const headings: Record<string, string> = {
  'church': 'Church',
  'church-2': 'Church2',
  'church-3': 'Church3',
  'church-facts': 'ChurchFacts',
  'rows': 'Rows',
  'rows-2': 'Rows2',
  'sheets': 'Sheets',
  'map-parts': 'MapParts',
  'reading-tools': 'ReadingTools',
  'night': 'Night',
  'calendar-parts': 'CalendarParts',
  'calendar-parts-2': 'CalendarParts2',
};
const sections = [
  'colours', 'buttons', 'round-button', 'choice-chip', 'fields', 'marks', 'pictures', 'surfaces', 'icons',
  'photo-header', 'timeline', 'verses', 'hours',
  ...Object.keys(headings),
];
const modes = ['light', 'dark'];
const previews = sections.flatMap((section) => modes.map((mode) => [section, mode] as const));

describe('PartsPage', () => {
  test.each(previews)('renders %s in %s mode', async (section, mode) => {
    mockParams = { section, mode };
    await render(<PartsPage />);
    expect(screen.toJSON()).not.toBeNull();
    if (headings[section]) expect(screen.getAllByText(headings[section]).length).toBeGreaterThan(1);
  });
});
