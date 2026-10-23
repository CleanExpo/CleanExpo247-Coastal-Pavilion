#!/bin/bash
# Positive control for the live-price check: a throwaway copy that shows prices ten times too high must turn the ccw live line red.
set -u
src="$(pwd)"
tmp="$(mktemp -d /tmp/blvd-livesab.XXXXXX)"
trap 'rm -rf "$tmp"' EXIT
rsync -a --exclude .git --exclude node_modules --exclude .claude "$src/" "$tmp/"
ln -s "$src/node_modules" "$tmp/node_modules"
grep -q "item.cents / 100" "$tmp/tools/coastal/ccw-range.mjs" || { echo "sabotage anchor missing: nothing was tested"; exit 2; }
sed -i '' "s#item.cents / 100#item.cents / 10#" "$tmp/tools/coastal/ccw-range.mjs"
grep -q "item.cents / 10)" "$tmp/tools/coastal/ccw-range.mjs" || { echo "sabotage not applied: nothing was tested"; exit 2; }
cd "$tmp"
out="$(node tools/coastal/blvd-check.cjs 2>&1)"; rc=$?
echo "$out"
echo "sabotaged blvd-check exit=$rc"
test "$rc" -eq 1 && echo "$out" | grep -qE '^red +ccw live'
