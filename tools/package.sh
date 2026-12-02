#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
project=huawei-ax3-pro-ui-translate
files=(manifest.json dictionary.js translate.js content.js LICENSE)
version=$(jq -er .version manifest.json)
archive="dist/$project-$version.zip"
mkdir -p dist

# Stage a fresh archive so removed files cannot survive a rebuild.
work=$(mktemp -d "dist/.package.XXXXXX")
trap 'rm -rf -- "$work"' EXIT
mkdir "$work/$project"
cp -- "${files[@]}" "$work/$project/"
(cd "$work" && zip -q -r extension.zip "$project")
mv -- "$work/extension.zip" "$archive"
printf '%s\n' "$archive"
