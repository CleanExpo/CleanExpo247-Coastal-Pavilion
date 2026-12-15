# Coastal Atrium arrival: preview review, 15 December 2026

This is a local preview. Visual acceptance against the selected reference stays open and belongs to the owner.

## Why

The hall read as boxy because its plan is a 32 x 90 m corridor: repeated booth shells along both walls, an empty centre floor and nothing at the far end. The selected reference is organised around a round space with a lit centrepiece and destinations on curves. Claude and GPT-6.3 Astra (receipt `plan-_w8atf__` in `~/.claude/spm-ocean-runs/`, on the MacBook) both ranked the plan as the first cause, ahead of surfaces and lighting.

## What changed

- New arrival room, `tools/coastal/expo-atrium.mjs`, joined to the Pavilion's north glazing (z = 19) by a covered link. The floor plan and walking rules live in one place: `tools/coastal/expo-atrium-plan.mjs`.
- It is a 24 m round atrium with a skylight, radial oak battens and a lit coastal map table under a glowing ring. Three supplier fronts carry stocked shelves, navy fascias and icon badges. There is a sea-facing lounge, two planters with trees and grasses, and a dark stone floor with brass paths.
- The `plaza` zone is now the Coastal Atrium, and the hall opens there, facing the centrepiece. The other eleven destinations, the booths and the hall model are unchanged.
- The atrium adds one light. All other light is emissive and built into the architecture.

## Checked

- `node --test tools/coastal/expo-atrium.test.mjs`: 5 of 5 pass. Covers the walkable link from the hall, the blocked centrepiece, wall and furniture, the open floor, the fallback to the hall rules, and the server serving both modules.
- `npm test`: 245 of 245 pass.
- In a browser at 1440 x 900 and 375 x 812: the hall loads into the atrium with no console errors, and the view through the link shows the existing Supplier Boulevard.

## Open gaps

- The view through the north glazing shows sky but no visible sea or headland.
- Shelf stock, display equipment and the map are simple illustrative shapes, not product models.
- Frame rate on real phones has not been measured.
- Not compared side by side against the reference from matched cameras.
