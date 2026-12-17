import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { gunzipSync, gzipSync } from "node:zlib";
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
 * archive for apps without Node.js, and the notes. Throws, naming every
 * problem, if any of it may not be given to anyone. The packages must be built.
 */
export async function packageVersion(notes: string, to: string): Promise<void> {
  const version = repoVersion();
  const names = archives(version);
  mkdirSync(to, { recursive: true });
  await Promise.all(["core", "react"].map((name) => pnpmPack(join(repo, "packages", name), to)));
  if (!existsSync(join(to, names.core))) throw new Error(`pnpm did not make ${names.core}`);
  writeFileSync(join(to, names.html), await withoutNode(join(to, names.core), version));
  writeFileSync(join(to, notesFile), notes);

  const problems = checkVersion(version, await filesOf(to), [repo, homedir()]);
  if (problems.length > 0) {
    const list = problems.map(({ path, line, message }) => `${path}:${line}: ${message}`);
    throw new Error(`Version ${version} cannot be given to anyone:\n${list.join("\n")}`);
  }
}

/** Packs one folder as npm would get it, and returns the archive's path. */
export async function pnpmPack(folder: string, to: string): Promise<string> {
  const args = ["pack", "--json", "--pack-destination", to];
  const { stdout } = await promisify(execFile)("pnpm", args, { cwd: folder });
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
