import { expect, test } from "vite-plus/test";
import {
  addMonths,
  dayName,
  dayNumber,
  monthTitle,
  weekdayNames,
  firstDayOfWeek,
  formatDay,
  fromIso,
  monthWeeks,
  moveFocus,
  parseDay,
  problemWith,
  toIso,
} from "./dates.ts";

test("a date in the submitted form is read and written the same, whatever the time zone", () => {
  expect(fromIso("2026-12-05")).toEqual({ year: 2026, month: 12, day: 5 });
  expect(toIso({ year: 2026, month: 3, day: 1 })).toBe("2026-03-01");
  expect(fromIso("2026-02-30")).toBeNull();
  expect(fromIso("5/12/2026")).toBeNull();
  expect(fromIso("")).toBeNull();
});

test("a typed date is read in the order of the page's language", () => {
  expect(parseDay("12/05/2026", "en")).toEqual({ year: 2026, month: 12, day: 5 });
  expect(parseDay("05/12/2026", "en-GB")).toEqual({ year: 2026, month: 12, day: 5 });
  expect(parseDay("5.12.2026", "ur")).toEqual({ year: 2026, month: 12, day: 5 });
  expect(parseDay("٠٥/١٢/٢٠٢٦", "ar")).toEqual({ year: 2026, month: 12, day: 5 });
  expect(parseDay("۵/۱۲/۲۰۲۶", "ur")).toEqual({ year: 2026, month: 12, day: 5 });
});

test("a typed date in the submitted form is read in any language", () => {
  expect(parseDay("2026-12-05", "en")).toEqual({ year: 2026, month: 12, day: 5 });
});

test("what is not a date is not read as one", () => {
  expect(parseDay("31/02/2026", "en-GB")).toBeNull();
  expect(parseDay("tomorrow", "en")).toBeNull();
  expect(parseDay("12/5", "en")).toBeNull();
  expect(parseDay("12/05/26", "en")).toBeNull();
});

test("a date is shown as it would be typed, and read back the same", () => {
  const day = { year: 2026, month: 12, day: 5 };
  for (const locale of ["en", "en-GB", "ar", "ur"]) {
    expect(parseDay(formatDay(day, locale), locale)).toEqual(day);
  }
  expect(formatDay(day, "en-GB")).toBe("05/12/2026");
});

test("a language whose own calendar is not the Gregorian still shows the Gregorian days", () => {
  const day = { year: 2026, month: 12, day: 5 };
  // Thai counts years in the Buddhist era, and Persian has its own months.
  for (const locale of ["th", "fa", "ar-SA"]) {
    expect(parseDay(formatDay(day, locale), locale), locale).toEqual(day);
    expect(monthTitle(2026, 12, locale), locale).toMatch(/2026|٢٠٢٦|۲۰۲۶/);
    expect(dayName(day, locale), locale).toMatch(/2026|٢٠٢٦|۲۰۲۶/);
    expect(dayNumber(day, locale), locale).toMatch(/^(5|٥|۵)$/);
  }
  expect(weekdayNames("fa", 6)).toHaveLength(7);
});

test("the week starts on the language's own first day", () => {
  expect(firstDayOfWeek("en-US")).toBe(7);
  expect(firstDayOfWeek("en-GB")).toBe(1);
  expect(firstDayOfWeek("ar-EG")).toBe(6);
  expect(firstDayOfWeek("ur")).toBe(7);
});

test("a month is laid out in weeks from the first day of the week, with blanks around it", () => {
  // 1 December 2026 is a Tuesday.
  const weeks = monthWeeks(2026, 12, 1);
  expect(weeks[0]!.map((day) => day?.day ?? null)).toEqual([null, 1, 2, 3, 4, 5, 6]);
  expect(weeks.at(-1)!.map((day) => day?.day ?? null)).toEqual([28, 29, 30, 31, null, null, null]);
  expect(monthWeeks(2026, 12, 7)[0]!.map((day) => day?.day ?? null)).toEqual([
    null,
    null,
    1,
    2,
    3,
    4,
    5,
  ]);
});

test("a month later keeps the day where it can, or the month's last", () => {
  expect(addMonths({ year: 2027, month: 1, day: 31 }, 1)).toEqual({
    year: 2027,
    month: 2,
    day: 28,
  });
  expect(addMonths({ year: 2026, month: 12, day: 5 }, 12)).toEqual({
    year: 2027,
    month: 12,
    day: 5,
  });
  expect(addMonths({ year: 2026, month: 1, day: 5 }, -1)).toEqual({
    year: 2025,
    month: 12,
    day: 5,
  });
});

test("the keys of a calendar move the day, the week, the month and the year", () => {
  const day = { year: 2026, month: 12, day: 31 };
  const ltr = (key: string, shift = false) =>
    moveFocus(day, key, { shift, rtl: false, firstDay: 1 });
  expect(ltr("ArrowRight")).toEqual({ year: 2027, month: 1, day: 1 });
  expect(ltr("ArrowUp")).toEqual({ year: 2026, month: 12, day: 24 });
  expect(ltr("PageDown")).toEqual({ year: 2027, month: 1, day: 31 });
  expect(ltr("PageUp", true)).toEqual({ year: 2025, month: 12, day: 31 });
  // Thursday: the week started on Monday the 28th.
  expect(ltr("Home")).toEqual({ year: 2026, month: 12, day: 28 });
  expect(ltr("End")).toEqual({ year: 2027, month: 1, day: 3 });
  expect(moveFocus(day, "ArrowRight", { shift: false, rtl: true, firstDay: 6 })).toEqual({
    year: 2026,
    month: 12,
    day: 30,
  });
  expect(ltr("a")).toBeNull();
});

test("a date before the earliest, after the latest or not offered is a problem", () => {
  const limits = {
    min: fromIso("2026-12-01"),
    max: fromIso("2027-03-31"),
    unavailable: ["2026-12-25"],
  };
  expect(problemWith(fromIso("2026-11-30")!, limits)).toBe("rangeUnderflow");
  expect(problemWith(fromIso("2027-04-01")!, limits)).toBe("rangeOverflow");
  expect(problemWith(fromIso("2026-12-25")!, limits)).toBe("unavailable");
  expect(problemWith(fromIso("2026-12-24")!, limits)).toBeNull();
});
