import { describe, expect, it } from '@jest/globals';
import { createSampleRepositories } from './create-sample-repositories';
import type { Note } from '../contracts/notes';

describe('sample repositories', () => {
  it('loads the Bible catalog and missing books', async () => {
    const repos = createSampleRepositories();
    const catalog = await repos.bibleBooks.getCatalog();
    expect(catalog?.items).toHaveLength(73);
    expect(catalog?.oldTestamentCount).toBe(46);
    expect(catalog?.newTestamentCount).toBe(27);
    const john = await repos.bibleBooks.getBook('gio-an');
    expect(john?.nameVi).toBe('Gio-an');
    expect(john?.chapters).toBe(21);
    expect(await repos.bibleBooks.getBook('missing')).toBeNull();
  });

  it('loads Bible chapters and searches without accents', async () => {
    const repos = createSampleRepositories();
    const chapter = await repos.bibleChapters.getChapter('gio-an', 3);
    expect(chapter?.verses).toHaveLength(8);
    expect(chapter?.verses.find((verse) => verse.number === 16)?.highlighted).toBe(true);
    expect((await repos.bibleChapters.getChapter('khai-huyen', 1))?.textAvailable).toBe(false);
    expect(await repos.bibleChapters.getChapter('gio-an', 999)).toBeNull();
    expect(await repos.bibleChapters.search('yeu thuong')).toHaveLength(4);
    expect(await repos.bibleChapters.search('yêu thương')).toHaveLength(4);
    expect(await repos.bibleChapters.search('   ')).toEqual([]);
  });

  it('loads churches, places, coverage, and timetables', async () => {
    const repos = createSampleRepositories();
    expect(await repos.churches.list()).toHaveLength(4);
    expect((await repos.churches.getById('church-mau-c'))?.scheduleStatus).toBe('missing');
    expect(await repos.churches.getById('missing')).toBeNull();
    const timetable = await repos.churches.getTimetable('church-mau-a');
    expect(timetable?.weekday).toEqual(['17:30', '19:00']);
    expect(timetable?.saturday).toEqual(['18:00']);
    expect(timetable?.sunday).toEqual(['06:00', '08:00', '17:30']);
    expect(await repos.churches.getTimetable('missing')).toBeNull();
    expect((await repos.churches.listPlaces())).toHaveLength(3);
    expect((await repos.churches.getCoverage())?.coveredAreasVi).toContain('Hà Nội');
  });

  it('loads days and treats missing or absent days as missing', async () => {
    const repos = createSampleRepositories();
    expect((await repos.days.getDay('2026-12-30'))?.titleVi).toBe('Trong tuần Bát Nhật Giáng Sinh');
    expect(await repos.days.getDay('2028-06-15')).toBeNull();
    expect(await repos.days.getDay('bad')).toBeNull();
    expect(await repos.days.getMonth('2026-12')).toHaveLength(2);
    expect(await repos.days.getMonth('2027-01')).toHaveLength(4);
    expect(await repos.days.getMonth('2028-06')).toBeNull();
    expect(await repos.days.getMonth('2026-1')).toBeNull();
  });

  it('loads dioceses, downloads, and feasts', async () => {
    const repos = createSampleRepositories();
    const dioceses = await repos.dioceses.list();
    expect(dioceses).toHaveLength(4);
    expect(dioceses.find((item) => item.isDefault)?.id).toBe('diocese-vietnam-general');
    expect(await repos.dioceses.getById('missing')).toBeNull();

    const downloads = await repos.downloads.getDownloads();
    expect(downloads?.totalInstalledMb).toBe(96);
    expect(downloads?.items.map((pack) => pack.status)).toEqual(expect.arrayContaining(['done', 'downloading', 'waiting_wifi', 'failed', 'out_of_date']));
    expect(await repos.downloads.getPack('missing')).toBeNull();

    expect(await repos.feasts.listByYear(2027)).toHaveLength(6);
    expect(await repos.feasts.listByYear(2026)).toHaveLength(1);
    expect(await repos.feasts.listByYear(2030)).toBeNull();
    expect((await repos.feasts.getByDate('2027-03-19'))?.nameVi).toBe('Thánh Giuse');
    expect(await repos.feasts.getByDate('2030-01-01')).toBeNull();
  });

  it('loads hours and prayers with missing-text and missing-id cases', async () => {
    const repos = createSampleRepositories();
    expect(await repos.hours.listByDate('2026-12-30')).toHaveLength(5);
    expect(await repos.hours.listByDate('2026-12-31')).toBeNull();
    expect((await repos.hours.getByOffice('2026-12-30', 'compline'))?.alwaysDark).toBe(true);
    expect(await repos.hours.getByOffice('2026-12-31', 'compline')).toBeNull();
    expect(await repos.hours.getByOffice('2026-12-30', 'readings')).not.toBeNull();
    expect((await repos.hours.getById('hour-kinh-sach'))?.textAvailable).toBe(false);
    expect(await repos.hours.getById('missing')).toBeNull();

    expect(await repos.prayers.list()).toHaveLength(4);
    expect((await repos.prayers.getById('prayer-truoc-bua-an'))?.textAvailable).toBe(false);
    expect(await repos.prayers.getById('missing')).toBeNull();
  });

  it('loads readings and item lookups with missing cases', async () => {
    const repos = createSampleRepositories();
    const christmas = await repos.readings.getReadingSet('2026-12-30');
    expect(christmas?.items).toHaveLength(3);
    expect(christmas?.copyAllowed).toBe(false);
    expect((await repos.readings.getReadingSet('2026-12-31'))?.items[0].textAvailable).toBe(false);
    expect(await repos.readings.getReadingSet('2099-01-01')).toBeNull();
    expect((await repos.readings.getById('reading-2027-01-01'))?.items).toHaveLength(4);
    expect((await repos.readings.getItem('r-2027-01-01-gospel'))?.reference).toBe('Lc 2,16-21');
    expect(await repos.readings.getItem('missing')).toBeNull();
  });

  it('reads, searches, saves, and removes notes', async () => {
    const repos = createSampleRepositories();
    expect(await repos.notes.list()).toHaveLength(3);
    expect(await repos.notes.search('yeu thuong')).toHaveLength(1);
    expect(await repos.notes.search('khong co')).toEqual([]);
    const note: Note = {
      id: 'note-new',
      sample: true,
      bookId: 'gio-an',
      chapter: 3,
      verseRange: '16',
      referenceVi: 'Gio-an 3,16',
      body: 'New sample note',
      createdAt: '2026-12-31T08:00:00+07:00',
      updatedAt: '2026-12-31T08:00:00+07:00',
    };
    await repos.notes.save(note);
    expect(await repos.notes.getById('note-new')).toEqual(note);
    expect(await repos.notes.list()).toHaveLength(4);
    expect(await repos.notes.remove('note-new')).toBe(true);
    expect(await repos.notes.remove('note-new')).toBe(false);
    expect(await repos.notes.getById('note-new')).toBeNull();
  });

  it('loads saved data and sources with missing cases', async () => {
    const repos = createSampleRepositories();
    const saved = await repos.saved.getSaved();
    expect(saved.readingPosition?.bookId).toBe('gio-an');
    expect(saved.bible).toHaveLength(3);
    expect(saved.prayers).toHaveLength(2);
    expect(saved.churches).toHaveLength(1);
    expect(saved.recentHistory).toHaveLength(2);
    expect(await repos.saved.replace(saved)).toEqual(saved);

    const sources = await repos.sources.getData();
    expect(sources.items).toHaveLength(8);
    expect(sources.independenceNoticeVi).toContain('Ứng dụng độc lập');
    expect((await repos.sources.getById('source-bible-sample'))?.rightsCleared).toBe(false);
    expect((await repos.sources.getById('source-font-hanken'))?.rightsCleared).toBe(true);
    expect((await repos.sources.getById('source-font-source-serif-4'))?.rightsCleared).toBe(true);
    expect(await repos.sources.getById('missing')).toBeNull();
  });
});
