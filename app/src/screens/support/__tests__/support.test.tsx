import { expect, fireEvent, jest, nav, press, render, screen, test } from '@/data/hooks/day-test-utils';
import { vi } from '@/i18n/vi';
import More from '../../more';
import Support from '../index';

jest.mock('expo-iap', () => { throw new Error('Preview loaded native billing'); });

test('More keeps free navigation and preview changes only the selected amount', async () => {
  process.env.EXPO_PUBLIC_SUPPORT_MODE = 'preview';
  await render(<More />);
  await press(vi.more.prayerList);
  expect(nav.push).toHaveBeenCalledWith('/prayers');
  await press(vi.support.title);
  expect(nav.push).toHaveBeenCalledWith('/support');
  await screen.rerender(<Support />);
  expect(screen.getByText(vi.support.preview)).toBeOnTheScreen();
  expect(screen.getByText(vi.support.caption)).toBeOnTheScreen();
  expect(screen.getByRole('radio', { name: '49.000 ₫', checked: true })).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('radio', { name: '199.000 ₫' }));
  await press(vi.support.pay('199.000 ₫'));
  expect(screen.getByText(vi.support.preview)).toBeOnTheScreen();
  expect(screen.queryByText(vi.support.finished)).toBeNull();
  await press(vi.common.back);
  expect(nav.replace).toHaveBeenCalledWith('/more');
});
