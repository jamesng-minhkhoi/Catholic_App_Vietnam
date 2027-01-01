import { AppText } from '@/primitives/app-text';
import { Press } from '@/primitives/press';
import { Box } from '@/primitives/parts/box';
import { ThemeScope } from '@/theme/use-theme';
import { GuideHighlight } from '@/primitives/guide-highlight';

export type TextSizeStepperVariant = 'light' | 'dark';

export type TextSizeStepperProps = {
  guideSmaller?: boolean;
  preview?: 'rest' | 'pressed';
  glyph: string;
  smallerLabel: string;
  largerLabel: string;
  onSmaller: () => void;
  onLarger: () => void;
  smallerDisabled?: boolean;
  largerDisabled?: boolean;
  variant?: TextSizeStepperVariant;
};

function glyphTone(disabled?: boolean, preview?: string) {
  return !preview && disabled ? 'textQuiet' : 'text';
}

function guideSteps(preview: string | undefined, guideSmaller: boolean) {
  return { smaller: !preview && guideSmaller ? 3 : 0, larger: !preview && !guideSmaller ? 3 : 0 } as const;
}

function divider(variant: TextSizeStepperVariant, preview?: string) {
  if (preview) return { background: 'havenDivider', width: 'havenRule', height: 'iconTab' } as const;
  return { background: variant === 'dark' ? 'glassDividerDark' : 'timelineLine', width: 'timelineLine', height: 'iconLarge' } as const;
}

export function TextSizeStepper({
  glyph, preview, guideSmaller = false,
  smallerLabel,
  largerLabel,
  onSmaller,
  onLarger,
  smallerDisabled,
  largerDisabled,
  variant = 'light',
}: TextSizeStepperProps) {
  const steps = guideSteps(preview, guideSmaller);
  return (
    <ThemeScope mode={variant === 'dark' ? 'dark' : 'light'}>
      <Box
        radius="pill"
        background={variant === 'dark' ? 'glassStepperDark' : 'glassControlLight'}
        minHeight={preview ? 'touchMin' : 'textSizeStepper'}
        direction="row"
        align="center"
      >
        <GuideHighlight step={steps.smaller} fill>
          <Press preview={preview && 'rest'} label={smallerLabel} disabled={smallerDisabled} onPress={onSmaller} fill>
            <AppText type="body" tone={glyphTone(smallerDisabled, preview)}>{glyph}</AppText>
          </Press>
        </GuideHighlight>
        <Box {...divider(variant, preview)} />
        <GuideHighlight step={steps.larger} fill>
          <Press preview={preview} label={largerLabel} disabled={largerDisabled} onPress={onLarger} fill>
            <AppText type={preview ? 'havenGlyph' : 'textSizeLargeGlyph'} tone={glyphTone(largerDisabled, preview)}>{glyph}</AppText>
          </Press>
        </GuideHighlight>
      </Box>
    </ThemeScope>
  );
}
