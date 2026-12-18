import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

export interface Icon {
  /** In kebab-case, as Lucide names it. */
  name: string;
  /** It points along the line of text, or has a place at one end of it. */
  directional: boolean;
  shapes: Shape[];
}

export type Shape = [tag: string, attributes: Record<string, string>];

const lucide = createRequire(import.meta.url);
const read = (file: string) => readFileSync(lucide.resolve(`lucide-static/${file}`), "utf8");
const { version } = JSON.parse(read("package.json")) as { version: string };

/** What every file that holds an icon says. */
export const notice = `@license lucide v${version} - ISC`;

/** The whole licence of the icons, which goes in the folder of every file that holds one. */
export const licence = read("LICENSE");

/** Every icon that Lucide has, by its present name alone. */
export function readIcons(): Icon[] {
  const drawings = JSON.parse(read("icon-nodes.json")) as Record<string, Shape[]>;
  const names = JSON.parse(
    readFileSync(new URL("directional.json", import.meta.url), "utf8"),
  ) as string[];
  const unknown = names.filter((name) => !Object.hasOwn(drawings, name));
  if (unknown.length > 0) throw new Error(`Not in Lucide: ${unknown.join(", ")}`);

  const directional = new Set(names);
  return Object.entries(drawings).map(([name, shapes]) => ({
    name,
    directional: directional.has(name),
    shapes,
  }));
}

/** The icon as a file. Its content is what goes in an HTML page. */
export function iconSvg({ directional, shapes }: Icon): string {
  const svg = attributes({
    class: "ink-icon",
    ...(directional && { "data-directional": "" }),
    "aria-hidden": "true",
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    width: "16",
    height: "16",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  });
  const drawing = shapes.map(([tag, given]) => `<${tag}${attributes(given)}/>`).join("");
  return `<!-- ${notice} -->\n<svg${svg}>${drawing}</svg>\n`;
}

function attributes(given: Record<string, string>): string {
  return Object.entries(given)
    .map(([name, value]) => ` ${name}="${value}"`)
    .join("");
}
