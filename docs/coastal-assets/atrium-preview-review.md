# Coastal Atrium arrival: preview review, 15 December 2026

This is a local preview. Visual acceptance against the selected reference stays open and belongs to the owner.

## Why

The hall read as boxy because its plan is a 32 x 90 m corridor: repeated booth shells along both walls, an empty centre floor and nothing at the far end. The selected reference is organised around a round space with a lit centrepiece and destinations on curves. Claude and GPT-6.3 Astra (receipt `plan-_w8atf__` in `~/.claude/spm-ocean-runs/`, on the MacBook) both ranked the plan as the first cause, ahead of surfaces and lighting.

## What changed

- New arrival room, `tools/coastal/expo-atrium.mjs`, joined to the Pavilion's north glazing (z = 19) by a covered link. The floor plan and walking rules live in one place: `tools/coastal/expo-atrium-plan.mjs`.
- It is a 24 m round atrium with a skylight, radial oak battens and a lit coastal map table under a glowing ring. Three supplier fronts carry stocked shelves, navy fascias and icon badges. There is a sea-facing lounge, two planters with trees and grasses, and a dark stone floor with brass paths.
- The `plaza` zone is now the Coastal Atrium, and the hall opens there, facing the centrepiece. The other eleven destinations, the booths and the hall model are unchanged.
- The atrium adds one light. All other light is emissive and built into the architecture.
- North coast. The model's own beach and sea run only along the east side (x > 16), so the atrium glazing looked onto empty sky. The atrium now adds a beach with dune grass, three surf lines, a sea plane using the model's own `Coral sea` material, and three low headlands inside the fog range.

## Checked

- `node --test tools/coastal/expo-atrium.test.mjs`: 11 of 11 pass (link walls, planters, brass paths, invalid positions, scene wiring and the host receipt folder were added after the discovery review). The sea-view test checks that the beach meets the sea with no gap, and that at least two headlands sit inside the fog range and can be seen through the glazing from the arrival point. It failed on the earlier plan. Covers the walkable link from the hall, the blocked centrepiece, wall and furniture, the open floor, the fallback to the hall rules, and the server serving both modules.
- `npm test`: 251 of 251 pass.
- In a browser at 1440 x 900 and 375 x 812: the hall loads into the atrium with no console errors, and the view through the link shows the existing Supplier Boulevard.

## Open gaps

- The coast is simple shapes: no moving water, cliffs without detail, and no vegetation on the headlands.
- Shelf stock, display equipment and the map are simple illustrative shapes, not product models.
- Frame rate on real phones has not been measured.
- Not compared side by side against the reference from matched cameras.
