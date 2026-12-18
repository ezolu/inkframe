import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { contrastProblems, themeProblems } from "@ezolu/inkframe/theme";
import { tokens } from "@ezolu/inkframe/tokens";
import { expect, test } from "vite-plus/test";
import {
  type Draft,
  draftOf,
  exported,
  previewed,
  saferAccents,
  themeOf,
  unclear,
} from "./theme-builder.ts";

const logo = "data:image/svg+xml;base64,PHN2Zy8+";
const darkLogo = "data:image/svg+xml;base64,PHN2ZyBpZD0iZCIvPg==";

const draft: Draft = {
  name: "Quince Row",
  accent: "#4f46e5",
  logo: { light: logo, dark: darkLogo },
  fonts: { heading: "Bricolage Grotesque", body: "system" },
};

test("what the designer chose is a theme that InkFrame accepts", () => {
  const theme = themeOf(draft);
  expect(theme).toEqual({
    name: "Quince Row",
    accent: "#4f46e5",
    logo: { light: logo, dark: darkLogo },
    fonts: { heading: "Bricolage Grotesque", body: "system" },
  });
  expect(themeProblems(theme)).toEqual([]);
});

test("what is left as InkFrame has it is not in the theme", () => {
  expect(themeOf({ name: " Quince Row ", accent: "", logo: {}, fonts: { code: "" } })).toEqual({
    name: "Quince Row",
  });
});

test("one logo serves both appearances", () => {
  expect(themeOf({ ...draft, logo: { light: logo } }).logo).toBe(logo);
});

test("a logo for a dark ground alone asks for one for a light ground", () => {
  const theme = themeOf({ ...draft, logo: { light: "", dark: darkLogo } });
  expect(themeProblems(theme)).toEqual([
    { at: "logo.light", message: "Needs the address of an image file" },
  ]);
});

test("a theme loaded and not changed is exported as it was", () => {
  const themes = [
    { name: "Tansy Lane", logo: "logo.svg", accent: "#0f766e" },
    { name: "Tansy Lane", logo: { light: "logo.svg", dark: "logo.svg" }, accent: "#0f766e" },
    {
      name: "Tansy Lane",
      accent: { light: "#4f46e5", dark: "#929eff" },
      fonts: { code: "system" },
    },
  ];
  for (const theme of themes) {
    const text = exported(theme)["theme.json"];
    const loaded = draftOf(text);
    if (!("draft" in loaded)) throw new Error(loaded.problems.join());
    expect(exported(themeOf(loaded.draft))["theme.json"]).toBe(text);
  }
});

test("a dark accent of its own makes a pair", () => {
  expect(themeOf({ ...draft, darkAccent: "#929eff" }).accent).toEqual({
    light: "#4f46e5",
    dark: "#929eff",
  });
});

test("an app's theme.json can be loaded to change it", () => {
  const theme = { ...themeOf(draft), accent: { light: "#4f46e5", dark: "#929eff" } };
  expect(draftOf(JSON.stringify(theme))).toEqual({
    draft: { ...draft, darkAccent: "#929eff" },
  });
  expect(draftOf('{ "name": "Tansy Lane", "logo": "logo.svg" }')).toEqual({
    draft: {
      name: "Tansy Lane",
      accent: "",
      logo: { light: "logo.svg" },
      fonts: {},
    },
  });
});

test("a file that is not a theme says what is wrong with it", () => {
  expect(draftOf("{ name: 1")).toEqual({ problems: [expect.stringMatching(/^Not JSON/)] });
  expect(draftOf('{ "accent": "teal", "colour": 1 }')).toEqual({
    problems: [
      "colour: Not one of name, logo, accent, fonts",
      "name: Needs the app's name",
      "accent: Needs a colour written as #rrggbb",
    ],
  });
});

test("the exported files are what InkFrame's own command makes of the theme", async () => {
  const files = exported(themeOf(draft));
  const folder = mkdtempSync(join(tmpdir(), "inkframe-theme-"));
  writeFileSync(join(folder, "theme.json"), files["theme.json"]);
  const cli = new URL("../../../packages/core/src/theme-cli.ts", import.meta.url);
  await promisify(execFile)("node", [cli.pathname, join(folder, "theme.json")]);
  expect(files["theme.css"]).toBe(readFileSync(join(folder, "theme.css"), "utf8"));
  expect(JSON.parse(files["theme.json"])).toEqual(themeOf(draft));
});

test("each pair of colours without enough contrast is named, with its ratio and its target", () => {
  expect(unclear(themeOf({ ...draft, accent: "#facc15" }))).toContainEqual(
    "Light: primary on background has 1.46:1, needs 3:1",
  );
  expect(unclear(themeOf(draft))).toEqual([]);
});

test("an unclear accent has the nearest clear one offered for it", () => {
  for (const accent of ["#facc15", "#38bdf8", "#ffffff"]) {
    const safer = saferAccents(themeOf({ ...draft, accent }));
    expect(contrastProblems(themeOf({ ...draft, ...safer })), accent).toEqual([]);
    // No darker than it has to be: on the ground it is least clear on, muted, it
    // hardly has more than the 3:1 it needs.
    expect(contrast(safer.accent, tokens["color-muted"].light), accent).toBeLessThan(3.1);
  }
  const tooDark = saferAccents(themeOf({ ...draft, darkAccent: "#4f46e5" }));
  expect(tooDark.accent).toBe("#4f46e5");
  expect(contrastProblems(themeOf({ ...draft, ...tooDark }))).toEqual([]);
  expect(saferAccents(themeOf(draft))).toEqual({ accent: "#4f46e5", darkAccent: "" });
});

/** WCAG's contrast of two colours written as #rrggbb. */
function contrast(one: string, other: string): number {
  const luminance = (colour: string) => {
    const [r, g, b] = [1, 3, 5].map((at) => {
      const value = Number.parseInt(colour.slice(at, at + 2), 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const [high, low] = [luminance(one), luminance(other)].sort((a, b) => b - a);
  return (high! + 0.05) / (low! + 0.05);
}

test("the preview shows a logo that is in the browser, and leaves out a file of the app", () => {
  expect(previewed(themeOf(draft)).logo).toEqual({ light: logo, dark: darkLogo });
  expect(previewed({ name: "Tansy Lane", logo: { light: "logo.svg", dark: darkLogo } }).logo).toBe(
    darkLogo,
  );
  expect(previewed({ name: "Tansy Lane", logo: "logo.svg" })).toEqual({ name: "Tansy Lane" });
});
