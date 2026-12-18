import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Dock, DockItem } from "./index.tsx";

test("an item is a link in the list of a dock that has a name", () => {
  expect(
    renderToStaticMarkup(
      <Dock aria-label="Main">
        <DockItem href="/beds" current>
          Beds
        </DockItem>
      </Dock>,
    ),
  ).toBe(
    '<nav aria-label="Main" class="ink-dock"><ul role="list"><li>' +
      '<a aria-current="page" href="/beds" class="ink-dock-item">Beds</a></li></ul></nav>',
  );
});

test("an app's router can draw an item", () => {
  const RouterLink = ({ to, ...props }: ComponentProps<"a"> & { to: string }) => (
    <a {...props} href={`/app${to}`} />
  );

  const html = renderToStaticMarkup(<DockItem render={<RouterLink to="/beds" />}>Beds</DockItem>);

  expect(html).toMatch(/^<li><a [^>]*>Beds<\/a><\/li>$/);
  expect(html).toContain('href="/app/beds"');
});

// The type check fails here once a name can be left out.
test("a dock without a name does not compile", () => {
  // @ts-expect-error It has neither aria-label nor aria-labelledby.
  expect(renderToStaticMarkup(<Dock />)).not.toContain("aria-label");
});
