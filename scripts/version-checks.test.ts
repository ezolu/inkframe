import { expect, test } from "vite-plus/test";
import { checkVersion, type VersionFile } from "./version-checks.ts";

const core = "ezolu-inkframe-0.1.0.tgz";
const react = "ezolu-inkframe-react-0.1.0.tgz";
const html = "inkframe-html-0.1.0.tar.gz";
const catalogue = "inkframe-catalogue-0.1.0.tar.gz";
const starter = "inkframe-starter-html-0.1.0.tar.gz";
const starterReact = "inkframe-starter-react-0.1.0.tar.gz";
const manifest = { version: "0.1.0", license: "MIT", private: true };

/** The catalogue's metadata, the same in every part of a version. */
const metadata = (version = "0.1.0", components = ["button"]) =>
  JSON.stringify({
    format: 1,
    inkframe: version,
    components: components.map((name) => ({ name })),
  });
const metadataIn = {
  [core]: `${core}/dist/catalogue.json`,
  [react]: `${react}/dist/catalogue.json`,
  [html]: `${html}/catalogue.json`,
  [catalogue]: `${catalogue}/catalogue.json`,
};

const complete: Record<string, string> = {
  [`${core}/package.json`]: JSON.stringify({ name: "@ezolu/inkframe", ...manifest }),
  [`${core}/LICENSE.md`]: "MIT License",
  [`${core}/dist/inkframe.css`]: ".ink-button {}",
  [metadataIn[core]]: metadata(),
  [`${react}/package.json`]: JSON.stringify({
    name: "@ezolu/inkframe-react",
    ...manifest,
    dependencies: { "@base-ui/react": "1.9.0" },
    peerDependencies: { "@ezolu/inkframe": "0.1.0", react: "^19" },
  }),
  [`${react}/LICENSE.md`]: "MIT License",
  [metadataIn[react]]: metadata(),
  [`${html}/VERSION`]: "0.1.0\n",
  [`${html}/LICENSE.md`]: "MIT License",
  [`${html}/inkframe.css`]: ".ink-button {}",
  [metadataIn[html]]: metadata(),
  [`${catalogue}/LICENSE.md`]: "MIT License",
  [`${catalogue}/assets/licences.md`]: "React MIT License",
  [`${catalogue}/index.html`]: "<!doctype html>",
  [metadataIn[catalogue]]: metadata(),
  [`${starter}/LICENSE.md`]: "MIT License",
  [`${starter}/index.html`]: "<!doctype html>",
  [`${starter}/theme/logo.svg`]: "<svg/>",
  [`${starter}/theme/logo-dark.svg`]: "<svg/>",
  [`${starterReact}/LICENSE.md`]: "MIT License",
  [`${starterReact}/package.json`]: starterManifest(),
  [`${starterReact}/theme/logo.svg`]: "<svg/>",
  "RELEASE-NOTES.md": "# InkFrame 0.1.0\n\nThe first button.\n",
};

/** The package.json of the React starter, with the two packages that it names. */
function starterManifest(dependencies: Record<string, string> = {}): string {
  const named = { "@ezolu/inkframe": "0.1.0", "@ezolu/inkframe-react": "0.1.0", ...dependencies };
  return JSON.stringify({ ...manifest, dependencies: named });
}

/** What is wrong with a complete version 0.1.0 after these files change; undefined takes one out. */
function problemsWith(
  changes: Record<string, string | undefined>,
  computer: string[] = [],
  publish = false,
) {
  const changed = { ...complete, ...changes };
  // The starter for HTML holds that archive, as packaging puts it there.
  const held = Object.entries(changed)
    .filter(([path]) => path.startsWith(`${html}/`) && changed[`${starter}/index.html`])
    .map(([path, text]) => [path.replace(html, `${starter}/inkframe`), text] as const);
  const files: VersionFile[] = Object.entries({
    ...changed,
    ...Object.fromEntries(held),
    ...changes,
  }).flatMap(([path, text]) => (text === undefined ? [] : [{ path, text }]));
  return checkVersion("0.1.0", files, computer, publish).map(
    ({ path, message }) => `${path}: ${message}`,
  );
}

function reactWith(fields: object): Record<string, string> {
  const path = `${react}/package.json`;
  return { [path]: JSON.stringify({ ...JSON.parse(complete[path]!), ...fields }) };
}

test("a complete version has no problems", () => {
  expect(problemsWith({})).toEqual([]);
});

test.each([
  ["a package", reactWith({ version: "0.2.0" }), `${react}/package.json: Version 0.2.0, not 0.1.0`],
  ["the archive", { [`${html}/VERSION`]: "0.2.0\n" }, `${html}/VERSION: Version 0.2.0, not 0.1.0`],
  [
    "the notes",
    { "RELEASE-NOTES.md": "# InkFrame 0.2.0\n" },
    'RELEASE-NOTES.md: Does not start with "# InkFrame 0.1.0"',
  ],
  [
    "what the React package asks for",
    reactWith({ peerDependencies: { "@ezolu/inkframe": "0.2.0" } }),
    `${react}/package.json: Asks for @ezolu/inkframe 0.2.0, not 0.1.0`,
  ],
])("a different version of %s is reported", (_, changes, problem) => {
  expect(problemsWith(changes)).toEqual([problem]);
});

test.each([core, react, html, catalogue, starter, starterReact, "RELEASE-NOTES.md"])(
  "a version without %s is incomplete",
  (name) => {
    const gone = Object.keys(complete).filter((path) => path.split("/")[0] === name);

    expect(problemsWith(Object.fromEntries(gone.map((path) => [path, undefined])))).toContain(
      `${name}: Missing`,
    );
  },
);

test("a file that is no part of a version is reported", () => {
  expect(problemsWith({ "ezolu-inkframe-0.0.9.tgz/LICENSE.md": "MIT License" })).toEqual([
    "ezolu-inkframe-0.0.9.tgz: No part of version 0.1.0",
  ]);
});

test.each([
  ["of this repo that does not ship", { "@ezolu/inkframe-icons": "0.1.0" }],
  ["named by this repo's own settings", { near: "workspace:*" }],
  ["from a folder", { near: "file:../near" }],
  ["from a git host", { near: "someone/near" }],
])("a dependency %s is reported", (_, dependencies) => {
  expect(problemsWith(reactWith({ dependencies }))).toHaveLength(1);
});

test("a package that npm would accept is reported", () => {
  expect(problemsWith(reactWith({ private: false }))).toEqual([
    `${react}/package.json: Not marked private, so npm would publish it`,
  ]);
});

test("a path on a computer is reported, also one that only this computer has", () => {
  const usual = ["", "home", "mara", "app"].join("/");
  const path = `${core}/dist/inkframe.css`;

  expect(problemsWith({ [path]: `/* ${usual} */` })).toHaveLength(1);
  expect(problemsWith({ [path]: "/* /builds/inkframe/src */" }, ["/builds/inkframe"])).toEqual([
    `${path}: Path on this computer: /builds/inkframe`,
  ]);
});

// Put together here, so that a scan for secrets does not find them in this file.
test.each([
  ["a private key", ["-----BEGIN", "PRIVATE KEY-----"].join(" ")],
  ["an npm token", `npm_${"a1B2".repeat(9)}`],
  ["a GitHub token", `ghp_${"a1B2".repeat(9)}`],
  ["a registry sign-in", "//registry.npmjs.org/:_authToken=abc"],
])("%s is reported without being printed", (_, secret) => {
  const problems = problemsWith({ [`${html}/inkframe.js`]: `const a = "${secret}";` });

  expect(problems).toEqual([`${html}/inkframe.js: Looks like a credential`]);
});

test.each([".env", ".npmrc", "server.key", "server.pem"])("a file named %s is reported", (name) => {
  expect(problemsWith({ [`${core}/dist/${name}`]: "" })).toEqual([
    `${core}/dist/${name}: Looks like a credential`,
  ]);
});

test("every archive holds the licence", () => {
  expect(problemsWith({ [`${html}/LICENSE.md`]: undefined })).toEqual([`${html}: No LICENSE.md`]);
});

test("the archive for apps without Node.js says its version", () => {
  expect(problemsWith({ [`${html}/VERSION`]: undefined })).toEqual([`${html}: No VERSION`]);
});

test("a font or an icon has its maker's licence beside it or in a folder above", () => {
  const font = `${html}/fonts/plain/plain.woff2`;
  const icon = `${html}/icons/arrows/left.svg`;

  expect(problemsWith({ [font]: "", [icon]: "" })).toEqual([
    `${font}: No licence of its maker in its folder`,
    `${icon}: No licence of its maker in its folder`,
  ]);
  expect(
    problemsWith({
      [font]: "",
      [icon]: "",
      [`${html}/fonts/plain/LICENSE`]: "SIL Open Font License",
      [`${html}/icons/LICENSE.txt`]: "ISC License",
    }),
  ).toEqual([]);
});

test("a script with icons in it has their maker's licence beside it", () => {
  const script = `${react}/dist/icons/index.js`;
  const drawing = 'export const A = icon([["path", { d: "m12 19-7-7 7-7" }]]);';

  expect(problemsWith({ [script]: drawing })).toEqual([
    `${script}: No licence of its maker in its folder`,
  ]);
  expect(
    problemsWith({ [script]: drawing, [`${react}/dist/icons/LICENSE`]: "ISC License" }),
  ).toEqual([]);
  expect(problemsWith({ [script]: 'export const said = "m12 and so on";' })).toEqual([]);
});

test("a stylesheet with an icon in it says which licence of the archive covers it", () => {
  const styles = `${html}/inkframe.css`;
  const icon = ".ink-field-error::before { clip-path: path(evenodd, 'M8 .667a7 7 0 0 1 0 14z'); }";
  const notice = "/*! Drawn by Lucide. Its licence is in icons/LICENSE. */";
  const licence = { [`${html}/icons/LICENSE`]: "ISC License" };
  const missing = [`${styles}: An icon without a notice that names its maker's licence`];

  expect(problemsWith({ [styles]: icon, ...licence })).toEqual(missing);
  // Most builds keep a comment only if it starts with an exclamation mark.
  expect(problemsWith({ [styles]: notice.replace("!", "") + icon, ...licence })).toEqual(missing);
  expect(problemsWith({ [styles]: notice + icon })).toEqual(missing);
  expect(problemsWith({ [styles]: notice + icon, ...licence })).toEqual([]);

  const inlined = "a { background: url('data:image/svg+xml,%3Csvg viewBox=%220 0 24 24%22/%3E'); }";
  expect(problemsWith({ [styles]: inlined, ...licence })).toEqual(missing);
});

test.each(Object.entries(metadataIn))("%s holds the catalogue's metadata", (_, path) => {
  const [archive] = path.split("/");

  expect(problemsWith({ [path]: undefined })).toEqual([`${archive}: No catalogue.json`]);
});

test.each(Object.values(metadataIn))(
  "the catalogue's metadata in %s describes this version",
  (path) => {
    expect(problemsWith({ [path]: metadata("0.0.9") })).toEqual([
      `${path}: Describes 0.0.9, not 0.1.0`,
    ]);
  },
);

test("the catalogue and the packages describe the same components", () => {
  expect(problemsWith({ [metadataIn[catalogue]]: metadata("0.1.0", ["button", "tabs"]) })).toEqual([
    `${metadataIn[catalogue]}: Describes other components than ${metadataIn[core]}`,
  ]);
});

test("a starter's own logo needs no other licence, and any other picture in it does", () => {
  const picture = `${starter}/theme/leaf.svg`;

  expect(problemsWith({ [picture]: "<svg/>" })).toEqual([
    `${picture}: No licence of its maker in its folder`,
  ]);
  expect(problemsWith({ [`${html}/theme/logo.svg`]: "<svg/>" })).toContain(
    `${html}/theme/logo.svg: No licence of its maker in its folder`,
  );
});

test("an update of the HTML starter replaces its folder inkframe/ alone", () => {
  const inside = `${starter}/inkframe/inkframe.css`;

  expect(problemsWith({ [inside]: ".ink-button { color: red }" })).toEqual([
    `${inside}: Not the same as in ${html}`,
  ]);
  expect(problemsWith({ [inside]: undefined })).toEqual([`${inside}: Missing`]);
  expect(problemsWith({ [`${starter}/inkframe/more.css`]: "" })).toEqual([
    `${starter}/inkframe/more.css: Not the same as in ${html}`,
  ]);
  expect(problemsWith({ [`${starter}/index.html`]: "<!-- InkFrame 0.1.0 -->" })).toEqual([
    `${starter}/index.html: Names version 0.1.0, which an update would leave behind`,
  ]);
  expect(problemsWith({ [`${starter}/index.html`]: "10.1.0 and 0.1.01" })).toEqual([]);
});

test("an update of the React starter changes the two versions in its package.json alone", () => {
  const manifestFile = `${starterReact}/package.json`;

  expect(
    problemsWith({ [manifestFile]: starterManifest({ "@ezolu/inkframe-react": "^0.1.0" }) }),
  ).toEqual([`${manifestFile}: Asks for @ezolu/inkframe-react ^0.1.0, not 0.1.0`]);
  expect(problemsWith({ [manifestFile]: JSON.stringify(manifest) })).toEqual([
    `${manifestFile}: Names no @ezolu/inkframe`,
    `${manifestFile}: Names no @ezolu/inkframe-react`,
  ]);
  expect(problemsWith({ [`${starterReact}/src/app.css`]: "/* InkFrame 0.1.0 */" })).toEqual([
    `${starterReact}/src/app.css: Names version 0.1.0, which an update would leave behind`,
  ]);
});

test("the catalogue carries bundled JavaScript licences", () => {
  const path = `${catalogue}/assets/licences.md`;
  expect(problemsWith({ [path]: undefined })).toContain(
    `${catalogue}: No bundled JavaScript licences`,
  );
});

test("only both npm archives can be published in a stable release", () => {
  const packed = {
    [`${core}/package.json`]: JSON.stringify({
      ...manifest,
      name: "@ezolu/inkframe",
      private: false,
    }),
    ...reactWith({ private: false }),
  };
  expect(problemsWith(packed, [], true)).toEqual([]);
  expect(problemsWith({}, [], true)).toHaveLength(2);
  expect(
    problemsWith({ ...packed, ...reactWith({ private: false, name: "other" }) }, [], true),
  ).toHaveLength(1);
});
