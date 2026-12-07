export const DAY_HOURS: readonly number[] = [
  6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
];

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

function pad2(value: number): string {
  return value < 10 ? `0${value}` : `${value}`;
}

export function formatDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function getTodayDateKey(now: Date = new Date()): string {
  return formatDateKey(now);
}

export function parseDateKey(dateKey: string): Date {
  const [yearStr, monthStr, dayStr] = dateKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function addDays(dateKey: string, deltaDays: number): string {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + deltaDays);
  return formatDateKey(date);
}

/**
 * Returns the 7 local YYYY-MM-DD keys (Monday through Sunday) for the week containing anchorDateKey.
 */
export function getWeekDateKeys(anchorDateKey: string): string[] {
  const anchor = parseDateKey(anchorDateKey);
  const dayOfWeek = anchor.getDay(); // 0 = Sun, 1 = Mon, ...
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const mondayKey = addDays(anchorDateKey, -daysSinceMonday);
  return Array.from({ length: 7 }, (_, index) => addDays(mondayKey, index));
}

export function formatHourLabel(hour: number): string {
  if (hour === 0) return '12 AM';
  if (hour < 12) return `${hour} AM`;
  if (hour === 12) return '12 PM';
  return `${hour - 12} PM`;
}

export function formatHourShort(hour: number): string {
  if (hour === 0) return '12a';
  if (hour < 12) return `${hour}a`;
  if (hour === 12) return '12p';
  return `${hour - 12}p`;
}

export function getDayParts(dateKey: string): {
  weekday: string;
  dayNumber: string;
  monthShort: string;
  fullLabel: string;
} {
  const date = parseDateKey(dateKey);
  const weekday = SHORT_WEEKDAYS[date.getDay()];
  const monthShort = SHORT_MONTHS[date.getMonth()];
  const dayNumber = `${date.getDate()}`;
  return {
    weekday,
    dayNumber,
    monthShort,
    fullLabel: `${weekday}, ${monthShort} ${dayNumber}`,
  };
}

export function formatWeekRangeLabel(weekDateKeys: string[]): string {
  if (weekDateKeys.length === 0) return '';
  const first = getDayParts(weekDateKeys[0]);
  const last = getDayParts(weekDateKeys[weekDateKeys.length - 1]);
  if (first.monthShort === last.monthShort) {
    return `${first.monthShort} ${first.dayNumber} – ${last.dayNumber}`;
  }
  return `${first.monthShort} ${first.dayNumber} – ${last.monthShort} ${last.dayNumber}`;
}
