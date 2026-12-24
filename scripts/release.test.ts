import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  existsSync,
  symlinkSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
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

test.each([
  ["v1.1.0-rc.1", "false"],
  ["v0.2.0", "false"],
  ["v1.1.0", "true"],
])("public tag %s selects exactly one full suite", (tag, stable) => {
  const { run } = rehearsal();
  expect(run("classify", { GITHUB_REF_NAME: tag }).stdout.trim()).toBe("stable=" + stable);
});

test("a protected retry completes only missing deliveries of the same tested candidate", async () => {
  const { root, run } = rehearsal();
  const path = (name: string) => join(root, name);
  const read = (name: string) => readFileSync(path(name));
  const tool = (name: string, script: string) =>
    writeFileSync(path(name), "#!/bin/bash\nset -eu\n" + script, { mode: 0o755 });
  symlinkSync(process.execPath, path("node"));
  for (const cmd of ["tar", "cp", "mkdir", "cmp"])
    symlinkSync(existsSync("/bin/" + cmd) ? "/bin/" + cmd : "/usr/bin/" + cmd, path(cmd));
  symlinkSync(fileURLToPath(new URL(".", import.meta.url)), path("scripts"));
  await catalogue(path("tested"), "1.1.0");
  const files = archives("1.1.0");
  const all = [...Object.values(files), "RELEASE-NOTES.md"];
  for (const file of all)
    if (file !== files.catalogue) writeFileSync(path("tested/1.1.0/" + file), file);
  tool(
    "make",
    `[[ $* == release-candidate && $REQUIRE_DESIGN_APPROVAL == yes ]]
 mkdir dist
 cp -R tested dist/releases`,
  );
  mkdirSync(path("registry"));
  tool(
    "curl",
    `url=\${!#}; file=registry/ezolu-\${url##*/}
 if [[ -f "$file" ]]; then cp "$file" "$3"; echo 200; else echo 404; fi`,
  );
  tool(
    "npm",
    // The real npm takes release/x.tgz for the GitHub repository x.tgz of the user release.
    `[[ $1 == publish && $2 == ./* ]]
 echo "$2" >> attempts
 [[ $2 != *react* || -z \${FAIL:-} ]] || exit 1
 cp "$2" registry/`,
  );
  tool(
    "gh",
    `case "$1 $2" in
 "api --paginate")
   if [[ -f draft.json ]]; then /bin/cat draft.json; fi ;;
 "release create")
   mkdir github
   echo '{"draft":true,"body":"RELEASE-NOTES.md","assets":[]}' > draft.json ;;
 "release upload")
   for file in "\${@:4}"; do
     [[ ! -e github/\${file##*/} ]]
     cp "$file" github/
     node -e '
       const fs = require("node:fs");
       const draft = require("./draft.json");
       const name = process.argv[1];
       const hash = require("node:crypto").createHash("sha256").update(fs.readFileSync("github/"+name));
       draft.assets.push({name,digest:"sha256:"+hash.digest("hex")});
       fs.writeFileSync("draft.json", JSON.stringify(draft));
     ' "\${file##*/}"
     if [[ -n \${FAIL:-} ]]; then exit 1; fi
   done ;;
 "release edit")
   [[ ! -e published ]]
   node -e 'const d=require("./draft.json"); d.draft=false; require("node:fs").writeFileSync("draft.json",JSON.stringify(d))'
   echo published > published ;;
 *) exit 1 ;;
 esac`,
  );
  tool(
    "npx",
    `[[ $* == *deploy* && -z \${FAIL:-} ]] || exit 1
 cp -R site deployed`,
  );
  const pass = (step: string, env: Record<string, string> = {}) => {
    const result = run(step, env);
    expect(result.status, step + result.stderr).toBe(0);
  };
  pass("build", { VERSION: "1.1.0" });
  pass("assemble", { GITHUB_OUTPUT: "outputs" });
  const DIGEST = read("outputs").toString().trim().slice("digest=".length);
  for (const GATE of ["repository", "npm", "catalogue"])
    pass("approve", { GATE, APPROVED_TAG: "v1.1.0" });
  pass("verify", { DIGEST });
  expect(spawnSync("tar", ["-xf", "candidate.tar"], { cwd: root }).status).toBe(0);
  expect(run("npm", { FAIL: "yes" }).status).not.toBe(0);
  expect(read("registry/" + files.core)).toEqual(read("tested/1.1.0/" + files.core));
  expect(existsSync(path("registry/" + files.react))).toBe(false);
  writeFileSync(path("registry/" + files.core), "foreign");
  expect(run("npm").status).not.toBe(0);
  writeFileSync(path("registry/" + files.core), read("release/" + files.core));
  pass("npm");
  expect(read("attempts").toString().trim().split("\n")).toEqual(
    [files.core, files.react, files.react].map((file) => "./release/" + file),
  );
  expect(read("registry/" + files.react)).toEqual(read("tested/1.1.0/" + files.react));
  expect(run("github", { FAIL: "yes" }).status).not.toBe(0);
  expect(existsSync(path("published"))).toBe(false);
  const saved = read("draft.json");
  writeFileSync(path("draft.json"), saved.toString().replace("sha256:", "wrong:"));
  expect(run("github").status).not.toBe(0);
  writeFileSync(path("draft.json"), saved);
  pass("github");
  expect(existsSync(path("published"))).toBe(true);
  pass("github");
  for (const file of all) expect(read("github/" + file)).toEqual(read("tested/1.1.0/" + file));
  const env = { CLOUDFLARE_ACCOUNT_ID: "fake", CLOUDFLARE_API_TOKEN: "fake" };
  expect(run("catalogue", { ...env, FAIL: "yes" }).status).not.toBe(0);
  expect(existsSync(path("deployed"))).toBe(false);
  pass("catalogue", env);
  expect(read("deployed/1.1.0/index.html").toString()).toBe("1.1.0");
});

test("only protected jobs downstream of all approvals can deliver", () => {
  const workflow = (name: string) =>
    readFileSync(new URL("../.github/workflows/" + name + ".yml", import.meta.url), "utf8");
  for (const name of ["ci", "nightly", "release"]) {
    const source = workflow(name);
    expect(source).toContain("permissions:\n  contents: read");
    if (name !== "release") expect(source).not.toMatch(/: write|secrets\.|write-all/);
  }
  const release = workflow("release");
  const jobs = new Map(
    Array.from(release.matchAll(/^  (\w+):\n((?:    .*\n|\n)*)/gm), ([, name, body]) => [
      name!,
      body!,
    ]),
  );
  expect(jobs.get("development")).toContain("needs.classify.outputs.stable == 'false'");
  expect(jobs.get("development")).toContain("make check");
  expect(jobs.get("development")).toContain("make e2e screenshots BUILT=1");
  expect(jobs.get("candidate")).toContain("needs.classify.outputs.stable == 'true'");
  expect(jobs.get("candidate")).toContain("github.ref_protected && github.event.created");
  expect(jobs.get("approval")).toContain("needs: candidate");
  expect(jobs.get("approval")).toContain("gate: [repository, npm, catalogue]");
  expect(jobs.get("approval")).toContain("environment: ${{ matrix.gate }}");
  expect(release.match(/: write/g)).toHaveLength(2);
  expect(jobs.get("npm")).toContain("id-token: write");
  expect(jobs.get("github")).toContain("contents: write");
  for (const [job, gate, previous] of [
    ["npm", "npm", "approval"],
    ["github", "repository", "npm"],
    ["catalogue", "catalogue", "github"],
  ] as const) {
    const body = jobs.get(job)!;
    expect(body).toContain(`needs: [candidate, ${previous}]`);
    expect(body).toContain("environment: " + gate);
    expect(body).not.toContain("always()");
    expect(body).toMatch(/- [*&]verify[\s\S]+release\.sh" /);
  }
});
