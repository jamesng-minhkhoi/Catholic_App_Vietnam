import { renderHook } from '@testing-library/react-native';
import { describe, expect, it } from '@jest/globals';
import { fr } from './fr';
import { en } from './en';
import { useWords, languages, wordsFor } from './use-words';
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
    expect(shape(fr)).toEqual(shape(vi));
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

  it('formats French dates, accessible labels and counts', () => {
    expect(fr.common.shortDate(3, 1)).toBe('03/01');
    expect(fr.common.monthYear('janvier', 2027)).toBe('janvier 2027');
    expect(fr.common.monthTitle(8)).toBe('août');
    expect(fr.common.weekdayShort(6)).toBe('dim.');
    expect(fr.common.timelineAria(4, 1, 1, true)).toBe('vendredi 1er janvier, aujourd’hui');
    expect(fr.common.dayAria(19, 3, false, true)).toBe('19 mars, solennité');
    expect(fr.today.usingSaved(29, 2)).toBe('Version enregistrée le 29 février');
    expect(fr.datePicker.viewDate(1, 5)).toBe('Voir le 1er mai');
    expect(fr.yourData.itemsCount(0)).toBe('0 élément');
    expect(fr.bible.chaptersVoice(1)).toBe('1 chapitre');
    expect(fr.settings.remindersOn(2)).toBe('2 rappels activés');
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
  it('exposes the supported languages', () => {
    expect(languages).toEqual(['vi', 'en', 'fr']);
    expect(wordsFor('fr')).toBe(fr);
    expect(wordsFor('vi')).toBe(vi);
    expect(wordsFor('en')).toBe(en);
  });

  it('starts in Vietnamese and switches only by preference', async () => {
    const { result } = await renderHook(() => [useWords(), useWords(null), useWords('vi'), useWords('en')]);
    const [initial, missing, vietnamese, english] = result.current;
    expect(initial).toBe(vi);
    expect(missing).toBe(vi);
    expect(vietnamese).toBe(vi);
    expect(english).toBe(en);
  });
});
