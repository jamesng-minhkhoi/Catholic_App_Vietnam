import { useState } from 'react';
import { Group } from '@/primitives/group';
import { SearchField } from '@/primitives/search-field';
import { SectionHeading } from '@/primitives/section-heading';
import { ScrollList } from '@/primitives/scroll-list';
import { Stack } from '@/primitives/stack';
import { Empty } from '@/components/empty';
import { Row } from '@/components/row';
import { sortProvincesForPicker } from '@/data/hooks/church-directory-helpers';
import type { useChurchFilterSheet } from '@/data/hooks/use-church-filter-sheet';
import { provinceRowLabel } from '@/data/hooks/use-church-filter-labels';
import { useWords } from '@/i18n/use-words';

type PlacePageProps = { readonly sheet: ReturnType<typeof useChurchFilterSheet> };

export function PlacePage({ sheet }: PlacePageProps) {
  const { common, churches, placePicker } = useWords();
  const { draft, setDraft, setPage, placeQuery, provinces, wards, dioceses } = sheet;
  const [pinnedProvince] = useState<string | null>(() => (draft.place.kind === 'province' ? draft.place.province : null));
  const searching = placeQuery.trim().length > 0;
  const orderedProvinces = searching ? provinces : sortProvincesForPicker(provinces, pinnedProvince);
  const noMatches = searching && orderedProvinces.length === 0 && wards.length === 0 && dioceses.length === 0;
  return (
    <ScrollList variant="reading" bottomInset="none" data={['place']} keyExtractor={item => item} renderItem={() => (
      <Stack gap="s12" padY="s8">
        <SearchField value={placeQuery} onChangeText={sheet.setPlaceQuery} placeholder={churches.filterPlaceSearch} clearLabel={common.clearSearch} variant="churches" />
        {!searching && <Group>
          <Row icon="map" variant="choice" choiceMark="check" label={churches.filterAllPlaces} chosen={draft.place.kind === 'all'} divider onPress={() => setDraft(p => ({ ...p, place: { kind: 'all' } }))} />
          <Row icon="pin" variant="choice" choiceMark="check" label={churches.nearYou} chosen={draft.place.kind === 'nearby'} divider onPress={() => setDraft(p => ({ ...p, place: { kind: 'nearby' } }))} />
          <Row icon="church" label={churches.filterByDiocese} showChevron onPress={() => setPage('diocese')} />
        </Group>}
        {noMatches && <Empty icon="pin" layout="centered" title={placePicker.placeEmpty} />}
        {orderedProvinces.length > 0 && <><SectionHeading variant="caption" title={placePicker.provinceCity} /><Group>
          {orderedProvinces.map((province, i) => <Row key={province} variant="choice" choiceMark="check" label={provinceRowLabel(province, churches)}
            chosen={draft.place.kind === 'province' && draft.place.province === province} divider={i < orderedProvinces.length - 1}
            onPress={() => setDraft(p => ({ ...p, place: { kind: 'province', province } }))} />)}
        </Group></>}
        {searching && wards.length > 0 && <><SectionHeading variant="caption" title={churches.wardHeading} /><Group>
          {wards.map((ward, i) => <Row key={ward.key} variant="choice" choiceMark="check" label={ward.displayWard} detail={provinceRowLabel(ward.province, churches)}
            chosen={draft.place.kind === 'ward' && draft.place.ward === ward.ward && draft.place.province === ward.province} divider={i < wards.length - 1}
            onPress={() => setDraft(p => ({ ...p, place: { kind: 'ward', ward: ward.ward, province: ward.province } }))} />)}
        </Group></>}
        {searching && dioceses.length > 0 && <><SectionHeading variant="caption" title={churches.diocese} /><Group>
          {dioceses.map((diocese, i) => <Row key={diocese.id} variant="choice" choiceMark="check" label={provinceRowLabel(diocese.nameVi, churches)} detail={diocese.subtitleVi}
            chosen={draft.place.kind === 'diocese' && draft.place.dioceseId === diocese.id} divider={i < dioceses.length - 1}
            onPress={() => setDraft(p => ({ ...p, place: { kind: 'diocese', dioceseId: diocese.id } }))} />)}
        </Group></>}
      </Stack>
    )} />
  );
}
