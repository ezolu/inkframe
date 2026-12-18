import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { TopNavigation, TopNavigationLink } from "./index.tsx";

test("each section is a link, through the app's router if it has one, and the open one is marked", () => {
  const RouterLink = ({ to, ...props }: ComponentProps<"a"> & { to: string }) => (
    <a {...props} href={`/app${to}`} />
  );

  const html = renderToStaticMarkup(
    <TopNavigation aria-label="Main">
      <TopNavigationLink href="/beds">Beds</TopNavigationLink>
      <TopNavigationLink render={<RouterLink to="/seeds" />} current>
        Seeds
      </TopNavigationLink>
    </TopNavigation>,
  );

  expect(html).toMatch(/<nav aria-label="Main">/);
  const [beds, seeds] = html.match(/<a .*?<\/a>/g)!;
  expect(beds).toContain('href="/beds"');
  expect(beds).not.toContain("aria-current");
  expect(seeds).toContain('href="/app/seeds"');
  expect(seeds).toContain('aria-current="page"');
});
