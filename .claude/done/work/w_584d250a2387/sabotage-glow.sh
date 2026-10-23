#!/bin/bash
# Positive control for C7: in a throwaway copy with the visitor glow fix removed, blvd-check must exit 1 with a red figures line.
set -u
src="$(pwd)"
tmp="$(mktemp -d /tmp/blvd-glowsab.XXXXXX)"
trap 'rm -rf "$tmp"' EXIT
rsync -a --exclude .git --exclude node_modules --exclude .claude "$src/" "$tmp/"
ln -s "$src/node_modules" "$tmp/node_modules"
python3 - "$tmp/tools/coastal" <<'PY' || { echo "sabotage patch failed: nothing was tested"; exit 2; }
import re, sys, pathlib
d = pathlib.Path(sys.argv[1]); total = 0
for name in ("expo-population.mjs", "boulevard.mjs"):
    p = d / name; s = p.read_text()
    s, n = re.subn(r";m\.emissiveIntensity=[0-9.]+", "", s)
    total += n; p.write_text(s)
assert total == 2, f"sabotage removed {total} glow settings, expected 2"
PY
cd "$tmp"
! grep -qE ";m\.emissiveIntensity=" tools/coastal/expo-population.mjs tools/coastal/boulevard.mjs || { echo "glow fix still present in copy: nothing was tested"; exit 2; }
out="$(node tools/coastal/blvd-check.cjs 2>&1)"; rc=$?
echo "$out"
echo "sabotaged blvd-check exit=$rc"
test "$rc" -eq 1 && echo "$out" | grep -qE '^red +figures'
