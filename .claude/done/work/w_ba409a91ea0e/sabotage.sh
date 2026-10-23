#!/bin/bash
# Positive control for C3: in a throwaway copy where buildBoulevard returns nothing, blvd-check must exit 1 with a red booths line.
set -u
src="$(pwd)"
tmp="$(mktemp -d /tmp/blvd-sabotage.XXXXXX)"
trap 'rm -rf "$tmp"' EXIT
rsync -a --exclude .git --exclude node_modules --exclude .claude "$src/" "$tmp/"
ln -s "$src/node_modules" "$tmp/node_modules"
python3 - "$tmp/tools/coastal/boulevard.mjs" <<'PY'
import sys, pathlib
p = pathlib.Path(sys.argv[1]); s = p.read_text()
old = "export async function buildBoulevard(scene,camera){"
assert s.count(old) == 1, "sabotage anchor missing"
p.write_text(s.replace(old, old + "return {booths:[],footprints:[],update(){},errors:[]};", 1))
PY
cd "$tmp"
out="$(node tools/coastal/blvd-check.cjs 2>&1)"; rc=$?
echo "$out"
echo "sabotaged blvd-check exit=$rc"
test "$rc" -eq 1 && echo "$out" | grep -qE '^red +booths +0 dressed'
