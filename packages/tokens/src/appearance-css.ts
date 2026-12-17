export type Declaration = readonly [property: string, value: string];

/** On the page's html element, when its person has chosen Light or Dark. System has none. */
export const chosen = (appearance: "light" | "dark") => `[data-ink-appearance="${appearance}"]`;

/**
 * Declarations that follow the system until Light or Dark is chosen. They are
 * for the page itself, or for what `within` selects in it.
 */
export function appearanceCss(light: Declaration[], dark: Declaration[], within = ""): string {
  const inside = within && ` ${within}`;
  return `${rule(within || ":root", light)}
@media (prefers-color-scheme: dark) {
${rule(`:root:not(${chosen("light")})${inside}`, dark, "  ")}}

${rule(`:root${chosen("dark")}${inside}`, dark)}`;
}

export function rule(selector: string, declarations: Declaration[], indent = ""): string {
  const lines = declarations.map(([property, value]) => `${indent}  ${property}: ${value};\n`);
  return `${indent}${selector} {\n${lines.join("")}${indent}}\n`;
}
