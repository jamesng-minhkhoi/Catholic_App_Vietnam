import { expect, jest, render, screen, test } from '@/data/hooks/day-test-utils';
import { router } from 'expo-router';
import { DataProvider } from '@/data/hooks';
import { useChurchFilterState } from '@/data/hooks/church-filter-store';
import { AppText } from '@/primitives/app-text';
import { usePlaceRouteSync } from '../use-place-route-sync';

export function PlaceRouteSyncTest({ placeParam }: { readonly placeParam: string | undefined }) {
  usePlaceRouteSync(placeParam);
  const { state } = useChurchFilterState();
  return <AppText>{JSON.stringify(state.filter.place)}</AppText>;
}

test('maps ward place param to ward filter, clears param, and allows choosing same ward again', async () => {
  const setParams = jest.fn();
  router.setParams = setParams;
  const view = await render(
    <DataProvider churchPreview={false}><PlaceRouteSyncTest placeParam="place-phuong-mau-hn" /></DataProvider>,
  );
  expect(screen.getByText('{"kind":"ward","ward":"Phường Mẫu","province":"Hà Nội"}')).toBeOnTheScreen();
  expect(setParams).toHaveBeenCalledWith({ place: undefined });

  await view.rerender(<DataProvider churchPreview={false}><PlaceRouteSyncTest placeParam={undefined} /></DataProvider>);
  await view.rerender(<DataProvider churchPreview={false}><PlaceRouteSyncTest placeParam="place-phuong-mau-hn" /></DataProvider>);
  expect(setParams).toHaveBeenCalledTimes(2);
});
