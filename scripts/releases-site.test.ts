import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, onTestFinished, test } from "vite-plus/test";
import { releasesSite } from "./releases-site.ts";

/** A folder for one test, gone after it. */
function folder(): string {
  const made = mkdtempSync(join(tmpdir(), "releases-"));
  onTestFinished(() => rmSync(made, { recursive: true }));
  return made;
}

/** A built catalogue whose metadata describes this version. */
function built(version: string, describes = version): string {
  const site = folder();
  writeFileSync(join(site, "index.html"), `<h1>${version}</h1>`);
  writeFileSync(join(site, "catalogue.json"), JSON.stringify({ format: 1, inkframe: describes }));
  return site;
}

test("each release has a folder, they are listed, and the latest stable one opens", () => {
  const to = folder();

  releasesSite(
    [
      { version: "1.0.0", folder: built("1.0.0") },
      { version: "1.1.0", folder: built("1.1.0") },
      { version: "2.0.0-rc.1", folder: built("2.0.0-rc.1") },
    ],
    to,
  );

  expect(readFileSync(join(to, "1.0.0/index.html"), "utf8")).toBe("<h1>1.0.0</h1>");
  const listed = { format: 1, releases: ["2.0.0-rc.1", "1.1.0", "1.0.0"] };
  for (const list of ["releases.json", "1.0.0/releases.json", "2.0.0-rc.1/releases.json"]) {
    expect(JSON.parse(readFileSync(join(to, list), "utf8")), list).toEqual(listed);
  }
  const opening = readFileSync(join(to, "index.html"), "utf8");
  expect(opening).toContain('"./1.1.0/"');
  expect(opening).not.toContain("1.0.0/");
});

test("a catalogue whose metadata describes another release is refused", () => {
  expect(() =>
    releasesSite([{ version: "1.1.0", folder: built("1.1.0", "1.0.0") }], folder()),
  ).toThrow("1.1.0: Describes 1.0.0, not 1.1.0");
});

test("a site without a stable release is refused", () => {
  expect(() =>
    releasesSite([{ version: "1.0.0-rc.1", folder: built("1.0.0-rc.1") }], folder()),
  ).toThrow("No stable release");
});

test("what was in the folder before is gone", () => {
  const to = folder();
  mkdirSync(join(to, "0.9.0"));
  writeFileSync(join(to, "0.9.0/index.html"), "<h1>0.9.0</h1>");

  releasesSite([{ version: "1.0.0", folder: built("1.0.0") }], to);

  expect(() => readFileSync(join(to, "0.9.0/index.html"))).toThrow();
  expect(JSON.parse(readFileSync(join(to, "releases.json"), "utf8")).releases).toEqual(["1.0.0"]);
});

test("only the latest stable catalogue pages redirect to the current presentation", () => {
  const to = folder();
  const current = built("1.1.0");
  mkdirSync(join(current, "components/progress"), { recursive: true });
  writeFileSync(join(current, "components/progress/index.html"), "Progress");
  writeFileSync(join(current, "preview.html"), "Preview");
  const releases = [
    { version: "1.0.0", folder: built("1.0.0") },
    { version: "1.1.0", folder: built("1.1.0") },
  ];
  releasesSite(releases, to, current);
  const rules = readFileSync(join(to, "_redirects"), "utf8").trim().split("\n");
  expect(rules.sort()).toEqual([
    "/1.1.0 /current/ 302",
    "/1.1.0/ /current/ 302",
    "/1.1.0/components/progress /current/components/progress/ 302",
    "/1.1.0/components/progress/ /current/components/progress/ 302",
    "/1.1.0/components/progress/index.html /current/components/progress/ 302",
    "/1.1.0/index.html /current/ 302",
  ]);
  releasesSite([...releases, { version: "1.2.0", folder: built("1.2.0") }], to);
  expect(() => readFileSync(join(to, "_redirects"))).toThrow();
});
