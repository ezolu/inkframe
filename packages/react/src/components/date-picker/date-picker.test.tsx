import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { DatePicker } from "./index.tsx";

test("it sends the date as 2031-04-14 in a hidden input of its name, whatever is shown", () => {
  const html = renderToStaticMarkup(
    <DatePicker name="delivery" defaultValue="2031-04-14" min="2031-03-01" max="2031-06-30" />,
  );
  expect(html).toMatch(/<input type="hidden" name="delivery" value="2031-04-14"/);
  expect(html.match(/name=/g)).toHaveLength(1);
  expect(html).toMatch(/min="2031-03-01" max="2031-06-30"/);
});

test("the button of its calendar waits, hidden, for the script", () => {
  const html = renderToStaticMarkup(<DatePicker calendarLabel="Pick a day" />);
  expect(html).toMatch(/<button[^>]* aria-label="Pick a day" hidden=""/);
});

test("the days that cannot be chosen and the words for each problem go to the script", () => {
  const html = renderToStaticMarkup(
    <DatePicker
      unavailable={["2031-04-18", "2031-04-21"]}
      messages={{ badInput: "Not a date", unavailable: "Closed then" }}
    />,
  );
  expect(html).toMatch(/class="ink-date-picker" data-unavailable-dates="2031-04-18 2031-04-21"/);
  expect(html).toMatch(/data-bad-input="Not a date"/);
  expect(html).toMatch(/data-unavailable="Closed then"/);
});
