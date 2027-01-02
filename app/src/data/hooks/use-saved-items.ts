import { useState } from 'react';
import { useRepositories } from '../provider';
import { useSaved } from './use-saved';
import type { Church } from '../contracts/churches';
import type { Prayer } from '../contracts/prayers';
import type { SavedData } from '../contracts/saved';

function useSavedChange() {
  const { saved } = useRepositories();
  const snapshot = useSaved();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function change(transform: (previous: SavedData) => SavedData) {
    if (busy || !snapshot.data) return;
    setBusy(true); setFailed(false);
    try { await saved.update(transform); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  }
  return { snapshot, change, disabled: busy || !snapshot.data, failed };
}

export function useChurchBookmark(church?: Church | null) {
  const state = useSavedChange();
  const selected = Boolean(church && state.snapshot.data?.churches.some(item => item.churchId === church.id));
  return { selected, disabled: !church || state.disabled, failed: state.failed, toggle: () => {
    if (!church) return;
    return state.change(previous => {
      const exists = previous.churches.some(item => item.churchId === church.id);
      const item = { id: `saved:${church.id}`, sample: true as const, churchId: church.id, nameVi: church.nameVi,
        addressVi: church.addressVi, patronAvatarAsset: church.patronAvatarAsset, savedOn: new Date().toISOString(), removedFromPack: false };
      const churches = exists ? previous.churches.filter(value => value.churchId !== church.id) : [...previous.churches, item];
      return { ...previous, churches };
    });
  } };
}

export function usePrayerBookmark(prayer?: Prayer | null) {
  const state = useSavedChange();
  const selected = Boolean(prayer && state.snapshot.data?.prayers.some(item => item.targetId === prayer.id && item.kind === 'prayer'));
  return { selected, disabled: !prayer || state.disabled, failed: state.failed, toggle: () => {
    if (!prayer) return;
    return state.change(previous => {
      const match = (value: SavedData['prayers'][number]) => value.targetId === prayer.id && value.kind === 'prayer';
      const item = { id: `saved:${prayer.id}`, sample: true as const, kind: 'prayer' as const, targetId: prayer.id,
        titleVi: prayer.titleVi, subtitleVi: prayer.collectionVi, savedOn: new Date().toISOString(), removedFromPack: false };
      const prayers = previous.prayers.some(match) ? previous.prayers.filter(value => !match(value)) : [...previous.prayers, item];
      return { ...previous, prayers };
    });
  } };
}

export function useHomeChurch(church?: Church | null) {
  const state = useSavedChange();
  const homeChurchId = state.snapshot.data?.homeChurchId ?? null;
  const selected = Boolean(church && homeChurchId === church.id);
  return { homeChurchId, selected, disabled: !church || church.sample || state.disabled, failed: state.failed,
    toggle: () => {
      if (!church || church.sample) return;
      return state.change(previous => ({ ...previous, homeChurchId: previous.homeChurchId === church.id ? null : church.id }));
    } };
}
