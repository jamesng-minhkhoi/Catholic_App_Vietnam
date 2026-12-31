import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import { SoftEdge } from '@/primitives/soft-edge';
import { tokens } from '@/theme/tokens.generated';

let mockReducedTransparency = false;

jest.mock('expo-blur', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    BlurView: (props: Record<string, unknown>) =>
      React.createElement(View, { ...props, testID: 'blur-view' }),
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

jest.mock('@/primitives/parts/use-reduced-transparency', () => ({
  useReducedTransparency: () => mockReducedTransparency,
}));

beforeEach(() => {
  mockReducedTransparency = false;
});

describe('review soft edge fixes', () => {
  test('progressive blur layers step up from low to high intensity', async () => {
    await render(<SoftEdge variant="statusBar" placement="top" />);
    const blurs = screen.getAllByTestId('blur-view');
    expect(blurs).toHaveLength(tokens.edge.progressiveBlurMaskStops.length);
    const intensities = blurs.map((blur) => blur.props.intensity as number);
    expect([...intensities].sort((a, b) => a - b)).toEqual(intensities);
    expect(Math.max(...intensities)).toBe(tokens.edge.statusBar.blurMax);

    const styles = blurs.map(
      (blur) => StyleSheet.flatten(blur.props.style as StyleProp<ViewStyle>) ?? {},
    );
    const heights = styles.map((style) => style.height as number);
    expect(heights.every((height) => height > 0)).toBe(true);
    expect([...heights].sort((a, b) => b - a)).toEqual(heights);
    expect(heights[0]).toBeGreaterThan(heights[heights.length - 1]);
    expect(styles.every((style) => style.top === 0)).toBe(true);
  });

  test('Reduce Transparency drops blur but keeps the gradient', async () => {
    mockReducedTransparency = true;
    await render(<SoftEdge variant="photoWords" />);
    expect(screen.queryAllByTestId('blur-view')).toHaveLength(0);
    const gradient = screen.getByTestId('linear-gradient');
    expect(gradient).toBeOnTheScreen();
    const rootStyle = StyleSheet.flatten(
      gradient.parent?.props.style as StyleProp<ViewStyle>,
    );
    expect(rootStyle?.backgroundColor).toBeUndefined();
  });
});
