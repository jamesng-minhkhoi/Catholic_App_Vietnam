import { AppText } from '@/primitives/app-text';
import { Box } from '@/primitives/parts/box';
import { ThemeScope, useTheme } from '@/theme/use-theme';

export type VestmentVariant = 'outlined' | 'words';
type Props = { text: string; vestmentVariant?: VestmentVariant; onPhoto?: boolean };

export function TimelineSubtitle({ text, vestmentVariant, onPhoto }: Props) {
  const { dark } = useTheme();
  const tone = onPhoto ? 'onPhotoSubtitle' : 'textQuiet';
  if (vestmentVariant === undefined) return <AppText type="label" tone={tone}>{text}</AppText>;

  return (
    <Box direction="row" align="center" gap="s4" background={onPhoto ? 'photoBackdrop' : undefined}
      padX={onPhoto ? 's4' : undefined} radius="handle">
      {vestmentVariant === 'outlined' && (
        <ThemeScope mode="light">
          <Box width="hourDotNow" height="hourDotNow" radius="circle" align="center" justify="center"
            background={dark || onPhoto ? 'iconMuted' : 'textQuiet'}
            accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Box width="hourDot" height="hourDot" radius="circle" background="page" />
          </Box>
        </ThemeScope>
      )}
      <Box fill>
        <AppText type="label" tone={dark || onPhoto ? tone : 'text'}>{text}</AppText>
      </Box>
    </Box>
  );
}
