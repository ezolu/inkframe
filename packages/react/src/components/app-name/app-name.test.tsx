import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { AppName } from "./index.tsx";

test("the name is a link only when it leads somewhere", () => {
  expect(renderToStaticMarkup(<AppName href="/">Tansy Lane</AppName>)).toMatch(/^<a .*<\/a>$/);
  expect(renderToStaticMarkup(<AppName>Tansy Lane</AppName>)).not.toContain("<a");
});

test("an app's own class and attributes are added to the name's", () => {
  const html = renderToStaticMarkup(
    <AppName className="mb-4" id="app">
      Tansy Lane
    </AppName>,
  );

  expect(html).toContain('class="ink-app-name mb-4"');
  expect(html).toContain('id="app"');
});
