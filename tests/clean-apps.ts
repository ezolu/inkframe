// Packs the packages as a release would, installs them into copies of the
// example apps outside this repo, builds those and leaves the result in
// dist/site for the browser checks. Nothing of this repo is in reach of a copy,
// so a dependency that was not declared fails here.
import { execFile } from "node:child_process";
import {
  cpSync,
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
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { componentsWith } from "../scripts/component-folders.ts";

const repo = fileURLToPath(new URL("../", import.meta.url));
const packages = { "@ezolu/inkframe": "core", "@ezolu/inkframe-react": "react" };
const work = mkdtempSync(join(tmpdir(), "inkframe-clean-"));

try {
  const [core, react, examples] = await Promise.all([
    pack("packages/core"),
    pack("packages/react"),
    pack("examples"),
  ]);
  await unpack(examples, join(work, "examples"));
  const site = join(work, "site");
  await Promise.all([
    htmlApp(join(work, "examples"), core, join(site, "html")),
    reactApp(join(work, "examples"), { core, react }, join(site, "react")),
  ]);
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

async function pack(folder: string): Promise<string> {
  const to = join(work, "packed");
  const output = await run(
    "pnpm",
    ["pack", "--json", "--pack-destination", to],
    join(repo, folder),
  );
  return join(to, basename((JSON.parse(output) as { filename: string }).filename));
}

async function unpack(archive: string, to: string): Promise<void> {
  mkdirSync(to, { recursive: true });
  await run("tar", ["-xzf", archive, "--strip-components=1", "-C", to], work);
}

/** The example as it is, beside the package's dist/ folder. No Node.js tool touches it. */
async function htmlApp(examples: string, core: string, to: string): Promise<void> {
  const unpacked = join(work, "core");
  await unpack(core, unpacked);
  cpSync(join(examples, "html"), to, { recursive: true });
  cpSync(join(unpacked, "dist"), join(to, "inkframe"), { recursive: true });

  const components = new URL("../examples/components/", import.meta.url);
  const scripted = componentsWith("script.js", pathToFileURL(join(unpacked, "dist/components/")));
  mkdirSync(join(to, "components"));
  for (const name of componentsWith("example.html", components)) {
    const example = readFileSync(join(examples, "components", name, "example.html"), "utf8");
    writeFileSync(
      join(to, "components", `${name}.html`),
      htmlPage(name, example, scripted.includes(name)),
    );
  }
}

function htmlPage(name: string, example: string, scripted: boolean): string {
  const script = `<script type="module" src="../inkframe/components/${name}/script.js"></script>`;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>${name}</title>
    <script src="../inkframe/appearance-head.js"></script>
    <link rel="stylesheet" href="../inkframe/inkframe.css" />
    <link rel="stylesheet" href="../inkframe/base.css" />
    <link rel="stylesheet" href="../app.css" />
${scripted ? `    ${script}\n` : ""}  </head>
  <body>
${example}  </body>
</html>
`;
}

async function reactApp(
  examples: string,
  archives: { core: string; react: string },
  to: string,
): Promise<void> {
  const manifestFile = join(examples, "package.json");
  const manifest = JSON.parse(readFileSync(manifestFile, "utf8")) as {
    dependencies: Record<string, string>;
  };
  for (const [name, folder] of Object.entries(packages)) {
    const archive = archives[folder as keyof typeof archives];
    manifest.dependencies[name] = `file:../packed/${basename(archive)}`;
  }
  writeFileSync(manifestFile, JSON.stringify(manifest, null, 2));

  await run("pnpm", ["install", "--prefer-offline", "--strict-peer-dependencies"], examples);
  await Promise.all([
    run("pnpm", ["run", "check"], examples),
    run("pnpm", ["run", "build"], examples),
  ]);
  cpSync(join(examples, "dist/react"), to, { recursive: true });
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
