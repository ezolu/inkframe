// The fonts that InkFrame serves, from the packages of Fontsource: which files,
// and the styles that have a browser ask for one once a page shows its letters.
import { copyFileSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";

interface Face {
  /** The folder it goes in, and its name at Fontsource. */
  font: string;
  family: string;
  /** Fontsource's name for the letters it has. */
  letters: "latin" | "latin-ext" | "arabic";
  style: "normal" | "italic";
  /** The lightest and the boldest it can be. */
  weight: string;
}

const latin = (
  font: string,
  family: string,
  weight: string,
  style: Face["style"] = "normal",
): Face[] =>
  (["latin", "latin-ext"] as const).map((letters) => ({ font, family, letters, style, weight }));

const faces: Face[] = [
  ...latin("bricolage-grotesque", "Bricolage Grotesque", "200 800"),
  ...latin("instrument-sans", "Instrument Sans", "400 700"),
  ...latin("instrument-sans", "Instrument Sans", "400 700", "italic"),
  ...latin("geist-mono", "Geist Mono", "100 900"),
  {
    font: "noto-sans-arabic",
    family: "Noto Sans Arabic",
    letters: "arabic",
    style: "normal",
    weight: "100 900",
  },
];

/**
 * The Arabic script alone. Fontsource's own list has hyphens, and the signs that
 * join and part letters, too. English text and emoji have those as well, and
 * would bring this large file to a page with no Arabic on it.
 */
const arabicScript = "U+0600-06FF, U+0750-077F, U+0870-08FF, U+FB50-FDFF, U+FE70-FEFC";

const require = createRequire(import.meta.url);
const atFontsource = (font: string, file: string) =>
  require.resolve(`@fontsource-variable/${font}/${file}`);

const fileName = ({ font, letters, style }: Face) =>
  `${font}-${letters}${style === "italic" ? "-italic" : ""}.woff2`;

/** The styles, for a stylesheet that has the folder fonts/ beside it. */
export function fontsCss(): string {
  return faces
    .map(
      (face) => `@font-face {
  font-family: "${face.family}";
  font-style: ${face.style};
  font-weight: ${face.weight};
  font-display: swap;
  src: url("./fonts/${face.font}/${fileName(face)}") format("woff2");
  unicode-range: ${characters(face)};
}
`,
    )
    .join("\n");
}

/** Makes the folder fonts/ anew: each font's files, with its maker's licence. */
export function copyFonts(to: URL): void {
  rmSync(to, { recursive: true, force: true });
  for (const face of faces) {
    const { font, letters, style } = face;
    const folder = new URL(`${font}/`, to);
    mkdirSync(folder, { recursive: true });
    copyFileSync(
      atFontsource(font, `files/${font}-${letters}-wght-${style}.woff2`),
      new URL(fileName(face), folder),
    );
    copyFileSync(atFontsource(font, "LICENSE"), new URL("LICENSE", folder));
  }
}

function characters({ font, letters }: Face): string {
  if (letters === "arabic") return arabicScript;
  const all = JSON.parse(readFileSync(atFontsource(font, "unicode.json"), "utf8")) as Record<
    string,
    string
  >;
  return all[letters]!.replaceAll(",", ", ");
}
