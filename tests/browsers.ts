// Runs the browser checks in this repo's Docker image. "node browsers.ts button"
// runs the checks of that component's record and components/button.spec.ts, or the
// journey of that name. With SCREENSHOTS=compare or update it is about the
// component's pictures instead. The Makefile lists the other environment
// variables. The container has no network, so it takes no port of the computer,
// and nothing can be fetched from a third party.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { awaiting, markNew } from "./approvals.ts";
import { allRecords } from "./support/records.ts";
import { screenshotsOf } from "./support/screenshots.ts";

const repo = fileURLToPath(new URL("../", import.meta.url));
const { SHARD, WORKERS = "", CONTAINER, SCREENSHOTS = "" } = process.env;
const ENGINE = SCREENSHOTS ? "chromium" : process.env.ENGINE;
const specs = process.argv.slice(2).filter(Boolean);
const recorded = allRecords.map(({ name }) => name);
const components = specs.filter((name) => recorded.includes(name));
const unknown = specs.find((name) => !recorded.includes(name));
if (SCREENSHOTS && unknown) throw new Error(`No component named ${unknown} has a record`);
if (SCREENSHOTS === "update" && SHARD) throw new Error("Screenshots are updated without SHARD");

const about = SCREENSHOTS && "screenshots";
const parts = [basename(repo), about, ...specs, ENGINE, SHARD].filter(Boolean).join("-");
const container = CONTAINER || `${parts.replace(/[^\w.-]+/g, "-")}-browsers`;
const results = join("test-results", container);
// Docker would make a missing folder as root.
mkdirSync(new URL(`${results}/`, import.meta.url), { recursive: true });
mkdirSync(new URL("screenshots/", import.meta.url), { recursive: true });

process.exitCode = docker([
  "run",
  ...["--rm", "--init", "--name", container],
  ...["--network", "none", "--ipc", "host"],
  ...["--user", `${process.getuid?.() ?? 1000}:${process.getgid?.() ?? 1000}`],
  ...["--volume", `${repo}:/repo:ro`],
  ...["--volume", `${join(repo, "tests", results)}:/repo/tests/${results}`],
  ...(SCREENSHOTS === "update"
    ? ["--volume", `${join(repo, "tests/screenshots")}:/repo/tests/screenshots`]
    : []),
  ...["--env", `ONLY=${components.join()}`, "--env", `SCREENSHOTS=${SCREENSHOTS}`],
  ...["--env", `RESULTS=${results}/output`, "--env", `WORKERS=${WORKERS}`],
  image(),
  ...["node_modules/.bin/playwright", "test"],
  ...(SCREENSHOTS ? [] : files()),
  ...(SCREENSHOTS === "update" ? ["--update-snapshots=all"] : []),
  ...(ENGINE ?? "").split(",").flatMap((engine) => (engine ? ["--project", engine] : [])),
  ...(SHARD ? ["--shard", SHARD] : []),
]);

if (SCREENSHOTS && process.exitCode === 0) {
  for (const record of allRecords) {
    if (specs.length > 0 && !specs.includes(record.name)) continue;
    const pictures = screenshotsOf(record).map(({ file }) => file);
    if (SCREENSHOTS === "update") markNew(record.name, pictures);
    const waiting = awaiting(record.name).length;
    if (waiting) console.log(`${record.name}: ${waiting} screenshots awaiting design approval`);
    if (waiting && process.env.REQUIRE_DESIGN_APPROVAL === "yes") process.exitCode = 1;
  }
}

/** The whole file name, so that "button" is not also "icon-button". */
function files(): string[] {
  const named = components.length > 0 ? ["records", "themes", ...specs] : specs;
  return named.map((name) => `/${name}\\.spec\\.ts$`);
}

/** The image of this Dockerfile and this Playwright, built the first time it is asked for. */
function image(): string {
  const manifest = createRequire(import.meta.url).resolve("@playwright/test/package.json");
  const { version } = JSON.parse(readFileSync(manifest, "utf8")) as { version: string };
  const dockerfile = readFileSync(new URL("Dockerfile", import.meta.url));
  const made = createHash("sha256").update(dockerfile).digest("hex").slice(0, 12);
  const tag = `inkframe-browsers:${version}-${made}`;
  if (spawnSync("docker", ["image", "inspect", tag], { stdio: "ignore" }).status === 0) return tag;

  const context = fileURLToPath(new URL("support/", import.meta.url));
  const file = fileURLToPath(new URL("Dockerfile", import.meta.url));
  const build = ["build", "--build-arg", `PLAYWRIGHT=${version}`, "--tag", tag, "--file", file];
  if (docker([...build, context]) !== 0) throw new Error("The browsers' image did not build");
  return tag;
}

function docker(args: string[]): number {
  const { status, error } = spawnSync("docker", args, { stdio: "inherit" });
  if (error) throw error;
  return status ?? 1;
}
