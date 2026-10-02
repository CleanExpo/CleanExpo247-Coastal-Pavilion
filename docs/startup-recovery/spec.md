# Trade Hall startup recovery

Status: draft for independent engineering round 2. No product implementation until engineering gate PASS.

## 1. Task

Repair the inert entry gate when the imported THREE.WebGLRenderer constructor fails during startup.

## 2. Project context

Existing standalone index.html at /trade-hall/. Base eb12bb17a1280fae44985e8d68974d471dc283e8. Existing source startup attempts renderer construction before controls are bound. Preserve existing work in the original dirty checkout; build only in the isolated startup-recovery worktree.

## 3. Problem

The browser can import THREE successfully while WebGL construction throws. The current page then leaves visitors at an unresponsive entry gate. Ticket Done status does not prove this journey works.

## 4. Desired outcome

Visitors receive an accessible useful failure state when 3D cannot start. The successful 3D journey remains unchanged.

## 5. Scope

Only index.html startup recovery and a dedicated local regression test may change as product/test code. No deployment, paid APIs, backend, storage, NFT/wallet implementation, uploads, redesign, remote creation, harness activation or policy changes. Paid-call budget A$0.

## 6. Existing capabilities

Retain existing gate, hall navigation, calculator and information routes. Existing C1/C5/CALC/SMOKE/BOOTHS passed at base on PC Chrome per baseline evidence. Use deploy.sh --check for existing JavaScript syntax verification; no package.json or project type-check command exists.

## 7. Specialist board

Independent core engineering, failure, observability, testing, frontend and release lenses review this draft. Migration drift self-test passed; drift check exit 2 cannot determine because origin/main is absent. This explicitly requires the release lens; it is not evidence of migration agreement.

## 8. Judge challenge

Build remains gated on independent bench review and engineering_gate.py exit 0. No self-grade or claimed build approval. Broader global/NFT ambitions stay outside this repair.

## 9. Proposed solution

Represent startup as pending, ready or unavailable. Bind existing entry and non-3D controls before attempting renderer startup. Catch renderer constructor failure at the startup boundary. Transition to ready only after initialization needed by existing 3D entry/zone controls is complete. Transition to unavailable on constructor failure. Do not add in-place retry.

## 10. UX

While pending, Enter and zone controls must not dismiss the gate or access partially initialized state. While unavailable, show an accessible explanation that the 3D hall is unavailable in this browser. Provide a keyboard-reachable useful non-3D route with usable focus. Existing calculator and information routes remain usable. All renderer-only actions return safely without invoking renderer/scene state; hide or disable Enter/zone jumps, sound, realism and booth preview as applicable to the existing controls. Recovery uses a full document reload, not in-place startup retry, to avoid duplicate handlers. Preserve focus when the visitor is already using ordinary page content. Move focus only when the active Enter or another renderer-only control is being hidden or disabled. Remove an unavailable canvas from the tab order. Use native fallback links and an associated accessible status. Closing or leaving the failure explanation must not restore focus to the unavailable canvas.

## 11. Technical contract

Keep the existing THREE import and working renderer setup. Guard all existing renderer-dependent controls against pending and unavailable states. Route non-3D calculator/information actions without renderer requirements. Preserve successful startup behavior and do not register handlers twice. No persistent data model, database migration or storage change is introduced.

## 12. Security and observability

On renderer constructor failure emit exactly one stable local console.warn marker '[hall] renderer startup unavailable' with the original error. No external telemetry or new data collection. Do not expose credentials or user data.

## 13. Verification

Use a local browser test that replaces the actual imported THREE.WebGLRenderer constructor with a throwing constructor while module imports remain successful. Assert that this constructor was invoked. Await the unavailable UI and assert no pageerror or unhandledrejection. Verify pending entry/zone actions cannot dismiss the gate. Verify unavailable renderer-only actions are guarded. Verify keyboard useful-route focus/navigation. Verify recovery causes actual full document navigation and remains useful when constructor failure persists. Run the same unchanged test against baseline and candidate: baseline must FAIL and candidate must PASS.

## 14. Loop and stress testing

Run a ready-state positive control on the same candidate /trade-hall/ route with WebGL working. Exercise entry and zone controls, then calculator and recovery behavior. Confirm no duplicate-handler symptoms after document reload. Run existing C1/C5/CALC/SMOKE/BOOTHS and deploy.sh --check once on the final candidate. No paid JEV/provider call is permitted.

## 15. Acceptance criteria

At 25 C and 60% RH the existing calculator shows approximately 11.9 g/kg, 83 GPP, 16.7 C dew point and 1.90 kPa vapour pressure. Changing a calculator input must change the computed results. Constructor-failure test proves unavailable behavior, pending guard, no uncaught errors, useful keyboard route and full-reload recovery. Working-WebGL positive control and all existing baseline gates pass on the same candidate. Source identity, original dirty preservation and exact candidate evidence are recorded. No product-wide Done claim follows from this bounded repair.

## 16. Goal command

Pending independent engineering gate; do not dispatch implementation from this draft.

## 17. Implementation sequence

Freeze this reviewed spec. Merge independent requirements into sibling engineering.md. Run engineering_gate.py --spec <this spec>. After PASS, bounded worker changes startup handling and dedicated tests only. Independent verifier repeats candidate gates and checks diff scope. No merge or production deployment occurs without the project's release authority.

## 18. Session handoff seed

Original checkout C:\Users\Disaster Recovery 4\CleanExpo247-site remains dirty and unchanged. Isolated checkout C:\Users\Disaster Recovery 4\CleanExpo247-startup-recovery-20261002 on fix/trade-hall-startup-recovery-20261002. Latest intent docs/factory/intent.md; latest handoff docs/session-handoffs/handoff-20260929T2021Z.md. Startup admission recovered through process-local PYTHONPATH to existing Pi-Dev-Ops. See preparation.md for exact admission and migration statuses.

## 19. Final recommendation

Continue only the bounded local startup-recovery slice after the independent engineering gate passes. Report verified scope, remaining access/release/gate limitations and the next action.
