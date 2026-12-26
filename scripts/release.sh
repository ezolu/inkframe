#!/usr/bin/env bash
# Called by the jobs in release.yml. No step can change repository visibility.
set -euo pipefail

tag=${GITHUB_REF_NAME:?}
kind=development
version=${tag#v}
version=${version%%-*}
if [[ $version =~ ^[1-9][0-9]*\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ ]]; then
  if [[ $tag == "v$version" ]]; then kind=stable
  elif [[ $tag =~ ^v[0-9]+\.[0-9]+\.[0-9]+-catalogue\.[a-f0-9]{40}$ ]]; then kind=catalogue
  fi
fi
if [[ $1 == classify ]]; then echo "kind=$kind"; exit 0; fi
[[ $kind != development ]] || { echo "Expected a release tag"; exit 1; }
if [[ $kind == catalogue && ( $1 == npm || $1 == github ) ]]; then
  echo "A presentation update cannot publish a package or release" >&2
  exit 1
fi
digest() {
  node -p 'require("node:crypto").createHash("sha256").update(require("node:fs").readFileSync("candidate.tar")).digest("hex")'
}

case "${1:?}" in
  build)
    [[ ${VERSION:?} == "$version" ]] || { echo "Package version differs from $tag" >&2; exit 1; }
    if [[ $kind == catalogue ]]; then make catalogue-check
    else make release-check
    fi
    ;;
  assemble)
    # A clean checkout has only this tag's archives. Keep every published stable release.
    mkdir -p dist/delivery dist/releases
    gh api --paginate 'repos/{owner}/{repo}/releases?per_page=100' \
      --jq '.[] | select(.draft == false and .prerelease == false) | .tag_name' > dist/tags
    while IFS= read -r previous; do
      [[ $previous =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || continue
      [[ $previous != "$tag" ]] || { echo "Already released" >&2; exit 1; }
      name="inkframe-catalogue-${previous#v}.tar.gz"
      gh release download "$previous" --pattern "$name" --dir "dist/releases/${previous#v}"
    done < dist/tags
    if [[ $kind == catalogue ]]; then
      node scripts/release.ts --presentation
      items=(site wrangler.json)
    else
      node scripts/release.ts
      cp -R "dist/releases/$version" dist/delivery/release
      items=(release site wrangler.json)
    fi
    cp scripts/wrangler.json dist/delivery/
    tar -C dist/delivery -cf candidate.tar "${items[@]}"
    echo "digest=$(digest)" >> "$GITHUB_OUTPUT"
    ;;
  verify)
    actual=$(digest)
    [[ $actual == "${DIGEST:?}" ]] || { echo "Candidate differs from the tested artifact" >&2; exit 1; }
    ;;
  npm)
    missing=()
    for name in inkframe inkframe-react; do
      package="release/ezolu-$name-$version.tgz"
      status=$(curl -sS -o existing.tgz -w '%{http_code}' "https://registry.npmjs.org/@ezolu/$name/-/$name-$version.tgz")
      case "$status" in
        200) cmp "$package" existing.tgz ;;
        404) missing+=("$package") ;;
        *) echo "Registry lookup failed: $status" >&2; exit 1 ;;
      esac
    done
    # npm reads a bare folder/file.tgz as a GitHub repository. The leading ./ makes it a file.
    for package in "${missing[@]}"; do
      npm publish "./$package" --access public --ignore-scripts --registry https://registry.npmjs.org
    done
    ;;
  github)
    # List drafts too. A failed lookup must never be treated as an absent release.
    gh api --paginate 'repos/{owner}/{repo}/releases?per_page=100' \
      --jq ".[] | select(.tag_name == \"$tag\")" > existing.json
    if [[ ! -s existing.json ]]; then
      gh release create "$tag" --draft --verify-tag --title "InkFrame $version" --notes-file release/RELEASE-NOTES.md
      missing=(release/*)
    else
      node --input-type=module > missing <<'NODE'
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
const release = JSON.parse(readFileSync("existing.json", "utf8"));
const notes = readFileSync("release/RELEASE-NOTES.md", "utf8");
if (release.prerelease || release.body.trimEnd() !== notes.trimEnd()) throw Error("Unexpected release notes or prerelease");
const files = new Set(readdirSync("release"));
for (const {name, digest} of release.assets) {
  if (!files.delete(name)) throw Error("Unexpected asset: " + name);
  const hash = createHash("sha256").update(readFileSync("release/" + name)).digest("hex");
  if (digest !== "sha256:" + hash) throw Error("Asset differs: " + name);
}
if (!release.draft && files.size) throw Error("Incomplete published release");
if (release.draft) for (const name of files) console.log("release/" + name);
NODE
      if [[ $(node -p 'require("./existing.json").draft') == false ]]; then exit 0; fi
      missing=()
      while IFS= read -r file; do missing+=("$file"); done < missing
    fi
    if (( ${#missing[@]} )); then gh release upload "$tag" "${missing[@]}"; fi
    gh release edit "$tag" --draft=false
    ;;
  catalogue)
    : "${CLOUDFLARE_API_TOKEN:?}" "${CLOUDFLARE_ACCOUNT_ID:?}"
    npx --yes --ignore-scripts wrangler@4.176.0 deploy --config wrangler.json
    ;;
  *) exit 1 ;;
esac
