# One repo, one version, and MIT

The tokens, the HTML and React packages, the icons, the starters, the catalogue, the examples and the tests live in this one repo as pnpm workspaces.

- **Two packages are meant for people to install**: `@ezolu/inkframe` for HTML and `@ezolu/inkframe-react` for React. The names are provisional until the first release. The tokens and the icons are workspaces of their own here, and ship inside those two.
- **Every package has the same version**, and a check holds them to it. An app never has to work out which version of one goes with which of the other.
- **After the first stable release**, a compatible fix is a patch, a new component or option is a minor release, and anything that breaks an app is a major release with a guide. What a major release removes is first deprecated for at least one minor release.
- **The library is under the MIT licence**, so that any app may use it, whatever the app's own licence. The names and logos are not covered (`TRADEMARKS.md`).

## Considered options

- **A repo for each package**: a change to one token would take a pull request and a release in each.
- **A version for each package**: smaller upgrades, at the price of a table of which versions work together.
