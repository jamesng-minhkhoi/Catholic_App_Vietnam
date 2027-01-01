import { clearUserData } from './clear-user-data';
import { createMemoryStorage, type Storage } from '../../services/storage';
import type { PreferencesRepository } from '../contracts/preferences';
import { preferencesRepository } from './preferences-repository';
import { SampleBibleBooksRepository } from './bible-books-repository';
import type { BibleBooksRepository } from './bible-books-repository';
import { SampleBibleChaptersRepository } from './bible-chapters-repository';
import type { BibleChaptersRepository } from './bible-chapters-repository';
import { SampleChurchesRepository } from './churches-repository';
import type { ChurchesRepository } from './churches-repository';
import { SampleDaysRepository } from './days-repository';
import type { DaysRepository } from './days-repository';
import { SampleDiocesesRepository } from './dioceses-repository';
import type { DiocesesRepository } from './dioceses-repository';
import { SampleDownloadsRepository } from './downloads-repository';
import type { DownloadsRepository } from './downloads-repository';
import { SampleFeastsRepository } from './feasts-repository';
import type { FeastsRepository } from './feasts-repository';
import { SampleHoursRepository } from './hours-repository';
import type { HoursRepository } from './hours-repository';
import { SampleNotesRepository } from './notes-repository';
import type { NotesRepository } from './notes-repository';
import { SamplePrayersRepository } from './prayers-repository';
import type { PrayersRepository } from './prayers-repository';
import { SampleReadingsRepository } from './readings-repository';
import type { ReadingsRepository } from './readings-repository';
import { ReminderPreferencesRepository } from './reminder-preferences-repository';
import { SampleSavedRepository } from './saved-repository';
import type { SavedRepository } from './saved-repository';
import { SampleSourcesRepository } from './sources-repository';
import type { SourcesRepository } from './sources-repository';

export interface Repositories {
  readonly resetUserData: () => Promise<void>;
  readonly bibleBooks: BibleBooksRepository;
  readonly bibleChapters: BibleChaptersRepository;
  readonly churches: ChurchesRepository;
  readonly days: DaysRepository;
  readonly dioceses: DiocesesRepository;
  readonly downloads: DownloadsRepository;
  readonly feasts: FeastsRepository;
  readonly hours: HoursRepository;
  readonly notes: NotesRepository;
  readonly preferences: PreferencesRepository;
  readonly prayers: PrayersRepository;
  readonly readings: ReadingsRepository;
  readonly saved: SavedRepository;
  readonly reminders: ReminderPreferencesRepository;
  readonly sources: SourcesRepository;
}

export function createSampleRepositories(storage: Storage = createMemoryStorage(), churchPreview = false): Repositories {
  const notes = new SampleNotesRepository(storage);
  const saved = new SampleSavedRepository(storage);
  const reminders = new ReminderPreferencesRepository(storage);
  const preferences = preferencesRepository(storage);
  return {
    async resetUserData() {
      await Promise.all([notes.settled(), saved.settled(), reminders.settled(), preferences.settled()]);
      await clearUserData(storage);
      notes.forgetCachedData(); saved.forgetCachedData();
    },
    bibleBooks: new SampleBibleBooksRepository(),
    bibleChapters: new SampleBibleChaptersRepository(),
    churches: new SampleChurchesRepository(churchPreview),
    days: new SampleDaysRepository(),
    dioceses: new SampleDiocesesRepository(),
    downloads: new SampleDownloadsRepository(),
    feasts: new SampleFeastsRepository(),
    hours: new SampleHoursRepository(),
    notes,
    prayers: new SamplePrayersRepository(),
    readings: new SampleReadingsRepository(),
    preferences,
    saved,
    reminders,
    sources: new SampleSourcesRepository(churchPreview),
  };
}
