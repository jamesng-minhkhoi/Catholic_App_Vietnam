import { router, useLocalSearchParams } from 'expo-router';
import { useFeastSearch } from '@/data/hooks/use-feasts';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { TimelineRow } from '@/components/timeline-row';
import { ChipRow } from '@/components/chip-row';
import { Empty } from '@/components/empty';
import { SearchField } from '@/primitives/search-field';
import { Stack } from '@/primitives/stack';
import { AppText } from '@/primitives/app-text';
import { PageFrame } from '@/primitives/page-frame';
import { ScrollList } from '@/primitives/scroll-list';
import { Spinner } from '@/primitives/spinner';

function back() {
  if (router.canGoBack()) router.back();
  else router.replace('/calendar');
}

export default function Feasts() {
  const { common, feastSearch: words } = useWords();
  const params = useLocalSearchParams<{ year?: string }>();
  const { rows, year, query, search, all, showAll, loading, missing } = useFeastSearch(params.year);
  const filters = [words.greatFeast, words.all].map(label => ({ label, key: label }));
  return (
    <PageFrame variant="reading">
      <TopBar insetByParent backLabel={common.back} onBack={back} />
      <ScrollList variant="reading" data={rows} header={
        <Stack gap="s12" padY="s16">
          <Stack padX="s4">
            <AppText type="title" role="header">{words.heading}{' '}<AppText type="title" tone="textLargeGrey">{year}</AppText></AppText>
          </Stack>
          <SearchField value={query} onChangeText={search} placeholder={words.searchPlaceholder} clearLabel={common.clearSearch} />
          <ChipRow items={filters} selectedKey={all ? words.all : words.greatFeast} onChoose={key => showAll(key === words.all)} />
        </Stack>
      } empty={loading ? <Spinner /> : <Empty icon="search" title={missing ? words.yearNotAvailable : common.notFound} />}
      renderItem={item => (
        <>
          {item.first && <Stack padX="s4"><AppText type="section">{common.monthTitle(item.month)}</AppText></Stack>}
          <TimelineRow title={item.nameVi} label={item.nameVi} weekday={common.weekdayShort(item.weekday)} day={item.dayOfMonth}
            thumb={item.thumb} last={item.last} chevron
            onPress={() => router.push({ pathname: '/day/[date]', params: { date: item.date } })} />
        </>
      )} />
    </PageFrame>
  );
}
