import { readFileSync } from "node:fs";

const hidden = readFileSync(new URL("../src/visually-hidden.css", import.meta.url), "utf8");

/** Keep the shared rule in each standalone sheet and only once in the full bundle. */
export function componentLayer(...sheets: string[]): string {
  const css = sheets.join("\n");
  const shared = '@import "../../visually-hidden.css";';
  return inLayer("components", css.includes(shared) ? hidden + css.replaceAll(shared, "") : css);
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
