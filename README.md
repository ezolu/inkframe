# InkFrame

InkFrame is a design system for web apps: one design, for plain HTML and for React. It is at its very start: the first design tokens and one button, in HTML and in React, with the checks that every later component goes through. Its design is awaiting approval. There is no release, so there is nothing to install in an app yet.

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

`make check` is what CI runs. `make check-fast` takes about a second and covers formatting, lint, types and the repo's own rules. `make e2e` runs the browser checks in Chromium, Firefox and WebKit, and `make screenshots` compares what each component looks like. `make examples` serves the example apps at http://127.0.0.1:4173/html/ and http://127.0.0.1:4173/react/. `make` lists every command, and says which are not here yet.

## What is where

| Folder            | Holds                                                                 | Today   |
| ----------------- | --------------------------------------------------------------------- | ------- |
| `packages/tokens` | The design tokens everything else is generated from                   | Started |
| `packages/core`   | `@ezolu/inkframe`: styles, fonts, icons and optional scripts for HTML | Started |
| `packages/react`  | `@ezolu/inkframe-react`: typed React components                       | Started |
| `packages/icons`  | The icons, for React and as SVG                                       | Empty   |
| `examples`        | Each component, and a small app, in HTML and in React                 | Started |
| `starters`        | Two apps to copy                                                      | Empty   |
| `apps/docs`       | The component catalogue                                               | Empty   |
| `tests`           | Browser checks of the whole library                                   | Started |
| `scripts`         | The repo's own checks                                                 | Working |
| `docs/adr`        | The decisions, and why                                                | Started |

Every package has the same version. None is published, and each is marked private so that it cannot be by accident.

## Contributing

Read `CONTRIBUTING.md` first. Bugs and ideas go in the GitHub issues of `ezolu/inkframe`. Report a security issue as `SECURITY.md` says.

## Licence

MIT (`LICENSE.md`). The licence does not cover the names and logos: see `TRADEMARKS.md`.
