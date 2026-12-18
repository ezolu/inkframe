import { posix } from "node:path";
import { metadataFile, metadataProblems } from "./catalogue-metadata.ts";
import { checkRepo, type Problem } from "./repo-checks.ts";

export interface VersionFile {
  /** From the version's folder. A file in an archive has the archive's name before it. */
  path: string;
  text: string;
}

export const notesFile = "RELEASE-NOTES.md";
/** Holds the version in the archive for apps without Node.js, which has no package.json. */
export const versionFile = "VERSION";

/** The archives of a version. A package's name is the one pnpm gives what it packs. */
export function archives(version: string) {
  return {
    core: `ezolu-inkframe-${version}.tgz`,
    react: `ezolu-inkframe-react-${version}.tgz`,
    html: `inkframe-html-${version}.tar.gz`,
    catalogue: `inkframe-catalogue-${version}.tar.gz`,
  };
}

/** Where each archive holds the catalogue's metadata, from the archive's own folder. */
const metadataPaths = {
  core: `dist/${metadataFile}`,
  react: `dist/${metadataFile}`,
  html: metadataFile,
  catalogue: metadataFile,
};

type Manifest = Partial<
  Record<"dependencies" | "peerDependencies" | "optionalDependencies", Record<string, string>>
> & { name?: string; private?: boolean };

/**
 * Everything that must hold before anyone is given a version. `computer` is the
 * folders of the computer that made it, which nothing in it may name.
 */
export function checkVersion(
  version: string,
  files: VersionFile[],
  computer: string[] = [],
): Problem[] {
  // The rules of the repo hold here too. They compare every package with this one.
  const expected = { path: "package.json", text: JSON.stringify({ version, license: "MIT" }) };
  return [
    ...checkRepo([expected, ...files]),
    ...parts(version, files),
    ...metadata(version, files),
    ...files.flatMap((file) => [
      ...statedVersion(version, file),
      ...manifest(version, file),
      ...secrets(file),
      ...computerPaths(file, computer),
      ...makersLicence(file, files),
      ...makersNotice(file, files),
    ]),
  ];
}

function parts(version: string, files: VersionFile[]): Problem[] {
  const packed = Object.values(archives(version));
  const expected = new Set([...packed, notesFile]);
  const found = new Set(files.map(({ path }) => path.split("/")[0]!));
  const paths = new Set(files.map(({ path }) => path));
  return [
    ...[...expected].filter((path) => !found.has(path)).map((path) => problem(path, "Missing")),
    ...[...found]
      .filter((path) => !expected.has(path))
      .map((path) => problem(path, `No part of version ${version}`)),
    ...packed
      .filter((name) => found.has(name) && !paths.has(`${name}/LICENSE.md`))
      .map((name) => problem(name, "No LICENSE.md")),
    ...(found.has(archives(version).html) && !paths.has(`${archives(version).html}/${versionFile}`)
      ? [problem(archives(version).html, `No ${versionFile}`)]
      : []),
  ];
}

/** The catalogue and both packages describe this version, and the same components in it. */
function metadata(version: string, files: VersionFile[]): Problem[] {
  const found = new Set(files.map(({ path }) => path.split("/")[0]!));
  const problems: Problem[] = [];
  const read: VersionFile[] = [];
  for (const [part, archive] of Object.entries(archives(version))) {
    if (!found.has(archive)) continue;
    const path = `${archive}/${metadataPaths[part as keyof typeof metadataPaths]}`;
    const file = files.find((each) => each.path === path);
    if (!file) problems.push(problem(archive, `No ${metadataFile}`));
    else {
      const wrong = metadataProblems(file.text, version);
      problems.push(...wrong.map((message) => problem(path, message)));
      if (wrong.length === 0) read.push(file);
    }
  }
  // Each is compared with the first that describes this version.
  const [first, ...others] = read;
  for (const other of others) {
    if (other.text !== first!.text) {
      problems.push(problem(other.path, `Describes other components than ${first!.path}`));
    }
  }
  return problems;
}

function statedVersion(version: string, { path, text }: VersionFile): Problem[] {
  if (path === `${archives(version).html}/${versionFile}` && text.trim() !== version) {
    return [problem(path, `Version ${text.trim()}, not ${version}`)];
  }
  const heading = `# InkFrame ${version}`;
  if (path === notesFile && text.split("\n")[0] !== heading) {
    return [problem(path, `Does not start with "${heading}"`)];
  }
  return [];
}

function manifest(version: string, { path, text }: VersionFile): Problem[] {
  if (posix.basename(path) !== "package.json") return [];
  const read = JSON.parse(text) as Manifest;
  const problems: Problem[] = [];
  if (read.private !== true) {
    problems.push(problem(path, "Not marked private, so npm would publish it"));
  }
  const asked = [read.dependencies, read.peerDependencies, read.optionalDependencies];
  for (const [name, specifier] of asked.flatMap((field) => Object.entries(field ?? {}))) {
    if (/^(?:workspace|catalog):/.test(specifier)) {
      problems.push(problem(path, `Only this repo can install ${name} ${specifier}`));
    } else if (name === "@ezolu/inkframe" && specifier !== version) {
      problems.push(problem(path, `Asks for ${name} ${specifier}, not ${version}`));
    } else if (name.startsWith("@ezolu/inkframe-")) {
      problems.push(problem(path, `${name} does not ship`));
    }
  }
  return problems;
}

const secretFile = /^(?:\.env(?:\..*)?|\.npmrc|.*\.(?:pem|key))$/;
const secretText =
  /-----BEGIN [A-Z ]*PRIVATE KEY-----|\bnpm_[A-Za-z0-9]{36}|\bgh[a-z]_[A-Za-z0-9]{36}|\bgithub_pat_\w{20}|\bAKIA[A-Z0-9]{16}\b|_(?:authToken|auth|password)\s*=/;

function secrets({ path, text }: VersionFile): Problem[] {
  if (!secretFile.test(posix.basename(path)) && !secretText.test(text)) return [];
  return [problem(path, "Looks like a credential")];
}

function computerPaths({ path, text }: VersionFile, computer: string[]): Problem[] {
  return computer
    .filter((folder) => text.includes(folder))
    .map((folder) => problem(path, `Path on this computer: ${folder}`));
}

const fontOrIcon = /\.(?:woff2?|ttf|otf|svg)$/;
const script = /\.[cm]?js$/;
/** The outline of a shape, as an icon that was compiled into a script has it. */
const drawing = /\bd["']?\s*[:=]\s*["'`][Mm]\s*-?[\d.]/;

function makersLicence({ path, text }: VersionFile, files: VersionFile[]): Problem[] {
  if (!fontOrIcon.test(path) && !(script.test(path) && drawing.test(text))) return [];
  // The archive's own folder holds our licence, so a maker's has to be deeper.
  const licensed = files.some(
    (file) =>
      file.path.split("/").length > 2 &&
      /^licen[cs]e/i.test(posix.basename(file.path)) &&
      path.startsWith(`${posix.dirname(file.path)}/`),
  );
  return licensed ? [] : [problem(path, "No licence of its maker in its folder")];
}

/** An icon in a stylesheet, as the shape that cuts out a box or as a picture of its own. */
const drawingInStyles = /\bpath\(\s*(?:(?:evenodd|nonzero)\s*,\s*)?["'][Mm]|image\/svg\+xml/;
/** Most builds keep a comment that starts with an exclamation mark, and drop the others. */
const notice = /\/\*![^*]*?([\w-]+\/LICEN[CS]E\b)/;

/**
 * An app may take a stylesheet into its own and leave the folders beside it, so a
 * stylesheet with an icon in it says itself where the licence of the icon's maker is.
 */
function makersNotice({ path, text }: VersionFile, files: VersionFile[]): Problem[] {
  if (!path.endsWith(".css") || !drawingInStyles.test(text)) return [];
  const named = notice.exec(text)?.[1];
  const [archive] = path.split("/");
  const licensed = files.some(
    (file) => named && file.path.startsWith(`${archive}/`) && file.path.endsWith(`/${named}`),
  );
  return licensed ? [] : [problem(path, "An icon without a notice that names its maker's licence")];
}

function problem(path: string, message: string): Problem {
  return { path, line: 1, message };
}
