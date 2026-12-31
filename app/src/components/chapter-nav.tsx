import { AppText } from '@/primitives/app-text';
import { RoundButton } from '@/primitives/round-button';
import { Stack } from '@/primitives/stack';

export type ChapterNavProps = {
  title: string;
  previousLabel: string;
  nextLabel: string;
  onPrevious?: () => void;
  onNext?: () => void;
  atFirst?: boolean;
  atLast?: boolean;
  onBlack?: boolean;
};

export function ChapterNav({
  title,
  previousLabel,
  nextLabel,
  onPrevious,
  onNext,
  atFirst,
  atLast,
  onBlack,
}: ChapterNavProps) {
  const variant = onBlack ? 'onBlack' : 'light';

  return (
    <Stack direction="row" align="center" justify="space-between" gap="item">
      <RoundButton
        label={previousLabel}
        icon="chevron-left"
        variant={variant}
        disabled={atFirst}
        onPress={onPrevious}
      />
      <Stack fill align="center">
        <AppText type="body" align="center">{title}</AppText>
      </Stack>
      <RoundButton
        label={nextLabel}
        icon="chevron-right"
        variant={variant}
        disabled={atLast}
        onPress={onNext}
      />
    </Stack>
  );
}
