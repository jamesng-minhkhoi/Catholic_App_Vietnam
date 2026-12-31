import { AppText } from '@/primitives/app-text';
import { Box } from '@/primitives/parts/box';
import { Slider } from '@/primitives/slider';
import { Stack } from '@/primitives/stack';

export type FontPreviewCardProps = {
  textStep?: number;
  sample: string;
  smallGlyph: string;
  largeGlyph: string;
  sliderLabel: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  valueLabel?: string;
  disabled?: boolean;
};

export function FontPreviewCard({
  textStep, sample,
  smallGlyph,
  largeGlyph,
  sliderLabel,
  value,
  min,
  max,
  step,
  onChange,
  valueLabel,
  disabled,
}: FontPreviewCardProps) {
  return (
    <Box
      radius="group"
      background="group"
      padX="groupHorizontal"
      padY="groupHorizontal"
      gap="item"
    >
      <AppText type="reading" textStep={textStep} tone="text">{sample}</AppText>
      <Stack direction="row" align="center" gap="item">
        <AppText type="body" tone="text">{smallGlyph}</AppText>
        <Stack fill>
          <Slider
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={onChange}
            label={sliderLabel}
            valueLabel={valueLabel}
            disabled={disabled}
          />
        </Stack>
        <AppText type="textSizeLargeGlyph" tone="text">{largeGlyph}</AppText>
      </Stack>
    </Box>
  );
}
