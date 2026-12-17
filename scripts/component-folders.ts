import { existsSync, readdirSync } from "node:fs";

/** The components of a folder that have the file: every index is made from this, none by hand. */
export function componentsWith(file: string, folder: URL): string[] {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(new URL(`${entry.name}/${file}`, folder)))
    .map((entry) => entry.name)
    .toSorted();
}
