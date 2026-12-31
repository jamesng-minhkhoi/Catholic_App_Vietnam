import { ChapterGrid } from '@/components/chapter-grid';
import { ChapterNav } from '@/components/chapter-nav';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';

const chapters = Array.from({ length: 21 }, (_, i) => i + 1);
const nav = {
  previousLabel: 'Chương trước', nextLabel: 'Chương sau', onPrevious: () => {}, onNext: () => {},
};

export function CalendarParts2Section() {
  return (
    <Stack gap="s12">
      <SectionHeading title="CalendarParts2" />
      <ChapterGrid chapters={chapters} current={15} labelFor={chapter => 'Chương ' + chapter} onChoose={() => {}} />
      <ChapterNav {...nav} title="Gio-an 15" />
      <ChapterNav {...nav} title="Gio-an 1" atFirst />
      <ChapterNav {...nav} title="Gio-an 21" atLast />
    </Stack>
  );
}
