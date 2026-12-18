// Says of every screenshot whether a maintainer has approved its design. A mark
// is about one exact picture: when that changes, it awaits approval again.
import { createHash } from "node:crypto";
import { existsSync, globSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const awaits = "awaiting design approval";
const screenshots = new URL("screenshots/", import.meta.url);

type Marks = Record<string, { design: typeof awaits | "approved"; sha256: string }>;

/** Marks a component's pictures after they were taken, and removes those it no longer needs. */
export function markNew(component: string, needed: string[], folder = screenshots): void {
  const here = new URL(`${component}/`, folder);
  for (const file of pictures(here)) if (!needed.includes(file)) rmSync(new URL(file, here));
  const before = read(here);
  const marks: Marks = {};
  for (const file of needed.toSorted()) {
    const sha256 = hash(new URL(file, here));
    const same = before[file]?.sha256 === sha256;
    marks[file] = same ? before[file]! : { design: awaits, sha256 };
  }
  writeFileSync(new URL("approval.json", here), `${JSON.stringify(marks, null, 2)}\n`);
}

export function awaiting(component: string, folder = screenshots): string[] {
  const marks = Object.entries(read(new URL(`${component}/`, folder)));
  return marks.filter(([, { design }]) => design !== "approved").map(([file]) => file);
}

export function approvalProblems(
  component: string,
  needed: string[],
  folder = screenshots,
): string[] {
  const here = new URL(`${component}/`, folder);
  const there = pictures(here);
  const marks = read(here);
  return [
    ...needed.filter((file) => !there.includes(file)).map((file) => `${file} is missing`),
    ...needed
      .filter((file) => there.includes(file) && marks[file]?.sha256 !== hash(new URL(file, here)))
      .map((file) => `${file} is not the picture that its mark is about`),
    ...there.filter((file) => !needed.includes(file)).map((file) => `${file} is in no record`),
  ].map((problem) => `${component}/${problem}`);
}

/** The folders of pictures whose component has gone, or has another name by now. */
export function unrecorded(recorded: string[], folder = screenshots): string[] {
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !recorded.includes(entry.name))
    .map(({ name }) => `${name} has no record`)
    .toSorted();
}

function pictures(folder: URL): string[] {
  return globSync("*.png", { cwd: fileURLToPath(folder) }).toSorted();
}

function read(folder: URL): Marks {
  const file = new URL("approval.json", folder);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Marks) : {};
}

function hash(file: URL): string {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}
