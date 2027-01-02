import { useState } from 'react';
import { router, useIsFocused } from 'expo-router';
import { useGuideTabFocus } from '@/primitives/guide-coach';
import { useBibleBooks } from '@/data/hooks/use-bible';
import { picture } from '@/data/hooks/pictures';
import { useSaved } from '@/data/hooks/use-saved';
import { useWords } from '@/i18n/use-words';
import { PhotoHeader } from '@/components/photo-header';
import { WhiteSheet } from '@/components/white-sheet';
import { HeroContinueRow } from '@/components/hero-continue-row';
import { ChipRow } from '@/components/chip-row';
import { Row } from '@/components/row';
import { PageFrame } from '@/primitives/page-frame';
import { Stack } from '@/primitives/stack';
import { ScrollList } from '@/primitives/scroll-list';
import { SearchField } from '@/primitives/search-field';
import { Group } from '@/primitives/group';
import { Spinner } from '@/primitives/spinner';
import { Empty } from '@/components/empty';

export default function BibleScreen() {
  useGuideTabFocus('/bible', useIsFocused());
  const { bible, common, tabs } = useWords();
  const catalog = useBibleBooks();
  const saved = useSaved();
  const [testament, choose] = useState('NT');
  const position = saved.data?.readingPosition;
  const books = catalog.data?.items.filter(book => book.testament === testament) ?? [];
  const chips = [
    { key: 'NT', label: bible.newTestament, count: String(catalog.data?.newTestamentCount ?? '') },
    { key: 'OT', label: bible.oldTestament, count: String(catalog.data?.oldTestamentCount ?? '') },
  ];
  return (
    <PageFrame variant="edgeToEdge" lightStatus>
      <ScrollList variant="photo" data={[testament]} renderItem={() => <>
        <PhotoHeader variant="day" label={tabs.bible} title={tabs.bible} source={picture('places/night-light-standin')}>
          <SearchField value="" onChangeText={query => router.push({ pathname: '/bible/search', params: { query } })}
            placeholder={bible.searchPlaceholder} largePlaceholder={bible.searchPlaceholderShort} clearLabel={common.clearSearch} />
          {position && <HeroContinueRow label={bible.continueFromVerse(position.verse)} title={`${position.bookNameVi} ${position.chapter}`}
            subtitle={bible.continueFromVerse(position.verse)} onPress={() => router.push({ pathname: '/bible/[book]/[chapter]',
              params: { book: position.bookId, chapter: String(position.chapter), verse: String(position.verse) } })} />}
        </PhotoHeader>
        <WhiteSheet>
          <Stack gap="s16">
            <ChipRow items={chips} selectedKey={testament} onChoose={choose} />
            {catalog.status === 'loading' ? <Spinner /> : null}
            {catalog.status === 'error' ? <Empty icon="book-open" title={common.actionFailed} /> : null}
            {books.length > 0 && <Group>{books.map((book, index) => <Row key={book.id} label={book.nameVi}
              spokenLabel={`${book.nameVi}, ${bible.chaptersVoice(book.chapters)}`} divider={index < books.length - 1}
              value={book.downloaded ? String(book.chapters) : common.unlicensedText} onPress={() => router.push({ pathname: '/bible/[book]', params: { book: book.id } })} />)}</Group>}
          </Stack>
        </WhiteSheet>
      </>} />
    </PageFrame>
  );
}
