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
export function releasesSite(releases: BuiltRelease[], to: string): void {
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
  const current = join(to, latest);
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
        page.replace(/<base href="((?:\.\.\/)+)">/, `<base href="$1${latest}/">`),
      );
    } else cpSync(join(current, file), target);
  }
  writeFileSync(join(to, "index.html"), opening(latest));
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
