import { useCallback } from 'react';
import { journalService } from '../repositories/journal-local';
import { useLoadable } from './use-loadable';

export function useChurchJournal(churchId: string) {
  return useLoadable(useCallback(() => journalService.listChurch(churchId), [churchId]), journalService.subscribe);
}
export function useJournalVisit(churchId: string, id: string) {
  return useLoadable(useCallback(() => id ? journalService.getVisit(churchId, id) : Promise.resolve(null), [churchId, id]), journalService.subscribe);
}
export function useJournalCount() {
  return useLoadable(useCallback(() => journalService.count(), []), journalService.subscribe);
}

export { journalPhotoUri as journalPhotoSource } from '@/services/journal-photos';
export { visitDateLabel, visitDateValue } from '@/logic/journal-date';
export type { JournalVisit as JournalEntry } from '../contracts/journal';
export { useJournalActions } from './use-journal-actions';
