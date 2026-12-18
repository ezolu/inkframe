// What the catalogue shows: the component records and the design tokens of one
// release, from the metadata that ships with it, and the other releases a reader
// can choose. Each page reads them from here alone.
import type { GeneratedRecord } from "../../../examples/component-record.ts";
import type { Token } from "../../../scripts/catalogue-metadata.ts";
import { loadCatalogue } from "./load-catalogue.ts";

export type { GeneratedRecord, Token };

const { metadata, releases: choices } = await loadCatalogue(new URL(location.href)).catch(
  // A browser stops what a page fetches as it leaves, and says so. A page that is
  // staying tries once more, so that what goes wrong is said only if it lasts.
  async () => {
    await new Promise((later) => setTimeout(later, 500));
    return loadCatalogue(new URL(location.href));
  },
);

/** The InkFrame these pages describe. */
export const release = metadata.inkframe;

/** Every release a reader can choose, this one too. */
export const releases = choices;

/** Every component of this release, by name. */
export const records: GeneratedRecord[] = metadata.components;

export function recordOf(name: string): GeneratedRecord | undefined {
  return records.find((record) => record.name === name);
}

/** The tokens, in groups by the first word of their names: color, space, font. */
export const tokenGroups: Map<string, Token[]> = Map.groupBy(
  metadata.tokens,
  ({ name }) => name.split("-")[0]!,
);
