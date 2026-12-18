import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, onTestFinished, test } from "vite-plus/test";

const cli = fileURLToPath(new URL("theme-cli.ts", import.meta.url));

function make(theme: string, ...args: string[]) {
  const folder = mkdtempSync(join(tmpdir(), "theme-"));
  onTestFinished(() => rmSync(folder, { recursive: true }));
  writeFileSync(join(folder, "theme.json"), theme);
  const { status, stdout, stderr } = spawnSync("node", [cli, "theme.json", ...args], {
    cwd: folder,
    encoding: "utf8",
  });
  return { status, stdout, stderr, file: (name: string) => join(folder, name) };
}

test("the styles are written beside the theme, or where they are asked for", () => {
  const theme = JSON.stringify({ name: "Tansy Lane", accent: "#0f766e" });
  const beside = make(theme);
  const elsewhere = make(theme, "app.css");

  expect([beside.status, beside.stderr]).toEqual([0, ""]);
  expect(readFileSync(beside.file("theme.css"), "utf8")).toContain("--ink-color-primary: #0f766e;");
  expect(existsSync(elsewhere.file("app.css"))).toBe(true);
  expect(existsSync(elsewhere.file("theme.css"))).toBe(false);
});

test("an unsafe palette writes nothing, and reports each pair, its ratio and its target", () => {
  const { status, stderr, file } = make(JSON.stringify({ name: "x", accent: "#facc15" }));

  expect(status).toBe(1);
  expect(stderr).toContain("light: primary on card has 1.53:1, needs 3:1");
  expect(existsSync(file("theme.css"))).toBe(false);
});

// 4.498:1, worked out apart from this code. It must not read as if it were enough.
test("a ratio that just fails is not rounded up to its target", () => {
  const { stderr } = make(JSON.stringify({ name: "x", accent: "#717783" }));

  expect(stderr).toContain("primary-foreground on primary has 4.49:1, needs 4.5:1");
});

test.each([
  [`{ "name": "x", "accent": "teal" }`, /theme\.json: accent: .*#rrggbb/],
  [`{ "name": `, /theme\.json: .*JSON/],
])("a file that holds no theme is refused: %s", (theme, message) => {
  const { status, stderr, file } = make(theme);

  expect(status).toBe(1);
  expect(stderr).toMatch(message);
  expect(stderr).not.toContain("    at ");
  expect(existsSync(file("theme.css"))).toBe(false);
});
