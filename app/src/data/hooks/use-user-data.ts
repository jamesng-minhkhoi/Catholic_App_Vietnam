import { journalService } from '../repositories/journal-local';
import { useState } from 'react';
import { useRepositories, useResetUserData } from '../provider';
import { shareNotes, clearNoteExports } from '../../services/notes-export';
import { confirmDestructive } from '../../services/confirmation';
import { reminderService } from '../../services/reminders';

export function useUserDataActions() {
  const repositories = useRepositories();
  const reset = useResetUserData();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<'empty' | 'failed'>();
  async function exportNotes(title: string) {
    if (busy) return;
    setBusy(true); setError(undefined);
    try {
      const [notes, preferences] = await Promise.all([repositories.notes.list(), repositories.preferences.load()]);
      if (!notes.length) { setError('empty'); return; }
      await shareNotes(JSON.stringify({ schema: 'ngay-moi-notes.v1', preferences,
        notes: notes.map(({ bookId, chapter, verseRange, referenceVi, body, createdAt, updatedAt }) =>
          ({ bookId, chapter, verseRange, referenceVi, body, createdAt, updatedAt })) }, null, 2), title);
    } catch { setError('failed'); } finally { setBusy(false); }
  }
  async function deleteData(title: string, message: string, cancel: string) {
    if (busy) return;
    setBusy(true); setError(undefined);
    try {
      if (!await confirmDestructive(title, message, cancel, title)) return;
      await reminderService.cancelAll();
      await clearNoteExports();
      await journalService.clear();
      await reset();
    } catch { setError('failed'); } finally { setBusy(false); }
  }
  return { exportNotes, deleteData, busy, error };
}
