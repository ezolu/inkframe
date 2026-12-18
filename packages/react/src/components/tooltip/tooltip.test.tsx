import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Tooltip } from "./index.tsx";

test("the control keeps its name, and is described by the hidden tooltip", () => {
  const html = renderToStaticMarkup(
    <Tooltip content="Waters every bed">
      <button type="button" aria-label="Water now" aria-describedby="other" />
    </Tooltip>,
  );
  const id = /role="tooltip"/.test(html) && /<div id="([^"]+)"/.exec(html)![1];
  expect(html).toContain('aria-label="Water now"');
  expect(html).toContain(`aria-describedby="other ${id}"`);
  expect(html).toMatch(/role="tooltip" popover="manual" class="ink-tooltip">Waters every bed</);
});
