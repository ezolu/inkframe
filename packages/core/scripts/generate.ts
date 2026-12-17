// Writes inkframe.css, all that an app without Node.js loads, from the tokens
// and every component's folder. Beside it go the tokens' other forms.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { componentsWith } from "../../../scripts/component-folders.ts";
import { inLayer } from "./layers.ts";

const tokens = new URL("../../tokens/generated/", import.meta.url);
const source = new URL("../src/", import.meta.url);
const components = new URL("../src/components/", import.meta.url);
const out = new URL("../src/generated/", import.meta.url);
mkdirSync(out, { recursive: true });

const read = (file: URL) => readFileSync(file, "utf8");
const tokensCss = inLayer("theme", read(new URL("tokens.css", tokens)));
const styles = componentsWith("style.css", components).map((name) =>
  inLayer("components", read(new URL(`${name}/style.css`, components))),
);
writeFileSync(new URL("tokens.css", out), tokensCss);
writeFileSync(new URL("base.css", out), inLayer("base", read(new URL("base.css", source))));
writeFileSync(new URL("inkframe.css", out), [tokensCss, ...styles].join("\n"));
for (const file of ["tailwind.css", "tokens.ts"]) {
  copyFileSync(new URL(file, tokens), new URL(file, out));
}

// What the tokens' own tests use, and the maker of a theme too.
for (const file of ["appearance-css.ts", "contrast.ts", "pairs.ts"]) {
  copyFileSync(new URL(`../../tokens/src/${file}`, import.meta.url), new URL(file, out));
}
