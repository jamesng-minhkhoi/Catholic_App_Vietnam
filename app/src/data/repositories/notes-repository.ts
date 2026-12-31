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
  private notes: Note[] = data.items.slice();

  list(): Promise<readonly Note[]> {
    return Promise.resolve(this.notes);
  }

  getById(noteId: string): Promise<Note | null> {
    return Promise.resolve(this.notes.find((note) => note.id === noteId) ?? null);
  }

  search(query: string): Promise<readonly Note[]> {
    const matches = this.notes.filter((note) => matchesSearch(note.body, query) || matchesSearch(note.referenceVi, query));
    return Promise.resolve(matches);
  }

  save(note: Note): Promise<Note> {
    const index = this.notes.findIndex((item) => item.id === note.id);
    if (index >= 0) this.notes = [...this.notes.slice(0, index), note, ...this.notes.slice(index + 1)];
    else this.notes = [...this.notes, note];
    this.changes.notify();
    return Promise.resolve(note);
  }

  remove(noteId: string): Promise<boolean> {
    const next = this.notes.filter((note) => note.id !== noteId);
    const removed = next.length !== this.notes.length;
    this.notes = next;
    if (removed) this.changes.notify();
    return Promise.resolve(removed);
  }
}
