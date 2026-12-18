import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, onTestFinished, test } from "vite-plus/test";
import { approvalProblems, awaiting, markNew, unrecorded } from "./approvals.ts";
import { allRecords } from "./support/records.ts";
import { screenshotsOf } from "./support/screenshots.ts";

function folderWith(images: Record<string, string>): URL {
  const folder = mkdtempSync(join(tmpdir(), "screenshots-"));
  onTestFinished(() => rmSync(folder, { recursive: true }));
  mkdirSync(join(folder, "button"));
  for (const [file, text] of Object.entries(images))
    writeFileSync(join(folder, "button", file), text);
  return pathToFileURL(`${folder}/`);
}

function approveAll(folder: URL): void {
  const file = new URL("button/approval.json", folder);
  writeFileSync(
    file,
    readFileSync(file, "utf8").replaceAll("awaiting design approval", "approved"),
  );
}

test("a new picture awaits approval, and an approved one that changes awaits it again", () => {
  const folder = folderWith({ "a.png": "one", "b.png": "two" });
  markNew("button", ["a.png", "b.png"], folder);
  expect(awaiting("button", folder)).toEqual(["a.png", "b.png"]);

  approveAll(folder);
  expect(awaiting("button", folder)).toEqual([]);

  writeFileSync(new URL("button/b.png", folder), "changed");
  markNew("button", ["a.png", "b.png"], folder);
  expect(awaiting("button", folder)).toEqual(["b.png"]);
});

test("a picture no longer needed is removed", () => {
  const folder = folderWith({ "a.png": "one", "old.png": "two" });
  markNew("button", ["a.png"], folder);

  expect(approvalProblems("button", ["a.png"], folder)).toEqual([]);
  expect(approvalProblems("button", ["a.png", "old.png"], folder)).toEqual([
    "button/old.png is missing",
  ]);
});

test("a picture cannot change, or come or go, without its mark", () => {
  const folder = folderWith({ "a.png": "one" });
  markNew("button", ["a.png"], folder);
  approveAll(folder);
  writeFileSync(new URL("button/a.png", folder), "changed");
  writeFileSync(new URL("button/extra.png", folder), "extra");

  expect(approvalProblems("button", ["a.png"], folder)).toEqual([
    "button/a.png is not the picture that its mark is about",
    "button/extra.png is in no record",
  ]);
});

test("a folder of pictures that no record is about is found", () => {
  const folder = folderWith({ "a.png": "one" });
  mkdirSync(new URL("old-button/", folder));

  expect(unrecorded(["button"], folder)).toEqual(["old-button has no record"]);
});

test("every component's pictures are there, each with its mark", () => {
  const problems = allRecords.flatMap((record) =>
    approvalProblems(
      record.name,
      screenshotsOf(record).map(({ file }) => file),
    ),
  );
  expect(problems, "run make screenshots-update SPEC=<name>").toEqual([]);
  expect(unrecorded(allRecords.map(({ name }) => name))).toEqual([]);
});
