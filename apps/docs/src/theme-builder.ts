// What the theme builder makes of a designer's choices: the theme an app keeps
// as theme.json, and back. It runs in the browser alone, so that a logo and the
// rest never leave the designer's computer.
import { contrastProblems, type Theme, themeCss, themeProblems } from "@ezolu/inkframe/theme";
import { appearanceNames } from "./preview-address.ts";

type Uses = "heading" | "body" | "code";

/** The builder's fields. An empty one is left as InkFrame has it. */
export interface Draft {
  name: string;
  /** As #rrggbb, or empty. */
  accent: string;
  /** Its own accent for Dark, or empty to have one made from the accent. */
  darkAccent?: string;
  /**
   * A file of the app, or a data:image address, for each ground. One for a light
   * ground alone is the logo for both; one for a dark ground needs it.
   */
  logo: { light?: string; dark?: string };
  /** "system", the name of a family that the app serves, or empty. */
  fonts: Partial<Record<Uses, string>>;
}

export function themeOf({ name, accent, darkAccent, logo, fonts }: Draft): Theme {
  const light = logo.light?.trim();
  const dark = logo.dark?.trim();
  const chosen = Object.entries(fonts).filter(([, family]) => family?.trim());
  return {
    name: name.trim(),
    // A dark one alone is left as a pair without a light one, which themeProblems names.
    ...(dark ? { logo: { light: light ?? "", dark } } : light ? { logo: light } : {}),
    ...(accent.trim() && {
      accent: darkAccent?.trim()
        ? { light: accent.trim(), dark: darkAccent.trim() }
        : accent.trim(),
    }),
    ...(chosen.length > 0 && { fonts: Object.fromEntries(chosen) }),
  };
}

/** The fields of a theme that an app has, from its theme.json, or what keeps it from being one. */
export function draftOf(text: string): { draft: Draft } | { problems: string[] } {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (error) {
    return { problems: [`Not JSON: ${(error as Error).message}`] };
  }
  const problems = themeProblems(value);
  if (problems.length > 0) {
    return { problems: problems.map(({ at, message }) => (at ? `${at}: ${message}` : message)) };
  }
  const { name, logo, accent, fonts = {} } = value as Theme;
  const pair = <T>(of: T | { light: T; dark: T }) =>
    typeof of === "object" && of !== null ? (of as { light: T; dark: T }) : { light: of, dark: of };
  return {
    draft: {
      name,
      accent: accent === undefined ? "" : pair(accent).light,
      ...(typeof accent === "object" && { darkAccent: accent.dark }),
      // One logo stays one, so that a theme loaded and not changed is saved as it was.
      logo: typeof logo === "object" ? logo : logo === undefined ? {} : { light: logo },
      fonts,
    },
  };
}

/**
 * The two files an app keeps: theme.json, which the inkframe-theme command and a
 * React app's build read, and theme.css, made from it, for an app without Node.js.
 */
export function exported(theme: Theme): { "theme.json": string; "theme.css": string } {
  return { "theme.json": `${JSON.stringify(theme, null, 2)}\n`, "theme.css": themeCss(theme) };
}

/** Each pair of colours that the theme leaves too close, as the inkframe-theme command says it. */
export function unclear(theme: Theme): string[] {
  return contrastProblems(theme).map(
    ({ appearance, front, back, ratio, target }) =>
      // Cut off and not rounded, so that 2.996 does not read as 3.
      `${appearanceNames[appearance]}: ${front} on ${back} has ${(Math.floor(ratio * 100) / 100).toFixed(2)}:1, needs ${target}:1`,
  );
}

/**
 * The accents nearest to the theme's that leave no colours too close: darker
 * in Light, lighter in Dark. An accent that is clear already stays as it is.
 */
export function saferAccents(theme: Theme): { accent: string; darkAccent: string } {
  const { accent } = theme;
  if (accent === undefined) return { accent: "", darkAccent: "" };
  const clear = (candidate: Theme) => contrastProblems(candidate).length === 0;
  // A single accent makes its Dark from Light, so it is made darker until both are clear.
  if (typeof accent === "string") {
    return {
      accent: nearest(accent, "#000000", (found) => clear({ ...theme, accent: found })),
      darkAccent: "",
    };
  }
  // The navigation is ink in both, and wears the one for Dark there in Light too.
  const darkAccent = nearest(accent.dark, "#ffffff", (found) =>
    contrastProblems({ ...theme, accent: { ...accent, dark: found } }).every(
      ({ appearance, front }) => appearance === "light" && !front.startsWith("sidebar-"),
    ),
  );
  return {
    accent: nearest(accent.light, "#000000", (found) =>
      clear({ ...theme, accent: { light: found, dark: darkAccent } }),
    ),
    darkAccent,
  };
}

/** The first colour on the way from one to another, a hundredth at a time, that is clear. */
function nearest(from: string, towards: string, clear: (colour: string) => boolean): string {
  for (let step = 0; step <= 100; step++) {
    const found = mix(from, towards, step / 100);
    if (clear(found)) return found;
  }
  return towards;
}

function mix(one: string, other: string, share: number): string {
  const channels = (colour: string) =>
    [1, 3, 5].map((at) => Number.parseInt(colour.slice(at, at + 2), 16));
  const [a, b] = [channels(one), channels(other)];
  return `#${a
    .map((value, at) => Math.round(value + (b[at]! - value) * share))
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")}`;
}

/**
 * The theme as the builder's frames wear it. A logo that is a file of the app is
 * not in the browser to be shown, so it is left out until the designer chooses it.
 */
export function previewed(theme: Theme): Theme {
  const { logo, ...rest } = theme;
  const here = (address?: string) => (address?.startsWith("data:") ? address : undefined);
  const light = here(typeof logo === "object" ? logo.light : logo);
  const dark = here(typeof logo === "object" ? logo.dark : logo);
  const shown = light && dark ? { light, dark } : light || dark;
  return shown ? { ...rest, logo: shown } : rest;
}

/** Where the styles of the theme being built wait for the frames that show it, in this tab alone. */
export const themeKey = "ink-catalogue-theme";

/** What the frames of the builder are told: the app's name, and its theme's styles. */
export interface Worn {
  name: string;
  css: string;
}

/** The screens of a made-up app that a theme is tried on. */
export const screens = {
  app: "A page of the app, after signing in",
  entry: "Signing in, on the page's own ground",
} as const;
export type Screen = keyof typeof screens;

export function screenAddress(screen: Screen, appearance: "light" | "dark"): string {
  return `screen.html?${new URLSearchParams({ screen, appearance })}`;
}
