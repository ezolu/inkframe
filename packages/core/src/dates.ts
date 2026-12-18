// Dates of a calendar, without times or time zones: a day is a year, a month
// and a day, so that it is the same day everywhere. What is sent with a form is
// written as 2026-12-05. What a person reads and types follows the page's language.

/** A day of the calendar. The month counts from 1. */
export interface Day {
  year: number;
  month: number;
  day: number;
}

/** What is wrong with a day that is a date, as a field's script names the reason. */
export type DayProblem = "rangeUnderflow" | "rangeOverflow" | "unavailable";

export interface Limits {
  min?: Day | null;
  max?: Day | null;
  /** Days in the submitted form, 2026-12-25. */
  unavailable?: readonly string[];
}

const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();

function day(year: number, month: number, date: number): Day | null {
  if (!(year >= 1 && year <= 9999 && month >= 1 && month <= 12)) return null;
  if (!(date >= 1 && date <= daysIn(year, month))) return null;
  return { year, month, day: date };
}

/** As a form sends it: 2026-12-05. */
export function fromIso(text: string): Day | null {
  const found = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text.trim());
  return found ? day(Number(found[1]), Number(found[2]), Number(found[3])) : null;
}

export function toIso({ year, month, day }: Day): string {
  const two = (value: number) => String(value).padStart(2, "0");
  return `${String(year).padStart(4, "0")}-${two(month)}-${two(day)}`;
}

/** Noon in UTC, which every formatter is told is its time zone. */
const instant = ({ year, month, day }: Day) => {
  const date = new Date(Date.UTC(2000, month - 1, day, 12));
  date.setUTCFullYear(year);
  return date;
};

const fromInstant = (date: Date): Day => ({
  year: date.getUTCFullYear(),
  month: date.getUTCMonth() + 1,
  day: date.getUTCDate(),
});

export const sameDay = (a: Day | null | undefined, b: Day | null | undefined): boolean =>
  Boolean(a && b && compare(a, b) === 0);

export function compare(a: Day, b: Day): number {
  return a.year - b.year || a.month - b.month || a.day - b.day;
}

export function addDays(date: Day, days: number): Day {
  const moved = instant(date);
  moved.setUTCDate(moved.getUTCDate() + days);
  return fromInstant(moved);
}

/** On the same day of the month, or on its last where it is shorter. */
export function addMonths({ year, month, day }: Day, months: number): Day {
  const index = year * 12 + month - 1 + months;
  const to = { year: Math.floor(index / 12), month: (index % 12) + 1 };
  return { ...to, day: Math.min(day, daysIn(to.year, to.month)) };
}

/** From 1 for Monday to 7 for Sunday. */
export function weekday(date: Day): number {
  return instant(date).getUTCDay() || 7;
}

export function today(): Day {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
}

// Where a browser cannot say, by the countries whose week starts on Saturday or Sunday.
const saturday = new Set("AE AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY".split(" "));
const sunday = new Set(
  "AG AS BD BR BS BT BW BZ CA CN CO DM DO ET GT GU HK HN ID IL IN JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW".split(
    " ",
  ),
);

/** The first day of the week where the language is spoken, from 1 for Monday to 7 for Sunday. */
export function firstDayOfWeek(locale: string): number {
  try {
    const found = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = found.getWeekInfo?.() ?? found.weekInfo;
    if (info) return info.firstDay;
    const region = found.maximize().region ?? "";
    return saturday.has(region) ? 6 : sunday.has(region) ? 7 : 1;
  } catch {
    return 1;
  }
}

/** The weeks of a month, each from the first day of the week. Days of other months are null. */
export function monthWeeks(year: number, month: number, firstDay: number): (Day | null)[][] {
  const first = { year, month, day: 1 };
  const before = (weekday(first) - firstDay + 7) % 7;
  const cells: (Day | null)[] = Array.from({ length: before }, () => null);
  for (let date = 1; date <= daysIn(year, month); date++) cells.push({ year, month, day: date });
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}

const numeric = (locale: string) =>
  new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "UTC",
    calendar: "gregory",
  });

/** As a person of that language would type it: 05/12/2026, or 12/05/2026 in American English. */
export function formatDay(date: Day, locale: string): string {
  return numeric(locale).format(instant(date));
}

/** Read as a person typed it, in the order of their language, with its digits or Latin ones. */
export function parseDay(text: string, locale: string): Day | null {
  const latin = text.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) =>
    String(digit.charCodeAt(0) & 0xf),
  );
  const iso = fromIso(latin);
  if (iso) return iso;
  const numbers = latin.match(/\d+/g);
  if (numbers?.length !== 3 || /[^\d\s./\-\u060c,\u200e\u200f\u061c]/u.test(latin)) return null;
  const order = numeric(locale)
    .formatToParts(0)
    .map(({ type }) => type)
    .filter((type) => type === "year" || type === "month" || type === "day");
  const parts = Object.fromEntries(order.map((type, index) => [type, numbers[index]!]));
  if (parts.year?.length !== 4) return null;
  return day(Number(parts.year), Number(parts.month), Number(parts.day));
}

/** December 2026, in the language. */
export function monthTitle(year: number, month: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
    calendar: "gregory",
  }).format(instant({ year, month, day: 1 }));
}

/** Saturday 5 December 2026, in the language, as a screen reader says a day. */
export function dayName(date: Day, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "full",
    timeZone: "UTC",
    calendar: "gregory",
  }).format(instant(date));
}

/** The day of the month in the language's digits. */
export function dayNumber(date: Day, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    timeZone: "UTC",
    calendar: "gregory",
  }).format(instant(date));
}

/** The days of the week from its first, short and in full. */
export function weekdayNames(locale: string, firstDay: number): { short: string; long: string }[] {
  const short = new Intl.DateTimeFormat(locale, {
    weekday: "narrow",
    timeZone: "UTC",
    calendar: "gregory",
  });
  const long = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    timeZone: "UTC",
    calendar: "gregory",
  });
  // 5 January 2026 is a Monday.
  return Array.from({ length: 7 }, (_, index) => {
    const date = instant({ year: 2026, month: 1, day: 5 + ((firstDay - 1 + index) % 7) });
    return { short: short.format(date), long: long.format(date) };
  });
}

export function problemWith(date: Day, { min, max, unavailable = [] }: Limits): DayProblem | null {
  if (min && compare(date, min) < 0) return "rangeUnderflow";
  if (max && compare(date, max) > 0) return "rangeOverflow";
  if (unavailable.includes(toIso(date))) return "unavailable";
  return null;
}

/**
 * Where a key of the calendar moves its focus, as the grid pattern of WAI-ARIA has it:
 * the arrows by a day or a week, Home and End to the ends of the week, Page Up and Page
 * Down by a month, and with Shift by a year. Null for any other key.
 */
export function moveFocus(
  date: Day,
  key: string,
  { shift, rtl, firstDay }: { shift: boolean; rtl: boolean; firstDay: number },
): Day | null {
  const sinceStart = (weekday(date) - firstDay + 7) % 7;
  switch (key) {
    case "ArrowLeft":
      return addDays(date, rtl ? 1 : -1);
    case "ArrowRight":
      return addDays(date, rtl ? -1 : 1);
    case "ArrowUp":
      return addDays(date, -7);
    case "ArrowDown":
      return addDays(date, 7);
    case "Home":
      return addDays(date, -sinceStart);
    case "End":
      return addDays(date, 6 - sinceStart);
    case "PageUp":
      return addMonths(date, shift ? -12 : -1);
    case "PageDown":
      return addMonths(date, shift ? 12 : 1);
    default:
      return null;
  }
}
