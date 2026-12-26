// Compare only literal browsing fields on the exported record. A change to
// state, code, examples or even a nested field still selects the component.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { allRecords } from "./support/records.ts";

function withoutBrowsingFields(source: string): string {
  // Limit this shortcut to the literal prefix used by the record formatter.
  const marker = "export default {";
  const at = source.indexOf(marker);
  if (at < 0 || at !== source.lastIndexOf(marker)) return source;
  const start = at + marker.length;
  let rest = source.slice(start);
  for (let i = 0; i < 3; i++) {
    rest = rest.replace(/^\s*(?:(?:category|showcase): "[^"\\\n]*"|featured: \d+),/, "");
  }
  return source.slice(0, start) + rest;
}

export function selectors(
  paths: string[],
  previous: (path: string) => string | undefined,
  current: (path: string) => string = (path) => readFileSync(path, "utf8"),
) {
  const changed = new Set<string>();
  const journeys = new Set(["language"]);
  for (const path of paths) {
    if (path.startsWith("apps/docs/")) journeys.add("catalogue");
    const name =
      /^(?:packages\/(?:core|react)\/src|examples)\/components\/([^/]+)\//.exec(path)?.[1] ??
      /^tests\/components\/([^/]+)\.spec\.ts$/.exec(path)?.[1] ??
      /^tests\/screenshots\/([^/]+)\//.exec(path)?.[1];
    if (!name || !allRecords.some((record) => record.name === name)) continue;
    if (path === "examples/components/" + name + "/record.ts") {
      journeys.add("catalogue");
      const before = previous(path);
      if (before && withoutBrowsingFields(before) === withoutBrowsingFields(current(path)))
        continue;
    }
    changed.add(name);
  }
  return [...journeys, ...changed];
}

if (import.meta.main) {
  const paths = readFileSync(0, "utf8").split("\0").filter(Boolean);
  const specs = selectors(paths, (path) => {
    const base = process.env.BASE;
    if (!base || !/^[a-f0-9]{40}$/.test(base)) return;
    try {
      return execFileSync("git", ["show", base + ":" + path], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      });
    } catch {
      return;
    } // New record or missing history. Run the component.
  });
  execFileSync(process.execPath, ["browsers.ts", ...specs], {
    cwd: import.meta.dirname,
    stdio: "inherit",
  });
}
