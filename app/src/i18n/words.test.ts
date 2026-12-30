import { describe, expect, it } from '@jest/globals';
import { en } from './en';
import { languageFromLocales, languages, wordsFor } from './use-words';
import { vi } from './vi';

function shape(value: unknown): unknown {
  if (typeof value === 'function') {
    return 'function';
  }
  if (value !== null && typeof value === 'object') {
    const entries = Object.keys(value as Record<string, unknown>)
      .sort()
      .map((key) => [key, shape((value as Record<string, unknown>)[key])]);
    return Object.fromEntries(entries);
  }
  return typeof value;
}

describe('words', () => {
  it('keeps matching keys and value kinds across languages', () => {
    expect(shape(en)).toEqual(shape(vi));
  });

  it('formats dates and counts in each language', () => {
    expect(vi.common.monthTitle(12)).toBe('Tháng 12');
    expect(en.common.monthTitle(12)).toBe('December');
    expect(vi.common.weekdayShort(6)).toBe('CN');
    expect(en.common.weekdayShort(6)).toBe('Sun');
    expect(vi.common.timelineAria(2, 30, 12, true)).toBe('Thứ Tư, 30 tháng 12, hôm nay');
    expect(en.common.timelineAria(2, 30, 12, true)).toBe('Wednesday, December 30, today');
    expect(vi.common.dayAria(19, 3, false, true)).toBe('19 tháng 3, lễ trọng');
    expect(en.common.dayAria(19, 3, false, true)).toBe('March 19, great feast');
    expect(vi.today.usingSaved(29, 12)).toBe('Đang dùng bản lưu ngày 29.12');
    expect(en.yourData.itemsCount(4)).toBe('4 items');
    expect(vi.bible.chaptersVoice(27)).toBe('27 chương');
  });

  it('keeps missing-state and screen-reader copy', () => {
    expect(vi.common.unlicensedText).toBe('Chưa có bản văn được cấp phép');
    expect(vi.e1.saveError).toBe('Không lưu được cài đặt, thử lại');
    expect(vi.today.updateError).toBe('Không cập nhật được, đang dùng bản lưu');
    expect(vi.reading.readingNotFound).toBe('Không tìm thấy bài đọc cho ngày này');
    expect(vi.textSize.brightnessError).toBe('Không đổi được độ sáng trên máy này');
    expect(vi.common.actionFailed).toBe('Không thực hiện được, thử lại');
    expect(vi.downloads.offlineSaved).toBe('Không có mạng. Đang dùng các bản đã lưu');
    expect(vi.feedback.sendFailed).toBe('Chưa gửi được, thử lại sau');
    expect(vi.common.selected).toBe('đã chọn');
    expect(vi.common.saved).toBe('đã lưu');
    expect(vi.common.sending).toBe('Đang gửi');
    expect(vi.calendar.foldCalendar).toBe('Thu gọn lịch');
    expect(en.calendar.expandCalendar).toBe('Expand full month');
  });
});

describe('language selection', () => {
  it('exposes the two supported languages', () => {
    expect(languages).toEqual(['vi', 'en']);
    expect(wordsFor('vi')).toBe(vi);
    expect(wordsFor('en')).toBe(en);
  });

  it('falls back to English for non-Vietnamese device locales', () => {
    expect(languageFromLocales([{ languageCode: 'vi' }])).toBe('vi');
    expect(languageFromLocales([{ languageCode: 'VI' }])).toBe('vi');
    expect(languageFromLocales([{ languageCode: 'en' }])).toBe('en');
    expect(languageFromLocales([{ languageCode: 'fr' }])).toBe('en');
    expect(languageFromLocales([{ languageCode: null }])).toBe('en');
    expect(languageFromLocales([])).toBe('en');
  });
});
