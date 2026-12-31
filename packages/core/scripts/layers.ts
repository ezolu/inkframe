import { readFileSync } from "node:fs";

/** Inline shared rules once, whether building a single component or the whole bundle. */
export function componentLayer(...sheets: string[]): string {
  return inLayer(
    "components",
    withSharedRules(sheets.join("\n"), new URL("../src/", import.meta.url)),
  );
}

/** The catalogue and the published CSS must see the same imported rules. */
export function withSharedRules(css: string, source: URL): string {
  for (const file of ["visually-hidden.css", "current.css"]) {
    const directive = `@import "../../${file}";`;
    if (css.includes(directive)) {
      const rules = readFileSync(new URL(file, source), "utf8");
      css = rules + css.replaceAll(directive, "");
    }
  }
  return css;
}

// Tailwind's layers, in its order, so that one file serves an app with Tailwind
// and one without. Whatever an app writes outside a layer wins over all of them.
const order = "@layer theme, base, components, utilities;";

/** A stylesheet that puts the styles in one layer, whichever file an app loads first. */
export function inLayer(layer: "theme" | "base" | "components", css: string): string {
  const refused = /^\s*@(?:import|layer)\b/m.exec(css);
  if (refused) throw new Error(`Styles cannot hold ${refused[0].trim()}: they are put in a layer`);
  const indented = css.trimEnd().replace(/^(?=.)/gm, "  ");
  return `${order}\n\n@layer ${layer} {\n${indented}\n}\n`;
}
