import { AppText } from '@/primitives/app-text';
import { ChurchArchPhoto } from '@/primitives/parts/church-arch-photo';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { spoken } from '@/primitives/parts/spoken';
import { useTappable } from '@/primitives/parts/use-tappable';
import { Stack } from '@/primitives/stack';

export type DirectoryEntry = { id: string; name: string; address: string; displayName?: string; displayAddress?: string; photo?: number; status: string; homeLabel?: string; focusOnReturn?: boolean };

export function DirectoryCard({ church, onChoose }: { church: DirectoryEntry; onChoose: (id: string) => void }) {
  const { photo: source, homeLabel } = church;
  const { animatedStyle, focusStyle, pressableProps } = useTappable({
    label: spoken(homeLabel, church.name, church.address, church.status),
    onPress: () => onChoose(church.id),
  });
  return <RaisedSurface requestAccessibilityFocus={church.focusOnReturn} radius={0} focusOutline={focusStyle} animated={animatedStyle} pressableProps={pressableProps}>
    <Stack gap="rowAccessory">
      {homeLabel && <AppText type="label">{homeLabel}</AppText>}
      {source && <ChurchArchPhoto photo={source} label={church.name} decorative />}
      <Stack>
        <AppText type="cardTitle">{church.displayName ?? church.name}</AppText>
        <AppText type="label" tone="textQuiet">{church.displayAddress ?? church.address}</AppText>
        <AppText type="label" tone="textQuiet">{church.status}</AppText>
      </Stack>
    </Stack>
  </RaisedSurface>;
}
