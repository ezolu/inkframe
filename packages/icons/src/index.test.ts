import { expect, test } from "vite-plus/test";
import { iconSvg, readIcons } from "./index.ts";

const icons = new Map(readIcons().map((icon) => [icon.name, icon]));

test("an icon is the maker's drawing, ready to paste into a page", () => {
  expect(iconSvg(icons.get("arrow-left")!)).toMatch(
    /^<!-- @license lucide v[\d.]+ - ISC -->\n<svg class="ink-icon" data-directional="" aria-hidden="true" xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"\/><path d="M19 12H5"\/><\/svg>\n$/,
  );
});

test.each(["arrow-right", "chevron-left", "panel-left", "send", "undo", "log-out", "list"])(
  "%s follows the reading direction",
  (name) => {
    expect(icons.get(name)?.directional).toBe(true);
  },
);

// A clock runs the same way in every language, and so does a recording. Digits
// and check marks are not turned round either.
test.each(["search", "check", "clock-3", "play", "rotate-cw", "list-ordered", "arrow-left-right"])(
  "%s is the same in every direction",
  (name) => {
    expect(icons.get(name)?.directional).toBe(false);
  },
);
