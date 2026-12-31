import { useLargeText } from '@/primitives/parts/use-large-text';
import { ChoiceChip, type ChoiceChipRole } from '@/primitives/choice-chip';
import { SideScroll } from '@/primitives/parts/side-scroll';
import { Stack } from '@/primitives/stack';

export type ChipItem = {
  key: string;
  label: string;
  spokenLabel?: string;
  count?: string;
  emoji?: string;
};

export type ChipRowProps = {
  items: readonly ChipItem[];
  selectedKey?: string;
  onChoose: (key: string) => void;
  role?: ChoiceChipRole;
  reading?: boolean;
  fade?: boolean;
  disabledKey?: string;
};

export function ChipRow({
  items,
  selectedKey,
  onChoose,
  role = 'radio',
  reading,
  fade,
  disabledKey,
}: ChipRowProps) {
  const large = useLargeText();
  const chips = items.map((item) => (
    <ChoiceChip
      key={item.key}
      label={item.label}
      spokenLabel={item.spokenLabel}
      count={item.count}
      emoji={item.emoji}
      role={role}
      selected={item.key === selectedKey}
      disabled={item.key === disabledKey}
      onPress={() => onChoose(item.key)}
    />
  ));
  if (reading) return <SideScroll fade={fade} inset>{chips}</SideScroll>;
  return (
    <Stack padY="s2">
      {fade || large ? <SideScroll fade shadowGutter>{chips}</SideScroll> : <Stack direction="row" gap="groupTight">{chips}</Stack>}
    </Stack>
  );
}
