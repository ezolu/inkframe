// Puts the catalogues of several releases into one site: a folder for each,
// named by its version, the list of them, and a first page that opens the
// latest stable one. Nothing here publishes it.
import { globSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { metadataFile, metadataProblems } from "./catalogue-metadata.ts";
import {
  latestStable,
  releasesFile,
  stableReleases,
  type ReleaseList,
} from "./catalogue-releases.ts";

export interface BuiltRelease {
  version: string;
  /** Its built catalogue, with the metadata of that release in it. */
  folder: string;
}

/** Writes the site into `to`, in place of what was there. */
export function releasesSite(releases: BuiltRelease[], to: string, presentation?: string): void {
  const problems = releases.flatMap(({ version, folder }) =>
    metadataProblems(readFileSync(join(folder, metadataFile), "utf8"), version).map(
      (problem) => `${version}: ${problem}`,
    ),
  );
  if (problems.length > 0) throw new Error(problems.join("\n"));
  const versions = releases.map(({ version }) => version);
  const latest = latestStable(versions);
  if (!latest) throw new Error("No stable release to open");

  rmSync(to, { recursive: true, force: true });
  mkdirSync(to, { recursive: true });
  const unstable = versions.filter((version) => !stableReleases(versions).includes(version));
  const list: ReleaseList = { format: 1, releases: [...unstable, ...stableReleases(versions)] };
  const listed = `${JSON.stringify(list, null, 2)}\n`;
  // Beside the folders for a tool, and in each for its pages, in place of their own alone.
  writeFileSync(join(to, releasesFile), listed);
  for (const { version, folder } of releases) {
    cpSync(folder, join(to, version), { recursive: true });
    writeFileSync(join(to, version, releasesFile), listed);
  }
  // Only the latest stable release owns the unversioned reference. Its assets,
  // frames and release menu still resolve in its own folder. Older archives
  // may have only the query-based catalogue.
  const landing = presentation ? "current" : latest;
  const current = join(to, landing);
  if (presentation) {
    if (
      !readFileSync(join(presentation, metadataFile)).equals(
        readFileSync(join(to, latest, metadataFile)),
      )
    ) {
      throw new Error("Catalogue metadata changed. Cut a version instead.");
    }
    cpSync(presentation, current, { recursive: true });
    writeFileSync(join(current, releasesFile), listed);

    // A numbered URL belongs to its archive again after the next release.
    // Redirect only pages, leaving previews, assets and metadata versioned.
    const redirects = globSync("**/index.html", { cwd: current }).flatMap((file) => {
      const path = file.slice(0, -"index.html".length);
      const from = `/${latest}/${path}`;
      return [from.slice(0, -1), from, from + "index.html"].map(
        (source) => `${source} /current/${path} 302`,
      );
    });
    writeFileSync(join(to, "_redirects"), redirects.join("\n") + "\n");
  }
  for (const file of globSync(
    ["*/**/index.html", "**/index.md", "llms*.txt", "sitemap.xml", metadataFile],
    { cwd: current },
  )) {
    const target = join(to, file);
    mkdirSync(dirname(target), { recursive: true });
    if (file.endsWith(".html")) {
      const page = readFileSync(join(current, file), "utf8");
      writeFileSync(
        target,
        page.replace(/<base href="((?:\.\.\/)+)">/, `<base href="$1${landing}/">`),
      );
    } else cpSync(join(current, file), target);
  }
  writeFileSync(join(to, "index.html"), opening(landing));
}

/** The first page: it sends the reader on to the latest stable release, keeping what they asked for. */
function opening(latest: string): string {
  const address = JSON.stringify(`./${latest}/`);
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>InkFrame catalogue</title>
    <link rel="canonical" href="https://inkframe.ezolu.com/">
    <meta property="og:title" content="InkFrame component catalogue">
    <meta name="description" content="Browse live HTML and React components, design tokens and starter apps for InkFrame.">
    <script>location.replace(${address} + location.search + location.hash);</script>
  </head>
  <body>
    <p><a href=${address}>InkFrame ${latest}</a></p>
  </body>
</html>
`;
}
