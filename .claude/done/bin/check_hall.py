"""Live checks for the 29/09 realism and UI pass. Usage: python check_hall.py SEATS|SURFACES|SMOKE|BOOTHS|OUTFITS|FPS|ENGINE|LOOK|SPEED|DESIGN|DETECT
Each check runs a measuring script against the LIVE hall and passes only on that script's own PASS line and exit 0."""
import json, os, subprocess, sys

URL = "https://cleanexpo247-hall.vercel.app/trade-hall"
JEV = "C:/Users/Disaster Recovery 4/Documents/CleanExpo247/jev"
DETECT = os.path.join(os.environ["USERPROFILE"], ".claude/skills/impeccable/scripts/detect.mjs")

STEPS = {
    "SEATS": [["node", "probe_seats.cjs", URL, "seats.live.json"]],
    "SURFACES": [["node", "probe_surfaces.cjs", URL]],
    "SMOKE": [["node", "smoke_hall.cjs", URL]],
    "BOOTHS": [["node", "probe_booths.cjs", URL]],
    "SHOP": [["node", "probe_shop.cjs", URL]],
    "CALC": [["node", "probe_calc.cjs", URL]],
    "OUTFITS": [["node", "probe_outfits.cjs", URL]],
    "FPS": [["node", "perf_realism_cost.cjs", URL]],
    "ENGINE": [["node", "probe_engine.cjs", URL, "ENGINE"]],
    "LOOK": [["node", "probe_engine.cjs", URL, "LOOK", "shots/d5"]],
    "SPEED": [["node", "probe_engine.cjs", URL, "SPEED"]],
    "DESIGN": [["node", "collect_design.cjs", URL, "design_facts.live.json"], [sys.executable, "jev_design.py", "design_facts.live.json"]],
}


def main(c):
    if c == "DETECT":  # impeccable's anti-pattern detector over the deployed page source: 0 findings
        subprocess.run(["curl", "-sf", "-o", os.path.join(JEV, "live_index.html"), URL], check=True)
        p = subprocess.run(["node", DETECT, "--json", os.path.join(JEV, "live_index.html")], capture_output=True, text=True)
        # detect.mjs exits 0 even when it reports findings (seen 29/09 on a planted bad page), so the verdict is the empty list, not the exit code
        try: clean = p.returncode == 0 and json.loads(p.stdout) == []
        except ValueError: clean = False
        print(p.stdout[-1500:]); print("PASS:DETECT" if clean else "FAIL:DETECT"); return 0 if clean else 1
    out = ""
    for cmd in STEPS[c]:
        p = subprocess.run(cmd, cwd=JEV, capture_output=True, text=True, encoding="utf-8", errors="replace")
        out = p.stdout + p.stderr
        print(out[-2500:])
        if p.returncode != 0:
            print(f"FAIL:{c} step exit {p.returncode}"); return 1
    return 0 if f"PASS:{c}" in out else 1


if __name__ == "__main__":
    try:
        sys.exit(main(sys.argv[1]))
    except Exception as e:  # a check that could not run is a failure, never a pass
        print("FAIL:", sys.argv[1], type(e).__name__, e); sys.exit(1)
