# Every part of a release carries its catalogue

A release of InkFrame describes itself in one file, `catalogue.json`: every component of that release, with its properties, events, states, keyboard, guidance and examples, and every design token. The same file ships in `@ezolu/inkframe` and `@ezolu/inkframe-react` (as `catalogue.json` of each), in the archive for apps without Node.js and in the catalogue of the release, which is a fourth archive, `inkframe-catalogue-<version>.tar.gz`. `docs/catalogue-metadata.md` describes the format.

- **A tool reads the release that an app installed**, offline, from `node_modules` or from the folder that the HTML archive made. It never has to guess which version's documentation applies.
- **The catalogue reads the same file** as it opens, and draws every page from it. So what a reader sees and what a tool reads cannot differ.
- **A site of several releases is a folder for each**, named by its version, each the catalogue that was built and packaged with that release, with `releases.json` listing them. Choosing a release opens the same page in that folder, so its previews, examples and metadata change together. The first page opens the latest stable release: one with three numbers and nothing after them.
- **Packaging a version fails** if any part has no `catalogue.json`, if one describes another version or another format, or if they differ from each other (`scripts/version-checks.ts`).
- **The file says its format**, a number that is raised when a tool would have to read it differently. A field that is added does not raise it.

## Considered options

- **The records alone, as `examples/generated/records.json`**: no new file, but nothing in it says which release it describes, and it does not ship.
- **One catalogue for every release, with a release switch in its data**: one build, but a preview could only show the code of the build, not that of the chosen release.
- **Building the metadata into the catalogue's script**: one request fewer, but the catalogue would then hold a copy that a tool cannot find, and a sample release would need a build of its own.

## Consequences

Each package grows by the metadata, about 0.7 MB before compression. A change to the records' fields is a change to the format that every reader sees, and may need a new format number. A catalogue site is put together from the catalogue archives of releases that were packaged, and nothing yet does that, or publishes it.
