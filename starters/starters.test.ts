// What holds for every starter that is here. A starter is complete by itself, so it has
// copies of the made-up data, theme and words of the example app, and they stay the same.
import { globSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vite-plus/test";
import words from "../examples/app/words.json" with { type: "json" };

const here = fileURLToPath(new URL(".", import.meta.url));
const examples = join(here, "..", "examples");
const read = (...path: string[]) => readFileSync(join(...path), "utf8");
const oneLine = (text: string) => text.replace(/\s+/g, " ");
const pages = ["beds", "index", "members", "recover", "sign-in", "welcome"];
const starters = ["html", "react"];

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

// The example app has the same pages, and one more, from the same files.
describe.each([
  ["starter", join(here, "html"), pages],
  ["example app", join(examples, "html"), [...pages, "plan"]],
])("the pages of the HTML %s", (_, folder, names) => {
  const parts = fileURLToPath(new URL("../packages/core/src/components", import.meta.url));
  const scripted = globSync("*/script.ts", { cwd: parts }).map((path) => path.split("/")[0]!);
  /** A control whose script does something only for some, and how the page says so. */
  const only: Record<string, RegExp> = {
    avatar: /class="ink-avatar[^>]*>\s*<img/,
    button: /data-loading-label=/,
    // Choices that nothing is asked of cannot be wrong.
    field: /\s(?:required|type="email"|data-[\w-]+-(?:missing|mismatch|error)=)/,
    checkbox: /data-indeterminate/,
    // The panel of a filter pill is one too, which the pill's own script keeps in its place.
    popover: /class="ink-popover(?! ink-filter-pill-panel)/,
  };
  /** The scripts of InkFrame that a page or a script of the app's own asks for. */
  const asksFor = (source: string) =>
    [...source.matchAll(/inkframe\/components\/([\w-]+)\/script\.js/g)].map(([, name]) => name!);

  test.each(names)("%s loads the script of each control that needs one, and no other", (name) => {
    const page = read(folder, `${name}.html`);
    const classes = new Set(
      [...page.matchAll(/class="([^"]*)"/g)].flatMap(([, value]) => value!.split(/\s+/)),
    );
    const needed = scripted.filter(
      (component) => only[component]?.test(page) ?? classes.has(`ink-${component}`),
    );
    const tags = asksFor(page);
    expect(needed, "what the page loads").toEqual(expect.arrayContaining(tags));

    const loaded = new Set(tags);
    const own = [...page.matchAll(/src="([\w-]+\.js)"/g)].map(([, file]) => file!);
    // An array grows as it is gone through: a script's imports are read after it.
    for (const file of own) {
      const source = read(folder, file);
      for (const component of asksFor(source)) loaded.add(component);
      own.push(...[...source.matchAll(/from "\.\/([\w-]+\.js)"/g)].map(([, next]) => next!));
    }
    expect([...loaded], "what the page needs").toEqual(expect.arrayContaining(needed));
  });

  test.each(names)("%s has the name of theme.json, for who has no scripts", (name) => {
    const theme = JSON.parse(read(examples, "theme/theme.json")) as { name: string };
    const written = [
      ...read(folder, `${name}.html`).matchAll(
        /class="ink-app-name"[^>]*>\s*<span class="ink-app-name-logo"><\/span>([^<]*)</g,
      ),
    ].map(([, text]) => text!.trim());
    expect(written.length).toBeGreaterThan(0);
    expect(new Set(written)).toEqual(new Set([theme.name]));
  });

  // Left out, it would stay in English in every language, without an error.
  test.each(names)("%s has a translation of each of its texts", (name) => {
    const page = read(folder, `${name}.html`)
      .replace(/<!--.*?-->|<script.*?<\/script>|<bdi.*?<\/bdi>|<option.*?<\/option>/gs, " ")
      .replace(/(<span class="ink-app-name-logo"><\/span>)[^<]*/g, "$1");
    const texts = [...page.matchAll(/>([^<>]+)(?=<)/g)].map(([, text]) => text!);
    const spoken =
      /\s(?:aria-label|data-loading-label|data-value-missing|data-type-mismatch|data-custom-error)="([^"]*)"/g;
    const attributes = [...page.matchAll(spoken)].map(([, text]) => text!);
    for (const text of [...texts, ...attributes].map((each) => oneLine(each).trim())) {
      if (text) expect(words).toHaveProperty([text]);
    }
  });
});

describe("the HTML starter's pages", () => {
  const folder = join(here, "html");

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
