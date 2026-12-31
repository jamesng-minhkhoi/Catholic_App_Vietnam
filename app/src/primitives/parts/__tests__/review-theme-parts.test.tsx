import { describe, expect, jest, test } from '@jest/globals';
import type { ReactElement, ReactNode } from 'react';
import { DynamicColorIOS, Platform, View, type ViewProps } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import { GlassSurface } from '@/primitives/glass-surface';
import { SoftEdge } from '@/primitives/soft-edge';
import { TabBar } from '@/primitives/tab-bar';
import { ThemeScope } from '@/theme/use-theme';
import { tokens } from '@/theme/tokens.generated';

jest.mock('expo-blur', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const { View: RNView } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    BlurView: (props: Record<string, unknown>) =>
      React.createElement(RNView, { ...props, testID: 'blur-view' }),
  };
});

jest.mock('expo-linear-gradient', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const { View: RNView } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    LinearGradient: (props: Record<string, unknown>) =>
      React.createElement(RNView, { ...props, testID: 'linear-gradient' }),
  };
});

jest.mock('expo-glass-effect', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const { View: RNView } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    GlassView: (props: Record<string, unknown>) => React.createElement(RNView, props),
    isGlassEffectAPIAvailable: () => false,
    isLiquidGlassAvailable: () => false,
  };
});

jest.mock('@/primitives/parts/use-reduced-transparency', () => ({
  useReducedTransparency: () => false,
}));

jest.mock('expo-router/native-tabs', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const { View: RNView, Text } = jest.requireActual<typeof import('react-native')>('react-native');
  const Trigger = Object.assign(
    (props: Record<string, unknown>) =>
      React.createElement(RNView, { testID: 'tab-trigger' }, props.children as ReactNode),
    {
      Icon: () => React.createElement(RNView, { testID: 'tab-icon' }),
      Label: (props: Record<string, unknown>) => React.createElement(Text, null, props.children as ReactNode),
      Badge: (props: Record<string, unknown>) => React.createElement(Text, null, props.children as ReactNode),
    },
  );
  const NativeTabs = Object.assign(
    (props: Record<string, unknown>) => {
      const { children, ...rest } = props;
      return React.createElement(
        RNView,
        { ...(rest as ViewProps), testID: 'native-tabs' },
        children as ReactNode,
      );
    },
    { Trigger },
  );
  return { NativeTabs };
});

type LegacyGlassArgs = { dark?: boolean; children?: ReactNode };
type LegacySoftEdgeArgs = { dark?: boolean; variant?: 'tabBar' };
type LegacyTabArgs = {
  items: { name: string; label: string; icon: { default: number; selected: number } }[];
  dark?: boolean;
};
const LegacyGlass = GlassSurface as unknown as (props: LegacyGlassArgs) => ReactElement;
const LegacySoftEdge = SoftEdge as unknown as (props: LegacySoftEdgeArgs) => ReactElement;
const LegacyTab = TabBar as unknown as (props: LegacyTabArgs) => ReactElement;
const tabItems = [{ name: 'index', label: 'Hom nay', icon: { default: 1, selected: 2 } }];

describe('review theme ownership and TabBar fixes', () => {
  test('GlassSurface ignores a legacy dark prop inside a dark scope', async () => {
    await render(
      <ThemeScope mode="dark">
        <LegacyGlass dark={false}>
          <View />
        </LegacyGlass>
      </ThemeScope>,
    );
    expect(screen.getByTestId('blur-view').props.tint).toBe('dark');
    expect(screen.getByTestId('linear-gradient').props.colors).toEqual(
      tokens.gradient.glassDarkTabBar.colors,
    );
  });

  test('SoftEdge ignores a legacy dark prop inside a dark scope', async () => {
    await render(
      <ThemeScope mode="dark">
        <LegacySoftEdge dark={false} variant="tabBar" />
      </ThemeScope>,
    );
    const blurs = screen.getAllByTestId('blur-view');
    expect(blurs.every((blur) => blur.props.tint === 'dark')).toBe(true);
    expect(screen.getByTestId('linear-gradient').props.colors).toEqual(
      tokens.gradient.edgeTabBarDark.colors,
    );
  });

  test('TabBar uses dynamic phone colours without an iOS background', async () => {
    expect(Platform.OS).toBe('ios');
    await render(
      <ThemeScope mode="light">
        <LegacyTab dark items={tabItems} />
      </ThemeScope>,
    );
    const expected = DynamicColorIOS({ light: tokens.color.text.light, dark: tokens.color.text.dark });
    const bar = screen.getByTestId('native-tabs');
    expect(bar.props.tintColor).toEqual(expected);
    expect(bar.props.iconColor).toEqual(expected);
    expect(bar.props.labelStyle).toEqual({ color: expected });
    expect(bar.props.backgroundColor).toBeUndefined();
  });
});
