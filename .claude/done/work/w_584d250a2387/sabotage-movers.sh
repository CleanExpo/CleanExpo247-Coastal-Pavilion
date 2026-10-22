#!/bin/bash
# Positive control for C13 (air movers): in a throwaway copy where the Razorback gets an invented airflow, blvd-check must exit 1 with a red drying lab line.
set -u
src="$(pwd)"
tmp="$(mktemp -d /tmp/blvd-movsab.XXXXXX)"
trap 'rm -rf "$tmp"' EXIT
rsync -a --exclude .git --exclude node_modules --exclude .claude "$src/" "$tmp/"
ln -s "$src/node_modules" "$tmp/node_modules"
python3 - "$tmp/tools/coastal/equipment-specs.json" <<'PY' || { echo "sabotage patch failed: nothing was tested"; exit 2; }
import json, sys
p = sys.argv[1]; d = json.load(open(p))
m = [x for x in d["airMovers"] if x["id"] == "ccw-razorback-maxxair-aam"]
assert len(m) == 1 and m[0]["airflowM3h"] is None, "anchor missing"
m[0]["airflowM3h"] = 3000
json.dump(d, open(p, "w"), indent=2)
PY
grep -q '"airflowM3h": 3000' "$tmp/tools/coastal/equipment-specs.json" || { echo "sabotage not applied: nothing was tested"; exit 2; }
cd "$tmp"
out="$(node tools/coastal/blvd-check.cjs 2>&1)"; rc=$?
echo "$out"
echo "sabotaged blvd-check exit=$rc"
test "$rc" -eq 1 && echo "$out" | grep -qE '^red +drying lab'
