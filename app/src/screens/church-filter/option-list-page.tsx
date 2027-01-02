import { Group } from '@/primitives/group';
import { ScrollList } from '@/primitives/scroll-list';
import { Stack } from '@/primitives/stack';
import { Row } from '@/components/row';
import type { FilterOptionItem } from '@/data/hooks/church-filter-options-ui';

type OptionListPageProps = {
  readonly pageKey: string;
  readonly options: readonly FilterOptionItem[];
};

export function OptionListPage({ pageKey, options }: OptionListPageProps) {
  return (
    <ScrollList variant="reading" bottomInset="none" data={[pageKey]} keyExtractor={item => item} renderItem={() => (
      <Stack padY="s8">
        <Group>
          {options.map((option, index) => (
            <Row key={option.key} variant="choice" choiceMark="check" label={option.label} detail={option.detail}
              chosen={option.chosen} divider={index < options.length - 1} onPress={option.onPress} />
          ))}
        </Group>
      </Stack>
    )} />
  );
}
