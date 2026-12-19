import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { symlinkSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { packTar } from "modern-tar";
import { expect, onTestFinished, test } from "vite-plus/test";
import { archives } from "./version-checks.ts";
import { archiveSite } from "./release.ts";

function folder() {
  const root = mkdtempSync(join(tmpdir(), "rehearsal-"));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  return root;
}
async function catalogue(root: string, version: string, describes = version) {
  const release = join(root, version);
  mkdirSync(release, { recursive: true });
  const entries = Object.entries({
    "index.html": version,
    "catalogue.json": JSON.stringify({ format: 1, inkframe: describes }),
  }).map(([file, text]) => ({
    header: { name: "catalogue/" + file, size: text.length },
    body: Buffer.from(text),
  }));
  writeFileSync(join(release, archives(version).catalogue), gzipSync(await packTar(entries)));
}

test("the deployment keeps the tested bytes of both catalogues", async () => {
  const root = folder();
  await catalogue(root, "1.0.0");
  await catalogue(root, "1.1.0");
  const site = folder();
  await archiveSite(root, site);
  for (const version of ["1.0.0", "1.1.0"])
    expect(readFileSync(join(site, version, "index.html"), "utf8")).toBe(version);
});

test("an archive under the wrong version stops the site", async () => {
  const root = folder();
  await catalogue(root, "1.0.0", "1.1.0");
  await expect(archiveSite(root, folder())).rejects.toThrow("Describes 1.1.0");
});

// Only these executables are on PATH. No inherited credentials or network clients.
function rehearsal() {
  const root = folder();
  const run = (step: string, env: Record<string, string> = {}) =>
    spawnSync("/bin/bash", [fileURLToPath(new URL("release.sh", import.meta.url)), step], {
      cwd: root,
      encoding: "utf8",
      env: { PATH: root, GITHUB_REF_NAME: "v1.1.0", ...env },
    });
  return { root, run };
}

test.each(["repository", "npm", "catalogue"])(
  "only the approved tag passes the %s gate",
  (gate) => {
    const { run } = rehearsal();
    expect(run("approve", { GATE: gate, APPROVED_TAG: "v1.1.0" }).status).toBe(0);
    expect(run("approve", { GATE: gate, APPROVED_TAG: "v1.0.0" }).status).not.toBe(0);
    expect(run("approve", { GATE: gate }).status).not.toBe(0);
  },
);

test("failed checks and mismatched tags stop before an artifact is assembled", () => {
  const { run, root } = rehearsal();
  writeFileSync(join(root, "make"), '#!/bin/bash\necho "$*" >> attempts\nexit 1\n', {
    mode: 0o755,
  });
  expect(run("build", { VERSION: "1.0.0" }).status).not.toBe(0);
  expect(run("build", { VERSION: "1.1.0" }).status).not.toBe(0);
  expect(readFileSync(join(root, "attempts"), "utf8")).toBe("release-candidate\n");
});

test("npm, GitHub and Workers receive only the tested files", async () => {
  const { root, run } = rehearsal();
  const release = join(root, "release");
  mkdirSync(release);
  for (const name of [...Object.values(archives("1.1.0")), "RELEASE-NOTES.md"])
    writeFileSync(join(release, name), name);
  const versions = folder();
  await catalogue(versions, "1.1.0");
  await archiveSite(versions, join(root, "site"));
  for (const tool of ["gh", "npm", "npx"]) {
    mkdirSync(join(root, tool + "-out"));
    writeFileSync(
      join(root, tool),
      `#!/bin/bash
set -eu
case ${tool} in
npm) [[ $1 == publish ]] && /bin/cp "$2" npm-out/ ;;
gh) [[ $1 == release && $2 == create && $3 == v1.1.0 ]] || exit 1
for arg in "$@"; do if [[ -f $arg ]]; then /bin/cp "$arg" gh-out/; fi; done ;;
npx) [[ "$*" == *"deploy"* ]] && /bin/cp -R site npx-out/ ;;
esac
`,
      { mode: 0o755 },
    );
  }
  for (const step of ["npm", "github", "catalogue"])
    expect(
      run(step, {
        GH_REPO: "example/example",
        GH_TOKEN: "fake",
        CLOUDFLARE_API_TOKEN: "fake",
        CLOUDFLARE_ACCOUNT_ID: "fake",
      }).status,
      step,
    ).toBe(0);
  for (const name of [...Object.values(archives("1.1.0")), "RELEASE-NOTES.md"]) {
    expect(readFileSync(join(root, "gh-out", name), "utf8")).toBe(name);
    if (name.endsWith(".tgz")) expect(readFileSync(join(root, "npm-out", name), "utf8")).toBe(name);
  }
  expect(readFileSync(join(root, "npx-out/site/1.1.0/index.html"), "utf8")).toBe("1.1.0");
});

test("tampering with an approved bundle fails verification", () => {
  const { root, run } = rehearsal();
  symlinkSync(process.execPath, join(root, "node"));
  writeFileSync(join(root, "candidate.tar"), "abc");
  const env = { DIGEST: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad" };
  expect(run("verify", env).status).toBe(0);
  writeFileSync(join(root, "candidate.tar"), "abcd");
  expect(run("verify", env).status).not.toBe(0);
});

test("the release gate refuses unapproved screenshots", () => {
  const { run, root } = rehearsal();
  writeFileSync(
    join(root, "make"),
    "#!/bin/bash\n[[ $REQUIRE_DESIGN_APPROVAL == yes ]] || exit 0\nexit 1\n",
    { mode: 0o755 },
  );
  expect(run("build", { VERSION: "1.1.0" }).status).not.toBe(0);
});

test("a partial npm failure stops delivery immediately", () => {
  const { root, run } = rehearsal();
  writeFileSync(join(root, "npm"), '#!/bin/bash\necho "$2" >> attempts\nexit 1\n', { mode: 0o755 });
  expect(run("npm").status).not.toBe(0);
  expect(readFileSync(join(root, "attempts"), "utf8")).toBe("release/ezolu-inkframe-1.1.0.tgz\n");
});
