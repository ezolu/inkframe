import { execFile } from "node:child_process";
import {
  existsSync,
  globSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { gunzipSync, gzipSync } from "node:zlib";
import type { CatalogueMetadata } from "./catalogue-metadata.ts";
import { deprecationNotes } from "./release-notes.ts";
import { packTar, unpackTar } from "modern-tar";
import {
  archives,
  checkVersion,
  notesFile,
  versionFile,
  type VersionFile,
} from "./version-checks.ts";

const repo = fileURLToPath(new URL("../", import.meta.url)).replace(/[\\/]$/, "");

/** The version of every package here, which the repo's own rules keep the same. */
export function repoVersion(): string {
  return (JSON.parse(readFileSync(join(repo, "package.json"), "utf8")) as { version: string })
    .version;
}

/**
 * Writes the version the packages have now into a folder: both packages, the
 * archive for apps without Node.js, the catalogue, both starters, and the notes. Throws, naming
 * every problem, if any of it may not be given to anyone. The packages and the
 * catalogue must be built.
 */
export async function packageVersion(notes: string, to: string, publish = false): Promise<void> {
  const version = repoVersion();
  const names = archives(version);
  mkdirSync(to, { recursive: true });
  await Promise.all(
    ["core", "react"].map((name) => pnpmPack(join(repo, "packages", name), to, publish)),
  );
  if (!existsSync(join(to, names.core))) throw new Error(`pnpm did not make ${names.core}`);
  writeFileSync(join(to, names.html), await withoutNode(join(to, names.core), version));
  writeFileSync(join(to, names.catalogue), await catalogue(join(repo, "apps", "docs", "dist")));
  writeFileSync(join(to, names.starterHtml), await starterHtml(join(to, names.html)));
  writeFileSync(join(to, names.starterReact), await starterReact());
  const files = await filesOf(to);
  function reactFile(file: string): string {
    const path = `${names.react}/dist/${file}`;
    const found = files.find((entry) => entry.path === path);
    if (!found) throw new Error(`Missing ${path}`);
    return found.text;
  }
  const metadata = JSON.parse(reactFile("catalogue.json")) as CatalogueMetadata;
  const deprecated = deprecationNotes(metadata.components, (name) =>
    files
      .filter(
        ({ path }) =>
          path.startsWith(`${names.react}/dist/components/${name}/`) && path.endsWith(".d.ts"),
      )
      .map(({ text }) => text)
      .join("\n"),
  );
  writeFileSync(join(to, notesFile), notes + deprecated);
  files.push({ path: notesFile, text: notes + deprecated });

  const problems = checkVersion(version, files, [repo, homedir()], publish);
  if (problems.length > 0) {
    const list = problems.map(({ path, line, message }) => `${path}:${line}: ${message}`);
    throw new Error(`Version ${version} cannot be given to anyone:\n${list.join("\n")}`);
  }
}

/** Packs one folder as npm would get it, and returns the archive's path. */
export async function pnpmPack(folder: string, to: string, publish = false): Promise<string> {
  const args = ["pack", "--json", "--pack-destination", to];
  const { stdout } = await promisify(execFile)("pnpm", args, {
    cwd: folder,
    env: { ...process.env, INKFRAME_NPM: publish ? "yes" : "" },
  });
  return join(to, basename((JSON.parse(stdout) as { filename: string }).filename));
}

/** What the HTML package ships, in one folder to put beside a page. */
async function withoutNode(core: string, version: string): Promise<Uint8Array> {
  const packed = await unpackTar(gunzipSync(readFileSync(core)));
  const kept = packed.flatMap(({ header, data }) => {
    const path = /^package\/(?:dist\/(.+)|(LICENSE\.md))$/.exec(header.name);
    if (!path) return [];
    return [{ header: { ...header, name: `inkframe/${path[1] ?? path[2]}` }, body: data }];
  });
  const body = new TextEncoder().encode(`${version}\n`);
  // Every entry of an npm package has the same date, so the same files make the same archive.
  const header = {
    name: `inkframe/${versionFile}`,
    size: body.length,
    mtime: kept[0]?.header.mtime,
  };
  return gzipSync(await packTar([...kept, { header, body }]));
}

/** The built catalogue, in one folder to serve as it is. */
async function catalogue(built: string): Promise<Uint8Array> {
  if (!existsSync(join(built, "index.html"))) throw new Error("Build the catalogue first");
  return archiveOf("catalogue", entriesOf(built));
}

/** One file to put in an archive, with its path from the archive's own folder. */
export interface Entry {
  path: string;
  body: Uint8Array;
}

/** A starter as someone gets it: its files in a folder of its name, with our licence at the top. */
export async function starterArchive(name: string, entries: Entry[]): Promise<Uint8Array> {
  const licence = { path: "LICENSE.md", body: readFileSync(join(repo, "LICENSE.md")) };
  return archiveOf(name, [...entries, licence]);
}

/** The HTML starter, with the styles of its theme and all of InkFrame: ready to serve. */
async function starterHtml(html: string): Promise<Uint8Array> {
  const source = join(repo, "starters", "html");
  const theme = "theme/theme.css";
  const library = (await unpackTar(gunzipSync(readFileSync(html))))
    .filter(({ header }) => header.type !== "directory")
    .map(({ header, data }) => ({ path: header.name, body: data! }));
  // As the app's maker would make it again, with the command that the archive has.
  const work = mkdtempSync(join(tmpdir(), "inkframe-theme-"));
  try {
    const styles = join(work, "theme.css");
    const command = join(repo, "packages/core/dist/theme-cli.js");
    await promisify(execFile)("node", [command, join(source, "theme/theme.json"), styles]);
    return await starterArchive("inkframe-starter-html", [
      // One that was made in the source, to try it there, may be of another version.
      ...entriesOf(source).filter(({ path }) => path !== theme && !path.startsWith("inkframe/")),
      { path: theme, body: readFileSync(styles) },
      ...library,
    ]);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

/**
 * The React starter, whose package.json names the exact versions that pnpm writes in it.
 * pnpm leaves out what the starter's .gitignore names, and that file too, which its
 * maker needs.
 */
async function starterReact(): Promise<Uint8Array> {
  const source = join(repo, "starters", "react");
  const work = mkdtempSync(join(tmpdir(), "inkframe-starter-"));
  try {
    const packed = await unpackTar(gunzipSync(readFileSync(await pnpmPack(source, work))));
    return await starterArchive("inkframe-starter-react", [
      ...packed
        .filter(({ header }) => header.type !== "directory")
        .map(({ header, data }) => ({ path: header.name.replace("package/", ""), body: data! }))
        // pnpm adds the repo's, as every starter gets it.
        .filter(({ path }) => path !== "LICENSE.md"),
      { path: ".gitignore", body: readFileSync(join(source, ".gitignore")) },
    ]);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

/** Every file in a folder. */
function entriesOf(folder: string): Entry[] {
  return globSync("**/*", { cwd: folder, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .map((path) => ({ path: path.slice(folder.length + 1), body: readFileSync(path) }));
}

/** Files in one folder, in an archive that is the same each time it is made from the same files. */
async function archiveOf(folder: string, entries: Entry[]): Promise<Uint8Array> {
  const mtime = new Date("2000-01-01T00:00:00Z");
  const sorted = entries.toSorted((a, b) => (a.path < b.path ? -1 : 1));
  const packed = sorted.map(({ path, body }) => ({
    header: { name: `${folder}/${path}`, size: body.length, mtime },
    body,
  }));
  return gzipSync(await packTar(packed));
}

/** Every file of a version, and of the archives in it. */
async function filesOf(folder: string): Promise<VersionFile[]> {
  const files = readdirSync(folder).map(async (name) => {
    const bytes = readFileSync(join(folder, name));
    if (!/\.(?:tgz|tar\.gz)$/.test(name)) return [{ path: name, text: bytes.toString() }];
    return (await unpackTar(gunzipSync(bytes)))
      .filter(({ header }) => header.type !== "directory")
      .map(({ header, data }) => ({
        path: header.name.replace(/^[^/]+/, name),
        text: new TextDecoder().decode(data),
      }));
  });
  return (await Promise.all(files)).flat();
}
