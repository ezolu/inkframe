// Installs a version into copies of the example apps outside this repo, builds
// those and leaves the result in dist/site for the browser checks. Nothing of
// this repo is in reach of a copy, so a dependency that was not declared fails
// here. A starter is taken from the version itself, as someone who copies it has it.
// The version is in the folder it is given, as make release-private gives
// it, or is packaged from the packages as they are now.
import { execFile } from "node:child_process";
import {
  cpSync,
  existsSync,
  globSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { packageVersion, pnpmPack, repoVersion } from "../scripts/package-version.ts";
import { archives } from "../scripts/version-checks.ts";
import { checkAddOnStyles } from "./add-on-styles.ts";
import { rehearseUpgrade } from "./upgrade.ts";

const repo = fileURLToPath(new URL("../", import.meta.url));
const work = mkdtempSync(join(tmpdir(), "inkframe-clean-"));
const lockfile = fileURLToPath(new URL("clean-app.lock.yaml", import.meta.url));

try {
  const given = process.argv[2];
  const version = join(work, "version");
  const notes = `# InkFrame ${repoVersion()}\n\nMade to test the packages.\n`;
  const [examples] = await Promise.all([
    pnpmPack(join(repo, "examples"), work),
    given ? cpSync(given, version, { recursive: true }) : packageVersion(notes, version),
  ]);
  await unpack(examples, join(work, "examples"));
  const { core, react, html, starterHtml, starterReact } = archives(repoVersion());
  const site = join(work, "site");
  const packages = { "@ezolu/inkframe": core, "@ezolu/inkframe-react": react };
  await Promise.all([
    htmlApp(join(work, "examples"), join(version, html), join(site, "html")),
    reactApp(join(work, "examples"), packages, "dist/react", join(site, "react")),
    starterHtmlApp(join(version, starterHtml), join(site, "starter-html")),
    starterReactApp(join(version, starterReact), packages, join(site, "starter-react")),
  ]);
  await rehearseUpgrade(work, repoVersion(), run, unpack);
  refuseThirdParties(site);
  replaceSite(site);
  console.log("The packed packages work in clean HTML and React apps: tests/dist/site");
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  rmSync(work, { recursive: true, force: true });
}

async function run(command: string, args: string[], cwd: string): Promise<string> {
  try {
    const { stdout } = await promisify(execFile)(command, args, { cwd, maxBuffer: 2 ** 26 });
    return stdout;
  } catch (error) {
    const { stdout = "", stderr = "" } = error as { stdout?: string; stderr?: string };
    throw new Error(`${command} ${args.join(" ")} failed\n${stdout}${stderr}`);
  }
}

async function unpack(archive: string, to: string): Promise<void> {
  mkdirSync(to, { recursive: true });
  await run("tar", ["-xzf", archive, "--strip-components=1", "-C", to], work);
}

/** The example as it is, with the archive unpacked beside it. Node.js makes its theme, and no more. */
async function htmlApp(examples: string, archive: string, to: string): Promise<void> {
  cpSync(join(examples, "html"), to, { recursive: true });
  cpSync(join(examples, "app"), join(to, "app"), { recursive: true });
  await unpack(archive, join(to, "inkframe"));
  // What the app's maker does once, on any computer that has Node.js.
  cpSync(join(examples, "theme"), join(to, "theme"), { recursive: true });
  await run("node", ["inkframe/theme-cli.js", "theme/theme.json"], to);

  const scripts = globSync("components/*/script.js", { cwd: join(to, "inkframe") });
  for (const file of globSync("components/*/*.html", { cwd: examples })) {
    const example = readFileSync(join(examples, file), "utf8");
    mkdirSync(dirname(join(to, file)), { recursive: true });
    writeFileSync(join(to, file), htmlPage(file, example, scripts));
  }
}

/** The starter as its archive has it. Nothing is run, since it needs neither a build nor Node.js. */
async function starterHtmlApp(archive: string, to: string): Promise<void> {
  await unpack(archive, to);
}

/** The starter as its archive has it, installed and built, and then with an add-on beside it. */
async function starterReactApp(
  archive: string,
  packages: Record<string, string>,
  to: string,
): Promise<void> {
  const app = join(work, "starter-react");
  await unpack(archive, app);
  await reactApp(app, packages, "dist", to);
  await checkAddOnStyles(app, run);
}

/** An example may hold other components too, so its page has every component's script. */
function htmlPage(title: string, example: string, scripts: string[]): string {
  const modules = scripts.map(
    (script) => `    <script type="module" src="../../inkframe/${script}"></script>\n`,
  );
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>${title}</title>
    <script src="../../inkframe/appearance-head.js"></script>
    <link rel="stylesheet" href="../../inkframe/inkframe.css" />
    <link rel="stylesheet" href="../../inkframe/base.css" />
    <link rel="stylesheet" href="../../app.css" />
${modules.join("")}  </head>
  <body>
${example}  </body>
</html>
`;
}

/** Installs the version in an app and builds it. Nothing else in the app is changed. */
async function reactApp(
  app: string,
  packages: Record<string, string>,
  built: string,
  to: string,
): Promise<void> {
  const manifestFile = join(app, "package.json");
  const manifest = JSON.parse(readFileSync(manifestFile, "utf8")) as {
    dependencies: Record<string, string>;
  };
  for (const [name, archive] of Object.entries(packages)) {
    manifest.dependencies[name] = `file:../version/${archive}`;
  }
  writeFileSync(manifestFile, JSON.stringify(manifest, null, 2));

  await install(app);
  await Promise.all([run("pnpm", ["run", "check"], app), run("pnpm", ["run", "build"], app)]);
  cpSync(join(app, built), to, { recursive: true });
}

/**
 * Installs what the lockfile of the clean app names, so that nothing below what its
 * package.json asks for is whatever npm has that day. pnpm keeps to the versions of a
 * lockfile, and reads the two packages again, which differ each time they are packed.
 * If it then needs anything else, the lockfile is out of date, and this fails.
 */
async function install(app: string): Promise<void> {
  const used = join(app, "pnpm-lock.yaml");
  if (existsSync(lockfile)) cpSync(lockfile, used);
  await run(
    "pnpm",
    ["install", "--no-prefer-frozen-lockfile", "--prefer-offline", "--strict-peer-dependencies"],
    app,
  );
  // Without the hashes of the two packages, which no two builds share.
  const needed = readFileSync(used, "utf8").replace(/integrity: \S+, (?=tarball: file:)/g, "");
  if (process.env.CLEAN_APP_LOCK === "update") writeFileSync(lockfile, needed);
  else if (!existsSync(lockfile) || needed !== readFileSync(lockfile, "utf8")) {
    throw new Error(
      "The clean app needs other packages than tests/clean-app.lock.yaml names. " +
        "Run make clean-app-lock, look at what changed, and commit it.",
    );
  }
}

/** A browser check sees every request. This sees what a page it never opened would ask for. */
function refuseThirdParties(site: string): void {
  const elsewhere =
    /(?:@import\s+|url\(\s*|<(?:link|script|img)\b[^>]*\s(?:href|src)=)["']?(?:https?:)?\/\/[^"')\s>]+/i;
  for (const file of globSync("**/*.{html,css}", { cwd: site })) {
    const found = elsewhere.exec(readFileSync(join(site, file), "utf8"));
    if (found) throw new Error(`${file} asks a third party for a file: ${found[0]}`);
  }
}

function replaceSite(made: string): void {
  const site = fileURLToPath(new URL("dist/site", import.meta.url));
  const next = join(dirname(site), basename(work));
  mkdirSync(dirname(site), { recursive: true });
  cpSync(made, next, { recursive: true });
  rmSync(site, { recursive: true, force: true });
  renameSync(next, site);
}
