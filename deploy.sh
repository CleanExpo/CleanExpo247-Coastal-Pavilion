#!/usr/bin/env bash
# Deploy the hall to Vercel production, but only if every inline page script parses.
# Usage: ./deploy.sh            (deploy)
#        ./deploy.sh --check    (parse check only)
set -euo pipefail
cd "$(dirname "$0")"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
python - "$tmp/inline.cjs" <<'PY'
import re, sys
s = open("index.html", encoding="utf-8").read()
blocks = re.findall(r"<script>([\s\S]*?)</script>", s)
if not blocks:
    sys.exit("no inline scripts found: the check would prove nothing")
open(sys.argv[1], "w", encoding="utf-8").write("\n;\n".join(blocks))
print(f"{len(blocks)} inline script(s) found")
PY
node --check "$tmp/inline.cjs"
echo "page script parses"
[ "${1:-}" = "--check" ] && exit 0
vercel deploy --prod --yes --scope unite-group
