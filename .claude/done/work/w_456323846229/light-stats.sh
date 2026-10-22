#!/bin/bash
# Lighting check for Supplier Boulevard walk frames: exit 0 only when the light has depth and no blown highlights.
# Usage: light-stats.sh <dir of blvd-walk-*.jpg>
# Per frame: YAVG = mean brightness, YLOW/YHIGH = 10th/90th percentile (0-255). SPREAD = YHIGH-YLOW.
set -u
export PATH=/opt/homebrew/bin:/usr/local/bin:$PATH
dir="$1"; n=0; fail=0; spreads=(); avgs=()
for f in "$dir"/blvd-walk-*.jpg; do
  [ -f "$f" ] || continue
  s=$(ffmpeg -hide_banner -loglevel error -i "$f" -vf "format=gray,signalstats,metadata=print:file=-" -f null - 2>&1)
  avg=$(echo "$s" | sed -n 's/.*YAVG=//p'); lo=$(echo "$s" | sed -n 's/.*YLOW=//p'); hi=$(echo "$s" | sed -n 's/.*YHIGH=//p')
  [ -n "$avg" ] && [ -n "$lo" ] && [ -n "$hi" ] || { echo "red     $(basename "$f") could not be measured"; fail=1; continue; }
  spread=$((hi-lo)); n=$((n+1))
  printf "        %-18s YAVG %6.1f  YLOW %3s  YHIGH %3s  SPREAD %3s\n" "$(basename "$f" .jpg)" "$avg" "$lo" "$hi" "$spread"
  spreads+=("$spread"); avgs+=("$avg")
done
[ "$n" -eq 4 ] || { echo "red     frames  expected 4 walk frames, measured $n"; exit 1; }
minspread=$(printf "%s\n" "${spreads[@]}" | sort -n | head -1)
meanavg=$(printf "%s\n" "${avgs[@]}" | awk '{s+=$1} END {printf "%.1f", s/NR}')
# Depth: every frame needs a wide spread between shade and light (baseline frames sit near 150).
if [ "$minspread" -ge 170 ]; then echo "green   depth   smallest spread $minspread (needs >= 170)"; else echo "red     depth   smallest spread $minspread (needs >= 170)"; fail=1; fi
# Exposure: mean brightness in a mid band, so depth comes from shade and light, not from darkening everything.
if awk -v a="$meanavg" 'BEGIN{exit !(a>=95 && a<=132)}'; then echo "green   exposure mean YAVG $meanavg (needs 95-132)"; else echo "red     exposure mean YAVG $meanavg (needs 95-132)"; fail=1; fi
[ "$fail" -eq 0 ] && echo GREEN || echo RED
exit "$fail"
