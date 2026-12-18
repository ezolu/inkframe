import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Meter } from "./index.tsx";

test("a meter measures an amount within its range, in the app's own words", () => {
  const html = renderToStaticMarkup(
    <Meter label="Storage" value={7.5} max={10} valueText="7.5 GB of 10 GB" status="warning" />,
  );
  expect(html).toContain('role="meter"');
  expect(html).toContain('aria-valuenow="7.5"');
  expect(html).toContain('aria-valuemax="10"');
  expect(html).toContain('aria-valuetext="7.5 GB of 10 GB"');
  expect(html).toContain('data-status="warning"');
  expect(html).toContain("--ink-meter-value:75%");
});
