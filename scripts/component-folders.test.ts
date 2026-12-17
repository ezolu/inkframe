import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, onTestFinished, test } from "vite-plus/test";
import { componentsWith } from "./component-folders.ts";

test("a component is found by its folder, and only where the folder has the file", () => {
  const folder = mkdtempSync(join(tmpdir(), "components-"));
  onTestFinished(() => rmSync(folder, { recursive: true }));
  for (const name of ["tabs", "button", "unfinished"]) mkdirSync(join(folder, name));
  for (const name of ["tabs", "button"]) writeFileSync(join(folder, name, "style.css"), "");
  writeFileSync(join(folder, "style.css"), "");
  const components = pathToFileURL(`${folder}/`);

  expect(componentsWith("style.css", components)).toEqual(["button", "tabs"]);
  expect(componentsWith("script.ts", components)).toEqual([]);
  expect(componentsWith("style.css", new URL("none/", components))).toEqual([]);
});
