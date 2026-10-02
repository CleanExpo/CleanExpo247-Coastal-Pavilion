---
type: engineering-requirements
spec: ./spec.md
spec_sha256: 17112f51f4f1e16bf4786e1366cad2585de46f1d2ede7657be722bf868f9aa13
reviewer: bench
reviewer_session_id: trade-hall-independent-six-seat-round2
review_round: 2
seated: [boris, eng-failure, eng-observability, eng-test, eng-frontend, eng-release]
contributed: [eng-frontend, eng-release]
reviewed_at: 2026-10-02T00:00:00+10:00
status: PASS
categories:
  data_model: {state: N/A, reason: "This index.html startup repair introduces no entities or stored records.", by: boris}
  invariants: {state: DECIDED, ref: "#startup-state-boundary", by: boris}
  failure_modes: {state: DECIDED, ref: "#renderer-failure-containment", by: eng-failure}
  interface_contract: {state: DECIDED, ref: "#successful-hall-contract", by: boris}
  concurrency: {state: N/A, reason: "Startup in index.html has no second writer and recovery reloads the document rather than retrying in place.", by: boris}
  migration: {state: DEFERRED, reason: "Ledger parity remains unknown after migration_drift.py exit 2; resolve before a schema-dependent change or database release. This repair introduces no schema or stored-record change.", by: eng-release}
  rollback: {state: N/A, reason: "Only an isolated local branch changes and no irreversible deploy or database migration occurs in this slice.", by: boris}
  observability: {state: DECIDED, ref: "#renderer-startup-diagnostic", by: eng-observability}
  budget: {state: DECIDED, ref: "#zero-spend-boundary", by: boris}
  test_oracle: {state: DECIDED, ref: "#startup-failure-oracle", by: eng-test}
disagreements:
  - "Boris classifies static migration changes N/A; eng-release defers unknown estate ledger parity. Canonical migration category records DEFERRED for measured uncertainty, while no migration work is in this static slice."
---

# Independent engineering review integration

This artifact integrates six independent round-2 findings delivered by the coordinator. The preparation/integration worker did not grade the spec. Review resolves planning requirements only; no runtime success or release authority is claimed.

## Startup state boundary

> Represent startup as pending, ready or unavailable. Bind existing entry and non-3D controls before attempting renderer startup. Catch renderer constructor failure at the startup boundary. Transition to ready only after initialization needed by existing 3D entry/zone controls is complete. Transition to unavailable on constructor failure. Do not add in-place retry.

> While pending, Enter and zone controls must not dismiss the gate or access partially initialized state.

> Preserve successful startup behavior and do not register handlers twice.

By boris; eng-frontend independently confirms readiness-before-entry.

## Renderer failure containment

> Catch renderer constructor failure at the startup boundary.

> All renderer-only actions return safely without invoking renderer/scene state; hide or disable Enter/zone jumps, sound, realism and booth preview as applicable to the existing controls.

> Guard all existing renderer-dependent controls against pending and unavailable states.

By eng-failure.

## Successful hall contract

> Keep the existing THREE import and working renderer setup. Guard all existing renderer-dependent controls against pending and unavailable states. Route non-3D calculator/information actions without renderer requirements. Preserve successful startup behavior and do not register handlers twice. No persistent data model, database migration or storage change is introduced.

By boris.

## Fallback focus and control contract

> While pending, Enter and zone controls must not dismiss the gate or access partially initialized state. While unavailable, show an accessible explanation that the 3D hall is unavailable in this browser. Provide a keyboard-reachable useful non-3D route with usable focus. Existing calculator and information routes remain usable. All renderer-only actions return safely without invoking renderer/scene state; hide or disable Enter/zone jumps, sound, realism and booth preview as applicable to the existing controls. Recovery uses a full document reload, not in-place startup retry, to avoid duplicate handlers. Preserve focus when the visitor is already using ordinary page content. Move focus only when the active Enter or another renderer-only control is being hidden or disabled. Remove an unavailable canvas from the tab order. Use native fallback links and an associated accessible status. Closing or leaving the failure explanation must not restore focus to the unavailable canvas.

Contribution by eng-frontend to interface_contract and invariants.

## Renderer startup diagnostic

> On renderer constructor failure emit exactly one stable local console.warn marker '[hall] renderer startup unavailable' with the original error. No external telemetry or new data collection. Do not expose credentials or user data.

By eng-observability.

## Zero spend boundary

> Only index.html startup recovery and a dedicated local regression test may change as product/test code. No deployment, paid APIs, backend, storage, NFT/wallet implementation, uploads, redesign, remote creation, harness activation or policy changes. Paid-call budget A$0.

> No paid JEV/provider call is permitted.

By boris.

## Startup failure oracle

> Use a local browser test that replaces the actual imported THREE.WebGLRenderer constructor with a throwing constructor while module imports remain successful. Assert that this constructor was invoked. Await the unavailable UI and assert no pageerror or unhandledrejection. Verify pending entry/zone actions cannot dismiss the gate. Verify unavailable renderer-only actions are guarded. Verify keyboard useful-route focus/navigation. Verify recovery causes actual full document navigation and remains useful when constructor failure persists. Run the same unchanged test against baseline and candidate: baseline must FAIL and candidate must PASS.

> Run a ready-state positive control on the same candidate /trade-hall/ route with WebGL working. Exercise entry and zone controls, then calculator and recovery behavior. Confirm no duplicate-handler symptoms after document reload. Run existing C1/C5/CALC/SMOKE/BOOTHS and deploy.sh --check once on the final candidate. No paid JEV/provider call is permitted.

> At 25 C and 60% RH the existing calculator shows approximately 11.9 g/kg, 83 GPP, 16.7 C dew point and 1.90 kPa vapour pressure. Changing a calculator input must change the computed results.

> Remove an unavailable canvas from the tab order.

By eng-test.

## Browser capability parity

> Use a local browser test that replaces the actual imported THREE.WebGLRenderer constructor with a throwing constructor while module imports remain successful. Assert that this constructor was invoked.

> Run a ready-state positive control on the same candidate /trade-hall/ route with WebGL working.

> Working-WebGL positive control and all existing baseline gates pass on the same candidate.

Contribution by eng-release to test_oracle. Migration drift self-test exit 0; check exit 2 because origin/main is absent. Static changes need no migration but ledger parity remains unknown and must be resolved before a database release.
