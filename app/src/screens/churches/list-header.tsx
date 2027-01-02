import type { ReactNode } from 'react';
import { router } from 'expo-router';
import { ChipRow } from '@/components/chip-row';
import { PhotoHeader } from '@/components/photo-header';
import { Row } from '@/components/row';
import { AppText } from '@/primitives/app-text';
import { Group } from '@/primitives/group';
import { Press } from '@/primitives/press';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';
import type { useChurchDirectoryView } from '@/data/hooks/use-church-directory-view';
import { buildFilterChips } from '@/data/hooks/use-church-filter-labels';
import { quickChipItems, toFilterKey, toQuickChipKey } from '@/data/hooks/use-church-directory-props';
import { useWords } from '@/i18n/use-words';

type ListHeaderProps = {
  readonly view: ReturnType<typeof useChurchDirectoryView>;
  readonly search: ReactNode;
  readonly focusTitle: boolean;
  readonly hasHomeRow: boolean;
};

export function ListHeader({ view, search, focusTitle, hasHomeRow }: ListHeaderProps) {
  const { churches, churchDetail, placePicker, tabs } = useWords();
  const { locationDenied, appliedFromSheet, onlyUnknown } = view.state;
  const removable = buildFilterChips(view.state.filter, view.dioceses, churches).map(item => ({ ...item, removable: true }));
  const showCount = !locationDenied && (appliedFromSheet || onlyUnknown) && view.rows.length > 0;
  return (
    <Stack gap={showCount ? 'groupTight' : 's12'}>
      <Stack gap="s12">
        <PhotoHeader finder focusTitle={focusTitle} title={tabs.churches} label={tabs.churches}>{search}</PhotoHeader>
        {appliedFromSheet
          ? <ChipRow items={removable} fade onChoose={key => view.removeChip(toFilterKey(key))} />
          : <ChipRow items={quickChipItems(churches)} selectedKey={view.state.quickChip} fade onChoose={key => { void view.toggleQuickChip(toQuickChipKey(key)); }} />}
      </Stack>
      {showCount && (
        <Stack gap="s8">
          <Stack direction="row" align="center" justify="space-between" padX="s4" stackAtLargeText stackAlign="flex-start">
            <AppText type="label" tone="textQuiet">{churches.resultCount(view.rows.length)}</AppText>
            <Press compact label={churches.clearAll} role="button" onPress={view.clearAll}>
              <AppText type="label" tone="text" underline>{churches.clearAll}</AppText>
            </Press>
          </Stack>
          <Stack />
        </Stack>
      )}
      {locationDenied && (
        <Stack gap="s20">
          <Stack gap="s8">
            <Stack />
            <Stack gap="s12">
              <SectionHeading flush title={churches.choosePlaceToBrowse} />
              <Group>
                <Row icon="map" label={placePicker.provinceCity} showChevron divider onPress={() => router.push({ pathname: '/churches/filter', params: { page: 'place' } })} />
                <Row icon="church" label={churches.diocese} showChevron onPress={() => router.push({ pathname: '/churches/filter', params: { page: 'diocese' } })} />
              </Group>
            </Stack>
          </Stack>
          {hasHomeRow && <SectionHeading flush title={churchDetail.homeChurch} />}
        </Stack>
      )}
    </Stack>
  );
}
