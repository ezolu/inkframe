#!/usr/bin/env bash
# Called by the jobs in release.yml. No step can change repository visibility.
set -euo pipefail

tag=${GITHUB_REF_NAME:?}
[[ $tag =~ ^v[1-9][0-9]*\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ ]] || { echo "Expected a stable tag from v1.0.0 onwards" >&2; exit 1; }
version=${tag#v}
case "${1:?}" in
  build)
    [[ ${VERSION:?} == "$version" ]] || { echo "Package version differs from $tag" >&2; exit 1; }
    REQUIRE_DESIGN_APPROVAL=yes make release-candidate
    ;;
  assemble)
    # A clean checkout has only this tag's archives. Keep every published stable release.
    mkdir dist/delivery
    gh api --paginate 'repos/{owner}/{repo}/releases?per_page=100' \
      --jq '.[] | select(.draft == false and .prerelease == false) | .tag_name' > dist/tags
    while IFS= read -r previous; do
      [[ $previous =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || continue
      [[ $previous != "$tag" ]] || { echo "Already released" >&2; exit 1; }
      name="inkframe-catalogue-${previous#v}.tar.gz"
      gh release download "$previous" --pattern "$name" --dir "dist/releases/${previous#v}"
    done < dist/tags
    node scripts/release.ts
    cp -R "dist/releases/$version" dist/delivery/release
    cp scripts/wrangler.json dist/delivery/
    tar -C dist/delivery -cf candidate.tar release site wrangler.json
    echo "digest=$(sha256sum candidate.tar | cut -d' ' -f1)" >> "$GITHUB_OUTPUT"
    ;;
  approve)
    [[ ${APPROVED_TAG:-} == "$tag" ]] || { echo "Missing approval for $GATE at $tag" >&2; exit 1; }
    ;;
  verify)
    actual=$(node -p 'require("node:crypto").createHash("sha256").update(require("node:fs").readFileSync("candidate.tar")).digest("hex")')
    [[ $actual == "${DIGEST:?}" ]] || { echo "Candidate differs from the tested artifact" >&2; exit 1; }
    ;;
  npm)
    for package in "release/ezolu-inkframe-$version.tgz" "release/ezolu-inkframe-react-$version.tgz"; do
      npm publish "$package" --access public --ignore-scripts --registry https://registry.npmjs.org
    done
    ;;
  github)
    gh release create "$tag" --verify-tag --title "InkFrame $version" --notes-file release/RELEASE-NOTES.md release/*
    ;;
  catalogue)
    : "${CLOUDFLARE_API_TOKEN:?}" "${CLOUDFLARE_ACCOUNT_ID:?}"
    npx --yes --ignore-scripts wrangler@4.176.0 deploy --config wrangler.json
    ;;
  *) exit 1 ;;
esac
