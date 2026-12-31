import { jest } from '@jest/globals';
import { createElement, type ReactNode } from 'react';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
export { StyleSheet } from 'react-native';

jest.mock('@/primitives/parts/use-large-text', () => ({ useLargeText: () => false }));

export function withStatusBar(children: ReactNode, top: number) {
  const value = { top, left: 0, right: 0, bottom: 0 };
  return createElement(SafeAreaInsetsContext.Provider, { value }, children);
}
