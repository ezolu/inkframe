import { posix } from "node:path";

export interface RepoFile {
  /** From the top of the repo, with forward slashes. */
  path: string;
  text: string;
}

export interface Problem {
  path: string;
  line: number;
  message: string;
}

type Check = (file: RepoFile) => Problem[];

/** Every rule of this repo that the formatter and the linter do not know. */
export function checkRepo(files: RepoFile[]): Problem[] {
  return [
    ...files.flatMap((file) => fileChecks.flatMap((check) => check(file))),
    ...sharedFields(files),
    ...licenceCopies(files),
  ];
}

const fileChecks: Check[] = [
  machinePaths,
  manifestDependencies,
  lockedDependencies,
  registries,
  sides,
];

// A name before the slash makes it a web address or a path inside the repo.
const machinePath =
  /(?<![\w.~-])\/(?:home|Users|Volumes|var\/folders)\/\w[^\s"'`)<>]*|\b[A-Za-z]:\\+Users\\+\w[^\s"'`)<>]*/;

function machinePaths({ path, text }: RepoFile): Problem[] {
  return text.split("\n").flatMap((line, index) => {
    const found = machinePath.exec(line);
    return found ? [{ path, line: index + 1, message: `Path on one computer: ${found[0]}` }] : [];
  });
}

const dependencyFields = [
  "dependencies",
  "devDependencies",
  "peerDependencies",
  "optionalDependencies",
] as const;

type Manifest = Partial<Record<(typeof dependencyFields)[number], Record<string, string>>> & {
  version?: string;
  license?: string;
};

// Another clone, a git host or a web address: an outside contributor may not have it.
function notFromNpm(specifier: string): boolean {
  return !/^(?:npm|workspace|catalog):/.test(specifier) && /[:/]/.test(specifier);
}

function manifestDependencies({ path, text }: RepoFile): Problem[] {
  if (!isNamed(path, "package.json")) return [];
  const manifest = JSON.parse(text) as Manifest;
  return dependencyFields
    .flatMap((field) => Object.entries(manifest[field] ?? {}))
    .filter(([, specifier]) => notFromNpm(specifier))
    .map(([name, specifier]) => ({
      path,
      line: lineOf(text, `"${name}": "${specifier}"`),
      message: `Not from npm or this repo: ${name} ${specifier}`,
    }));
}

const fromElsewhere =
  /(?:^|[\s'"@])(?:(?:file|portal|ssh|git|git\+\w+|github|gitlab|bitbucket):|git@)|type: (?:directory|git)\b/;
const otherTarball =
  /(?:@|(?:tarball|specifier|version):\s*['"]?)https?:\/\/(?!registry\.npmjs\.org\/)/;

/** What make test-packed installs: the clean app has this repo's packages as they are packed. */
const cleanAppLock = "tests/clean-app.lock.yaml";
const ownArchive = /file:\.\.\/version\/ezolu-inkframe(?:-react)?-[\w.+-]+\.tgz/g;

function lockedDependencies({ path, text }: RepoFile): Problem[] {
  const ofCleanApp = path === cleanAppLock;
  if (!isNamed(path, "pnpm-lock.yaml") && !ofCleanApp) return [];
  // A workspace's dependencies are listed under its folder, which a link starts from.
  let workspace = ".";
  return text.split("\n").flatMap((whole, index) => {
    const line = ofCleanApp ? whole.replace(ownArchive, "") : whole;
    workspace = /^ {2}(\S+):$/.exec(line)?.[1] ?? workspace;
    const link = /\blink:([^\s'"]+)/.exec(line)?.[1];
    const outside = link !== undefined && posix.join("/repo", workspace, link);
    if (
      !fromElsewhere.test(line) &&
      !otherTarball.test(line) &&
      !(outside && !outside.startsWith("/repo/"))
    ) {
      return [];
    }
    return [{ path, line: index + 1, message: `Not from npm or this repo: ${whole.trim()}` }];
  });
}

function registries({ path, text }: RepoFile): Problem[] {
  if (!isNamed(path, ".npmrc") && !isNamed(path, "pnpm-workspace.yaml")) return [];
  return text.split("\n").flatMap((line, index) => {
    if (/^\s*[#;]/.test(line)) return [];
    const other = /https?:\/\/(?!registry\.npmjs\.org\b)/.test(line);
    if (!other && !fromElsewhere.test(line) && !/\blink:/.test(line)) return [];
    return [{ path, line: index + 1, message: `Not from npm or this repo: ${line.trim()}` }];
  });
}

function sharedFields(files: RepoFile[]): Problem[] {
  const manifests = files
    .filter(({ path }) => isNamed(path, "package.json"))
    .map(({ path, text }) => ({ path, text, ...(JSON.parse(text) as Manifest) }));
  const shared = manifests.find(({ path }) => path === "package.json")?.version;
  if (shared === undefined) return [];
  return manifests.flatMap(({ path, text, version, license }) => {
    const problems: Problem[] = [];
    if (version !== shared) {
      const message = `Version ${version ?? "missing"}, not ${shared}`;
      problems.push({ path, line: lineOf(text, '"version"'), message });
    }
    if (license !== "MIT") {
      problems.push({ path, line: lineOf(text, '"license"'), message: 'No "license": "MIT"' });
    }
    return problems;
  });
}

/** A package ships its own copy: pnpm adds the repo's only where no other licence is packed. */
function licenceCopies(files: RepoFile[]): Problem[] {
  const ours = files.find(({ path }) => path === "LICENSE.md")?.text;
  if (ours === undefined) return [];
  return files
    .filter(({ path, text }) => path.endsWith("/LICENSE.md") && text !== ours)
    .map(({ path }) => ({ path, line: 1, message: "Not the same as LICENSE.md" }));
}

const sideInCss =
  /(?<![\w-])(?:(?:scroll-)?(?:margin|padding)-(?:left|right)|border-(?:(?:top|bottom)-)?(?:left|right)[\w-]*|left|right)\s*:|(?:text-align|float|clear)\s*:\s*(?:left|right)\b/;
const sideInClass =
  /(?<![\w-])-?(?:(?:(?:scroll-)?[mp][lr]|left|right)-(?:\d|\[|\(|auto|px|full)|(?:text|float|clear)-(?:left|right)(?![\w-])|(?:border-[lr]|rounded-(?:[lr]|[tb][lr]))(?![a-z]))/;

function sides({ path, text }: RepoFile): Problem[] {
  const side = /\.css$/.test(path)
    ? sideInCss
    : /\.(?:tsx|jsx|html)$/.test(path)
      ? sideInClass
      : undefined;
  if (!side) return [];
  return text.split("\n").flatMap((line, index) => {
    const found = side.exec(line);
    if (!found) return [];
    const message = `Say start or end, not left or right: ${found[0]}`;
    return [{ path, line: index + 1, message }];
  });
}

function isNamed(path: string, name: string): boolean {
  return path === name || path.endsWith(`/${name}`);
}

/** The first line that holds the words, or line 1. */
function lineOf(text: string, words: string): number {
  const index = text.split("\n").findIndex((line) => line.includes(words));
  return index === -1 ? 1 : index + 1;
}
