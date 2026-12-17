# Contributing to InkFrame

Thank you for helping. InkFrame is open source under the MIT licence (`LICENSE.md`), and so is every contribution to it.

## What we take

- Bug fixes, accessibility fixes, tests and documentation.
- New components and changes to the design, once they are agreed. Open an issue first. Say what people need to do, where you have needed it, and why the parts that are here do not serve. A maintainer approves every new component and every change people would notice in how one looks or behaves.

A control that only one app could need belongs in that app. Charts, rich-text editors and drag and drop wait until there is a real need to design for.

## How to send a change

1. Fork `ezolu/inkframe` and make a branch. `README.md` says how to set it up.
2. Keep each pull request to one change, with tests. Test what a person or a developer can observe, not class names or internal markup.
3. Run `make check`, and the fuller checks that `AGENTS.md` names for what you changed.
4. Sign off every commit with the [Developer Certificate of Origin](https://developercertificate.org), by committing with `git commit -s`. The sign-off says you wrote the change, or otherwise have the right to submit it under this licence.
5. Open a pull request. Say what it changes, and which checks you ran.

Code, fonts or icons made by someone else keep their own licence and notice. Name them in the pull request.

## Dependencies

Every dependency comes from the public npm registry or from this repo, so that anyone can install a clean clone. `make check-fast` fails on a local folder, a git address or another registry in a `package.json`, in pnpm's settings or in the lockfile, and on a path from someone's computer in any file.

Code, fonts and icons from others that a package ships keep their licence with them: put the maker's licence file in the same folder of `dist/`, such as `dist/fonts/<family>/LICENSE`. `make check` fails on a font or an SVG without one.

## Cutting a version

Whoever merges the last change of a version cuts it. From an up-to-date `main`, on a branch:

1. Set the version everywhere at once: `pnpm version 0.1.0 --recursive`. It makes no commit and no tag.
2. Add the version to the top of `CHANGELOG.md`, under `## 0.1.0`: what is new, what changed for an app that has an earlier version, and what it has to do about it.
3. Run `make check-fast`, commit both and merge them.
4. On `main`, run `make release-private`. It needs Docker.

The command makes the packages, the archive for apps without Node.js and the release notes. It fails if their versions differ, or if any of them holds a path from your computer, a credential or a dependency that others cannot install. It then installs them in clean HTML and React apps and runs every browser check on those. What passed is in `dist/releases/<version>/`, which git ignores. Hand that folder to the people who will try it; `README.md` tells them how.

It publishes nothing: no npm, no tag, no GitHub release. A version that someone has is never made again with other contents. Raise the number instead.

## Security issues

Never report a security issue in a public issue or pull request. See `SECURITY.md`.

## Names and logos

The licence does not cover our names and logos. See `TRADEMARKS.md`.
