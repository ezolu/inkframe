import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Stack } from "./index.tsx";

test("a stack can be another element, which keeps what is its own", () => {
  const html = renderToStaticMarkup(
    <Stack gap={2} className="mt-4" render={<form action="/rota" className="wide" />}>
      Names
    </Stack>,
  );

  expect(html).toMatch(/^<form [^>]*action="\/rota"[^>]*>Names<\/form>$/);
  for (const name of ["ink-stack", "mt-4", "wide"]) {
    expect(html).toMatch(new RegExp(`class="[^"]*\\b${name}\\b`));
  }
  expect(html).toContain('data-gap="2"');
});
