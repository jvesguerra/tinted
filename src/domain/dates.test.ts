import {
  addDays,
  formatDateKey,
  formatHourLabel,
  formatWeekRangeLabel,
  getWeekDateKeys,
} from './dates';

describe('date helpers', () => {
  it('formats local dates without UTC drift', () => {
    const localDate = new Date(2026, 11, 8, 1, 15, 0); // Dec 8, 2026 01:15 local
    expect(formatDateKey(localDate)).toBe('2026-12-08');
  });

  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('returns Monday through Sunday for any anchor day in the week', () => {
    // 2026-12-08 is a Tuesday
    const tuesdayWeek = getWeekDateKeys('2026-12-08');
    expect(tuesdayWeek).toEqual([
      '2026-12-07',
      '2026-12-08',
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
    ]);

    // Sunday belongs to the same Monday-Sunday week
    expect(getWeekDateKeys('2026-12-13')).toEqual(tuesdayWeek);
    // Monday starts the week
    expect(getWeekDateKeys('2026-12-07')).toEqual(tuesdayWeek);
  });

  it('formats hour labels and week range labels cleanly', () => {
    expect(formatHourLabel(6)).toBe('6 AM');
    expect(formatHourLabel(12)).toBe('12 PM');
    expect(formatHourLabel(17)).toBe('5 PM');
    expect(formatWeekRangeLabel(getWeekDateKeys('2026-12-08'))).toBe('Dec 7 – 13');
    expect(formatWeekRangeLabel(getWeekDateKeys('2026-12-02'))).toBe('Nov 30 – Dec 6');
  });
});
