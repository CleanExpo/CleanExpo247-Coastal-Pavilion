# Full journey audit: TradeHall, 23/12/2026

Tickets: UNI-4268 (this app), UNI-4269 (what is left), UNI-4148 (all apps). Read `summary.md` first.

## Step 0: the bar

1. **Metric:** journeys LIVE AND PROVEN, out of journeys found.
2. **Baseline:** 0. On main at `1c5f1ed0`, 32 of the first 37 desktop checks fail. Four more were written after that count. Command: `npm run test:journeys -- --project=desktop`.
3. **Target:** all five journeys LIVE AND PROVEN on three screen sizes.
4. **Checks:** `npm run test:journeys`, `npm test`, and the two older browser checks in `tools/`.
5. **Budget:** one run of three hours, subscription accounts only.

## How it was run

- `e2e/journeys/serve.mjs` serves the page on a MacBook. It signs its own entry with a key made up at each start, and the hall's own
  access check reads it. The browser may reach that machine only: the shop is a stand-in, and the 3D library comes from `node_modules`.
- No real cart was made, nothing was sent to a real person, and nothing was charged.
- Lane A is Claude Code, which also wrote the repairs. Lane B is Codex, because the Cursor plan has no allowance for its GPT model
  until 01/01/2027. Codex wrote its 20 tests without seeing lane A's, and judged the logs and the pictures of both.
- A local run can never be called live.
