# Release InkFrame

## Rehearse without publishing

Run `make rehearse`. The tests use temporary folders, invented versions and local substitutes for the destination commands. Their command search path has no real npm, GitHub or Cloudflare client, and they inherit no credentials. They exercise failed checks, separate missing or stale approvals, mismatched versions, changed bytes, earlier catalogues and delivery. They cannot verify service configuration or human decisions.

Run `make release-candidate` in a clean checkout with Docker after updating the version and changelog as described in [Contributing](../CONTRIBUTING.md). It checks the publishable tarballs, including the clean installs, journeys and screenshots. Inspect `dist/releases/<version>/`. Only the two npm archives have publishable manifests. Keep them local. Use a separate clean checkout for `make release-private`, which marks every package private. Neither command uploads anything.

For a shared preview while the repository is private, run **ci** manually and share the Actions run link with authorised readers. They must sign in to download the one-day `private-preview` artifact. Extract it and run `python3 -m http.server 8000 --bind 127.0.0.1` there. Check the Private preview label at http://127.0.0.1:8000/. Never put this copy on a public host. Remove any remaining previews before changing repository visibility.

## Before a tag

A pull request checks changed components in Chromium and runs the language journey unless only documentation changed. Every component must pass every applicable check in Chromium, Firefox and WebKit for a release and in the nightly. Both run all journeys and compare screenshots. The nightly runs when `main` has changed since the previous nightly.

1. Review the [manual results](manual-review.md), screenshot approvals, licences and rights, npm names and ownership, and history and archive scans. For the 1.0.0 launch the sole maintainer can review the repository and approve each destination. Later launches require a second reviewer. Record the commit and each decision. Obtain explicit permission to open the repository separately. Only a repository administrator changes visibility by hand.
2. Reserve a package name that npm has no version of. npm sets a trusted publisher only on a package that exists, so the workflow cannot publish a name's first version. An owner of the npm organisation publishes an empty `0.0.0` of that name by hand, once, with two-factor authentication, and deprecates it after the first stable version. npm may hold it as a staged version, with a stub `0.0.0-stage` of its own, until the owner approves it under Staged Packages.
3. Open the repository, if it is still private. On GitHub's Free, Pro and Team plans an environment has required reviewers only in a public repository, so the environments below are set up after it opens and before any tag.
4. Protect `main` and `v*`. Restrict tag creation to release maintainers, prevent changes and deletion, and tag only reviewed commits on main. Configure GitHub environments `repository`, `npm` and `catalogue` with required reviewers, no bypass and protected version tags only. For 1.0.0 allow the sole maintainer to approve their own run. Disable self-approval afterwards. Use the environment variables below only in their respective environments. Leave them unset until that destination is approved for this exact tag.

   | Environment | Variable set to the approved tag, e.g. v1.0.0 | Decision                                                             |
   | ----------- | --------------------------------------------- | -------------------------------------------------------------------- |
   | repository  | REPOSITORY_APPROVED_TAG                       | Repository already public with permission, GitHub release authorised |
   | npm         | NPM_APPROVED_TAG                              | Publish both packages on npm                                         |
   | catalogue   | CATALOGUE_APPROVED_TAG                        | Open or update the public site                                       |

5. Give both packages on npm a trusted publisher: organisation `ezolu`, repository `inkframe`, workflow `release.yml`, environment `npm`, with `npm publish` allowed. It works on GitHub-hosted runners alone. npm asks a new trusted publisher for its first publication within two days, so add it shortly before the tag. Should npm stage the workflow's publication all the same, an owner approves both packages under Staged Packages. Give only the catalogue environment the account variable `CLOUDFLARE_ACCOUNT_ID` and secret `CLOUDFLARE_API_TOKEN` scoped to this Workers Static Assets deployment and its custom domain. Check the domain in `scripts/wrangler.json`. Keep preview URLs and workers.dev disabled.
6. Resolve any failed nightly before releasing. Run **ci** manually on the commit to be tagged and wait for `check` to pass. A manual run includes all three engines and screenshots. A failure here is corrected by a pull request. A failure after the tag can cost the version.
7. After approval, push one new protected tag matching the packages, from `v1.0.0` onward. Wait for completion before another tag. The build refuses a private repo, runs the local candidate checks once and fails on pending screenshot decisions. It downloads every earlier stable GitHub release's catalogue and builds the version selector from the archives. Inspect the run's candidate artifact and digest. The three environment reviews must all pass before publishing starts. Approve each protected delivery job again if prompted.
8. Each delivery verifies the same artifact's SHA-256 before extraction. npm receives the tested tarballs, GitHub receives all six archives and notes, then Workers receives the assembled site. Check package integrity, release downloads and the latest and previous versions at the custom domain. Clear the three tag variables.

## If something fails

Stop subsequent tags. Record the run, tag, commit, digest and which destinations succeeded. Keep the original artifact. Never move the tag or substitute a rebuild.

- Before publication, correct configuration and rerun only failed jobs against the same artifact. A source change requires a fresh version and new approvals.
- After a partial delivery, use **Re-run failed jobs** on the original run while the artifact is available. Review the same approvals again. The protected jobs download the original artifact by ID and verify its digest. Never rerun the candidate job after delivery starts.
- The npm job downloads both versioned tarballs from the registry before publishing. It skips byte-identical files, publishes only missing packages and stops on a mismatch or lookup failure. Allow time for registry propagation before retrying.
- The GitHub job resumes a draft for this tag after checking the release notes and SHA-256 of every existing asset. It uploads only missing files and publishes the draft. It skips an already published, complete match. Unexpected assets, missing digests or different bytes stop delivery.
- On mismatch or artifact expiry, stop. Investigate before considering a new version with fresh approvals. Obtain separate approval to deprecate a broken version.
- For a failed site deployment, rerun only the failed catalogue job. If necessary roll back to the previous Workers deployment, verify the older versions and retry the approved artifact before any later tag. Never redeploy an old bundle over a newer site.

## How 1.0.0 was published

The npm job for `v1.0.0` failed before it reached npm: the script named each tarball in a form that npm reads as a GitHub repository. A script cannot change under a tag, so an owner of the npm organisation published the two tarballs of the run's candidate by hand, after checking each SHA-256 against it. **Re-run failed jobs** then let the npm job compare the registry's copies with the candidate byte for byte, publish nothing, and hand over to the GitHub release and the catalogue. The two 1.0.0 packages therefore carry no provenance from the workflow. The script has since been corrected, and the rehearsal refuses the old form.
