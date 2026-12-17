# Vite+ formats, lints, type-checks and tests

One tool, Vite+ (`vp`), with one config at the root, formats and lints every file, checks types and runs the unit tests. One version of it is pinned for every workspace, and it answers in about a second, so that the check is run after every change and not only at the end.

## Considered options

- **Prettier, ESLint, `tsc` and Vitest**: better known, with more plugins, but four tools with four configs to keep in agreement, and slower.

## Consequences

What Vite+ has no rule for is written as a check of our own in `scripts/`.
