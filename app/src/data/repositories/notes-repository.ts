import { createMemoryStorage, type Storage } from '../../services/storage';
import notesJson from '../sample/notes.json';
import { createChanges } from './changes';
import type { Subscribe } from './changes';
import type { Note, NotesData } from '../contracts/notes';
import { matchesSearch } from '../../logic/search';

const data = notesJson as unknown as NotesData;

export interface NotesRepository {
  readonly subscribe: Subscribe;
  list(): Promise<readonly Note[]>;
  getById(noteId: string): Promise<Note | null>;
  search(query: string): Promise<readonly Note[]>;
  save(note: Note): Promise<Note>;
  remove(noteId: string): Promise<boolean>;
}

export class SampleNotesRepository implements NotesRepository {
  private readonly changes = createChanges();
  readonly subscribe = this.changes.subscribe;
  private notes: Note[] | undefined;
  private queue: Promise<unknown> = Promise.resolve();

  forgetCachedData() { this.notes = undefined; this.changes.notify(); }
  settled(): Promise<unknown> { return this.queue; }
  constructor(private readonly storage: Storage = createMemoryStorage()) {}

  private async load(): Promise<Note[]> {
    if (this.notes) return this.notes;
    const raw = await this.storage.getItem('notes');
    if (raw !== null) {
      const decoded: unknown = JSON.parse(raw);
      if (!Array.isArray(decoded) || !decoded.every(item => item && typeof item.id === 'string' && typeof item.body === 'string')) {
        throw new Error('invalid-notes-store');
      }
      this.notes = decoded as Note[];
    } else this.notes = data.items.slice();
    return this.notes;
  }

  private async write(next: Note[]) {
    await this.storage.setItem('notes', JSON.stringify(next));
    this.notes = next;
    this.changes.notify();
  }

  private serialize<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.queue.then(operation);
    this.queue = result.catch(() => undefined);
    return result;
  }

  list(): Promise<readonly Note[]> {
    return this.load();
  }

  getById(noteId: string): Promise<Note | null> {
    return this.load().then(notes => notes.find(note => note.id === noteId) ?? null);
  }

  search(query: string): Promise<readonly Note[]> {
    return this.load().then(notes => notes.filter(note => matchesSearch(note.body, query) || matchesSearch(note.referenceVi, query)));
  }

  save(note: Note): Promise<Note> {
    return this.serialize(async () => {
      const notes = await this.load();
      const index = notes.findIndex(item => item.id === note.id);
      const next = index >= 0 ? [...notes.slice(0, index), note, ...notes.slice(index + 1)] : [...notes, note];
      await this.write(next);
      return note;
    });
  }

  remove(noteId: string): Promise<boolean> {
    return this.serialize(async () => {
      const notes = await this.load();
      const next = notes.filter(note => note.id !== noteId);
      if (next.length === notes.length) return false;
      await this.write(next);
      return true;
    });
  }
}
