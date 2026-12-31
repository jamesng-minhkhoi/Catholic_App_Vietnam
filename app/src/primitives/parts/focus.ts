import { tokens } from '@/theme/tokens.generated';

export function focusRingStyle(focused: boolean, dark: boolean) {
  if (!focused) return null;
  return {
    outlineWidth: tokens.focusRing.width,
    outlineOffset: tokens.focusRing.offset,
    outlineColor: dark ? tokens.focusRing.dark : tokens.focusRing.light,
    outlineStyle: 'solid' as const,
  };
}
