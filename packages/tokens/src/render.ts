import type { Token, TokenGroup } from "./read.ts";

interface NamedToken {
  /** `color-primary`, its name in TypeScript. */
  id: string;
  property: string;
  /** `--color-primary`, or null for a group Tailwind has no namespace for. */
  themeVariable: string | null;
  light: string;
  dark: string;
}

/** The custom properties, each appearance's values written out. */
export function renderCss(groups: TokenGroup[]): string {
  const all = named(groups);
  const themed = all.filter(({ light, dark }) => light !== dark);
  return `:root {
${all.map(({ property, light }) => `  ${property}: ${light};\n`).join("")}}

@media (prefers-color-scheme: dark) {
  :root {
${themed.map(({ property, dark }) => `    ${property}: ${dark};\n`).join("")}  }
}
`;
}

/** The theme that gives Tailwind its utilities: bg-primary, rounded-pill. */
export function renderTailwind(groups: TokenGroup[]): string {
  const mapped = named(groups).filter(({ themeVariable }) => themeVariable !== null);
  return `@theme inline {
${mapped.map(({ themeVariable, property }) => `  ${themeVariable}: var(${property});\n`).join("")}}
`;
}

export function renderTypeScript(groups: TokenGroup[]): string {
  const entries = named(groups).map(
    ({ id, property, light, dark }) =>
      `  ${JSON.stringify(id)}: { property: ${JSON.stringify(property)}, light: ${JSON.stringify(light)}, dark: ${JSON.stringify(dark)} },\n`,
  );
  return `/** Every design token: its CSS custom property, and its value in each appearance. */
export const tokens = {
${entries.join("")}} as const;

export type TokenName = keyof typeof tokens;
`;
}

function named(groups: TokenGroup[]): NamedToken[] {
  return groups.flatMap(({ name: group, tailwind, tokens }) =>
    Object.entries(tokens).map(([name, token]) => ({
      id: `${group}-${name}`,
      property: `--ink-${group}-${name}`,
      themeVariable: tailwind === null ? null : `--${tailwind}-${name}`,
      ...appearances(token),
    })),
  );
}

function appearances(token: Token): { light: string; dark: string } {
  return "value" in token
    ? { light: token.value, dark: token.value }
    : { light: token.light, dark: token.dark };
}
