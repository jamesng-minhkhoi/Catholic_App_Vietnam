import { useEffect, useRef, useState } from 'react';
import type { JournalVisit } from '../contracts/journal';
import { toIsoDate } from '@/logic/date';
import { visitIso } from '@/logic/journal-date';
import { useToday } from './use-today';
import { journalService } from '../repositories/journal-local';
import { confirmDestructive } from '@/services/confirmation';
function opaqueId() { return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`; }
function discard(file?: string) { if (file) void journalService.discardPhoto(file).catch(() => undefined); }

export function useJournalEditor(churchId: string, existing: JournalVisit | undefined, words: { photoFailed: string; failed: string; close: string; cancelEdit: string; back: string }, onClose: () => void) {
  const today = useToday();
  const [id] = useState(() => existing?.id ?? opaqueId());
  const [date, setDate] = useState(existing?.visitedOn ?? toIsoDate(today));
  const [note, setNote] = useState(existing?.note ?? '');
  const [photo, setPhoto] = useState<string | null>(existing?.photoFile ?? null);
  const [busy, setBusy] = useState(false); const [error, setError] = useState<string>();
  const pending = useRef<string | undefined>(undefined); const mounted = useRef(true); const saving = useRef(false); const locked = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; if (!saving.current) discard(pending.current); }; }, []);
  async function pick(mode: 'library' | 'camera') {
    if (locked.current) return; locked.current = true; setBusy(true); setError(undefined);
    try {
      const picked = await journalService.pickPhoto(opaqueId(), mode);
      if (!picked) return;
      if (!mounted.current) { discard(picked); return; }
      discard(pending.current); pending.current = picked; setPhoto(picked);
    } catch { if (mounted.current) setError(words.photoFailed); }
    finally { locked.current = false; if (mounted.current) setBusy(false); }
  }
  function removePhoto() { discard(pending.current); pending.current = undefined; setPhoto(null); }
  async function close() {
    if (locked.current) return;
    const edited = JSON.stringify([note,date,photo]) !== JSON.stringify([existing?.note ?? '', existing?.visitedOn ?? toIsoDate(today), existing?.photoFile ?? null]);
    if (edited && !await confirmDestructive(words.close, words.cancelEdit, words.back, words.close)) return;
    onClose();
  }
  async function save() {
    if (locked.current) return; locked.current = true; saving.current = true; setBusy(true); setError(undefined);
    try { await journalService.save({ id, churchId, visitedOn: date, note: note.trim() ? note : null, photoFile: photo }); pending.current = undefined; if (mounted.current) onClose(); }
    catch { if (mounted.current) setError(words.failed); else discard(pending.current); }
    finally { saving.current = false; locked.current = false; if (mounted.current) setBusy(false); }
  }
  return { id, date, setDate, note, setNote, photo, busy, error, pick, removePhoto, close, save, setDateValue: (value: Date) => { if (Number.isFinite(value.getTime())) setDate(visitIso(value)); } };
}
