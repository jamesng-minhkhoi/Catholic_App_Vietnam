import { Box } from '@/primitives/parts/box';
import { ThemeScope } from '@/theme/use-theme';

export type StepBarProps = {
  count: number;
  current: number;
  label?: string;
};

export function StepBar({ count, current, label }: StepBarProps) {
  const steps = Array.from({ length: Math.max(0, count) }, (_, index) => index);

  return (
    <ThemeScope mode="dark">
      <Box
        direction="row"
        gap="rowAccessory"
        accessible={Boolean(label)}
        accessibilityRole="progressbar"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: count, now: current + 1 }}
      >
        {steps.map((index) => (
          <Box
            key={index}
            fill
            height="progressBar"
            radius="progressBar"
            background={index <= current ? 'trackFill' : 'trackOff'}
          />
        ))}
      </Box>
    </ThemeScope>
  );
}
