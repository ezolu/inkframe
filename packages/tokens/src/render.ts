import type { Token, TokenGroup } from "./read.ts";

interface NamedToken {
  /** `color-primary`, its name in TypeScript. */
  id: string;
  property: string;
  /** `--color-primary`, or null for a group Tailwind has no namespace for. */
  themeVariable: string | null;
  light: string;
  dark: string;
  reduced?: string;
}

/** On the page's html element, when its person has chosen Light or Dark. System has none. */
const chosen = (appearance: "light" | "dark") => `[data-ink-appearance="${appearance}"]`;

/** The custom properties, each appearance's values written out. */
export function renderCss(groups: TokenGroup[]): string {
  const all = named(groups);
  const light = all.map(({ property, light }) => [property, light] as const);
  const dark = all
    .filter((token) => token.light !== token.dark)
    .map((token) => [token.property, token.dark] as const);
  const reduced = all.flatMap((token) =>
    token.reduced === undefined ? [] : [[token.property, token.reduced] as const],
  );
  return `${rule(":root", light)}
@media (prefers-color-scheme: dark) {
${rule(`:root:not(${chosen("light")})`, dark, "  ")}}

${rule(`:root${chosen("dark")}`, dark)}
@media (prefers-reduced-motion: reduce) {
${rule(":root", reduced, "  ")}}
`;
}

function rule(
  selector: string,
  declarations: (readonly [property: string, value: string])[],
  indent = "",
): string {
  const lines = declarations.map(([property, value]) => `${indent}  ${property}: ${value};\n`);
  return `${indent}${selector} {\n${lines.join("")}${indent}}\n`;
}

/** The theme that gives Tailwind its utilities: bg-primary, rounded-pill, dark:hidden. */
export function renderTailwind(groups: TokenGroup[]): string {
  const mapped = named(groups).filter(({ themeVariable }) => themeVariable !== null);
  const within = (root: string) => `&:where(${root}, ${root} *)`;
  return `@theme inline {
${mapped.map(({ themeVariable, property }) => `  ${themeVariable}: var(${property});\n`).join("")}}

@custom-variant dark {
  ${within(`:root${chosen("dark")}`)} {
    @slot;
  }
  @media (prefers-color-scheme: dark) {
    ${within(`:root:not(${chosen("light")})`)} {
      @slot;
    }
  }
}
`;
}

export function renderTypeScript(groups: TokenGroup[]): string {
  const entries = named(groups).map(({ id, property, light, dark, reduced }) => {
    const values = Object.entries({ property, light, dark, reduced })
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => `${key}: ${JSON.stringify(value)}`);
    return `  ${JSON.stringify(id)}: { ${values.join(", ")} },\n`;
  });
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

function appearances(token: Token): Pick<NamedToken, "light" | "dark" | "reduced"> {
  return "value" in token
    ? { light: token.value, dark: token.value, reduced: token.reduced }
    : { light: token.light, dark: token.dark };
}
