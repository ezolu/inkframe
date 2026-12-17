# Indexes are generated from folders

A library has many lists of the same components: the CSS entry file, the React entry file, the records the checks and the catalogue read. Each component is a folder instead, and every such list is generated from the folders, into a `generated/` folder that git ignores. `make generate` writes them, and every other command runs it first. A package offers its components by a wildcard in `exports`, so that a new one does not change `package.json`.

Adding a component is then adding its folders. Two people adding two components never edit the same line, and no list can be out of date.

## Considered options

- **Lists kept by hand**: every new component edits the same few files, and one that is forgotten is missing without a word.
- **Generated lists committed to git**: they can be read on GitHub, but they clash in every merge and need a check that they are fresh.

## Consequences

A fresh clone has no generated files, so an editor shows missing imports until the first `make` command has run.
