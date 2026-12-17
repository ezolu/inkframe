# InkFrame

InkFrame is a design system for web apps: one design, for plain HTML and for React. It is at its very start. The repo, its checks and its decisions are here. No token, component or release is, so there is nothing to use in an app yet.

## Work on it

You need:

- git and make
- Node.js 24.11 or a later 24 (`.node-version` names the one CI uses)
- [pnpm](https://pnpm.io/installation) 11 or later, which fetches the exact version this repo pins

In a clone of the repo:

```bash
pnpm install
make check
```

`make check` is what CI runs. `make check-fast` takes about a second and covers formatting, lint, types and the repo's own rules. `make` lists every command, and says which are not here yet.

## What is where

| Folder            | Holds                                                                 | Today   |
| ----------------- | --------------------------------------------------------------------- | ------- |
| `packages/tokens` | The design tokens everything else is generated from                   | Empty   |
| `packages/core`   | `@ezolu/inkframe`: styles, fonts, icons and optional scripts for HTML | Empty   |
| `packages/react`  | `@ezolu/inkframe-react`: typed React components                       | Empty   |
| `packages/icons`  | The icons, for React and as SVG                                       | Empty   |
| `examples`        | Each component, and a small app, in HTML and in React                 | Empty   |
| `starters`        | Two apps to copy                                                      | Empty   |
| `apps/docs`       | The component catalogue                                               | Empty   |
| `tests`           | Browser checks of the whole library                                   | Empty   |
| `scripts`         | The repo's own checks                                                 | Working |
| `docs/adr`        | The decisions, and why                                                | Started |

Every package has the same version. None is published, and each is marked private so that it cannot be by accident.

## Contributing

Read `CONTRIBUTING.md` first. Bugs and ideas go in the GitHub issues of `ezolu/inkframe`. Report a security issue as `SECURITY.md` says.

## Licence

MIT (`LICENSE.md`). The licence does not cover the names and logos: see `TRADEMARKS.md`.
