# InkFrame

InkFrame is an MIT-licensed design system for web apps. Its 64 components share one design across plain HTML and React. The [catalogue](https://inkframe.ezolu.com) shows each one with tested examples, keyboard behavior, accessibility guidance and a theme builder. The two starters demonstrate a complete sign-in and onboarding flow in English, Arabic and Urdu.

## Install

Every stable version has the same parts, all at one version number:

| Part                                      | For                                                                   | Where                                                                                  |
| ----------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `@ezolu/inkframe`                         | Apps that install packages: styles, tokens, scripts                   | npm                                                                                    |
| `@ezolu/inkframe-react`                   | React apps, beside the first                                          | npm                                                                                    |
| `inkframe-html-<version>.tar.gz`          | Apps without Node.js: the same styles and scripts, ready to be served | [GitHub Releases](https://github.com/ezolu/inkframe/releases)                          |
| `inkframe-starter-html-<version>.tar.gz`  | An app in plain HTML to copy and make your own                        | GitHub Releases                                                                        |
| `inkframe-starter-react-<version>.tar.gz` | The same app in React                                                 | GitHub Releases                                                                        |
| The catalogue                             | Every component and design token of each stable version               | [inkframe.ezolu.com](https://inkframe.ezolu.com), and as an archive in GitHub Releases |

**With a package manager**, install both packages at one exact version. An app in HTML takes the first alone:

```bash
npm install --save-exact @ezolu/inkframe @ezolu/inkframe-react
```

**Without Node.js**, download `inkframe-html-<version>.tar.gz` from the release and unpack it where your app serves its files:

```bash
tar -xzf ~/Downloads/inkframe-html-<version>.tar.gz -C public
```

`public/inkframe/inkframe.css` is then the stylesheet to link, and `public/inkframe/VERSION` says which version it is. Your app serves every file itself, the fonts and icons too, and asks no other server for anything.

`packages/core/README.md` and `packages/react/README.md` say how to use each package, and [Start an app](#start-an-app) how to begin from a starter.

## Work on it

You need:

- git and make
- Node.js 24.11 or a later 24 (`.node-version` names the one CI uses)
- [pnpm](https://pnpm.io/installation) 11 or later, which fetches the exact version this repo pins
- Docker, for the browser checks alone

In a clone of the repo:

```bash
pnpm install
make check
```

When a pull request is ready for review, CI scans for secrets. Unless only documentation changed, it runs `make check` and the language journey and checks changed components in Chromium. The nightly and release workflows run the full browser suite and compare screenshots. `make check-fast` takes about a second and covers formatting, lint, types and the repo's own rules. `make e2e` runs the browser checks in Chromium, Firefox and WebKit, and `make screenshots` compares what each component looks like. `make examples` serves the example apps, a made-up product whose journeys every version has to pass: sign in at http://127.0.0.1:4173/html/sign-in.html or http://127.0.0.1:4173/react/sign-in.html. It serves the starters too, as someone who copies one has them, at http://127.0.0.1:4173/starter-html/sign-in.html and http://127.0.0.1:4173/starter-react/sign-in.html. `make catalogue` serves the component catalogue at http://127.0.0.1:4174/, on your computer alone: a searchable component gallery with live HTML and React examples, Markdown references, design tokens and a theme builder that tries an app's name, logo, accent and fonts and downloads its `theme.json` and `theme.css`. `make` lists every command.

## Try a private version

A private version is a folder that someone hands you, of a version that is not released. It holds the parts of a release:

| File                                      | For                                                                     |
| ----------------------------------------- | ----------------------------------------------------------------------- |
| `ezolu-inkframe-<version>.tgz`            | Apps that install packages: styles, tokens, scripts                     |
| `ezolu-inkframe-react-<version>.tgz`      | React apps, beside the first                                            |
| `inkframe-html-<version>.tar.gz`          | Apps without Node.js: the same styles and scripts, ready to be served   |
| `inkframe-catalogue-<version>.tar.gz`     | The catalogue of this version, to serve on your computer                |
| `inkframe-starter-html-<version>.tar.gz`  | An app in plain HTML to copy and make your own, with this version in it |
| `inkframe-starter-react-<version>.tar.gz` | The same app in React, which names this version                         |
| `RELEASE-NOTES.md`                        | What changed                                                            |

Nobody else can install an app that depends on a file on your computer. So keep the version out of your app's repo: its files, its path, and what a package manager writes about it in `package.json` and the lockfile.

**Without Node.js**, unpack the archive where your app serves its files, and have git ignore the folder it makes in this clone alone:

```bash
tar -xzf ~/Downloads/inkframe-html-<version>.tar.gz -C public
echo "/public/inkframe/" >> "$(git rev-parse --git-path info/exclude)"
```

`public/inkframe/inkframe.css` is then the stylesheet to link, and `public/inkframe/VERSION` says which version it is.

**With npm**, install both files without saving them. `package.json` and `package-lock.json` stay as they were:

```bash
npm install --no-save ~/Downloads/ezolu-inkframe-<version>.tgz ~/Downloads/ezolu-inkframe-react-<version>.tgz
```

The next `npm install` takes them out again: repeat the command after it.

**With pnpm or Yarn**, which always save, try it in a second working copy of your app and throw that away afterwards:

```bash
git worktree add --detach ../my-app-trial
cd ../my-app-trial
pnpm add ~/Downloads/ezolu-inkframe-<version>.tgz ~/Downloads/ezolu-inkframe-react-<version>.tgz
```

Never commit `package.json` or the lockfile from that copy. To leave, run `git worktree remove --force ../my-app-trial` in your app.

Before you commit in either case, this should print nothing:

```bash
git diff --cached | grep -nE '^\+.*(file:|link:|ezolu-inkframe.*\.tgz)'
```

Both packages, the archive for apps without Node.js and the catalogue hold `catalogue.json`, which describes every component and design token of that version, for a tool or a coding agent to read from what your app installed: `node_modules/@ezolu/inkframe/catalogue.json`, or `public/inkframe/catalogue.json`. The HTML starter has it in its folder `inkframe/`, and the React starter gets it with the packages. `docs/catalogue-metadata.md` describes it.

## Stable releases

A protected version tag runs `.github/workflows/release.yml`, which tests one set of archives and, once each destination is approved, publishes those same files: the packages to npm, the archives and notes to GitHub Releases, and the catalogue to inkframe.ezolu.com.

Run `make rehearse` to try the release checks against isolated destinations. The [release guide](docs/releasing.md) covers private previews, local candidates, approvals and recovery. No local make target publishes anything.

## Start an app

A starter is a small app to copy and make your own: signing in, a way back in, a first question, an empty first screen, a table of members and settings, in the Ink Frame, in Light and Dark, and in English, Arabic and Urdu. Everything in it is made up, and once you have copied it, it is yours: no later version of InkFrame changes it. Its `README.md` says what to replace first, and how to update InkFrame in it.

Download a starter from the [release](https://github.com/ezolu/inkframe/releases). In HTML, unpack it and serve the folder. It has InkFrame in it, and needs neither a build nor Node.js:

```bash
tar -xzf ~/Downloads/inkframe-starter-html-<version>.tar.gz
python3 -m http.server 8000 --directory inkframe-starter-html
```

Then open http://localhost:8000/sign-in.html. In React, unpack `inkframe-starter-react-<version>.tar.gz`. Its `package.json` names the exact version of both packages, so `pnpm install` is all that it needs. Its `README.md` says the rest.

## Upgrade an app

Follow the [upgrade guide](docs/upgrading.md) to keep your screens and words when you take a new version. See [how versions change](CONTRIBUTING.md#compatibility-after-the-first-stable-release).

## What is where

| Folder            | Holds                                                                 |
| ----------------- | --------------------------------------------------------------------- |
| `packages/tokens` | The design tokens everything else is generated from                   |
| `packages/core`   | `@ezolu/inkframe`: styles, fonts, icons and optional scripts for HTML |
| `packages/react`  | `@ezolu/inkframe-react`: typed React components                       |
| `packages/icons`  | The icons, for React and as SVG                                       |
| `examples`        | Each component, and a whole made-up product, in HTML and in React     |
| `starters`        | Two apps to copy, in HTML and in React                                |
| `apps/docs`       | The component catalogue, which each stable version publishes          |
| `tests`           | Browser checks of the whole library                                   |
| `scripts`         | The repo's own checks, and what packages and releases a version       |
| `docs/adr`        | The decisions, and why                                                |

Every package has the same version. Each is marked private in this repo, so that none is published by accident: only the release workflow publishes, from the archives that it tested.

## Contributing

Read `CONTRIBUTING.md` first. Bugs and ideas go in the GitHub issues of `ezolu/inkframe`. Report a security issue as `SECURITY.md` says.

## Licence

MIT (`LICENSE.md`). The licence does not cover the names and logos: see `TRADEMARKS.md`.
