import { globSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import * as icons from "@ezolu/inkframe-react/icons";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";

const { ArrowLeftIcon, CheckIcon } = icons;

test("an icon is hidden from a screen reader until it is given a name", () => {
  expect(renderToStaticMarkup(<CheckIcon />)).toContain('aria-hidden="true"');

  const named = renderToStaticMarkup(<CheckIcon aria-label="Paid" />);
  expect(named).toContain('role="img"');
  expect(named).toContain('aria-label="Paid"');
  expect(named).not.toContain("aria-hidden");

  const elsewhere = renderToStaticMarkup(<CheckIcon aria-labelledby="state" />);
  expect(elsewhere).toContain('role="img"');
  expect(elsewhere).not.toContain("aria-hidden");
});

test("a name that is empty is no name", () => {
  const html = renderToStaticMarkup(<CheckIcon aria-label="" />);

  expect(html).toContain('aria-hidden="true"');
  expect(html).not.toContain("role=");
});

test("an app's own class and attributes are added to the icon's", () => {
  const html = renderToStaticMarkup(<CheckIcon className="text-success" id="paid" />);

  expect(html).toContain('class="ink-icon text-success"');
  expect(html).toContain('id="paid"');
});

test("only an icon with a direction is marked to be turned round", () => {
  expect(renderToStaticMarkup(<ArrowLeftIcon />)).toContain("data-directional");
  expect(renderToStaticMarkup(<CheckIcon />)).not.toContain("data-directional");
});

test("React has every icon that HTML has, under the same name", () => {
  const folder = fileURLToPath(new URL("../../../../core/src/generated/icons/", import.meta.url));
  const files = globSync("*.svg", { cwd: folder }).map((file) => basename(file, ".svg"));
  const plain = (name: string) => name.replaceAll("-", "").toLowerCase();

  expect(files).toContain("arrow-down-0-1");
  expect(Object.keys(icons)).toContain("ArrowDown01Icon");
  expect(
    Object.keys(icons)
      .map((name) => plain(name.replace(/Icon$/, "")))
      .toSorted(),
  ).toEqual(files.map(plain).toSorted());
});
