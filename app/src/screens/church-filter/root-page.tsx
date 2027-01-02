import { Group } from '@/primitives/group';
import { HelperNote } from '@/primitives/helper-note';
import { ScrollList } from '@/primitives/scroll-list';
import { Stack } from '@/primitives/stack';
import { Button } from '@/primitives/button';
import { Row } from '@/components/row';
import type { useChurchFilterSheet } from '@/data/hooks/use-church-filter-sheet';
import { dayLabel, placeValueLabel, timeLabel } from '@/data/hooks/use-church-filter-labels';
import { useWords } from '@/i18n/use-words';

type RootPageProps = {
  readonly sheet: ReturnType<typeof useChurchFilterSheet>;
  readonly onApply: () => void;
};

export function RootPage({ sheet, onApply }: RootPageProps) {
  const { churches } = useWords();
  const { draft, allDioceses, setPage } = sheet;
  const rows = [
    { key: 'place', icon: 'pin' as const, label: churches.filterPlace, value: placeValueLabel(draft.place, allDioceses, churches), onPress: () => setPage('place') },
    { key: 'day', icon: 'tab-calendar' as const, label: churches.filterDay, value: dayLabel(draft.day, churches), onPress: () => setPage('day') },
    { key: 'time', icon: 'clock' as const, label: churches.filterTime, value: timeLabel(draft.timeOfDay, churches), onPress: () => setPage('time') },
    { key: 'language', icon: 'globe' as const, label: churches.filterLanguage, value: draft.language || churches.filterAll, onPress: () => setPage('language') },
    { key: 'kind', icon: 'church' as const, label: churches.filterKind, value: draft.kind || churches.filterAll, onPress: () => setPage('kind') },
  ];
  return (
    <Stack fill justify="space-between" gap="s16">
      <ScrollList variant="reading" bottomInset="none" data={['root']} keyExtractor={item => item} renderItem={() => (
        <Stack gap="s12" padY="s8">
          <Group>
            {rows.map((row, index) => (
              <Row key={row.key} icon={row.icon} label={row.label} value={row.value} showChevron divider={index < rows.length - 1} onPress={row.onPress} />
            ))}
          </Group>
          <HelperNote>{churches.filterVerifiedNote}</HelperNote>
        </Stack>
      )} />
      <Button variant="main" label={churches.viewResults(sheet.draftCount)} busy={sheet.applying} onPress={onApply} />
    </Stack>
  );
}
