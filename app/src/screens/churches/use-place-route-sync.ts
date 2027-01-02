import { useEffect, useRef } from 'react';
import { router } from 'expo-router';
import { placeFilterFromPlace } from '@/data/hooks/church-directory-helpers';
import { useChurchFilterState } from '@/data/hooks/church-filter-store';
import { usePlaces } from '@/data/hooks/use-churches';

export function usePlaceRouteSync(placeParam: string | undefined) {
  const { update } = useChurchFilterState();
  const places = usePlaces();
  const appliedRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!placeParam) {
      appliedRef.current = undefined;
      return;
    }
    if (appliedRef.current === placeParam) return;
    const match = places.data?.find(item => item.id === placeParam);
    if (!match) return;
    appliedRef.current = placeParam;
    update(previous => ({
      filter: { ...previous.filter, place: placeFilterFromPlace(match) },
      appliedFromSheet: true,
      quickChip: '',
      onlyUnknown: false,
      stayOnList: true,
      locationDenied: false,
    }));
    router.setParams({ place: undefined });
  }, [placeParam, places.data, update]);
}
