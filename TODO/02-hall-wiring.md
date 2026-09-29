# 02 Hall wiring — agent action once the links exist

Links (fill in):
- FOUNDING_URL =
- SPONSOR_URL  =

Changes in `index.html` (line numbers at HEAD 6549a07):
- Line 399, the "Booth Available" master booth:
  `site:['Book this booth with NRPG','https://nrpg.business/']`
  becomes `site:['Claim a founding booth · A$490/month','FOUNDING_URL']`
- Line 728, the sponsor wall (3D text, not clickable):
  `'SPONSOR SLOT AVAILABLE · ASK AT THE INFO DESK'`
  becomes `'SPONSOR THIS HALL · A$1,500/MONTH · SEE THE INFO DESK'` (adjust to fit the wall).
  Add a clickable sponsor link on the info desk card pointing to SPONSOR_URL.
- `vercel.json` security policy: Stripe links open in a new tab, so no change is expected. Verify, do not assume.

Verify:
1. `./deploy.sh --check` exit 0.
2. Run locally with `jev/srv.mjs` (it sends the live security headers); click both links.
3. `./deploy.sh`, then `curl -sf https://cleanexpo247-hall.vercel.app/trade-hall | cmp - index.html`.
4. `python .claude/done/bin/check_hall.py SMOKE` and `BOOTHS` pass.
