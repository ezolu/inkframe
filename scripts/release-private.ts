// make release-private: packages the version that every package.json names, tries
// it in clean apps and in the browsers, and leaves it in dist/releases/<version>/.
// It is for handing to people: nothing is sent to npm, GitHub or anywhere else.
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { packageVersion, repoVersion } from "./package-version.ts";
import { releaseNotes } from "./release-notes.ts";

const repo = fileURLToPath(new URL("../", import.meta.url));
const version = repoVersion();
const releases = join(repo, "dist", "releases");
const release = join(releases, version);
const work = mkdtempSync(join(tmpdir(), "inkframe-release-"));

try {
  const notes = releaseNotes(readFileSync(join(repo, "CHANGELOG.md"), "utf8"), version);
  const changed = execFileSync("git", ["status", "--porcelain"], { cwd: repo, encoding: "utf8" });
  if (changed)
    throw new Error(`Commit these first, so that ${version} can be made again:\n${changed}`);
  if (existsSync(release)) {
    throw new Error(
      `${version} is already in dist/releases. Raise the version, or delete that folder if nobody has it.`,
    );
  }

  const candidate = process.argv[2] === "--candidate";
  await packageVersion(notes, work, candidate);
  tests("packed", work);
  if (candidate) {
    tests("e2e", "budgets", "releases", "catalogue");
  } else tests("e2e");

  // In place only once everything passed, and in one step.
  const next = join(releases, `.${version}`);
  rmSync(next, { recursive: true, force: true });
  mkdirSync(releases, { recursive: true });
  cpSync(work, next, { recursive: true });
  renameSync(next, release);
  console.log(`InkFrame ${version} is in dist/releases/${version}. Nothing was published.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  rmSync(work, { recursive: true, force: true });
}

/** Runs a script of tests/ with the release browser selection. */
function tests(...script: string[]): void {
  const env = {
    ...process.env,
    ENGINE: process.argv[2] === "--candidate" ? "chromium" : "",
    SHARD: "",
  };
  execFileSync("pnpm", ["--silent", "run", ...script], {
    cwd: join(repo, "tests"),
    env,
    stdio: "inherit",
  });
}
