import { describe, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Dimensions } from 'react-native';

import { Button } from '@/primitives/button';
import { ChoiceChip } from '@/primitives/choice-chip';
import { RoundButton } from '@/primitives/round-button';
import { SearchField } from '@/primitives/search-field';

jest.mock('react-native-reanimated', () => {
  const { View, Text } = jest.requireActual<typeof import('react-native')>('react-native');
  const Animated = { View, Text, createAnimatedComponent: (component: unknown) => component };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    Easing: { bezier: () => (value: number) => value, inOut: () => (value: number) => value, ease: (value: number) => value },
    cancelAnimation: jest.fn(),
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => false,
    useSharedValue: (value: number) => ({ value, get: () => value, set: jest.fn() }),
    withDelay: (_delay: number, value: number) => value,
    withRepeat: (value: number) => value,
    withSequence: (value: number) => value,
    withTiming: (value: number) => value,
  };
});

describe('buttons and chips', () => {
  test('Button sends a press', async () => {
    const onPress = jest.fn();
    await render(<Button label="Doc bai" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Doc bai' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('Button blocks disabled presses and explains why', async () => {
    const onPress = jest.fn();
    await render(<Button label="Gui" onPress={onPress} disabled unavailableReason="Thieu noi dung" />);
    const button = screen.getByRole('button', { name: 'Gui' });
    expect(button.props.accessibilityState.disabled).toBe(true);
    await fireEvent.press(button);
    expect(screen.getByText('Thieu noi dung')).toBeOnTheScreen();
    expect(onPress).not.toHaveBeenCalled();
  });

  test('Button blocks busy presses and speaks the busy label', async () => {
    const onPress = jest.fn();
    await render(<Button label="Gui" busy busyLabel="Dang gui" onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Dang gui' });
    expect(button.props.accessibilityState.busy).toBe(true);
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  test('ChoiceChip exposes radio selection', async () => {
    const onPress = jest.fn();
    await render(<ChoiceChip label="Tan Uoc" selected onPress={onPress} count="27" />);
    const chip = screen.getByRole('radio', { name: 'Tan Uoc, 27' });
    expect(chip.props.accessibilityState.checked).toBe(true);
    await fireEvent.press(chip);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('ChoiceChip exposes tab selection', async () => {
    await render(<ChoiceChip label="Sach" role="tab" selected />);
    expect(screen.getByRole('tab', { name: 'Sach' }).props.accessibilityState.selected).toBe(true);
  });

  test('ChoiceChip blocks disabled presses', async () => {
    const onPress = jest.fn();
    await render(<ChoiceChip label="Khoa" disabled onPress={onPress} />);
    await fireEvent.press(screen.getByRole('radio', { name: 'Khoa' }));
    expect(onPress).not.toHaveBeenCalled();
  });

  test('RoundButton keeps its spoken name and press action', async () => {
    const onPress = jest.fn();
    await render(<RoundButton label="Quay lai" icon="chevron-left" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Quay lai' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('SearchField edits text', async () => {
    const onChangeText = jest.fn();
    await render(
      <SearchField value="tin" onChangeText={onChangeText} placeholder="Tim sach" clearLabel="Xoa" />,
    );
    await fireEvent.changeText(screen.getByLabelText('Tim sach'), 'tin mung');
    expect(onChangeText).toHaveBeenCalledWith('tin mung');
  });

  test('SearchField clears through its labelled control', async () => {
    const onChangeText = jest.fn();
    const onClear = jest.fn();
    await render(
      <SearchField value="tin" onChangeText={onChangeText} placeholder="Tim sach" clearLabel="Xoa" onClear={onClear} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Xoa' }));
    expect(onChangeText).toHaveBeenCalledWith('');
    expect(onClear).toHaveBeenCalledTimes(1);
  });
});


test.each([1, 3.1])('short search hint remains readable and spoken label stays complete at scale %s', async scale => {
  const window = Dimensions.get('window');
  const dim = jest.spyOn(Dimensions, 'get').mockReturnValue({ ...window, fontScale: scale });
  try {
    await render(<SearchField value="" onChangeText={() => undefined} placeholder="Tìm sách, câu, từ" largePlaceholder="Tìm sách" clearLabel="Xoá" />);
    const field = screen.getByLabelText('Tìm sách, câu, từ');
    expect(field.props.placeholder).toBe(scale === 1 ? 'Tìm sách, câu, từ' : 'Tìm sách');
    expect(field.props.allowFontScaling).toBe(true);
    expect(field.props.maxFontSizeMultiplier).toBe(2);
  } finally { dim.mockRestore(); }
});
