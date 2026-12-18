import { expect, test } from "vite-plus/test";
import { checkRepo } from "./repo-checks.ts";

// Paths are put together here, so that the check does not find them in this file.
const linuxHome = ["", "home", "mara", "work"].join("/");

test("a path on someone's computer is reported with its file and line", () => {
  const files = [{ path: "docs/setup.md", text: `First line\nOpen ${linuxHome}/app\n` }];

  expect(checkRepo(files)).toEqual([
    { path: "docs/setup.md", line: 2, message: `Path on one computer: ${linuxHome}/app` },
  ]);
});

test.each([
  ["macOS", ["", "Users", "mara", "app"].join("/")],
  ["a macOS disk", ["", "Volumes", "Work", "app"].join("/")],
  ["a macOS temporary folder", ["", "var", "folders", "x1", "app"].join("/")],
  ["Windows", ["C:", "Users", "mara", "app"].join("\\")],
  ["Windows, inside JSON", ["C:", "Users", "mara", "app"].join("\\\\")],
  ["a file URL", `file://${linuxHome}/app`],
])("a path from %s is reported", (_, path) => {
  expect(checkRepo([{ path: "notes.md", text: `See "${path}".` }])).toHaveLength(1);
});

test("web addresses and paths inside the repo are left alone", () => {
  const text = [
    "https://example.com/home/settings",
    'import { start } from "./home/start.ts";',
    "packages/react/src/index.ts",
  ].join("\n");

  expect(checkRepo([{ path: "notes.md", text }])).toEqual([]);
});

test("a package.json takes dependencies from npm and this repo alone", () => {
  const manifest = {
    homepage: "https://example.com",
    repository: "git+https://example.com/a/b.git",
    dependencies: { a: "1.2.3", b: "workspace:*", c: "catalog:", d: "npm:@scope/d@2.0.0" },
    devDependencies: { near: "file:../near", shared: "link:../shared" },
    peerDependencies: { hidden: "git+ssh://git@example.com/a/hidden.git" },
    optionalDependencies: { short: "someone/short", packed: "https://example.com/packed.tgz" },
  };
  const text = JSON.stringify(manifest, null, 2);

  expect(checkRepo([{ path: "packages/x/package.json", text }])).toEqual([
    expect.objectContaining({ line: 11, message: "Not from npm or this repo: near file:../near" }),
    expect.objectContaining({ line: 12 }),
    expect.objectContaining({ line: 15 }),
    expect.objectContaining({ line: 18 }),
    expect.objectContaining({ line: 19 }),
  ]);
});

test("a lockfile links the workspaces of this repo and nothing outside it", () => {
  const text = `lockfileVersion: '9.0'

importers:

  packages/react:
    dependencies:
      core:
        specifier: workspace:*
        version: link:../core
      near:
        specifier: link:../../../near
        version: link:../../../near

packages:

  'near@file:../near':
    resolution: {directory: ../near, type: directory}

  'hidden@git+ssh://git@example.com/a/hidden.git#1':
    resolution: {commit: '1', repo: git@example.com:a/hidden.git, type: git}

  packed@https://example.com/packed.tgz:
    resolution: {tarball: https://example.com/packed.tgz}

  old@1.0.0:
    resolution: {tarball: https://registry.npmjs.org/old/-/old-1.0.0.tgz}
    deprecated: See https://example.com/new
`;

  const lines = checkRepo([{ path: "pnpm-lock.yaml", text }]).map(({ line }) => line);

  expect(lines).toEqual([11, 12, 16, 17, 19, 20, 22, 23]);
});

test("the clean app's lockfile may hold this repo's own packed packages, and nothing else from a folder", () => {
  const text = `importers:

  .:
    dependencies:
      '@ezolu/inkframe':
        specifier: file:../version/ezolu-inkframe-1.2.3.tgz
        version: file:../version/ezolu-inkframe-1.2.3.tgz
      near:
        specifier: file:../version/near-1.2.3.tgz
        version: file:../version/near-1.2.3.tgz

packages:

  '@ezolu/inkframe-react@file:../version/ezolu-inkframe-react-1.2.3.tgz':
    resolution: {tarball: file:../version/ezolu-inkframe-react-1.2.3.tgz}

  packed@https://example.com/packed.tgz:
    resolution: {tarball: https://example.com/packed.tgz}
`;

  const lines = checkRepo([{ path: "tests/clean-app.lock.yaml", text }]).map(({ line }) => line);

  expect(lines).toEqual([9, 10, 17, 18]);
});

test.each([
  [".npmrc", "@scope:registry=https://npm.example.com/"],
  ["pnpm-workspace.yaml", 'registries:\n  "@scope": https://npm.example.com/'],
  ["pnpm-workspace.yaml", "overrides:\n  near: file:../near"],
])("%s names no other registry and no local folder: %s", (path, text) => {
  expect(checkRepo([{ path, text }])).toHaveLength(1);
});

test("every package has the repo's version and licence", () => {
  const manifest = (version: string, license?: string) => JSON.stringify({ version, license });
  const files = [
    { path: "package.json", text: manifest("1.2.0", "MIT") },
    { path: "packages/same/package.json", text: manifest("1.2.0", "MIT") },
    { path: "packages/behind/package.json", text: manifest("1.1.0", "MIT") },
    { path: "packages/unlicensed/package.json", text: manifest("1.2.0") },
  ];

  expect(checkRepo(files)).toEqual([
    { path: "packages/behind/package.json", line: 1, message: "Version 1.1.0, not 1.2.0" },
    { path: "packages/unlicensed/package.json", line: 1, message: 'No "license": "MIT"' },
  ]);
});

test("a package's own copy of the licence is the repo's, word for word", () => {
  const files = [
    { path: "LICENSE.md", text: "MIT License" },
    { path: "packages/same/LICENSE.md", text: "MIT License" },
    { path: "packages/other/LICENSE.md", text: "MIT Licence" },
  ];

  expect(checkRepo(files)).toEqual([
    { path: "packages/other/LICENSE.md", line: 1, message: "Not the same as LICENSE.md" },
  ]);
});

test("styles that name a side are reported, since Arabic and Urdu turn the page round", () => {
  const css = [
    ".a { margin-left: 4px; }",
    ".b {",
    "  right: 0;",
    "  text-align: left;",
    "  border-top-right-radius: 4px;",
    "  margin-inline-start: 4px;",
    "  inset-inline-end: 0;",
    "}",
  ].join("\n");
  const tsx = [
    '<p className="ml-4" />',
    '<p className="hover:-left-[2px]" />',
    '<p className="text-right rounded-tl-lg" />',
    '<p className="ms-4 start-2 text-start">The left-hand side</p>',
  ].join("\n");

  const problems = checkRepo([
    { path: "a.css", text: css },
    { path: "a.tsx", text: tsx },
  ]);

  expect(problems.map(({ path, line }) => `${path}:${line}`)).toEqual([
    "a.css:1",
    "a.css:3",
    "a.css:4",
    "a.css:5",
    "a.tsx:1",
    "a.tsx:2",
    "a.tsx:3",
  ]);
});
