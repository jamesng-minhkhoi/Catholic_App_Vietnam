import type { Storage } from '../../services/storage';
import { defaults } from '../contracts/preferences';
import { reminderDefaults } from '../contracts/reminders';
import type { SavedData } from '../contracts/saved';

const emptySaved: SavedData = {
  schema: 'saved.v1', sample: true, note: '', readingPosition: null,
  readingIds: [], dayIds: [], hourProgress: {}, bible: [], prayers: [], churches: [], recentHistory: [],
};

/** Overwrite rather than removing keys: removing would re-seed the sample fixtures. */
export async function clearUserData(storage: Storage) {
  await storage.setItems([
    ['notes', '[]'],
    ['bookmarks', JSON.stringify(emptySaved)],
    ['reminder-preferences', JSON.stringify(reminderDefaults)],
    ['preferences', JSON.stringify(defaults)],
  ]);
}
