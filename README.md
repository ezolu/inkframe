# InkFrame

InkFrame is a design system for web apps: one design, for plain HTML and for React. It is at its very start: the design tokens, themes, the fonts, the icons, headings, text, links, code in a sentence, buttons (with icon buttons and button groups), form fields (input, textarea and select), choices (checkbox, radio and switch), what arranges a page (container, stack, grid, card, divider and split panel), the Ink Frame (app frame, sidebar, top bar and dock), a simple layout with its top navigation, the authentication layout, tabs, breadcrumbs, pagination, an app's name and a switch for Light, Dark and System, in HTML and in React, with the checks that every later component goes through. The design of these is approved. Dialogs, drawers and bottom sheets, popovers, tooltips, dropdown menus and split buttons, a date picker, a combobox and a command palette, records to read (table, list, avatar, badge, chip and stat card), alerts, banners and toasts, code blocks, keyboard shortcuts and copy buttons, file upload, progress and meters, search boxes, filter pills, segmented controls, skeletons, spinners, empty and error states, for the next version, await design approval. Nothing is published yet: version 0.2.0 is private. A maintainer packages it for you to [try in an app](#try-a-private-version).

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

`make check` is what CI runs. `make check-fast` takes about a second and covers formatting, lint, types and the repo's own rules. `make e2e` runs the browser checks in Chromium, Firefox and WebKit, and `make screenshots` compares what each component looks like. `make examples` serves the example apps, a made-up product whose journeys every version has to pass: sign in at http://127.0.0.1:4173/html/sign-in.html or http://127.0.0.1:4173/react/sign-in.html. It serves the starters too, as someone who copies one has them, at http://127.0.0.1:4173/starter-html/sign-in.html and http://127.0.0.1:4173/starter-react/sign-in.html. `make catalogue` serves the component catalogue at http://127.0.0.1:4174/, on your computer alone: every component with its examples to try and to copy, the design tokens, and a theme builder that tries an app's name, logo, accent and fonts and downloads its `theme.json` and `theme.css`. `make` lists every command.

## Try a private version

A private version is a folder that someone hands you. It holds:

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

`packages/core/README.md` and `packages/react/README.md` say how to use each package.

## Stable releases

Run `make rehearse` to try the release checks against isolated destinations. The [release guide](docs/releasing.md) covers private previews, local candidates, approvals and recovery. No local make target publishes anything.

## Start an app

A starter is a small app to copy and make your own: signing in, a way back in, a first question, an empty first screen, a table of members and settings, in the Ink Frame, in Light and Dark, and in English, Arabic and Urdu. Everything in it is made up, and once you have copied it, it is yours: no later version of InkFrame changes it. Its `README.md` says what to replace first, and how to update InkFrame in it.

In HTML, unpack it and serve the folder. It has InkFrame in it, and needs neither a build nor Node.js:

```bash
tar -xzf ~/Downloads/inkframe-starter-html-<version>.tar.gz
python3 -m http.server 8000 --directory inkframe-starter-html
```

Then open http://localhost:8000/sign-in.html. In React, unpack `inkframe-starter-react-<version>.tar.gz`. Its `package.json` names the exact version of both packages, which are not on npm yet: add them from their files as above, in a copy that you throw away.

## Upgrade an app

Follow the [upgrade guide](docs/upgrading.md) to keep your screens and words when you take a new version. See [how versions change](CONTRIBUTING.md#compatibility-after-the-first-stable-release).

## What is where

| Folder            | Holds                                                                 | Today   |
| ----------------- | --------------------------------------------------------------------- | ------- |
| `packages/tokens` | The design tokens everything else is generated from                   | Working |
| `packages/core`   | `@ezolu/inkframe`: styles, fonts, icons and optional scripts for HTML | Started |
| `packages/react`  | `@ezolu/inkframe-react`: typed React components                       | Started |
| `packages/icons`  | The icons, for React and as SVG                                       | Working |
| `examples`        | Each component, and a whole made-up product, in HTML and in React     | Working |
| `starters`        | Two apps to copy, in HTML and in React                                | Started |
| `apps/docs`       | The component catalogue, a private preview that runs on your computer | Started |
| `tests`           | Browser checks of the whole library                                   | Started |
| `scripts`         | The repo's own checks, and what packages a version                    | Working |
| `docs/adr`        | The decisions, and why                                                | Started |

Every package has the same version. None is published, and each is marked private so that it cannot be by accident.

## Contributing

Read `CONTRIBUTING.md` first. Bugs and ideas go in the GitHub issues of `ezolu/inkframe`. Report a security issue as `SECURITY.md` says.

## Licence

MIT (`LICENSE.md`). The licence does not cover the names and logos: see `TRADEMARKS.md`.
