import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, onTestFinished, test } from "vite-plus/test";
import type { CatalogueMetadata } from "../scripts/catalogue-metadata.ts";
import { sampleReleases, samples } from "./sample-releases.ts";

test("the sample Action notice preserves existing Button deprecations", () => {
  const root = mkdtempSync(join(tmpdir(), "sample-catalogue-"));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  const built = join(root, "built");
  mkdirSync(built);
  const existing = { api: "OldButton", replacement: "Button", since: "0.2.0" };
  const button = { name: "button", examples: [], deprecations: [existing] };
  writeFileSync(join(built, "catalogue.json"), JSON.stringify({ format: 1, components: [button] }));
  const site = join(root, "site");
  sampleReleases(built, site);
  function notices(version: string) {
    const data = JSON.parse(
      readFileSync(join(site, version, "catalogue.json"), "utf8"),
    ) as CatalogueMetadata;
    return data.components[0]!.deprecations;
  }
  expect(notices(samples.earlier)).toEqual([existing]);
  expect(notices(samples.latest)).toEqual([
    existing,
    { api: "Action", replacement: "Button", since: "1.1.0" },
  ]);
});
