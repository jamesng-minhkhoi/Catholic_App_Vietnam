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
          header={header}
          footer={<Stack padY="s32" />}
          bottomInset="none"
        />
      </PageFrame>
    </ThemeScope>
  );
}
