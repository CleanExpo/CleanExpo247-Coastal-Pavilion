#!/bin/bash
# Positive control for C3: in a throwaway copy where buildBoulevard returns nothing, blvd-check must exit 1 with a red booths line.
set -u
src="$(pwd)"
tmp="$(mktemp -d /tmp/blvd-sabotage.XXXXXX)"
trap 'rm -rf "$tmp"' EXIT
rsync -a --exclude .git --exclude node_modules --exclude .claude "$src/" "$tmp/"
ln -s "$src/node_modules" "$tmp/node_modules"
python3 - "$tmp/tools/coastal/boulevard.mjs" <<'PY' || { echo "sabotage patch failed: nothing was tested"; exit 2; }
import re, sys, pathlib
p = pathlib.Path(sys.argv[1]); s = p.read_text()
# Match the function line whatever its parameters are, so a signature change cannot silently skip the sabotage.
pat = re.compile(r"export async function buildBoulevard\([^)]*\)\{")
hits = pat.findall(s)
assert len(hits) == 1, f"sabotage anchor found {len(hits)} times"
p.write_text(pat.sub(lambda m: m.group(0) + "return {booths:[],footprints:[],update(){},errors:[]};", s, count=1))
PY
cd "$tmp"
grep -q 'return {booths:\[\],footprints' tools/coastal/boulevard.mjs || { echo "sabotage not present in copy: nothing was tested"; exit 2; }
out="$(node tools/coastal/blvd-check.cjs 2>&1)"; rc=$?
echo "$out"
echo "sabotaged blvd-check exit=$rc"
test "$rc" -eq 1 && echo "$out" | grep -qE '^red +booths +0 dressed'
