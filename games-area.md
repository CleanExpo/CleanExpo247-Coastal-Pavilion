# Games area candidate
Updated 4 October 2026, Australia/Brisbane.

User requested a Games area during the continuing Coastal visual build.
Mini-only working candidate: http://127.0.0.1:8890/games.html
Pavilion gateway: http://127.0.0.1:8890/depth.html

## Delivered
An original walkable timber/stone Games lounge, three clickable 3D stations, coastal outlook and actual CC0 Pavilion planting. Three introductory activities each have three questions: hazard spotting, equipment purpose matching and simplified response sequencing.
Mouse/keyboard and step controls, accessible challenge dialogs, correct/incorrect explanations, local completion results, replay, clear progress and downloadable progress JSON.
Local storage failure falls back to session-only progress. No backend calls, personal data collection, prizes, payments, certification or passport sync.
Pavilion has a physical clickable wayfinding sign plus a keyboard-accessible link. Return navigation works.

## Evidence
work/coastal-proof-review/games-browser-receipt.json: 13 check groups passed, no page errors. Three complete games, incorrect feedback, repeated-answer disabling, Escape, reload persistence, export, clear, mobile fit/interaction and invalid input/state checks.
work/coastal-proof-review/games-gateway-receipt.json: Pavilion load, source geometry budget, actual 3D gateway click, actual 3D station click and return passed.
Games rendered counters: 17 main-pass draw calls, 29,286 triangles. These are not timing measurements or whole-Expo performance evidence.
Pavilion gateway revision: 244,062 source triangles, 98 aggregate draw calls in entrance check. The previous reference visual gate remains open.
Screenshots: captures/games-desktop.png, games-mobile.png, games-gateway.png.

## Remaining
Production content approval, stronger authored surroundings/lighting and visual acceptance.
Integrate with twelve-zone navigation and authenticated passport backend; decide badge policy and permitted progression.
Preserve PC canonical source until candidate acceptance. No push, merge or public deployment.
Linear publication remains pending reauthentication. Candidate task: C24 Games area, in progress; depends on C08 for production zone integration and C11 for authenticated progress. This note is a local backlog, not a created Linear issue.

## Mini preview recovery
The localhost server remained available (HTTP 200). Ordinary Chrome Profile 1 was reopened with Games, Pavilion and booth-builder tabs. No unrelated browsers/processes were terminated.


## Interactive Games pass — 4 October 2026
Added a furnished 3D practice room with actual object picking, three hazards, non-hazard feedback, duplicate prevention, restart, local persistence and keyboard-accessible alternatives. Separate floor/ceiling/overview views; mobile overflow corrected. Eight browser check groups pass in inspection-browser-receipt.json, including three actual 3D clicks.
Games lounge now uses detailed CC0 sofas, side tables, glazing, warm fixtures and a continuous curved wall. Timber UV scale corrected. Games and gateway regressions pass with no page errors. Games main-pass counters:40calls/120730tri; source geometry below250000. These are not frame-time or full Expo measurements.
Candidate remains Mini-only in review; source staging on PC does not promote it into the canonical runtime. Actual environment is not accepted against the reference. Content approval, passport/zone integration and full performance remain open. No cloud resource or spending added.


## Shared Pavilion visual standard — 4 October 2026
User set entry/corridor rendering as the minimum for every area and requested continued visual construction beyond mechanical testing. Games now uses the same pavilion-scene.mjs factory as depth/entry, including authored GLB, fourteen baked meshes, stone textures, floor reflections, timber, coastal geometry and detailed planting/furniture. Three fitted CARSI Games stations are inside the same navigable scene. The previous sparse Games shell is preserved but inactive. Display atlas batching brings sampled views to100/70/85aggregatecalls (entrance/games/lounge); no full Expo performance claim. Latest source244536tri includes supported CARSI sign.
Editable isolated master: work/coastal-proof-review/depth-pass/coastal-games-candidate.blend. Actual-source64sample Cycles study completed on Apple M4 MetalGPU; no cloud spend. Runtime remains primary acceptance. Seven-second keyboard walk recorded from entrance towards Games; visible-control quizzes and Games gateway regressions pass. Practice room now reuses the verified marble floor PBR material. Reference parity, game-specific lightmap rebake, fuller coast, professional content approval and authenticated Expo integration remain open.
