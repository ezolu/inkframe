# A starter is a part of a release

InkFrame has two starters, one in HTML and one in React: small apps to copy and make your own. Each is an archive of every release, beside the packages that it is made for: `inkframe-starter-html-<version>.tar.gz` and `inkframe-starter-react-<version>.tar.gz`. So its version, its assets and its screens always fit each other, and the same checks that pass a release pass the starters that someone gets from it.

This supersedes ADR 0013 (`0013-every-part-of-a-release-carries-its-catalogue.md`) in one thing: not every part of a release carries its own `catalogue.json`. Both packages, the archive for apps without Node.js and the catalogue do. The HTML starter has it in its folder `inkframe/`, and the React starter gets it with the packages. The rest of 0013 stands.

- **The HTML starter is complete.** It holds its screens, the styles of its theme, and the whole of the archive for apps without Node.js in its folder `inkframe/`, whose `VERSION` says which one it is. A file server is all that it needs.
- **The React starter names two exact versions** in its `package.json`, as it is packed. It has no lockfile: until the packages are on npm, one could only name a file on someone's computer. The first install writes it.
- **Everything else belongs to whoever copied it**: the screens, the words, the data and the theme. An update replaces the folder `inkframe/`, or changes the two version numbers, and nothing more. Packaging a version fails if `inkframe/` is not the archive of that version, if the React starter's `package.json` does not name both packages at that version, or if any other file of either starter names the version (`scripts/version-checks.ts`).
- **It is source to read, and not made from the example apps.** It wears the Ink Frame, where they wear the simple layout, and it has no page about a plan, which an app may never need. Its made-up data, theme and words are copies of theirs, and a test says that they stay the same (`starters/starters.test.ts`).
- **The journeys of the example apps are its journeys too**, on what was unpacked from its archive. Its screens have the same file names and texts for that reason.

## Considered options

- **A repo for each starter**: easy to copy with one click, but a change to InkFrame and to a starter would be two changes, and nothing would say which versions fit.
- **A command that asks questions and writes an app**: less to delete afterwards, but a program to keep working, and each set of answers is an app that nobody has checked.
- **The example apps as the starters**: one app fewer to keep, but they carry every component's example and a page that shows a plan, and they import files that they share.

## Consequences

A change to a page of the example apps that a starter has too may need the same change there. The HTML archive is in a release twice, once by itself and once in the starter. Someone who copied a starter gets no later improvement of its screens, which is the point: they are theirs.
