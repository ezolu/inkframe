import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, onTestFinished, test } from "vite-plus/test";
import { readTokens } from "./read.ts";

function folderWith(files: Record<string, unknown>): URL {
  const folder = mkdtempSync(join(tmpdir(), "tokens-"));
  onTestFinished(() => rmSync(folder, { recursive: true }));
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(folder, name), JSON.stringify(content));
  }
  return pathToFileURL(`${folder}/`);
}

test("each file is a group, in the order of their names", () => {
  const group = { tailwind: null, tokens: { one: { use: "One", value: "1px" } } };

  expect(readTokens(folderWith({ "size.json": group, "motion.json": group }))).toEqual([
    { name: "motion", ...group },
    { name: "size", ...group },
  ]);
});

test.each([
  ["a name that is not kebab-case", { Primary: { use: "x", value: "1px" } }],
  ["no use", { primary: { value: "1px" } }],
  ["a light value alone", { primary: { use: "x", light: "#111111" } }],
  ["one value and a pair", { primary: { use: "x", value: "a", light: "a", dark: "b" } }],
  [
    "a themed value for reduced motion",
    { primary: { use: "x", light: "a", dark: "b", reduced: "c" } },
  ],
  ["a value that would end its declaration", { primary: { use: "x", value: "1px; color: red" } }],
])("a token with %s is refused by name", (_, tokens) => {
  expect(() => readTokens(folderWith({ "color.json": { tailwind: "color", tokens } }))).toThrow(
    /color\.json: [Pp]rimary/,
  );
});
