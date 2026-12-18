import { expect, test } from "vite-plus/test";
import type { GeneratedRecord } from "../examples/component-record.ts";
import { catalogueMetadata, metadataProblems } from "./catalogue-metadata.ts";

const record = (name: string) => ({ name, use: `The ${name}` }) as GeneratedRecord;
const tokens = {
  "space-2": { property: "--ink-space-2", light: "0.5rem", dark: "0.5rem" },
};

test("the metadata names its release, and holds every component by name and every token", () => {
  const metadata = catalogueMetadata("1.2.0", [record("tabs"), record("button")], tokens);

  expect(metadata).toEqual({
    format: 1,
    inkframe: "1.2.0",
    components: [record("button"), record("tabs")],
    tokens: [{ name: "space-2", property: "--ink-space-2", light: "0.5rem", dark: "0.5rem" }],
  });
});

test("each state says its kind, as the catalogue reads it from the record", () => {
  const states = [
    { name: "rest", means: "Ready" },
    { name: "quiet-hover", means: "The pointer is over the quiet one" },
    { name: "open", means: "Its panel shows" },
    { name: "pressed", means: "It is on", kind: "selected" },
  ] as GeneratedRecord["states"];
  const [button] = catalogueMetadata("1.2.0", [{ ...record("button"), states }], tokens).components;

  expect(button!.states.map(({ name, kind }) => [name, kind])).toEqual([
    ["rest", "default"],
    ["quiet-hover", "hover"],
    ["open", undefined],
    ["pressed", "selected"],
  ]);
});

test("metadata of the release that is packed has no problems", () => {
  const text = JSON.stringify(catalogueMetadata("1.2.0", [record("button")], tokens));

  expect(metadataProblems(text, "1.2.0")).toEqual([]);
});

test.each([
  [
    "of another release",
    JSON.stringify(catalogueMetadata("1.1.0", [], {})),
    "Describes 1.1.0, not 1.2.0",
  ],
  ["in another format", JSON.stringify({ format: 2, inkframe: "1.2.0" }), "Format 2, not 1"],
  ["that is not JSON", "{", "Not JSON"],
])("metadata %s is reported", (_, text, problem) => {
  expect(metadataProblems(text, "1.2.0")).toEqual([problem]);
});
