// What a preview shows, and under which conditions, as addresses say it. The
// page keeps the reader's settings in its own address, so that a link shows
// what the reader sees; each frame is told them in its address. Both read them
// from here.
import type { Language } from "../../../examples/component-record.ts";

export const versions = ["html", "react"] as const;
export type Version = (typeof versions)[number];

export const languages = ["en", "ar", "ur"] as const satisfies Language[];
export const directions = ["ltr", "rtl"] as const;
export type Direction = (typeof directions)[number];
export const appearances = ["light", "dark"] as const;
export type Appearance = (typeof appearances)[number];

/** How a reader is told each version and each appearance. */
export const versionNames: Record<Version, string> = { html: "HTML", react: "React" };
export const appearanceNames: Record<Appearance, string> = { light: "Light", dark: "Dark" };

/** The widths a preview can have, as screens of phones, tablets and desks have them. */
export const widths = [320, 390, 768, 1280] as const;
export type Width = (typeof widths)[number];

/** What a frame needs besides the example: the same for every preview of a page. */
export interface Surroundings {
  language: Language;
  /** By the language when left out. */
  dir?: Direction;
  /** As the catalogue's own when left out. */
  appearance?: Appearance;
  /** With the long form of each text that has one. */
  long: boolean;
}

/** The reader's settings for every preview of a page. */
export interface Conditions extends Surroundings {
  /** As wide as the page has room for when left out. */
  width?: Width;
  version: Version;
}

export interface Shown extends Surroundings {
  /** The component. */
  name: string;
  /** The pair of files: "example" is example.html and example.tsx. */
  example: string;
  version: Version;
  /** One of the record's states, brought about in the frame. */
  state?: string;
}

function oneOf<T extends string | number>(
  offered: readonly T[],
  asked: string | null,
): T | undefined {
  return offered.find((each) => String(each) === asked);
}

function surroundingsAsked(asked: URLSearchParams): Surroundings {
  const dir = oneOf(directions, asked.get("dir"));
  const appearance = oneOf(appearances, asked.get("appearance"));
  return {
    language: oneOf(languages, asked.get("language")) ?? "en",
    ...(dir && { dir }),
    ...(appearance && { appearance }),
    long: asked.has("long"),
  };
}

function surroundingsIn(query: URLSearchParams, { language, dir, appearance, long }: Surroundings) {
  if (language !== "en") query.set("language", language);
  if (dir) query.set("dir", dir);
  if (appearance) query.set("appearance", appearance);
  if (long) query.set("long", "");
}

export function conditionsOf(search: string): Conditions {
  const asked = new URLSearchParams(search);
  const width = oneOf(widths, asked.get("width"));
  return {
    ...(width && { width }),
    ...surroundingsAsked(asked),
    version: oneOf(versions, asked.get("version")) ?? "html",
  };
}

/** The page's query with these settings in it, and whatever else it held. */
export function withConditions(search: string, conditions: Conditions): string {
  const query = new URLSearchParams(search);
  for (const name of ["width", "language", "dir", "appearance", "long", "version"]) {
    query.delete(name);
  }
  if (conditions.width) query.set("width", String(conditions.width));
  surroundingsIn(query, conditions);
  if (conditions.version !== "html") query.set("version", conditions.version);
  return query.size > 0 ? `?${query}` : "";
}

export function previewAddress(shown: Shown): string {
  const { name, example, version, state } = shown;
  const query = new URLSearchParams({ name, example, version });
  if (state) query.set("state", state);
  surroundingsIn(query, shown);
  return `preview.html?${query}`;
}

export function shownBy(search: string): Shown {
  const asked = new URLSearchParams(search);
  const state = asked.get("state");
  return {
    name: asked.get("name") ?? "",
    example: asked.get("example") ?? "example",
    version: oneOf(versions, asked.get("version")) ?? "html",
    ...(state && { state }),
    ...surroundingsAsked(asked),
  };
}

/**
 * Where an example that the reader has changed waits for its frame, in this tab
 * alone, for the release it was changed in: the releases of a site share the tab.
 * Without it, the frame shows the example as it was tested.
 */
export function editedKey(
  { name, example, version }: Pick<Shown, "name" | "example" | "version">,
  release: string,
): string {
  return `ink-catalogue-edited:${release}:${name}/${example}.${version}`;
}
