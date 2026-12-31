import { useLocalSearchParams, useRouter } from 'expo-router';

import { ChoiceChip } from '@/primitives/choice-chip';
import { PageFrame } from '@/primitives/page-frame';
import { ScrollList } from '@/primitives/scroll-list';
import { Stack } from '@/primitives/stack';
import { Switch } from '@/primitives/switch';
import { vi } from '@/i18n/vi';
import { ThemeScope } from '@/theme/use-theme';

import { ButtonsSection } from './parts-sections/buttons-section';
import { ChoiceChipSection } from './parts-sections/choice-chip-section';
import { ColoursSection } from './parts-sections/colours-section';
import { FieldsSection } from './parts-sections/fields-section';
import { IconsSection } from './parts-sections/icons-section';
import { MarksSection } from './parts-sections/marks-section';
import { PicturesSection } from './parts-sections/pictures-section';
import { RoundButtonSection } from './parts-sections/round-button-section';
import { SurfacesSection } from './parts-sections/surfaces-section';
import { ChurchSection } from './parts-sections/church-section';
import { Church2Section } from './parts-sections/church-2-section';
import { Church3Section } from './parts-sections/church-3-section';
import { ChurchFactsSection } from './parts-sections/church-facts-section';
import { RowsSection } from './parts-sections/rows-section';
import { Rows2Section } from './parts-sections/rows-2-section';
import { SheetsSection } from './parts-sections/sheets-section';
import { MapPartsSection } from './parts-sections/map-parts-section';
import { ReadingToolsSection } from './parts-sections/reading-tools-section';
import { NightSection } from './parts-sections/night-section';
import { CalendarPartsSection } from './parts-sections/calendar-parts-section';
import { CalendarParts2Section } from './parts-sections/calendar-parts-2-section';
import { PhotoHeaderSection } from './parts-sections/photo-header-section';
import { TimelineSection } from './parts-sections/timeline-section';
import { VersesSection } from './parts-sections/verses-section';
import { HoursSection } from './parts-sections/hours-section';

const sections = [
  { key: 'colours', label: 'Colours', Component: ColoursSection },
  { key: 'buttons', label: 'Buttons', Component: ButtonsSection },
  { key: 'round-button', label: 'RoundButton', Component: RoundButtonSection },
  { key: 'choice-chip', label: 'ChoiceChip', Component: ChoiceChipSection },
  { key: 'fields', label: 'Fields', Component: FieldsSection },
  { key: 'marks', label: 'Marks', Component: MarksSection },
  { key: 'pictures', label: 'Pictures', Component: PicturesSection },
  { key: 'surfaces', label: 'Surfaces', Component: SurfacesSection },
  { key: 'icons', label: 'Icons', Component: IconsSection },
  { key: 'church', label: 'Church', Component: ChurchSection },
  { key: 'church-2', label: 'Church2', Component: Church2Section },
  { key: 'church-3', label: 'Church3', Component: Church3Section },
  { key: 'church-facts', label: 'ChurchFacts', Component: ChurchFactsSection },
  { key: 'rows', label: 'Rows', Component: RowsSection },
  { key: 'rows-2', label: 'Rows2', Component: Rows2Section },
  { key: 'sheets', label: 'Sheets', Component: SheetsSection },
  { key: 'map-parts', label: 'MapParts', Component: MapPartsSection },
  { key: 'reading-tools', label: 'ReadingTools', Component: ReadingToolsSection },
  { key: 'night', label: 'Night', Component: NightSection },
  { key: 'calendar-parts', label: 'CalendarParts', Component: CalendarPartsSection },
  { key: 'calendar-parts-2', label: 'CalendarParts2', Component: CalendarParts2Section },
  { key: 'photo-header', label: 'PhotoHeader', Component: PhotoHeaderSection },
  { key: 'timeline', label: 'Timeline', Component: TimelineSection },
  { key: 'verses', label: 'Verses', Component: VersesSection },
  { key: 'hours', label: 'Hours', Component: HoursSection },
] as const;

type SectionKey = (typeof sections)[number]['key'];

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function PartsPage() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const requested = firstParam(params.section);
  const active = sections.find((item) => item.key === requested) ?? sections[0];
  const dark = firstParam(params.mode) === 'dark';
  const ActiveSection = active.Component;
  const mode = dark ? 'dark' : 'light';
  // `bare=1` hides the menu so a picture shows only the parts.
  const bare = firstParam(params.bare) === '1';

  const header = (
    <Stack gap="s12" padY="s32">
      <Stack direction="row" wrap gap="s8">
        {sections.map((item) => (
          <ChoiceChip
            key={item.key}
            label={item.label}
            role="tab"
            selected={item.key === active.key}
            onPress={() => router.setParams({ section: item.key as SectionKey, mode })}
          />
        ))}
      </Stack>
      <Stack direction="row" align="center" gap="s8">
        <Switch
          value={dark}
          label={vi.textSize.dark}
          onValueChange={(next) => router.setParams({ section: active.key, mode: next ? 'dark' : 'light' })}
        />
      </Stack>
    </Stack>
  );

  return (
    <ThemeScope mode={mode}>
      <PageFrame variant="edgeToEdge">
        <ScrollList
          data={[active]}
          keyExtractor={(item) => item.key}
          renderItem={() => <ActiveSection />}
          header={bare ? <Stack padY="s32" /> : header}
          footer={<Stack padY="s32" />}
          bottomInset="none"
        />
      </PageFrame>
    </ThemeScope>
  );
}
