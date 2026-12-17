import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { AppearanceSwitch } from "./index.tsx";

test("a page rendered on a server starts in System", () => {
  expect(renderToStaticMarkup(<AppearanceSwitch />)).toMatch(/checked="" value="system"/);
});

test("its name and its choices can be in the page's language", () => {
  const html = renderToStaticMarkup(
    <AppearanceSwitch
      aria-label="المظهر"
      labels={{ light: "فاتح", dark: "داكن", system: "النظام" }}
    />,
  );

  expect(html).toContain('aria-label="المظهر"');
  expect(html.replace(/<[^>]*>/g, " ").trim()).toMatch(/^فاتح\s+داكن\s+النظام$/);
});
