// Read git diff -z so even a newline in a file name stays part of the path.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { allRecords } from "./support/records.ts";

const paths = readFileSync(0, "utf8").split("\0").filter(Boolean);
if (paths.every((path) => path.endsWith(".md") || path.startsWith("docs/"))) {
  console.log("Only documentation changed. Skipping Chromium.");
  process.exit(0);
}

// Use the records still present after a deletion or rename. A component can
// change in several folders, but needs only one pass through the checks.
const changed = new Set<string>();
for (const path of paths) {
  const name =
    /^(?:packages\/(?:core|react)\/src|examples)\/components\/([^/]+)\//.exec(path)?.[1] ??
    /^tests\/components\/([^/]+)\.spec\.ts$/.exec(path)?.[1] ??
    /^tests\/screenshots\/([^/]+)\//.exec(path)?.[1];
  if (name) changed.add(name);
}
const names = allRecords.map(({ name }) => name).filter((name) => changed.has(name));
execFileSync(process.execPath, ["browsers.ts", "language", ...names], {
  cwd: import.meta.dirname,
  stdio: "inherit",
});
