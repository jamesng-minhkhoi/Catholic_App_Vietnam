import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useBibleSearch } from '@/data/hooks/use-bible';
import { useWords } from '@/i18n/use-words';
import { TopBar } from '@/components/top-bar';
import { VerseResultRow } from '@/components/verse-result-row';
import { Empty } from '@/components/empty';
import { PageFrame } from '@/primitives/page-frame';
import { ScrollList } from '@/primitives/scroll-list';
import { Spinner } from '@/primitives/spinner';
import { AppText } from '@/primitives/app-text';

export default function BibleSearchScreen() {
  const { query: initial } = useLocalSearchParams<{ query?: string }>();
  const [query, setQuery] = useState(initial ?? '');
  const { bible, common, bibleSearch } = useWords();
  const result = useBibleSearch(query.trim());
  const back = () => router.canGoBack() ? router.back() : router.replace('/bible');
  return <PageFrame>
    <TopBar insetByParent search={{ value: query, onChangeText: setQuery, placeholder: bible.searchPlaceholder,
      clearLabel: common.clearSearch, onClear: back, autoFocus: true }} backLabel={common.back} onBack={back} />
    {!query.trim() ? <AppText tone="textQuiet">{bibleSearch.searchHint}</AppText> : result.status === 'loading' ? <Spinner /> :
      <ScrollList variant="reading" data={result.data ?? []} keyExtractor={hit => hit.verse.id}
        empty={<Empty icon="book-open" title={result.status === 'error' ? common.actionFailed : common.notFound} detail={bibleSearch.searchHint} />}
        renderItem={hit => <VerseResultRow reference={`${hit.chapter.bookNameVi} ${hit.chapter.chapter},${hit.verse.number}`}
          snippet={hit.verse.text} query={query} onPress={() => router.push({ pathname: '/bible/[book]/[chapter]',
            params: { book: hit.chapter.bookId, chapter: String(hit.chapter.chapter), verse: String(hit.verse.number) } })} />} />}
  </PageFrame>;
}
