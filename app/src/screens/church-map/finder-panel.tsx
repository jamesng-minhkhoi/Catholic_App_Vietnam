import { router } from 'expo-router';
import { useChurchFinderMap } from '@/data/hooks/use-church-map';
import { picture } from '@/data/hooks/pictures';
import { useWords } from '@/i18n/use-words';
import { Button } from '@/primitives/button';
import { Stack } from '@/primitives/stack';
import { AppText } from '@/primitives/app-text';
import { MapCanvas } from '@/primitives/map-canvas';
import { churchPreviewName, churchPreviewStreet } from '@/data/hooks/use-churches';
import { MapCard } from '@/components/map-card';

export function FinderPanel() {
  const { map, churchDetail, churches, common } = useWords();
  const state = useChurchFinderMap();
  const { church } = state;
  if (!church) return null;
  return <Stack fill gap="s8">
    <Stack fill><MapCanvas rows={state.pins} selectedId={church.id} position={state.position} onSelect={state.select} /></Stack>
    <Button variant="compact" label={map.backToMe} onPress={state.locate} busy={state.locating} />
    {state.locationError && <AppText tone="textQuiet" role="alert" live>{churches.locationOff}</AppText>}
    <MapCard name={churchPreviewName(church.nameVi)} address={churchPreviewStreet(church.addressVi)} spokenLabel={[church.nameVi, church.addressVi, churchDetail.unverifiedTimes].join(', ')} photo={picture(church.photoAsset)} photoLabel={church.nameVi}
      noTimeLabel={churchDetail.unverifiedTimes} onPress={() => router.push({ pathname: '/church/[id]', params: { id: church.id } })} />
    {state.distance && <AppText type="label" tone="textQuiet">{map.approxDistance(state.distance)}</AppText>}
    <Button label={churchDetail.directions} onPress={state.directions.open} />
    {state.directions.failed && <AppText tone="textQuiet" role="alert" live>{common.actionFailed}</AppText>}
  </Stack>;
}
