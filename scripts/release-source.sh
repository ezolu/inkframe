#!/usr/bin/env bash
# Run both before tagging and on the protected tag. Only the tested main tree can ship.
set -euo pipefail
fail() { echo "$*" >&2; exit 1; }
presentation_files() {
    git merge-base --is-ancestor "$1" HEAD || fail "Missing release history"
    git diff --quiet "$1" HEAD -- . ':!apps/docs/src/' ':!apps/docs/*.html' ':!apps/docs/static-pages.ts' ':!docs/' ':!*.md' ':!tests/' ':!.github/' ':!scripts/release*.ts' ':!scripts/releases-site.ts' ':!scripts/release*.sh' ':!scripts/npm-readiness.mjs' ':!scripts/verify-delivery.mjs' ':!scripts/delivery.test.mjs' ':!Makefile' || fail "Package or contract changes require a new version"
    git diff --quiet "$1" HEAD -- packages examples starters || fail "Distributed sources changed"
}

if [[ ${1:-} == presentation-files ]]; then
    presentation_files "${2:?}"
    exit 0
fi

repo="repos/${GITHUB_REPOSITORY:?}"
sha=$(git rev-parse HEAD)
version=$(jq -r .version package.json)
tag=${GITHUB_REF_NAME:?}
[[ $sha == "${GITHUB_SHA:?}" && $(gh api "$repo/commits/main" --jq .sha) == "$sha" ]] || fail "Release the current main commit"
head=$(gh api "$repo/commits/$sha/pulls" --jq ".[] | select(.merged_at and .base.ref == \"main\" and .merge_commit_sha == \"$sha\") | .head.sha")
[[ $head =~ ^[a-f0-9]{40}$ ]] || fail "Expected a merged pull request on main"
tree=$(gh api "$repo/git/commits/$head" --jq .tree.sha)
[[ $tree == "$(git rev-parse HEAD^{tree})" ]] || fail "The merged tree differs from the tested pull request. Update the release branch first."
green() {
  [[ $(gh api "$repo/actions/workflows/$1.yml/runs?per_page=1&$2" --jq '.workflow_runs[0].conclusion') == success ]] || fail "Missing or unsuccessful $1 run"
}
green ci "event=pull_request&head_sha=$head"
nightly=$(gh api "$repo/actions/workflows/nightly.yml/runs?per_page=1&branch=main&status=completed" \
  --jq '.workflow_runs[0] | [.conclusion, .id] | @tsv')
if [[ ${nightly%%$'\t'*} != success ]]; then
  # The release maintainer accepted this earlier run for the 1.1.1 packages only.
  [[ $tag == v1.1.1 && $nightly == $'failure\t52496212431' ]] || fail "Missing or unsuccessful nightly run"
  echo "Using the v1.1.1 exception for nightly 52496212431" >&2
fi
latest=$(gh api "$repo/releases/latest" --jq .tag_name)
[[ $latest =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "Expected a stable previous release"
case "$tag" in
  "v$version")
    [[ $tag != "$latest" && $(printf '%s\n' "$latest" "$tag" | sort -V | tail -1) == "$tag" ]] || fail "Raise the version above $latest"
    ;;
  "v$version-catalogue.$sha")
    [[ $latest == "v$version" ]] || fail "The presentation must use the latest stable version"
    presentation_files "$latest"
    ;;
  *) fail "Unexpected tag or package version" ;;
esac
