#!/bin/bash
# Positive control for the CCW range check: in a throwaway copy whose links point at another host, blvd-check must exit 1 with a red ccw range line.
set -u
src="$(pwd)"
tmp="$(mktemp -d /tmp/blvd-rangesab.XXXXXX)"
trap 'rm -rf "$tmp"' EXIT
rsync -a --exclude .git --exclude node_modules --exclude .claude "$src/" "$tmp/"
ln -s "$src/node_modules" "$tmp/node_modules"
grep -q "export const STORE = 'https://ccwonline.com.au/products/';" "$tmp/tools/coastal/ccw-range.mjs" || { echo "sabotage anchor missing: nothing was tested"; exit 2; }
sed -i '' "s#export const STORE = 'https://ccwonline.com.au/products/';#export const STORE = 'https://example.com/products/';#" "$tmp/tools/coastal/ccw-range.mjs"
grep -q "example.com/products/" "$tmp/tools/coastal/ccw-range.mjs" || { echo "sabotage not applied: nothing was tested"; exit 2; }
cd "$tmp"
out="$(node tools/coastal/blvd-check.cjs 2>&1)"; rc=$?
echo "$out"
echo "sabotaged blvd-check exit=$rc"
test "$rc" -eq 1 && echo "$out" | grep -qE '^red +ccw range'
