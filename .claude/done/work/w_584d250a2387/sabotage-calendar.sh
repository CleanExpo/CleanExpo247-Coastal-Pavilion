#!/bin/bash
# Positive control for the calendar check: a throwaway copy whose calendar data carries an excluded business must turn the calendar line red.
set -u
src="$(pwd)"
tmp="$(mktemp -d /tmp/blvd-calsab.XXXXXX)"
trap 'rm -rf "$tmp"' EXIT
rsync -a --exclude .git --exclude node_modules --exclude .claude "$src/" "$tmp/"
ln -s "$src/node_modules" "$tmp/node_modules"
python3 - "$tmp/tools/coastal/industry-calendar.json" <<'EOF' || { echo "sabotage not applied: nothing was tested"; exit 2; }
import json, sys
p = sys.argv[1]; d = json.load(open(p))
e = dict(d['events'][0]); e['title'] = 'WRT course by Coach8'; d['events'].insert(0, e)
json.dump(d, open(p, 'w'))
EOF
grep -q "Coach8" "$tmp/tools/coastal/industry-calendar.json" || { echo "sabotage not applied: nothing was tested"; exit 2; }
cd "$tmp"
out="$(node tools/coastal/blvd-check.cjs 2>&1)"; rc=$?
echo "$out"
echo "sabotaged blvd-check exit=$rc"
test "$rc" -eq 1 && echo "$out" | grep -qE '^red +calendar'
