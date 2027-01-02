import { useState } from 'react';
import { journalService } from '../repositories/journal-local';
import { confirmDestructive } from '@/services/confirmation';
export function useJournalActions() {
  const [busy, setBusy] = useState(false); const [error, setError] = useState(false);
  async function removeVisit(church: string, id: string, title: string, message: string, cancel: string) {
    if (busy) return false;
    setBusy(true); setError(false);
    try {
      if (!await confirmDestructive(title, message, cancel, title)) return false;
      return await journalService.remove(church, id);
    } catch { setError(true); return false; } finally { setBusy(false); }
  }
  async function clear(title: string, message: string, cancel: string) {
    if (busy) return;
    setBusy(true); setError(false);
    try { if (await confirmDestructive(title, message, cancel, title)) await journalService.clear(); }
    catch { setError(true); } finally { setBusy(false); }
  }
  async function exportJournal(title: string, notice: string, cancel: string) {
    if (busy) return;
    setBusy(true); setError(false);
    try { if (await confirmDestructive(title, notice, cancel, title)) await journalService.export(title); }
    catch { setError(true); } finally { setBusy(false); }
  }
  return { busy, error, removeVisit, clear, exportJournal };
}
