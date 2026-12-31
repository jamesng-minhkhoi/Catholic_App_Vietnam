import { ReadingText } from '@/components/reading-text';
import { Stack } from '@/primitives/stack';

const verses = [
  { number: 12, text: 'Đây là đoạn văn giữ chỗ để xem số câu và cỡ chữ.' },
  { number: 13, text: 'Bản văn sẽ hiện ở đây khi có giấy phép.' },
  { number: 14, text: 'Câu được tô sáng trông như thế này, chạm giữ một câu để tô.', marked: true, startsParagraph: true },
  { number: 15, text: 'Đoạn này cũng là chữ giữ chỗ để thấy khoảng cách khi đọc lâu.', chosen: true },
];

export function VersesSection() {
  return (
    <Stack gap="s24">
      <ReadingText heading="Bài đọc I" reference="1 Ga 2,12-17" dropCap="2" verses={verses}
        onChoose={() => undefined} onMark={() => undefined} />
      <ReadingText heading="Tin Mừng" verses={[]} missingText="Chưa có bản văn" />
    </Stack>
  );
}
