# InkFrame

InkFrame is a design system for web apps, one design for plain HTML and for React, under the MIT licence (`LICENSE.md`). This file is for anyone, person or agent, who changes this repo. `README.md` says how to install it, how to set up this repo and what is where.

## Build and test

**Run `make check-fast` before you finish any change.** It takes about a second.

| Command                     | What it does                                                                                                                                  |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `make check-fast`           | Vite+ (`vp check`) for formatting, lint and types, then the repo's own rules (below)                                                          |
| `make fix`                  | Formats, and fixes what the linter can                                                                                                        |
| `make test-pkg PKG=react`   | One package's unit tests, or the catalogue's with `PKG=docs`                                                                                  |
| `make check`                | `check-fast`, every unit test, every package's build and `test-packed`. CI runs it                                                            |
| `make test-packed`          | Installs the packed packages into clean HTML and React apps outside the repo, and builds those                                                |
| `make clean-app-lock`       | Writes `tests/clean-app.lock.yaml` again, which says what the clean React app installs. Run it when `test-packed` asks for it                 |
| `make e2e-spec SPEC=button` | One component's or journey's browser checks, in Docker. `ENGINE=webkit` and `SHARD=1/3` run a part                                            |
| `make e2e`                  | Every browser check, with the same options                                                                                                    |
| `make screenshots`          | Compares every screenshot, or one component's with `SPEC=button`. `SHARD=1/3` runs a part                                                     |
| `make screenshots-update`   | Takes them again, all or with `SPEC=button`. New ones are marked as awaiting design approval                                                  |
| `make examples`             | Serves the example apps and the starters, at `PORT=4173`, and the catalogue that `make build` left at `/catalogue/`                           |
| `make catalogue`            | Builds the component catalogue and serves it on this computer alone, at `PORT=4174`. It deploys nothing                                       |
| `make release-private`      | Packages the version in `package.json` to try in an app, and checks it in clean apps and every browser. Publishes nothing (`CONTRIBUTING.md`) |
| `make release-candidate`    | Checks publishable archives locally, including screenshot comparisons. Publishes nothing                                                      |
| `make rehearse`             | Exercises the release gates and destinations with temporary files (`docs/releasing.md`)                                                       |

Before a pull request merges, run `make check` in full, then the fuller checks for what changed, and say in the pull request which you ran. Once a pull request is ready, `check` scans for secrets. For changes beyond documentation it runs `make check` and the language journey and the changed components in Chromium. The nightly on changed `main` and releases run all three engines and screenshots.

The repo's own rules are in `scripts/repo-checks.ts`:

- no path from someone's computer in any file;
- no dependency from outside npm and this repo, in a `package.json`, pnpm's settings or the lockfile;
- one version and the MIT licence in every `package.json`, and the same `LICENSE.md` in each package that has one;
- styles say start and end (`margin-inline-start`, `ms-4`), never left and right, since Arabic and Urdu turn the page round.

## How the repo is laid out

- Every folder of `packages/`, `starters/` and `apps/` with a `package.json` is a pnpm workspace, and so are `examples` and `tests`. Only a dependency's first use changes the root: shared versions go in the catalog of `pnpm-workspace.yaml`.
- One folder per component: `packages/core/src/components/<name>/`, `packages/react/src/components/<name>/` and `examples/components/<name>/`. They hold `style.css` (with `script.ts` if HTML needs one, and `page.css` if it is a whole page, for what `base.css` then sets on the page), `index.tsx` with its test, and `record.ts` with `example.html` and `example.tsx`. A component folder is never named in a list kept by hand. Indexes are generated into a folder named `generated/`, which git ignores (`docs/adr/0003-indexes-are-generated-from-folders.md`).
- The example apps are one made-up product, made twice: each page is in `examples/html/` and in `examples/react/`, and is named once in `examples/pages.ts`, which the React build, its navigation and the journeys read. A text is in English in the page and in Arabic and Urdu in `examples/app/words.json`, and all data is made up. Its journeys in `tests/journeys/` are the library's acceptance tests, and a page stays within the budgets of `tests/budgets.ts`: raise one only with the reason in the pull request.
- A component's record describes it, and is all that the browser checks and the screenshots need to find it and try it (`docs/adr/0007-a-components-record-is-what-checks-it.md`). What every component must pass is the component standard, in `CONTRIBUTING.md`. `tests/components/<name>.spec.ts` is only for what a record cannot say.
- The starters, `starters/html` and `starters/react`, are apps to copy and own, and each is a part of a release (`docs/adr/0014-a-starter-is-a-part-of-a-release.md`, `starters/README.md`). Each is complete by itself and has the same six pages as the example apps, without the plan, in the Ink Frame. The journeys run on what was unpacked from its archive. A change to a page of the example apps may belong in both starters too: their data, theme and words must stay the same as the examples', which `starters/starters.test.ts` checks.
- Both versions wear the one `style.css`, under a class and custom properties that start with `ink-` (`docs/adr/0005-react-and-html-wear-the-same-stylesheet.md`).
- A token is written once, in `packages/tokens/src/<group>.json`. A new colour also goes in a pair of `packages/tokens/src/pairs.ts`, with the contrast it needs. One that follows the accent is also made in `packages/core/src/theme.ts`, which a browser runs too: nothing of Node.js goes in there.
- Light or Dark is the attribute `data-ink-appearance` on the `html` element (`docs/adr/0006-the-page-itself-holds-the-appearance.md`). A style takes a token and never asks which it is. A transition or an animation takes its time from a motion token, which is `0ms` under reduced motion. One that loops, such as a spinner, also runs only under `prefers-reduced-motion: no-preference`, so that it stands still rather than flickering.
- What only a screen reader should hear goes through `packages/core/src/announce.ts`, in HTML and in React alike.
- A package's `exports` point at its source, and `publishConfig.exports` at `dist/` once it is packed. Change both together.
- A package with something to generate or build has a `generate` or `build` script, and `make` runs it. A build goes in `dist/`, the one folder a package ships.
- `scripts/package-version.ts` makes a version, for `make test-packed` and `make release-private` alike, and `scripts/version-checks.ts` says what one may hold. `.pnpmfile.mjs` takes out of a packed `package.json` what only this repo can use.
- A font, an SVG or a script with icons in it ships with its maker's licence in its folder of `dist/`, or in one above it. A stylesheet with an icon in it names that licence file in a comment that starts with `/*!`, which most builds keep. Each package that ships also has its own copy of `LICENSE.md`.
- The fonts are copied from Fontsource's packages by `packages/core/scripts/fonts.ts`, which says which files, and which characters bring each one to a page (`docs/adr/0010-the-app-serves-every-font.md`).
- The icons are Lucide's, made from `packages/icons` (`docs/adr/0009-every-lucide-icon-drawn-in-the-page.md`). A style that depends on the reading direction asks for `[dir="rtl"]` and never `:dir(rtl)`, which an app's build may change.
- The catalogue, `apps/docs`, is a static site made with Vite and React from InkFrame itself. It reads the records and tokens of its release, so it never names a component: a record is all a component needs for a page. Each example, and each state of its record, is previewed in a frame of its own, `preview.html`, so that the example has a window of its own width, language, direction and appearance, and shows the example's source as the release's metadata holds it; a page's settings for them are kept in its address. What a reader copies is the example's file, as the checks run it, and `tests/journeys/catalogue.spec.ts` checks that. Every origin except the public catalogue labels its pages as private previews. Its theme builder makes a theme in the browser alone, and downloads the same `theme.json` and `theme.css` that `inkframe-theme` reads and makes.
- The explorer uses the category, featured position and showcase title on each record. `apps/docs/static-pages.ts` builds the directory pages, Markdown, agent references and sitemap. Preserve query links when changing routes. See `apps/docs/README.md`.
- The catalogue draws every page from `catalogue.json`, the catalogue metadata of its release, which `make generate` writes from the records and tokens into `packages/core/src/generated/`. The same file ships in both packages, the HTML archive (and so in `inkframe/` of the HTML starter) and the catalogue's own archive, and `scripts/version-checks.ts` fails a version where they disagree (`docs/adr/0013-every-part-of-a-release-carries-its-catalogue.md`, narrowed by `docs/adr/0014-a-starter-is-a-part-of-a-release.md`, `docs/catalogue-metadata.md`). A change to its fields is a change to a format that tools read: say so in `docs/catalogue-metadata.md`.
- A stable tag runs `.github/workflows/release.yml`. Only its protected publication jobs can publish. See `docs/releasing.md`. A site of several releases has a folder for each, made by `scripts/releases-site.ts`. `tests/sample-releases.ts` makes two sample ones for the browser checks, at `/releases/` of `make examples`.
- `make test-packed` also runs `tests/upgrade.ts` on edited copies of the packed starters, with two sample releases. Keep the [sample migration](docs/migrations/sample.md) and the rehearsal together. Deprecations belong in the record and the emitted types (`CONTRIBUTING.md`).
- The scripts of `tests/package.json` stand behind `make test-packed`, `make e2e` and `make screenshots`.
- A unit test sits beside its code, named `*.test.ts` or `*.test.tsx`. Import from `vite-plus` and `vite-plus/test`, not from `vite` or `vitest`.

## Rules for every change

- Never commit secrets or the files that usually hold them: `.env` (except `.env.example`), `*.pem`, `*.key`. CI scans pull requests with gitleaks once they are ready for review.
- Never commit customer data or screenshots of real accounts. Sample people and businesses are made up.
- Sign off every commit (`git commit -s`, `CONTRIBUTING.md`).
- A security issue is reported privately (`SECURITY.md`), never in an issue or pull request.
- Use the terms of `GLOSSARY.md`. A decision that is hard to reverse is written as an ADR in `docs/adr/`.
- Say nothing works that does not yet. When something starts to, change `README.md` and this file with it.
- No `CLAUDE.local.md`, and no `.claude/settings.json` that enables plugins: each contributor chooses their own agent's skills.

## Agent skills

### Issue tracker

Issues live in the GitHub issues of `ezolu/inkframe`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage roles, each label string the same as its name. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the root. See `docs/agents/domain.md`.
