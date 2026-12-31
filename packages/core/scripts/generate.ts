// Writes inkframe.css, all that an app without Node.js loads, from the tokens
// the fonts and every component's folder. Beside it go the fonts, the tokens' other
// forms and the icons.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { iconSvg, licence, readIcons } from "@ezolu/inkframe-icons";
import { rule } from "../../tokens/src/appearance-css.ts";
import { catalogueMetadata, metadataFile } from "../../../scripts/catalogue-metadata.ts";
import { componentsWith } from "../../../scripts/component-folders.ts";
import { readRecords } from "../../../scripts/component-records.ts";
import { copyFonts, fontsCss } from "./fonts.ts";
import { inkSurfaces, onInk } from "../src/on-ink.ts";
import { componentLayer, inLayer } from "./layers.ts";

const tokens = new URL("../../tokens/generated/", import.meta.url);
const source = new URL("../src/", import.meta.url);
const components = new URL("../src/components/", import.meta.url);
const out = new URL("../src/generated/", import.meta.url);
mkdirSync(out, { recursive: true });

const read = (file: URL) => readFileSync(file, "utf8");
const tokensCss = inLayer(
  "theme",
  `${read(new URL("tokens.css", tokens))}\n${rule(inkSurfaces.join(", "), onInk)}`,
);
const fonts = inLayer("theme", fontsCss());
// The component introductions stay with the standalone sheets. Keep licence notices
// (/*! ... */) in the full bundle as well.
const styles = componentsWith("style.css", components).map((name) =>
  read(new URL(`${name}/style.css`, components)).replace(/^\/\*(?!!).*?\*\/\s*/s, ""),
);
writeFileSync(new URL("tokens.css", out), tokensCss);
writeFileSync(new URL("fonts.css", out), fonts);
copyFonts(new URL("fonts/", out));
// What a layout that is a whole page asks of the page is in its folder, and goes here.
const pages = componentsWith("page.css", components).map((name) =>
  read(new URL(`${name}/page.css`, components)),
);
const base = [read(new URL("base.css", source)), ...pages].join("\n");
writeFileSync(new URL("base.css", out), inLayer("base", base));
writeFileSync(
  new URL("inkframe.css", out),
  [tokensCss, fonts, componentLayer(...styles)].join("\n"),
);
for (const file of ["tailwind.css", "tokens.ts"]) {
  copyFileSync(new URL(file, tokens), new URL(file, out));
}

// What the tokens' own tests use, and the maker of a theme too.
for (const file of ["appearance-css.ts", "contrast.ts", "pairs.ts", "srgb.ts"]) {
  copyFileSync(new URL(`../../tokens/src/${file}`, import.meta.url), new URL(file, out));
}

// Made anew, so that an icon that has gone from Lucide goes from here.
const icons = new URL("icons/", out);
rmSync(icons, { recursive: true, force: true });
mkdirSync(icons);
for (const icon of readIcons()) writeFileSync(new URL(`${icon.name}.svg`, icons), iconSvg(icon));
writeFileSync(new URL("LICENSE", icons), licence);

// The catalogue's metadata, which a tool can read from the release an app installed.
const { tokens: values } = (await import(new URL("tokens.ts", out).href)) as {
  tokens: Parameters<typeof catalogueMetadata>[2];
};
const { version } = JSON.parse(read(new URL("../package.json", import.meta.url))) as {
  version: string;
};
const records = await readRecords(new URL("../../../", import.meta.url));
writeFileSync(
  new URL(metadataFile, out),
  `${JSON.stringify(catalogueMetadata(version, records, values), null, 2)}\n`,
);
