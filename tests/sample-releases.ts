// Two sample releases of the catalogue, for the browser checks to choose
// between, since no version of InkFrame has been released to everyone yet. Both
// are the catalogue that make build left, with its metadata made to describe a
// sample version: the earlier one has a component fewer, and says so.
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { CatalogueMetadata } from "../scripts/catalogue-metadata.ts";
import { releasesSite } from "../scripts/releases-site.ts";

/** The versions of the samples, the earlier first. Neither is a real version. */
export const samples = { earlier: "1.0.0", latest: "1.1.0" } as const;
/** What the earlier sample has not got yet. */
export const newInLatest = "date-picker";

export function sampleReleases(built: string, to: string): void {
  const work = mkdtempSync(join(tmpdir(), "inkframe-samples-"));
  try {
    const metadata = JSON.parse(
      readFileSync(join(built, "catalogue.json"), "utf8"),
    ) as CatalogueMetadata;
    const releases = Object.values(samples).map((version) => {
      const folder = join(work, version);
      cpSync(built, folder, { recursive: true });
      const components = metadata.components.filter(
        ({ name }) => version === samples.latest || name !== newInLatest,
      );
      const sample: CatalogueMetadata = { ...metadata, inkframe: version, components };
      writeFileSync(join(folder, "catalogue.json"), JSON.stringify(sample));
      return { version, folder };
    });
    releasesSite(releases, to);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
