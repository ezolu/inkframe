import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, onTestFinished, test } from "vite-plus/test";

const script = fileURLToPath(new URL("./check-repo.ts", import.meta.url));
const linuxHome = ["", "home", "mara", "work"].join("/");

function repoWith(files: Record<string, string>): string {
  const folder = mkdtempSync(join(tmpdir(), "check-repo-"));
  onTestFinished(() => rmSync(folder, { recursive: true }));
  execFileSync("git", ["init", "--quiet"], { cwd: folder });
  for (const [path, text] of Object.entries(files)) writeFileSync(join(folder, path), text);
  return folder;
}

function run(folder: string) {
  const { status, stderr } = spawnSync(process.execPath, [script], {
    cwd: folder,
    encoding: "utf8",
  });
  return { status, stderr };
}

test("fails and names each problem, in files not committed yet too", () => {
  const folder = repoWith({ "notes.md": `Open ${linuxHome}/app\n` });

  expect(run(folder)).toEqual({
    status: 1,
    stderr: `notes.md:1: Path on one computer: ${linuxHome}/app\n`,
  });
});

test("passes a repo whose only problems are in ignored files", () => {
  const folder = repoWith({ ".gitignore": "local.md\n", "local.md": linuxHome });

  expect(run(folder)).toEqual({ status: 0, stderr: "" });
});
