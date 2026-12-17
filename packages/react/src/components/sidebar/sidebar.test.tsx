import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { SidebarItem, SidebarNav } from "./index.tsx";

test("an item is a link in the list of a navigation that has a name", () => {
  expect(
    renderToStaticMarkup(
      <SidebarNav aria-label="Main">
        <SidebarItem href="/beds" aria-current="page">
          Beds
        </SidebarItem>
      </SidebarNav>,
    ),
  ).toBe(
    '<nav aria-label="Main" class="ink-sidebar-nav"><ul><li>' +
      '<a href="/beds" aria-current="page" class="ink-sidebar-item">Beds</a></li></ul></nav>',
  );
});

test("an app's router can draw an item", () => {
  const RouterLink = ({ to, ...props }: ComponentProps<"a"> & { to: string }) => (
    <a {...props} href={`/app${to}`} />
  );

  const html = renderToStaticMarkup(
    <SidebarItem render={<RouterLink to="/beds" />}>Beds</SidebarItem>,
  );

  expect(html).toMatch(/^<li><a [^>]*>Beds<\/a><\/li>$/);
  expect(html).toContain('href="/app/beds"');
});

// The type check fails here once a name can be left out.
test("a navigation without a name does not compile", () => {
  // @ts-expect-error It has neither aria-label nor aria-labelledby.
  expect(renderToStaticMarkup(<SidebarNav />)).not.toContain("aria-label");
});
