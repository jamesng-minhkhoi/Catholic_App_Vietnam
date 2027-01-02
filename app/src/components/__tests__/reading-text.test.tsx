import { describe, expect, jest, test } from '@jest/globals';
import { Dimensions } from 'react-native';
import { fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react-native';
import { useTheme } from '@/theme/use-theme';
import { ReadingText } from '@/components/reading-text';
let mockReader = true;
jest.mock('@/services/accessibility-state', () => ({ useScreenReaderStatus: () => mockReader }));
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
describe('ReadingText', () => {
  test('renders verses and sends choose and mark presses', async () => {
    const onChoose = jest.fn();
    const onMark = jest.fn();
    await render(
      <ReadingText
        heading="Bai doc I"
        reference="1 Ga 2,12-17"
        dropCap="2"
        onChoose={onChoose}
        onMark={onMark}
        verses={[
          { number: 12, text: 'Cau mot' },
          { number: 13, text: 'Cau hai', marked: true, chosen: true },
        ]}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Cau mot' }));
    await fireEvent(screen.getByRole('button', { name: 'Cau hai' }), 'longPress');
    expect(onChoose).toHaveBeenCalledWith(12);
    expect(onMark).toHaveBeenCalledWith(13);
    expect(screen.getByText('1 Ga 2,12-17')).toBeOnTheScreen();
  });
  test('shows the missing text when there are no verses', async () => {
    await render(<ReadingText verses={[]} missingText="Chua co ban van" />);
    expect(screen.getByText('Chua co ban van')).toBeOnTheScreen();
  });
});

test('keeps raised numbers and styled words in one paragraph with separate spoken targets', async () => {
  const { result } = await renderHook(useTheme);
  const { highlight } = result.current.color;
  await render(<ReadingText markedLabel="Highlighted" verses={[
    { number: 12, text: 'First' },
    { number: 13, text: 'Second', marked: true, chosen: true }, { number: 14, text: 'Third', marked: true },
  ]} />);
  const hidden = { includeHiddenElements: true };
  const first = screen.getByText('First', hidden);
  const second = screen.getByText('Second', hidden);
  expect(first.parent?.parent?.type).toBe('Text');
  expect(second.parent?.parent).toBe(first.parent?.parent);
  expect(second).toHaveStyle({ backgroundColor: highlight, textDecorationLine: 'underline' });
  expect(screen.getByText(/¹³/, hidden)).not.toHaveStyle({ backgroundColor: highlight });
  const target = screen.getByRole('text', { name: 'Second' });
  expect(target.props.accessibilityValue.text).toBe('13 Highlighted');
  expect(target.props.accessibilityState.selected).toBe(true); expect(screen.getByRole('text', { name: 'Third' }).props.accessibilityState.selected).toBe(false);
});

test('split verse retains both actions, styling and a single whole spoken target', async () => {
  const window = Dimensions.get("window");
  const dimensions = jest.spyOn(Dimensions, "get").mockReturnValue({ ...window, fontScale: 1 });
  const onChoose = jest.fn();
  const onMark = jest.fn();
  const text = 'First second third';
  await render(<ReadingText dropCap="2" verses={[{ number: 12, text, marked: true, chosen: true }]}
    onChoose={onChoose} onMark={onMark} />);
  const hidden = { includeHiddenElements: true };
  const block = screen.getByText(text, hidden).parent?.parent;
  if (!block) throw new Error('Missing paragraph');
  const lines = ['¹²\u202fFirst ', 'second ', 'third'].map(text => ({ text }));
  expect(block.props.onTextLayout).toBeDefined();
  await fireEvent(block, 'textLayout', { nativeEvent: { lines } });
  for (const part of ['First second', 'third']) {
    const fragment = screen.getByText(part, hidden);
    expect(fragment).toHaveStyle({ textDecorationLine: 'underline' });
    await fireEvent.press(fragment);
    await fireEvent(fragment, 'longPress');
  }
  expect(onChoose.mock.calls).toEqual([[12], [12]]);
  expect(onMark.mock.calls).toEqual([[12], [12]]);
  expect(screen.getAllByText(/¹²/, hidden)).toHaveLength(1);
  expect(screen.getAllByRole('button', { name: text })).toHaveLength(1);
  dimensions.mockRestore();
});

test('opening becomes visible even when native text layout never arrives', async () => {
  const window = Dimensions.get('window');
  const dimensions = jest.spyOn(Dimensions, 'get').mockReturnValue({ ...window, fontScale: 1 });
  try {
    await render(<ReadingText dropCap="2" verses={[{ number: 12, text: 'Whole' }]} />);
    const cap = screen.getByText('2', { includeHiddenElements: true });
    await waitFor(() => expect(cap).toBeVisible());
    expect(screen.getByText('Whole', { includeHiddenElements: true })).toBeOnTheScreen();
  } finally {
    dimensions.mockRestore();
  }
});

test('approved engraved initial preserves the complete spoken verse and the following illustration', async () => {
  const window = Dimensions.get('window');
  const dimensions = jest.spyOn(Dimensions, 'get').mockReturnValue({ ...window, fontScale: 1 });
  try {
    await render(<ReadingText openingArt={{ initial: 'N', source: 1 }}
      verses={[{ number: 14, text: 'Nội dung mẫu' }, { number: 15, text: 'Câu mẫu' }, { number: 16, text: 'Tiếp theo' }]}
      illustrations={[{ afterVerse: 15, source: 2, aspect: 1074 / 922, label: 'Tranh khắc', caption: 'Nguồn tranh' }]} />);
    expect(screen.getByRole('text', { name: 'Nội dung mẫu' })).toBeOnTheScreen();
    const textRun = screen.getByText('ội dung mẫu', { includeHiddenElements: true });
    const measured = textRun.parent?.parent;
    if (!measured) throw new Error('Missing opening paragraph');
    await fireEvent(measured, 'textLayout', { nativeEvent: { lines: [{ text: 'ội dung mẫu' }] } });
    expect(screen.getByText('ội dung mẫu', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByText('Nguồn tranh')).toBeOnTheScreen();
  } finally {
    dimensions.mockRestore();
  }
});

test('never removes a different initial or renders an illustration for an absent verse', async () => {
  await render(<ReadingText openingArt={{ initial: 'N', source: 1 }} verses={[{ number: 14, text: 'Khác' }]}
    illustrations={[{ afterVerse: 15, source: 2, aspect: 1, label: 'Tranh', caption: 'Nguồn tranh' }]} />);
  expect(screen.getByRole('text', { name: 'Khác' })).toBeOnTheScreen();
  expect(screen.queryByText('Nguồn tranh')).not.toBeOnTheScreen();
});


test('ordinary touch uses the real visible verse instead of invisible assistive target overlay', async () => {
  mockReader = false;
  const choose = jest.fn();
  try {
    await render(<ReadingText verses={[{ number: 14, text: 'Câu mẫu' }]} onChoose={choose} />);
    expect(screen.getByRole('button', { name: 'Câu mẫu' }).parent?.props.pointerEvents).toBe('none');
    await fireEvent.press(screen.getByText('Câu mẫu', { includeHiddenElements: true }));
    expect(choose).toHaveBeenCalledWith(14);
  } finally { mockReader = true; }
});
