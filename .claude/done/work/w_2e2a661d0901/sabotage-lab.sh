#!/bin/bash
# Positive control for C13: in a throwaway copy where the US pint factor is wrong, blvd-check must exit 1 with a red drying lab line.
set -u
src="$(pwd)"
tmp="$(mktemp -d /tmp/blvd-labsab.XXXXXX)"
trap 'rm -rf "$tmp"' EXIT
rsync -a --exclude .git --exclude node_modules --exclude .claude "$src/" "$tmp/"
ln -s "$src/node_modules" "$tmp/node_modules"
grep -q "PINT_L = 0.473176473" "$tmp/tools/coastal/units.mjs" || { echo "sabotage anchor missing: nothing was tested"; exit 2; }
sed -i '' 's/PINT_L = 0.473176473/PINT_L = 0.5/' "$tmp/tools/coastal/units.mjs"
grep -q "PINT_L = 0.5," "$tmp/tools/coastal/units.mjs" || { echo "sabotage not applied: nothing was tested"; exit 2; }
cd "$tmp"
out="$(node tools/coastal/blvd-check.cjs 2>&1)"; rc=$?
echo "$out"
echo "sabotaged blvd-check exit=$rc"
test "$rc" -eq 1 && echo "$out" | grep -qE '^red +drying lab'
