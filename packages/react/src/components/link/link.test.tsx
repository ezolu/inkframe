import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Link } from "./index.tsx";

test("it is a link in a sentence until it stands alone", () => {
  expect(renderToStaticMarkup(<Link href="/help">Help</Link>)).toBe(
    '<a href="/help" class="ink-link">Help</a>',
  );
  expect(
    renderToStaticMarkup(
      <Link href="/help" standalone>
        Help
      </Link>,
    ),
  ).toContain('data-standalone=""');
});

test("an app's router can draw it", () => {
  const RouterLink = ({ to, ...props }: ComponentProps<"a"> & { to: string }) => (
    <a {...props} href={`/app${to}`} />
  );

  const html = renderToStaticMarkup(
    <Link render={<RouterLink to="/help" />} className="mb-4">
      Help
    </Link>,
  );

  expect(html).toMatch(/^<a [^>]*>Help<\/a>$/);
  expect(html).toContain('href="/app/help"');
  expect(html).toContain('class="ink-link mb-4"');
});
