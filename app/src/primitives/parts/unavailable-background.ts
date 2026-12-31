import { tokens } from '@/theme/tokens.generated';
import type { Theme } from '@/theme/use-theme';

export function unavailableBackground(theme: Theme): string {
  return theme.dark ? theme.color.group : tokens.unavailable.background;
}
