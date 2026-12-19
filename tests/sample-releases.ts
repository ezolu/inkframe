// Two sample releases of the catalogue, for the browser checks to choose
// between, since no version of InkFrame has been released to everyone yet. Both
// are the catalogue that make build left, with its metadata made to describe a
// sample version: the earlier one has a component fewer, and says so, and its
// button's examples say another text, which its previews show.
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { CatalogueMetadata } from "../scripts/catalogue-metadata.ts";
import { releasesSite } from "../scripts/releases-site.ts";

/** The versions of the samples, the earlier first. Neither is a real version. */
export const samples = { earlier: "1.0.0", latest: "1.1.0" } as const;
export const sampleNotice = { api: "Action", replacement: "Button", since: samples.latest };
export function sampleDeprecations(button: CatalogueMetadata["components"][number]) {
  return [...(button.deprecations ?? []), sampleNotice];
}
/** What the earlier sample has not got yet. */
export const newInLatest = "date-picker";
/** What the earlier sample's button says, in its examples, where the latest's says Save changes. */
export const earlierButton = "Keep changes";

export function sampleReleases(built: string, to: string): void {
  const work = mkdtempSync(join(tmpdir(), "inkframe-samples-"));
  try {
    const metadata = JSON.parse(
      readFileSync(join(built, "catalogue.json"), "utf8"),
    ) as CatalogueMetadata;
    const releases = Object.values(samples).map((version) => {
      const folder = join(work, version);
      cpSync(built, folder, { recursive: true });
      const components = metadata.components
        .filter(({ name }) => version === samples.latest || name !== newInLatest)
        .map((record) =>
          record.name !== "button"
            ? record
            : version === samples.latest
              ? {
                  ...record,
                  deprecations: sampleDeprecations(record),
                }
              : {
                  ...record,
                  examples: record.examples.map((example) => ({
                    ...example,
                    html: example.html.replaceAll("Save changes", earlierButton),
                    react: example.react.replaceAll("Save changes", earlierButton),
                  })),
                },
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
