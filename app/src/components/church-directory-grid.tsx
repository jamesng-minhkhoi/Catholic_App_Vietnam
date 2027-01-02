import type { ReactNode } from 'react';
import { DirectoryCard, type DirectoryEntry } from '@/primitives/parts/directory-card';
import { Box } from '@/primitives/parts/box';
import { useLargeText } from '@/primitives/parts/use-large-text';
import { ScrollList, type ScrollBottomInset } from '@/primitives/scroll-list';
import { Stack } from '@/primitives/stack';

export function ChurchDirectoryGrid({ rows, onChoose, empty, footer, bottomInset, header, onScrollOffsetChange }: {
  rows: readonly DirectoryEntry[]; onChoose: (id: string) => void; empty?: ReactNode; footer?: ReactNode; bottomInset?: ScrollBottomInset;
  header?: ReactNode; onScrollOffsetChange?: (offset: number) => void;
}) {
  const large = useLargeText();
  const count = large ? 1 : 2;
  const grouped = Array.from({ length: Math.ceil(rows.length / count) }, (_, i) => rows.slice(i * count, (i + 1) * count));
  return <ScrollList variant="reading" bottomInset={bottomInset} header={header} onScrollOffsetChange={onScrollOffsetChange} data={grouped}
    keyExtractor={row => row.map(church => church.id).join(':')} empty={empty} footer={footer}
    renderItem={row => <Stack direction="row" gap="s12" padY="s8">
      {row.map(church => <Box key={church.id} fill><DirectoryCard church={church} onChoose={onChoose} /></Box>)}
      {row.length < count && <Box fill />}
    </Stack>} />;
}
