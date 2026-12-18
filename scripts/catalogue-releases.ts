// Which releases the catalogue offers. A site of several releases has a folder
// for each, named by its version, and releasesFile, which lists them, beside the
// folders and in each of them.
// Nothing of Node.js goes in here: the catalogue reads it too.

/** Beside the folders of the releases. */
export const releasesFile = "releases.json";

export interface ReleaseList {
  format: 1;
  /** Every release the site has, as each folder is named. */
  releases: string[];
}

/** A stable version is three numbers, with nothing after them, such as 1.0.0-rc.1. */
const stable = /^(\d+)\.(\d+)\.(\d+)$/;

/** The stable releases, the newest first. */
export function stableReleases(versions: string[]): string[] {
  const numbers = (version: string) => stable.exec(version)!.slice(1).map(Number);
  return versions
    .filter((version) => stable.test(version))
    .toSorted((a, b) => {
      const [first, second] = [numbers(a), numbers(b)];
      const differs = first.findIndex((number, at) => number !== second[at]);
      return differs === -1 ? 0 : second[differs]! - first[differs]!;
    });
}

/** The release a reader is shown unless they choose another. */
export function latestStable(versions: string[]): string | undefined {
  return stableReleases(versions)[0];
}
