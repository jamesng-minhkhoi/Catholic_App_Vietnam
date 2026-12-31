import { TextSizeStepper } from '@/components/text-size-stepper';
import { ThemePicker } from '@/components/theme-picker';
import { FontPreviewCard } from '@/components/font-preview-card';
import { VerseResultRow } from '@/components/verse-result-row';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';
import { useTheme } from '@/theme/use-theme';

const size = {
  glyph: 'A', smallerLabel: 'Giảm cỡ chữ', largerLabel: 'Tăng cỡ chữ',
  onSmaller: () => {}, onLarger: () => {},
};
const picker = { glyph: 'Aa', lightLabel: 'Sáng', darkLabel: 'Tối', onChange: () => {} };

export function ReadingToolsSection() {
  const theme = useTheme();
  return (
    <Stack gap="s12">
      <SectionHeading title="ReadingTools" />
      <TextSizeStepper {...size} variant={theme.dark ? 'dark' : 'light'} />
      <ThemePicker {...picker} value="light" />
      <ThemePicker {...picker} value="dark" />
      <FontPreviewCard sample="Đây là đoạn văn giữ chỗ để xem số câu và cỡ chữ."
        smallGlyph="A" largeGlyph="A" sliderLabel="Cỡ chữ" value={18} min={14} max={26} step={1}
        onChange={() => {}} />
      <VerseResultRow reference="Gio-an 15,12" query="yeu thuong"
        snippet="Câu giữ chỗ có chữ yêu thương để xem kết quả tìm." onPress={() => {}} />
    </Stack>
  );
}
