import { useLargeText } from '@/primitives/parts/use-large-text';
import { Box } from '@/primitives/parts/box';
import { Stack } from '@/primitives/stack';

import { DayCell } from '@/components/day-cell';

export type ChapterGridProps = {
  chapters: readonly number[];
  current?: number;
  onChoose: (chapter: number) => void;
  labelFor: (chapter: number) => string;
};

const COLUMNS = 5;
const LARGE_COLUMNS = 3;

function rowsOf(chapters: readonly number[], columns: number): number[][] {
  const rows: number[][] = [];
  for (let index = 0; index < chapters.length; index += columns) {
    rows.push(chapters.slice(index, index + columns));
  }
  return rows;
}

function renderRow(
  row: number[],
  props: ChapterGridProps,
  rowIndex: number,
  columns: number,
) {
  return (
    <Stack key={rowIndex} direction="row" align="center" justify="space-between">
      {row.map((chapter) => (
        <DayCell
          key={chapter}
          day={chapter}
          label={props.labelFor(chapter)}
          chapter
          current={chapter === props.current}
          onPress={() => props.onChoose(chapter)}
        />
      ))}
      {Array.from({ length: columns - row.length }, (_, index) => (
        <Box key={`blank-${index}`} width="chapterCell" />
      ))}
    </Stack>
  );
}

export function ChapterGrid(props: ChapterGridProps) {
  const columns = useLargeText() ? LARGE_COLUMNS : COLUMNS;
  return (
    <Stack direction="column" gap="s8">
      {rowsOf(props.chapters, columns).map((row, index) => renderRow(row, props, index, columns))}
    </Stack>
  );
}
