import { expect, jest, render, screen, test } from '@/data/hooks/day-test-utils';
import { vi } from '@/i18n/vi';
import { ReadAloudPlayer } from '@/components/read-aloud-player';
import { ReadAloudStart, type ReadAloudUI } from '@/components/read-aloud-start';
import { ThemeScope } from '@/theme/use-theme';
import { tokens } from '@/theme/tokens.generated';

jest.mock('expo-glass-effect', () => ({ ...jest.requireActual<typeof import('expo-glass-effect')>('expo-glass-effect'),
  isGlassEffectAPIAvailable: () => true, isLiquidGlassAvailable: () => true,
}));
jest.mock('@/primitives/parts/use-reduced-transparency', () => ({ useReducedTransparency: () => false }));


type Node = ReturnType<typeof screen.getByText>;
function nodes(node: Node | null): Node[] {
  if (!node) return [];
  return [node, ...node.children.flatMap(child => typeof child === 'string' ? [] : nodes(child))];
}

const session: ReadAloudUI = {
  isIos: true, permitted: true, textAvailable: true, rightsLoading: false, active: true,
  state: { phase: 'playing', index: 0 }, rate: 1, count: 2, unitLabel: 'Câu 1',
  start: jest.fn(), pause: jest.fn(), resume: jest.fn(), stop: jest.fn(), dismissNoVoice: jest.fn(),
  openVoiceSettings: jest.fn(), cycleRate: jest.fn(),
};

test.each(['light', 'dark'] as const)('read-aloud player uses the actual available native glass in %s', async mode => {
  await render(<ThemeScope mode={mode}><ReadAloudPlayer session={session} words={vi.readAloud} /></ThemeScope>);
  expect(nodes(screen.root).some(node => node.props.glassEffectStyle === 'regular')).toBe(true);
  expect(screen.getByText('Câu 1')).toHaveStyle({ color: tokens.color.textOnGlass[mode] });
  expect(screen.getByRole('button', { name: vi.readAloud.pause })).toBeOnTheScreen();
});

test('missing voice panel also uses actual available native glass', async () => {
  await render(<ReadAloudStart session={{ ...session, active: false, state: { phase: 'noVoice', index: 0 } }} words={vi.readAloud} />);
  expect(nodes(screen.root).some(node => node.props.glassEffectStyle === 'regular')).toBe(true);
  expect(screen.getByRole('button', { name: vi.readAloud.understood })).toBeOnTheScreen();
});
