import { ChoiceChip } from '@/primitives/choice-chip';
import { SectionHeading } from '@/primitives/section-heading';
import { Stack } from '@/primitives/stack';
import { vi } from '@/i18n/vi';

export function ChoiceChipSection() {
  return (
    <Stack gap="s20">
      <SectionHeading title="ChoiceChip" />
      <Stack gap="s12">
        <Stack direction="row" wrap gap="s8">
          <ChoiceChip label={vi.tabs.today} selected onPress={() => {}} />
          <ChoiceChip label={vi.tabs.calendar} onPress={() => {}} />
          <ChoiceChip label={vi.tabs.bible} onPress={() => {}} />
          <ChoiceChip label={vi.tabs.churches} onPress={() => {}} />
        </Stack>
        <Stack direction="row" wrap gap="s8">
          <ChoiceChip label={vi.saved.sectionBible} emoji="📖" onPress={() => {}} />
          <ChoiceChip label={vi.saved.sectionPrayer} emoji="🙏" onPress={() => {}} />
          <ChoiceChip label={vi.saved.sectionChurch} emoji="⛪" onPress={() => {}} />
        </Stack>
        <Stack direction="row" wrap gap="s8">
          <ChoiceChip label={vi.tabs.bible} count="73" onPress={() => {}} />
          <ChoiceChip label={vi.tabs.calendar} count="365" onPress={() => {}} />
          <ChoiceChip label={vi.saved.sectionPrayer} count="12" onPress={() => {}} />
        </Stack>
        <Stack direction="row" wrap gap="s8">
          <ChoiceChip label={vi.tabs.today} disabled onPress={() => {}} />
          <ChoiceChip label={vi.tabs.churches} selected disabled onPress={() => {}} />
        </Stack>
      </Stack>
    </Stack>
  );
}
