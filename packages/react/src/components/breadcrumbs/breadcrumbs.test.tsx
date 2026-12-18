import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Breadcrumb, Breadcrumbs } from "./index.tsx";

test("each page is a link, through the app's router if it has one, and the last is the open one", () => {
  const RouterLink = ({ to, ...props }: ComponentProps<"a"> & { to: string }) => (
    <a {...props} href={`/app${to}`} />
  );

  const html = renderToStaticMarkup(
    <Breadcrumbs aria-label="Breadcrumbs">
      <Breadcrumb href="/beds">Beds</Breadcrumb>
      <Breadcrumb render={<RouterLink to="/beds/12" />} current>
        Bed 12
      </Breadcrumb>
    </Breadcrumbs>,
  );

  const [beds, bed] = html.match(/<a .*?<\/a>/g)!;
  expect(beds).toContain('href="/beds"');
  expect(beds).not.toContain("aria-current");
  expect(bed).toContain('href="/app/beds/12"');
  expect(bed).toContain('aria-current="page"');
});
