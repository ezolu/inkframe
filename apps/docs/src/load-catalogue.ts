// Reads what a built catalogue shows: the metadata of its own release and the
// list of the releases a reader can choose, which lie beside its pages. In a site
// of several releases, each is in a folder named by its version.
import type { CatalogueMetadata } from "../../../scripts/catalogue-metadata.ts";
import { metadataFile } from "../../../scripts/catalogue-metadata.ts";
import { releasesFile, type ReleaseList } from "../../../scripts/catalogue-releases.ts";

export interface Catalogue {
  metadata: CatalogueMetadata;
  /** Every release the reader can choose, this one too. */
  releases: string[];
}

/** `here` is the address of a page of the catalogue. */
export async function loadCatalogue(here: URL, get: typeof fetch = fetch): Promise<Catalogue> {
  const answer = await get(new URL(metadataFile, here));
  if (!answer.ok) throw new Error(`The catalogue has no ${metadataFile}`);
  const metadata = (await answer.json()) as CatalogueMetadata;
  const listed = await releaseList(here, get);
  const releases = listed?.includes(metadata.inkframe) ? listed : [metadata.inkframe];
  return { metadata, releases };
}

/** The releases this catalogue offers, which a site of several writes into each. */
async function releaseList(here: URL, get: typeof fetch): Promise<string[] | undefined> {
  try {
    const answer = await get(new URL(releasesFile, here));
    if (!answer.ok) return undefined;
    return ((await answer.json()) as ReleaseList).releases;
  } catch {
    // A server that answers every address with a page, which is not the list.
    return undefined;
  }
}

/** The address of the same page in another release. */
export function releaseAddress(version: string, here: URL): string {
  return `../${encodeURIComponent(version)}/${here.search}`;
}

/** Which of the releases have a component, from their own metadata. */
export async function releasesWith(
  name: string,
  releases: string[],
  here: URL,
  get: typeof fetch = fetch,
): Promise<string[]> {
  const has = await Promise.all(
    releases.map(async (version) => {
      try {
        const answer = await get(
          new URL(`../${encodeURIComponent(version)}/${metadataFile}`, here),
        );
        if (!answer.ok) return false;
        const { components } = (await answer.json()) as CatalogueMetadata;
        return components.some((component) => component.name === name);
      } catch {
        return false;
      }
    }),
  );
  return releases.filter((_, at) => has[at]);
}
