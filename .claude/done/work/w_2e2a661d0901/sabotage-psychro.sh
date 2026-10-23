#!/bin/bash
# Positive control for C11: in a throwaway copy with one Hyland-Wexler coefficient nudged by 0.4 ppm, the physics tests must fail.
set -u
src="$(pwd)"
tmp="$(mktemp -d /tmp/psychro-sab.XXXXXX)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/vendor"
cp "$src/tools/coastal/psychro.mjs" "$src/tools/coastal/psychro.test.mjs" "$tmp/"
cp "$src/tools/coastal/vendor/psychrolib.cjs" "$src/tools/coastal/vendor/PSYCHROLIB-LICENSE.txt" "$tmp/vendor/"
echo '{"type":"module"}' > "$tmp/package.json"
grep -q "6.5459673 \* Math.log(T)" "$tmp/psychro.mjs" || { echo "sabotage anchor missing: nothing was tested"; exit 2; }
sed -i '' 's/6.5459673 \* Math.log(T)/6.5459700 * Math.log(T)/' "$tmp/psychro.mjs"
grep -q "6.5459700" "$tmp/psychro.mjs" || { echo "sabotage not applied: nothing was tested"; exit 2; }
cd "$tmp"
out="$(node --test --test-reporter=tap psychro.test.mjs 2>&1)"; rc=$?
echo "$out" | grep -E "^# (tests|pass|fail)|^not ok"
echo "sabotaged physics tests exit=$rc"
test "$rc" -ne 0 && echo "$out" | grep -qE "^not ok .*matches PsychroLib"
