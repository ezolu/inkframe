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
    starterHtml: `inkframe-starter-html-${version}.tar.gz`,
    starterReact: `inkframe-starter-react-${version}.tar.gz`,
  };
}

/** Where an archive holds the catalogue's metadata, from its own folder. One that is not here has none. */
const metadataPaths: Partial<Record<keyof ReturnType<typeof archives>, string>> = {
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
  publish = false,
): Problem[] {
  // The rules of the repo hold here too. They compare every package with this one.
  const expected = { path: "package.json", text: JSON.stringify({ version, license: "MIT" }) };
  // What the HTML starter holds of InkFrame is compared with the archive it came from,
  // where every other rule is applied to it.
  const library = starterLibrary(version);
  const each = files.filter(({ path }) => !path.startsWith(library));
  return [
    ...checkRepo([expected, ...each]),
    ...parts(version, files),
    ...metadata(version, files),
    ...starterUpdate(version, files),
    ...each.flatMap((file) => [
      ...statedVersion(version, file),
      ...manifest(version, file, publish),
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
  const { catalogue } = archives(version);
  return [
    ...(found.has(catalogue) &&
    !files.some((file) => file.path === `${catalogue}/assets/licences.md` && file.text.trim())
      ? [problem(catalogue, "No bundled JavaScript licences")]
      : []),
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
    const inside = metadataPaths[part as keyof typeof metadataPaths];
    if (!inside || !found.has(archive)) continue;
    const path = `${archive}/${inside}`;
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

/** The folder of the HTML starter that holds InkFrame. */
const starterLibrary = (version: string) => `${archives(version).starterHtml}/inkframe/`;

/**
 * An update of the HTML starter replaces its folder inkframe/, and one of the React starter
 * changes the two versions in its package.json. So that folder is the archive for apps
 * without Node.js, that package.json names both packages, and no other file says a version.
 */
function starterUpdate(version: string, files: VersionFile[]): Problem[] {
  const { starterHtml, starterReact } = archives(version);
  const library = starterLibrary(version);
  const manifestFile = `${starterReact}/package.json`;
  const named = new RegExp(`(?<![\\d.])${version.replaceAll(".", "\\.")}(?!\\d)`);
  return [
    ...heldLibrary(version, files),
    ...files
      .filter(({ path }) => path === manifestFile)
      .flatMap(({ text }) => {
        const { dependencies = {} } = JSON.parse(text) as Manifest;
        return shippedPackages.filter((name) => !(name in dependencies));
      })
      .map((name) => problem(manifestFile, `Names no ${name}`)),
    ...files
      .filter(
        ({ path }) =>
          (path.startsWith(`${starterHtml}/`) && !path.startsWith(library)) ||
          (path.startsWith(`${starterReact}/`) && path !== manifestFile),
      )
      .filter(({ text }) => named.test(text))
      .map(({ path }) =>
        problem(path, `Names version ${version}, which an update would leave behind`),
      ),
  ];
}

/** Where the folder inkframe/ of the HTML starter is not the archive that it came from. */
function heldLibrary(version: string, files: VersionFile[]): Problem[] {
  const { html, starterHtml } = archives(version);
  const library = starterLibrary(version);
  const shipped = new Map(files.map(({ path, text }) => [path, text]));
  // A part that is not there at all is reported as that.
  const there = (part: string) => files.some(({ path }) => path.startsWith(`${part}/`));
  if (!there(html) || !there(starterHtml)) return [];
  return [
    ...files
      .filter(({ path }) => path.startsWith(`${html}/`))
      .map(({ path }) => path.replace(`${html}/`, library))
      .filter((path) => !shipped.has(path))
      .map((path) => problem(path, "Missing")),
    ...files
      .filter(({ path }) => path.startsWith(library))
      .filter(({ path, text }) => shipped.get(path.replace(library, `${html}/`)) !== text)
      .map(({ path }) => problem(path, `Not the same as in ${html}`)),
  ];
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

/** The packages that an app installs. */
const shippedPackages = ["@ezolu/inkframe", "@ezolu/inkframe-react"];

function manifest(version: string, { path, text }: VersionFile, publish: boolean): Problem[] {
  if (posix.basename(path) !== "package.json") return [];
  const read = JSON.parse(text) as Manifest;
  const problems: Problem[] = [];
  const { core, react } = archives(version);
  const expected =
    path === `${core}/package.json`
      ? "@ezolu/inkframe"
      : path === `${react}/package.json`
        ? "@ezolu/inkframe-react"
        : undefined;
  if (publish && expected) {
    if (read.name !== expected || read.private !== false)
      problems.push(problem(path, `Expected a publishable ${expected}`));
  } else if (read.private !== true) {
    problems.push(problem(path, "Not marked private, so npm would publish it"));
  }
  const asked = [read.dependencies, read.peerDependencies, read.optionalDependencies];
  for (const [name, specifier] of asked.flatMap((field) => Object.entries(field ?? {}))) {
    if (/^(?:workspace|catalog):/.test(specifier)) {
      problems.push(problem(path, `Only this repo can install ${name} ${specifier}`));
    } else if (shippedPackages.includes(name)) {
      if (specifier !== version) {
        problems.push(problem(path, `Asks for ${name} ${specifier}, not ${version}`));
      }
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

/** The made-up logo of a starter, which was drawn here and is under our own licence. */
const ownLogo = /^inkframe-starter-[^/]+\/theme\/logo(?:-dark)?\.svg$/;

function makersLicence({ path, text }: VersionFile, files: VersionFile[]): Problem[] {
  if (ownLogo.test(path)) return [];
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
