import { AppText } from '@/primitives/app-text';
import { Press } from '@/primitives/press';
import { Box } from '@/primitives/parts/box';
import { ThemeScope } from '@/theme/use-theme';
import { GuideHighlight } from '@/primitives/guide-highlight';

export type TextSizeStepperVariant = 'light' | 'dark';

export type TextSizeStepperProps = {
  glyph: string;
  smallerLabel: string;
  largerLabel: string;
  onSmaller: () => void;
  onLarger: () => void;
  smallerDisabled?: boolean;
  largerDisabled?: boolean;
  variant?: TextSizeStepperVariant;
  guideSmaller?: boolean;
};

export function TextSizeStepper({
  glyph,
  smallerLabel,
  largerLabel,
  onSmaller,
  onLarger,
  smallerDisabled,
  largerDisabled,
  variant = 'light',
  guideSmaller = false,
}: TextSizeStepperProps) {
  return (
    <ThemeScope mode={variant === 'dark' ? 'dark' : 'light'}>
      <Box
        radius="pill"
        background={variant === 'dark' ? 'glassStepperDark' : 'glassControlLight'}
        minHeight="textSizeStepper"
        direction="row"
        align="center"
      >
        <GuideHighlight step={guideSmaller ? 3 : 0} fill><Press label={smallerLabel} disabled={smallerDisabled} onPress={onSmaller} fill>
          <AppText type="body" tone={smallerDisabled ? 'textQuiet' : 'text'}>{glyph}</AppText>
        </Press></GuideHighlight>
        <Box
          background={variant === 'dark' ? 'glassDividerDark' : 'timelineLine'}
          width="timelineLine"
          height="iconLarge"
        />
        <GuideHighlight step={guideSmaller ? 0 : 3} fill><Press label={largerLabel} disabled={largerDisabled} onPress={onLarger} fill>
          <AppText type="textSizeLargeGlyph" tone={largerDisabled ? 'textQuiet' : 'text'}>{glyph}</AppText>
        </Press></GuideHighlight>
      </Box>
    </ThemeScope>
  );
}
