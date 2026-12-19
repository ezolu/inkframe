# Upgrade an app

Start with the version in `inkframe/VERSION` or your app's `package.json`. Read the release notes between that and the version you want. Check the matching catalogue for replacements before moving to a new major version. Apply each migration guide in order. [Try a sample migration](migrations/sample.md).

Open a pull request in the app that uses InkFrame. Leave apps that have never installed it alone. Keep your own pages, words, data and theme. Never unpack a starter over the app.

- **HTML** — Unpack the new `inkframe-html-<version>.tar.gz` in an empty folder. Check its `inkframe/VERSION`. Replace the entire old `inkframe/` with that folder so that removed files disappear too. Rebuild the theme with `node inkframe/theme-cli.js theme/theme.json` or download the CSS from that release's theme builder.
- **React** — In the app's core set both `@ezolu/inkframe` and `@ezolu/inkframe-react` to the same exact version. Once available on npm, run `pnpm install` and include the lockfile. For unpublished files use the [local trial instructions](../README.md#try-a-private-version) in a disposable copy.
- **Add-on** — Keep InkFrame as a peer dependency. Take the new release through the updated core. Check that both see the same version in each package's exported `catalogue.json`.

Review the diff for unintended screen or translation changes. Run your app's checks and those of the add-on. In a React starter run `pnpm run check` and `pnpm run build`. In both try the edited screens by keyboard, switch language and appearance, and check for missing assets. Merge after review. To undo the upgrade restore the previous assets and theme CSS or the previous manifest and lockfile, reinstall and rebuild. Revert any migrations that need the newer version.
