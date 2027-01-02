import { AppText } from '@/primitives/app-text';
import { ChurchArchPhoto } from '@/primitives/parts/church-arch-photo';
import { RaisedSurface } from '@/primitives/parts/raised-surface';
import { spoken } from '@/primitives/parts/spoken';
import { useTappable } from '@/primitives/parts/use-tappable';
import { Stack } from '@/primitives/stack';

export type DirectoryEntry = { id: string; name: string; address: string; displayName?: string; displayAddress?: string; distanceLabel?: string; photo?: number; status: string; statusRed?: boolean; statusHighlight?: string; homeLabel?: string; showHomeLabel?: boolean; focusOnReturn?: boolean };

function renderStatus(church: DirectoryEntry) {
  if (church.statusHighlight && church.status.startsWith(church.statusHighlight)) {
    return <AppText type="label" tone="textQuiet"><AppText type="label" tone="red">{church.statusHighlight}</AppText>{church.status.slice(church.statusHighlight.length)}</AppText>;
  }
  return <AppText type="label" tone={church.statusRed ? 'red' : 'textQuiet'}>{church.status}</AppText>;
}

export function DirectoryCard({ church, onChoose }: { church: DirectoryEntry; onChoose: (id: string) => void }) {
  const { photo: source, homeLabel, showHomeLabel = true } = church;
  const { animatedStyle, focusStyle, pressableProps } = useTappable({
    label: spoken(homeLabel, church.name, church.address, church.distanceLabel, church.status),
    onPress: () => onChoose(church.id),
  });
  return <RaisedSurface requestAccessibilityFocus={church.focusOnReturn} radius={0} focusOutline={focusStyle} animated={animatedStyle} pressableProps={pressableProps}>
    <Stack gap="rowAccessory">
      <ChurchArchPhoto photo={source} label={church.name} decorative />
      <Stack>
        {homeLabel && showHomeLabel && <AppText type="label">{homeLabel}</AppText>}
        <AppText type="cardTitle">{church.displayName ?? church.name}</AppText>
        <AppText type="label" tone="textQuiet">{church.displayAddress ?? church.address}</AppText>
        {renderStatus(church)}
      </Stack>
    </Stack>
  </RaisedSurface>;
}
