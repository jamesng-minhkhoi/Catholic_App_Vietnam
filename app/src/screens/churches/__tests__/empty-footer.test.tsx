import { expect, jest, render, screen, test } from '@/data/hooks/day-test-utils';
import { DataProvider } from '@/data/hooks';
import { useChurchFilterState } from '@/data/hooks/church-filter-store';
import { useEffect } from 'react';
import ChurchesScreen from '../index';

jest.mock('react-native-svg', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { __esModule: true, default: View, Svg: View, Circle: View, Ellipse: View, Path: View, Rect: View, ClipPath: View, Defs: View, Image: View };
});

export function EmptyFooterTest() {
  const { update } = useChurchFilterState();
  useEffect(() => {
    update({
      filter: { place: { kind: 'all' }, day: 'sunday', timeOfDay: 'all', language: 'Tiếng Pháp', kind: '' },
      appliedFromSheet: true,
      stayOnList: true,
    });
  }, [update]);
  return <ChurchesScreen />;
}

test('hides the coverage notice under the empty state (W2)', async () => {
  await render(<DataProvider churchPreview><EmptyFooterTest /></DataProvider>);
  expect(screen.getByText('Không tìm thấy')).toBeOnTheScreen();
  expect(screen.queryByText(/Hiện có 5 nhà thờ/)).toBeNull();
});
