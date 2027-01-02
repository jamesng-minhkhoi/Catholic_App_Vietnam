import { AppText } from '@/primitives/app-text';
import { Group } from '@/primitives/group';
import { Press } from '@/primitives/press';
import { Stack } from '@/primitives/stack';
import { useWords } from '@/i18n/use-words';

type EveningFooterProps = {
  readonly showEveningUnknown: boolean;
  readonly hasUserCoords: boolean;
  readonly unknownCount: number;
  readonly onShowUnknown: () => void;
  readonly coverageNotice?: string;
};

export function EveningFooter({ showEveningUnknown, hasUserCoords, unknownCount, onShowUnknown, coverageNotice }: EveningFooterProps) {
  const { churches } = useWords();
  if (showEveningUnknown) {
    const label = hasUserCoords ? churches.eveningUnknownCount(unknownCount) : churches.eveningUnknownPlaceCount(unknownCount);
    return (
      <Stack padY="s16">
        <Group>
          <Stack padY="s16" gap="pairTight" align="flex-start">
            <AppText type="body" tone="text">{label}</AppText>
            <Press compact label={churches.showUnknownCount(unknownCount)} role="button" onPress={onShowUnknown}>
              <AppText type="label" tone="text" underline>{churches.showUnknownCount(unknownCount)}</AppText>
            </Press>
          </Stack>
        </Group>
      </Stack>
    );
  }
  return coverageNotice ? <AppText tone="textQuiet">{coverageNotice}</AppText> : null;
}
