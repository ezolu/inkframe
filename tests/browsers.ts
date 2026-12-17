// Runs the browser checks in this repo's Docker image. "node browsers.ts button"
// runs components/button.spec.ts, or the journey of that name. The Makefile
// lists the environment variables. The container has no network, so it takes no
// port of the computer, and nothing can be fetched from a third party.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("../", import.meta.url));
const { ENGINE, SHARD, WORKERS = "", CONTAINER } = process.env;
const specs = process.argv.slice(2);

const parts = [basename(repo), ...specs, ENGINE, SHARD].filter(Boolean).join("-");
const container = CONTAINER || `${parts.replace(/[^\w.-]+/g, "-")}-browsers`;
const results = join("test-results", container);
// Docker would make a missing folder as root.
mkdirSync(new URL(`${results}/`, import.meta.url), { recursive: true });

process.exitCode = docker([
  "run",
  ...["--rm", "--init", "--name", container],
  ...["--network", "none", "--ipc", "host"],
  ...["--user", `${process.getuid?.() ?? 1000}:${process.getgid?.() ?? 1000}`],
  ...["--volume", `${repo}:/repo:ro`],
  ...["--volume", `${join(repo, "tests", results)}:/repo/tests/${results}`],
  ...["--env", `RESULTS=${results}/output`, "--env", `WORKERS=${WORKERS}`],
  image(),
  ...["node_modules/.bin/playwright", "test"],
  // The whole file name, so that "button" is not also "icon-button".
  ...specs.map((name) => `/${name}\\.spec\\.ts$`),
  ...(ENGINE ?? "").split(",").flatMap((engine) => (engine ? ["--project", engine] : [])),
  ...(SHARD ? ["--shard", SHARD] : []),
]);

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
