// Turns an app's theme into plain CSS, and says what is wrong with it. This runs
// in a browser as well as in Node.js, so it uses nothing that only one of them has.
import { appearanceCss, type Declaration, rule } from "./generated/appearance-css.ts";
import { contrast } from "./generated/contrast.ts";
import { pairs } from "./generated/pairs.ts";
import { type TokenName, tokens } from "./generated/tokens.ts";
import { toHex, toOklch } from "./oklch.ts";
import { inkSurfaces } from "./on-ink.ts";

/** What an app sets to make InkFrame its own. It is kept as JSON. */
export interface Theme {
  /** The app's name, as people read it. */
  name: string;
  /**
   * The app's mark, shown beside its name: a file, addressed from the styles
   * that are made, or a data:image address. A pair has one for light surfaces
   * and one for dark.
   */
  logo?: string | Pair;
  /**
   * The colour of the main action, as #rrggbb. In Light it is used as it is,
   * and Dark has a lighter one made from it. A pair is used as it is in both.
   */
  accent?: string | Pair;
  /** "system" for the fonts of a person's computer, or the name of a family that the app serves. */
  fonts?: { heading?: string; body?: string; code?: string };
}

export interface Pair {
  light: string;
  dark: string;
}

/** Something that the format of a theme does not allow. */
export interface ThemeProblem {
  /** Where: "accent.dark", or nothing for the theme as a whole. */
  at: string;
  message: string;
}

/** Two colours that meet on a screen without the contrast WCAG 2.2 AA asks of them. */
export interface ContrastProblem {
  appearance: Appearance;
  /** The colour of the text, the icon or the edge, as in the token --ink-color-<front>. */
  front: string;
  /** The colour behind it. */
  back: string;
  ratio: number;
  target: number;
}

type Appearance = keyof Pair;
type Colours = Record<string, string>;
type Fields = Record<string, unknown>;

const appearances = ["light", "dark"] as const;
const { light: white, dark: ink } = tokens["color-primary-foreground"];
const systemFonts = {
  heading: "system-ui, sans-serif",
  body: "system-ui, sans-serif",
  code: "ui-monospace, monospace",
};

/** Everything that is wrong with the format of what may be a theme. None: it is a Theme. */
export function themeProblems(value: unknown): ThemeProblem[] {
  if (!isObject(value)) return [{ at: "", message: "A theme is an object with a name" }];
  const { name, logo, accent, fonts } = value;
  const problems = unknownFields(value, ["name", "logo", "accent", "fonts"], "");
  if (typeof name !== "string" || !name.trim()) {
    problems.push({ at: "name", message: "Needs the app's name" });
  }
  problems.push(...oneOrPair("logo", logo, logoProblem));
  problems.push(...oneOrPair("accent", accent, accentProblem));
  if (fonts !== undefined && !isObject(fonts)) {
    problems.push({ at: "fonts", message: "Needs an object with heading, body or code" });
  } else if (fonts) {
    const uses = Object.keys(systemFonts);
    problems.push(...unknownFields(fonts, uses, "fonts."));
    for (const use of uses.filter((use) => fonts[use] !== undefined)) {
      const message = fontProblem(fonts[use]);
      if (message) problems.push({ at: `fonts.${use}`, message });
    }
  }
  return problems;
}

/** Each pair of colours that a theme leaves without enough contrast. Its format must be right. */
export function contrastProblems(theme: Theme): ContrastProblem[] {
  const made = themeColors(theme);
  return appearances.flatMap((appearance) => {
    const colour = (name: string) => made[appearance][name] ?? usual(name, appearance);
    return pairs.flatMap(([front, backs, target]) =>
      backs
        .map((back) => ({ back, ratio: contrast(colour(front), colour(back)) }))
        .filter(({ ratio }) => ratio < target)
        .map(({ back, ratio }) => ({ appearance, front, back, ratio, target })),
    );
  });
}

/** The colours that a theme changes, named as the tokens are without "color-". */
export function themeColors(theme: Theme): Record<Appearance, Colours> {
  refuse(theme);
  const { accent } = theme;
  if (accent === undefined) return { light: {}, dark: {} };
  const light = (typeof accent === "string" ? accent : accent.light).toLowerCase();
  const dark = typeof accent === "string" ? lighter(accent) : accent.dark.toLowerCase();
  // The navigation is ink in both, so what is on it is always the one for dark.
  const onInk = {
    "sidebar-primary": dark,
    "sidebar-primary-foreground": label(dark),
    "sidebar-ring": clearOnInk("sidebar-ring", dark),
  };
  return {
    light: { ...shades(light, "light"), ...onInk },
    dark: { ...shades(dark, "dark"), ...onInk },
  };
}

/**
 * A theme as a stylesheet, to load beside InkFrame's. Colours without enough
 * contrast do not stop it, so that they can be looked at: ask contrastProblems.
 */
export function themeCss(theme: Theme): string {
  refuse(theme);
  const { light, dark } = themeColors(theme);
  const colours = (of: Colours): Declaration[] =>
    Object.entries(of).map(([name, value]) => [`--ink-color-${name}`, value]);
  // Nothing of InkFrame's is in the system's fonts. Any other family may well have no
  // Arabic letters, and then they come from the same font as in the rest of the app.
  const fonts = Object.entries(theme.fonts ?? {}).map(([use, family]): Declaration => {
    const system = systemFonts[use as keyof typeof systemFonts];
    return [
      `--ink-font-${use}`,
      family === "system" ? system : `"${family}", "Noto Sans Arabic", ${system}`,
    ];
  });
  return [
    "/* Made from the app's theme by InkFrame. Change the theme and make this again. */\n",
    ...(theme.accent === undefined ? [] : [appearanceCss(colours(light), colours(dark))]),
    ...(fonts.length === 0 ? [] : [rule(":root", fonts)]),
    ...(theme.logo === undefined ? [] : [logoCss(theme.logo)]),
  ].join("\n");
}

function refuse(theme: Theme): void {
  const problems = themeProblems(theme);
  if (problems.length === 0) return;
  throw new Error(
    problems.map(({ at, message }) => (at ? `${at}: ${message}` : message)).join("\n"),
  );
}

function logoCss(logo: string | Pair): string {
  const place = ".ink-app-name-logo";
  const image = (address: string): Declaration => [
    "background-image",
    `url("${escaped(address)}")`,
  ];
  const shown: Declaration = ["display", "inline-block"];
  if (typeof logo === "string") return rule(place, [shown, image(logo)]);
  return [
    appearanceCss([shown, image(logo.light)], [image(logo.dark)], place),
    // The navigation is ink in both. As specific as the rules for Dark, and after them.
    rule(`:root :is(${inkSurfaces.join(", ")}) ${place}`, [image(logo.dark)]),
  ].join("\n");
}

/** A new line of any kind would end the string, so those are written as numbers too. */
const escaped = (address: string) =>
  address.replace(/["\\<\n\r\f]/g, (sign) => `\\${sign.charCodeAt(0).toString(16)} `);

/** Every shade of the app's colour in one appearance, around the colour itself. */
function shades(primary: string, appearance: Appearance): Colours {
  const { lightness, chroma, hue } = toOklch(primary);
  const inLight = appearance === "light";
  const foreground = label(primary);
  const wash = (at: number, atMost: number) =>
    toHex({ lightness: at, chroma: Math.min(chroma, atMost), hue });
  // Away from the label, so that it stays as clear, unless there is nowhere to go.
  const darker = foreground === white ? lightness >= 0.3 : lightness > 0.9;

  const soft = { "primary-soft": inLight ? wash(0.935, 0.03) : wash(0.31, 0.03) };
  const link = clear("link", inLight ? shade(primary, 1, true) : primary, appearance, soft);
  const further = shade(link, 0.7, inLight && toOklch(link).lightness >= 0.3);
  return {
    primary,
    "primary-hover": shade(primary, 1, darker),
    "primary-active": shade(primary, 1.8, darker),
    "primary-foreground": foreground,
    ...soft,
    "primary-soft-foreground": inLight ? wash(0.33, 0.09) : wash(0.87, 0.07),
    link,
    "link-hover": clear("link-hover", further, appearance),
    ring: clear("ring", inLight ? toHex({ lightness: 0.64, chroma, hue }) : primary, appearance),
  };
}

/** The colour some steps darker or lighter. One step is a change that people notice. */
function shade(colour: string, steps: number, darker: boolean): string {
  const { lightness, chroma, hue } = toOklch(colour);
  // Near black, a change has to be larger to be seen.
  const step = darker ? -0.075 : lightness < 0.3 ? 0.12 : 0.05;
  const to = Math.min(1, Math.max(0, lightness + steps * step));
  // A dark colour as strong as a lighter one would look gaudy.
  return toHex({ lightness: to, chroma: darker ? (chroma * to) / (lightness || 1) : chroma, hue });
}

/** White or ink, whichever is clearer on the colour. */
const label = (colour: string) => (contrast(white, colour) >= contrast(ink, colour) ? white : ink);

/** The accent for dark surfaces, which a label of ink is clear on. */
function lighter(accent: string): string {
  const { lightness, chroma, hue } = toOklch(accent);
  const start = toHex({ lightness: Math.max(lightness, 0.73), chroma, hue });
  return clearOnInk("sidebar-primary", clear("link", clear("primary", start, "dark"), "dark"));
}

/** Lighter until it is clear on the navigation, whose ink is the less dark one in Light. */
const clearOnInk = (name: string, colour: string) => clear(name, colour, "light", {}, false);

/**
 * The nearest colour of the same hue that is clear on everything it meets in an
 * appearance. `made` has the colours that differ there from InkFrame's own.
 */
function clear(
  name: string,
  colour: string,
  appearance: Appearance,
  made: Colours = {},
  darker = appearance === "light",
): string {
  const { chroma, hue, ...from } = toOklch(colour);
  const meets = pairs
    .filter(([front]) => front === name)
    .flatMap(([, backs, target]) =>
      backs.map((back) => ({ back: made[back] ?? usual(back, appearance), target })),
    );
  let found = colour;
  for (let { lightness } = from; lightness > 0 && lightness < 1;) {
    if (meets.every(({ back, target }) => contrast(found, back) >= target)) return found;
    lightness += darker ? -0.005 : 0.005;
    found = toHex({ lightness, chroma, hue });
  }
  return darker ? "#000000" : white;
}

/** A colour as InkFrame has it without a theme. */
function usual(name: string, appearance: Appearance): string {
  return tokens[`color-${name}` as TokenName][appearance];
}

function isObject(value: unknown): value is Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function unknownFields(fields: Fields, known: string[], within: string): ThemeProblem[] {
  return Object.keys(fields)
    .filter((field) => !known.includes(field))
    .map((field) => ({ at: `${within}${field}`, message: `Not one of ${known.join(", ")}` }));
}

function oneOrPair(
  at: string,
  value: unknown,
  problemWith: (value: unknown) => string | undefined,
): ThemeProblem[] {
  if (value === undefined) return [];
  if (!isObject(value)) {
    const message = problemWith(value);
    return message ? [{ at, message }] : [];
  }
  return [
    ...unknownFields(value, [...appearances], `${at}.`),
    ...appearances.flatMap((appearance) => {
      const message = problemWith(value[appearance]);
      return message ? [{ at: `${at}.${appearance}`, message }] : [];
    }),
  ];
}

function accentProblem(value: unknown): string | undefined {
  const right = typeof value === "string" && /^#[\da-f]{6}$/i.test(value);
  return right ? undefined : "Needs a colour written as #rrggbb";
}

function logoProblem(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.trim()) return "Needs the address of an image file";
  // A browser takes a tab or a new line out of an address, and others from its start:
  // "/\t/cdn.test" is another site to it. A new line would also end the declaration.
  if (/\p{Cc}/u.test(value)) return "Cannot have a control character in it";
  const elsewhere = /^\s*(?:[\\/]{2}|[a-z][a-z\d+.-]*:)/i.test(value);
  if (!elsewhere || /^data:image\//i.test(value)) return undefined;
  return "Needs a file that the app serves itself, or a data:image address";
}

function fontProblem(value: unknown): string | undefined {
  const right = typeof value === "string" && /^[\p{L}\p{N}][\p{L}\p{N} _.-]*$/u.test(value);
  return right ? undefined : 'Needs "system", or the name of one family';
}
