// Writes what the tokens generate, for this package's tests and for packages/core.
import { mkdirSync, writeFileSync } from "node:fs";
import { readTokens } from "../src/read.ts";
import { renderCss, renderTailwind, renderTypeScript } from "../src/render.ts";

const out = new URL("../generated/", import.meta.url);
const groups = readTokens();
mkdirSync(out, { recursive: true });
writeFileSync(new URL("tokens.css", out), renderCss(groups));
writeFileSync(new URL("tailwind.css", out), renderTailwind(groups));
writeFileSync(new URL("tokens.ts", out), renderTypeScript(groups));
