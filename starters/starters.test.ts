// What holds for every starter that is here. A starter is complete by itself, so it has
// copies of the made-up data, theme and words of the example app, and they stay the same.
import { existsSync, globSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vite-plus/test";
import words from "../examples/app/words.json" with { type: "json" };

const here = fileURLToPath(new URL(".", import.meta.url));
const examples = join(here, "..", "examples");
const read = (...path: string[]) => readFileSync(join(...path), "utf8");
const oneLine = (text: string) => text.replace(/\s+/g, " ");
const pages = ["beds", "index", "members", "recover", "sign-in", "welcome"];
const starters = ["html", "react"].filter((name) => existsSync(join(here, name, "theme")));

/** The files that are committed, without what a person who tries it here leaves behind. */
function sources(starter: string): string[] {
  const made = /(?:^|\/)(?:node_modules|dist|inkframe)(?:\/|$)|theme\.css$/;
  return globSync("**/*", { cwd: join(here, starter), withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(join(here, starter).length + 1))
    .filter((path) => !made.test(path));
}

describe.each(starters)("the %s starter", (starter) => {
  const folder = join(here, starter);

  test("has its six pages, and no other", () => {
    const found = sources(starter).filter((path) => path.endsWith(".html"));
    expect(found.map((path) => basename(path, ".html")).toSorted()).toEqual(pages);
  });

  test("has the made-up data and the theme of the example app", () => {
    for (const file of [
      ...["app/account.json", "app/members.json"],
      ...["theme/theme.json", "theme/logo.svg", "theme/logo-dark.svg"],
    ]) {
      expect(read(folder, file), file).toBe(read(examples, file));
    }
  });

  test("has the translations of the example app, of the words that it uses alone", () => {
    const own = JSON.parse(read(folder, "app/words.json")) as Record<string, unknown>;
    const texts = sources(starter).filter((path) => /\.(?:html|[jt]sx?)$/.test(path));
    const source = oneLine(texts.map((path) => read(folder, path)).join(" "));
    for (const [text, translations] of Object.entries(own)) {
      expect(translations, text).toEqual(words[text as keyof typeof words]);
      expect(source, "a text of the app").toContain(text);
    }
  });

  test("names nothing that is paid for", () => {
    for (const path of sources(starter)) {
      expect(read(folder, path), path).not.toMatch(/\b(?:plans?|billing|invoices?|price)\b/i);
    }
  });

  test("takes nothing from another folder of this repo", () => {
    for (const path of sources(starter)) {
      expect(read(folder, path), path).not.toMatch(/(?:\.\.\/)+(?:examples|tests|starters|html)\//);
    }
  });
});

describe("the HTML starter's pages", () => {
  const folder = join(here, "html");
  const parts = fileURLToPath(new URL("../packages/core/src/components", import.meta.url));
  const scripted = globSync("*/script.ts", { cwd: parts }).map((path) => path.split("/")[0]!);

  test.each(pages)("%s loads the script of each control on it, and no other", (name) => {
    const page = read(folder, `${name}.html`);
    const loaded = [...page.matchAll(/inkframe\/components\/([\w-]+)\/script\.js/g)].map(
      ([, component]) => component!,
    );
    const classes = new Set(
      [...page.matchAll(/class="([^"]*)"/g)].flatMap(([, value]) => value!.split(/\s+/)),
    );
    expect(scripted).toEqual(expect.arrayContaining(loaded));
    for (const component of loaded) expect(classes, component).toContain(`ink-${component}`);
  });

  test("members writes out the members of app/members.json, as a server would", () => {
    const members = JSON.parse(read(folder, "app/members.json")) as Record<string, string>[];
    const rows = [
      ...read(folder, "members.html").matchAll(/<tr data-status="(\w+)">(.*?)<\/tr>/gs),
    ];
    const text = (html: string) => oneLine(html.replace(/<[^>]+>/g, " ")).trim();
    expect(rows.map(([, status, row]) => [status, text(row!).toLowerCase()])).toEqual(
      members.map(({ name, status, paid }) => [status, `${name} ${status} ${paid}`.toLowerCase()]),
    );
  });
});
