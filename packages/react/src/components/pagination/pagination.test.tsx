import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import { Pagination } from "./index.tsx";

const address = (page: number) => `?page=${page}`;

/** What is written along the line, with the open page in brackets. */
function line(page: number, pages: number): string {
  const html = renderToStaticMarkup(
    <Pagination aria-label="Pages" page={page} pages={pages} link={address} />,
  );
  return html
    .match(/<li.*?<\/li>/g)!
    .map((item) => {
      const text = item.replace(/<[^>]*>/g, "");
      return item.includes("aria-current") ? `[${text}]` : text;
    })
    .join(" ");
}

test.each([
  [1, 1, "[1]"],
  [1, 3, "[1] 2 3 Next"],
  [4, 7, "Previous 1 2 3 [4] 5 6 7 Next"],
  [1, 12, "[1] 2 3 4 5 … 12 Next"],
  [4, 12, "Previous 1 2 3 [4] 5 … 12 Next"],
  [5, 12, "Previous 1 … 4 [5] 6 … 12 Next"],
  [8, 12, "Previous 1 … 7 [8] 9 … 12 Next"],
  [9, 12, "Previous 1 … 8 [9] 10 11 12 Next"],
  [12, 12, "Previous 1 … 8 9 10 11 [12]"],
  [400, 1200, "Previous 1 … 399 [400] 401 … 1200 Next"],
])("page %i of %i", (page, pages, expected) => {
  expect(line(page, pages)).toBe(expected);
});

test("each page is a link to its address, and the words are the app's", () => {
  const html = renderToStaticMarkup(
    <Pagination
      aria-label="Seiten"
      page={2}
      pages={3}
      link={address}
      labels={{
        previous: "Zurück",
        next: "Weiter",
        page: (page) => `Seite ${page}`,
        current: (page, pages) => `Seite ${page} von ${pages}`,
      }}
    />,
  );

  const links = html.match(/<a .*?>/g)!;
  expect(links.map((link) => /href="(.*?)"/.exec(link)?.[1])).toEqual([
    "?page=1",
    "?page=1",
    "?page=2",
    "?page=3",
    "?page=3",
  ]);
  expect(links[1]).toContain('aria-label="Seite 1"');
  expect(links[2]).toContain('aria-label="Seite 2 von 3"');
  expect(html).toMatch(/Zurück.*Weiter/);
});

test("an app's router can draw the links", () => {
  const RouterLink = ({ to, ...props }: ComponentProps<"a"> & { to: string }) => (
    <a {...props} href={`/app${to}`} />
  );

  const html = renderToStaticMarkup(
    <Pagination
      aria-label="Pages"
      page={1}
      pages={2}
      link={(page) => <RouterLink to={`/beds/${page}`} />}
    />,
  );

  expect(html).toMatch(/<a [^>]*href="\/app\/beds\/1"/);
  expect(html).toMatch(/<a [^>]*rel="next"[^>]*href="\/app\/beds\/2"/);
});
