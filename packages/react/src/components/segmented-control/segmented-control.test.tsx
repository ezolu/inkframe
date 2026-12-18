import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { SegmentedControl } from "./index.tsx";

test("a segmented control is a named group of radios, one of them chosen", () => {
  const html = renderToStaticMarkup(
    <SegmentedControl
      aria-label="Show"
      name="show"
      options={[
        { value: "all", label: "All" },
        { value: "mine", label: "Mine" },
      ]}
      defaultValue="mine"
    />,
  );
  expect(html).toMatch(/^<div[^>]*role="radiogroup"[^>]*class="ink-segmented-control"/);
  expect(html).toMatch(/aria-label="Show"/);
  expect(html).toMatch(
    /<label><input type="radio" name="show" checked="" value="mine"\/>Mine<\/label>/,
  );
});
