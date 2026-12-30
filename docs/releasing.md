# Release InkFrame

A maintainer creates one protected tag on the tested head of `main`. This authorises all destinations selected by that tag. No environment variables need setting or clearing per version. Never move or reuse a tag.

## Choose a release

- **New version.** Use `vX.Y.Z` for changes to packages, examples, metadata, starters or the public contract. This delivers both npm packages, the GitHub release and the catalogue.
- **Presentation only.** For a site change against the current version, use `vX.Y.Z-catalogue.<full main commit SHA>`. This deploys only the catalogue. The release selector still lists only published stable versions. The current presentation lives under `/current/`. Root links and the latest version’s page links open it. Temporary redirects preserve the page and query until the next stable release. Numbered folders retain their archived builds, assets and metadata. If the generated metadata differs by even one byte, cut a version.

## Before tagging

1. For a new version, set the root and every workspace manifest to the same version, run `make clean-app-lock` and put the notes under `## X.Y.Z` in `CHANGELOG.md`. Include migration steps when needed. For a presentation update, leave all versions and distributed sources alone.
2. Run `make check` and the affected journeys. Review new design baselines, [manual accessibility results](manual-review.md), rights, licences and package ownership where applicable. Scan the outgoing files for secrets and private terms. Merge through a pull request with a successful hosted `check`. Keep the branch up to date so the tested and merged trees match.
3. Release from a clean, up-to-date `main`. Resolve a failed nightly or incomplete publication first. The maintainer accepted [nightly 52496212431](https://github.com/ezolu/inkframe/actions/runs/52496212431) for the stable 1.1.1 tag alone after the Firefox field test passed 40 consecutive local runs. A different failure still blocks that tag. Check the tag before pushing. For example, these commands prepare and validate a stable release. For a presentation update append `-catalogue.$(git rev-parse HEAD)` to the tag before validation.

```sh
tag="v$(node -p 'require("./package.json").version')"
GITHUB_REF_NAME="$tag" GITHUB_REPOSITORY=ezolu/inkframe GITHUB_SHA="$(git rev-parse HEAD)" bash scripts/release-source.sh
```

Only after validation succeeds, `git tag -a "$tag" HEAD -m "InkFrame $tag" && git push origin "refs/tags/$tag"` starts delivery. Follow [Stable release](https://github.com/ezolu/inkframe/actions/workflows/release.yml). Wait for verification before another tag.

## What runs

The workflow rechecks tag protection, the merged pull request, the hosted run for its exact head, its tree and the last completed nightly. Stable releases test both package identities using npm trusted publishing on GitHub's runner. The exchange checks authentication. The registry enforces permission to publish during delivery.

`make release-check` packs the release, checks design approvals, installs the archives into clean apps and runs Chromium budgets, catalogue and release journeys. `make catalogue-check` exercises the presentation and release navigation. The nightly runs the full browser and screenshot suites. There is no manual CI dispatch before tagging.

Delivery jobs verify one candidate by artifact ID and SHA-256. npm receives the two tarballs, GitHub receives the archives and notes, and the catalogue receives the assembled site. Presentation tags skip npm and GitHub publication entirely. The final read-only job checks live downloads, npm versions and provenance, the homepage, metadata and previous version. It retries registry and edge propagation delays.

## One-time setup

- Keep pull requests, a required `check`, linear history and protection against force pushes and deletion on `main`. The sole maintainer needs zero approving reviews. Restrict creation of `v*` tags to release maintainers and prevent deletion or changes by anyone.
- Restrict each of `repository`, `npm` and `catalogue` to `v*` tags. Remove required deployment reviewers. Preserve the administrator bypass restriction. Keep the scoped Workers Static Assets token and account ID only in `catalogue`. Check the domain in `scripts/wrangler.json`.
- For both packages configure [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) for GitHub Actions, owner `ezolu`, repository `inkframe`, workflow `release.yml`, environment `npm`, allowing direct `npm publish`. Newly configured publishers need a successful trusted publish within two days. Working publisher connections persist across versions.

## Recovery and rehearsal

- If the identity check fails, check both packages' trusted publisher settings. Recreate expired entries. Keep the same tag. A source change needs a new version.
- For a configuration or transient delivery failure, use **Re-run failed jobs** on the original run. Keep the candidate. npm skips identical tarballs and rejects different bytes. GitHub resumes a matching draft. A failed verification can be retried independently. Check the public registry before retrying a partially published version.
- For a digest mismatch, missing artifact or a newer live release, stop and investigate. Never rebuild a delivered tag or deploy an older bundle over a newer release.
- `make rehearse` uses isolated substitutes and never uploads. `make release-candidate` runs the stable checks locally in a clean checkout with Docker. Keep its `dist/releases/<version>/` files local. For a private build in a separate clean checkout use `make release-private`.
