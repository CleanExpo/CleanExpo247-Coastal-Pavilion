# D5-S founder decision — 2026-09-29

**Decision (founder, evidence class D):** keep three.js r186 live. Close D5.

**Status of the contract:** 9/10 criteria PROVEN at eaf6a5d (donectl verify, 2026-09-29T09:07:44Z).
F3 SPEED is recorded as **UNPROVEN, about equal**, not PROVEN:

- Criterion: r186 median fps >= 90% of the pinned r128 page (221b2d8) at aisle, CARSI, lunch.
- Live readings at lunch across runs: 0.84, 0.88, 0.94, 1.02. This machine (DR4) swings about ±10%
  run to run, so the 90% floor cannot be decided here in either direction.
- state.json keeps the verifier's FAIL verdict unchanged. This file does not overwrite it.

**Why keep:** rolling back to r128 restores the white glow the founder asked to remove.

**Reopen if:** `check_hall.py SPEED` run on a quieter machine reads below 0.90 at any spot in 2 of 3 runs.

Live check at decision time: `curl -sf https://cleanexpo247-hall.vercel.app/trade-hall | cmp - index.html` → match (HEAD eaf6a5d).
