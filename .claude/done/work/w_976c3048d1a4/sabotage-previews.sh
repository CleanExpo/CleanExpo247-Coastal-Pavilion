#!/bin/bash
# Positive control for C9: in a throwaway copy with the screen previews removed, blvd-check must exit 1 with a red previews line.
set -u
src="$(pwd)"
tmp="$(mktemp -d /tmp/blvd-prevsab.XXXXXX)"
trap 'rm -rf "$tmp"' EXIT
rsync -a --exclude .git --exclude node_modules --exclude .claude "$src/" "$tmp/"
ln -s "$src/node_modules" "$tmp/node_modules"
python3 - "$tmp/tools/coastal/expo.mjs" <<'PY' || { echo "sabotage patch failed: nothing was tested"; exit 2; }
import re, sys, pathlib
p = pathlib.Path(sys.argv[1]); s = p.read_bytes().decode("utf-8")
s, n = re.subn(r"if\(z\.film\)\{const v=document\.createElement\('video'\).*?mesh\.userData\.preview=v\}", "", s, flags=re.S)
assert n == 1, f"sabotage removed {n} preview blocks, expected 1"
p.write_bytes(s.encode("utf-8"))
PY
cd "$tmp"
! grep -q "mesh.userData.preview=v" tools/coastal/expo.mjs || { echo "preview still present in copy: nothing was tested"; exit 2; }
out="$(node tools/coastal/blvd-check.cjs 2>&1)"; rc=$?
echo "$out"
echo "sabotaged blvd-check exit=$rc"
test "$rc" -eq 1 && echo "$out" | grep -qE '^red +previews'
