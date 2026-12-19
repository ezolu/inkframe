// Rehearse a migration on throwaway copies. Nothing in the browser fixtures changes.
import assert from "node:assert/strict";
import {
  appendFileSync,
  globSync,
  readFileSync,
  writeFileSync,
  rmSync,
  copyFileSync,
  mkdirSync,
} from "node:fs";
import { join } from "node:path";
import { sampleDeprecations, sampleNotice } from "./sample-releases.ts";
import { deprecationNotes } from "../scripts/release-notes.ts";
import { archives } from "../scripts/version-checks.ts";

type Run = (command: string, args: string[], cwd: string) => Promise<string>;
type Unpack = (archive: string, to: string) => Promise<void>;
const before = sampleNotice.since;
const after = "2.0.0";
const packages = ["@ezolu/inkframe", "@ezolu/inkframe-react"];
const read = (path: string) => readFileSync(path, "utf8");

export async function rehearseUpgrade(work: string, version: string, run: Run, unpack: Unpack) {
  const files = archives(version);
  const html = join(work, "edited-html");
  const react = join(work, "edited-react");
  await unpack(join(work, "version", files.starterHtml), html);
  await unpack(join(work, "version", files.starterReact), react);
  await sampleRelease(work, before, files, run, unpack);
  await sampleRelease(work, after, files, run, unpack);
  const addon = join(work, "reports");
  mkdirSync(addon);
  copyFileSync(new URL("clean-app.lock.yaml", import.meta.url), join(react, "pnpm-lock.yaml"));
  writeFileSync(
    join(addon, "package.json"),
    JSON.stringify({
      name: "reports",
      version: "1.0.0",
      type: "module",
      peerDependencies: Object.fromEntries(packages.map((name) => [name, "*"])),
    }),
  );
  writeFileSync(
    join(addon, "index.js"),
    `
    import core from "@ezolu/inkframe/catalogue.json" with {type:"json"};
    import react from "@ezolu/inkframe-react/catalogue.json" with {type:"json"};
    console.log(core.inkframe,react.inkframe);
  `,
  );
  const consumer = join(react, "src", "migration.ts");
  writeFileSync(consumer, 'export { Action } from "@ezolu/inkframe-react";\n');
  const check = () => run("pnpm", ["run", "check"], react);
  const other = join(work, "non-adopter");
  mkdirSync(other);
  const untouched = '{"name":"other","dependencies":{}}';
  writeFileSync(join(other, "package.json"), untouched);
  const take = async (release: string) => {
    rmSync(join(html, "inkframe"), { recursive: true });
    await unpack(join(work, release, "html.tar.gz"), join(html, "inkframe"));
    assert.equal(read(join(html, "inkframe/VERSION")).trim(), release);
    for (const app of [react, other]) await install(app, release, run);
    assert.deepEqual(globSync("**/*", { cwd: other }), ["package.json"]);
    assert.equal(read(join(other, "package.json")), untouched);
    const dist = join(react, "node_modules/@ezolu/inkframe-react/dist");
    const data = JSON.parse(
      read(join(dist, "catalogue.json")),
    ) as import("../scripts/catalogue-metadata.ts").CatalogueMetadata;
    const notes = deprecationNotes(data.components, (name) =>
      globSync(`components/${name}/**/*.d.ts`, { cwd: dist })
        .map((path) => read(join(dist, path)))
        .join("\n"),
    );
    if (release === before)
      assert.match(notes, /^- button: Action \(since 1\.1\.0\)\. Use Button\.$/m);
    else assert.doesNotMatch(notes, /^- button: Action /m);
    const inherited = await run("node", ["--input-type=module", "-e", 'import "reports"'], react);
    assert.equal(inherited.trim(), release + " " + release);
  };
  await take(before);
  await check();
  const edits = [...edit(html, "*.html"), ...edit(react, "src/*.tsx")];
  await take(after);
  await assert.rejects(check, /has no exported member 'Action'/);
  writeFileSync(consumer, 'export { Button as Action } from "@ezolu/inkframe-react";\n');
  await check();
  await run("pnpm", ["run", "build"], react);
  await run("node", ["inkframe/theme-cli.js", "theme/theme.json"], html);
  for (const [file, content] of edits) assert.equal(read(file), content, file);
}

function edit(app: string, pattern: string) {
  const screens = globSync(pattern, { cwd: app });
  assert.ok(screens.length >= 6);
  return [...screens, "app/words.json"].map((file) => {
    const path = join(app, file);
    const source = read(path);
    const edited = file.endsWith(".json")
      ? source.replace("تسجيل الدخول", "دخول").replace("سائن ان کریں", "داخل ہوں")
      : source + (file.endsWith(".html") ? "\n<!-- My garden -->\n" : "\n// My garden\n");
    assert.notEqual(edited, source);
    writeFileSync(path, edited);
    return [path, edited] as const;
  });
}

async function sampleRelease(
  work: string,
  release: string,
  files: ReturnType<typeof archives>,
  run: Run,
  unpack: Unpack,
) {
  const folder = join(work, release);
  for (const part of ["core", "react", "html"] as const) {
    const root = join(folder, part === "html" ? "inkframe" : "package");
    await unpack(join(work, "version", files[part]), root);
    const dist = part === "html" ? root : join(root, "dist");
    const catalogue = join(dist, "catalogue.json");
    const data = JSON.parse(
      read(catalogue),
    ) as import("../scripts/catalogue-metadata.ts").CatalogueMetadata;
    data.inkframe = release;
    if (release === before) {
      const button = data.components.find(({ name }) => name === "button")!;
      button.deprecations = sampleDeprecations(button);
    }
    writeFileSync(catalogue, JSON.stringify(data));
    if (part === "html") {
      writeFileSync(join(root, "VERSION"), release + "\n");
    } else {
      const manifest = join(root, "package.json");
      const pkg = JSON.parse(read(manifest)) as {
        version: string;
        peerDependencies: Record<string, string>;
      };
      pkg.version = release;
      if (part === "react") {
        pkg.peerDependencies["@ezolu/inkframe"] = release;
        if (release === before) {
          appendFileSync(
            join(dist, "components/button/index.d.ts"),
            "\n/** @deprecated Use Button. */\nexport declare const Action: typeof Button;\n",
          );
          appendFileSync(
            join(dist, "components/button/index.js"),
            "\nexport const Action = Button;\n",
          );
        }
      }
      writeFileSync(manifest, JSON.stringify(pkg));
    }
    await run("tar", ["-czf", part + ".tar.gz", part === "html" ? "inkframe" : "package"], folder);
    rmSync(root, { recursive: true });
  }
}

async function install(app: string, release: string, run: Run) {
  const file = join(app, "package.json");
  const pkg = JSON.parse(read(file)) as { dependencies: Record<string, string> };
  if (!packages.every((name) => Object.hasOwn(pkg.dependencies, name))) return;
  pkg.dependencies.reports = "file:../reports";
  for (const name of packages) pkg.dependencies[name] = release;
  writeFileSync(file, JSON.stringify(pkg));
  // Resolve each exact pin to its sample archive without using a registry.
  writeFileSync(
    join(app, "pnpm-workspace.yaml"),
    `overrides:
  '@ezolu/inkframe@${release}': file:../${release}/core.tar.gz
  '@ezolu/inkframe-react@${release}': file:../${release}/react.tar.gz
`,
  );
  // pnpm's supply-chain checks can need registry metadata even for locked
  // packages. Resolve the local overrides first, then freeze the install.
  const lock = join(app, "pnpm-lock.yaml");
  const expected = registryPackages(read(lock));
  await run(
    "pnpm",
    ["install", "--lockfile-only", "--prefer-offline", "--no-frozen-lockfile"],
    app,
  );
  assert.deepEqual(registryPackages(read(lock)), expected, "Only local packages may change");
  await run("pnpm", ["install", "--prefer-offline", "--frozen-lockfile"], app);
}

/** Compare the clean app's package versions and integrity hashes, excluding local files. */
function registryPackages(lock: string) {
  const entries = lock.match(/^  .+:\n    resolution: .+$/gm);
  assert.ok(entries?.length, "Missing package resolutions in the clean app lockfile");
  return entries.filter((entry) => !entry.includes("@file:"));
}
