import { useState } from 'react';
import { router } from 'expo-router';
import { usePlaceSearch } from '@/data/hooks/use-churches';
import { useWords } from '@/i18n/use-words';
import { SheetHeader } from '@/components/sheet-header';
import { Row } from '@/components/row';
import { SectionHeading } from '@/primitives/section-heading';
import { SearchField } from '@/primitives/search-field';
import { Sheet } from '@/primitives/sheet';
import { Stack } from '@/primitives/stack';
import { ScrollList } from '@/primitives/scroll-list';
import { Spinner } from '@/primitives/spinner';
import { Empty } from '@/components/empty';

export default function PlacePickerScreen() {
  const { common, placePicker } = useWords();
  const [query, set] = useState('');
  const { rows, status } = usePlaceSearch(query);
  function choose(place: string) {
    router.dismissTo({ pathname: '/churches', params: { place } });
  }
  return <Sheet size="tall" material="solid"><Stack fill gap="s12">
    <SheetHeader title={placePicker.choosePlace} closeLabel={common.close} onClose={router.back} />
    <SearchField value={query} onChangeText={set} placeholder={placePicker.searchPlaceholder} clearLabel={common.clearSearch} variant="churches" />
    <SectionHeading title={placePicker.provinceCity} />
    {status === 'loading' ? <Spinner /> : <ScrollList variant="reading" bottomInset="none" data={rows}
      keyExtractor={item => item.id} empty={<Empty icon="pin" title={placePicker.placeEmpty} />}
      renderItem={item => <Row label={item.nameVi} detail={item.parentVi ?? undefined} divider onPress={() => choose(item.id)} />} />}
  </Stack></Sheet>;
}
