import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { gunzipSync } from "node:zlib";
import { unpackTar } from "modern-tar";
import { stableReleases } from "./catalogue-releases.ts";
import { releasesSite } from "./releases-site.ts";
import { archives } from "./version-checks.ts";

/** Use the archives, including the older releases' own bundles, without rebuilding. */
export async function archiveSite(root: string, site: string, presentation?: string) {
  const work = mkdtempSync(join(tmpdir(), "catalogues-"));
  try {
    const releases = [];
    for (const version of stableReleases(readdirSync(root))) {
      const folder = join(work, version);
      const archive = readFileSync(join(root, version, archives(version).catalogue));
      for (const { header, data } of await unpackTar(gunzipSync(archive))) {
        const [prefix, ...parts] = header.name.split("/");
        if (
          prefix !== "catalogue" ||
          parts.some((part) => !part || part === "." || part === ".." || part.includes("\\")) ||
          header.type !== "file" ||
          !data
        )
          throw new Error("Unexpected catalogue entry: " + header.name);
        const file = join(folder, ...parts);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, data, { flag: "wx" });
      }
      readFileSync(join(folder, "index.html"));
      releases.push({ folder, version });
    }
    releasesSite(releases, site, presentation);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

if (import.meta.main)
  await archiveSite(
    "dist/releases",
    "dist/delivery/site",
    process.argv[2] === "--presentation" ? "apps/docs/dist" : undefined,
  );
