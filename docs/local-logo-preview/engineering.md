---
type: engineering-requirements
spec: ./spec.md
spec_sha256: 909615beeA639cfdb89a32fd98b14d78945354a8cab3f05345cba4bb4b4c5c75
reviewer: bench
reviewer_session_id: local-logo-independent-six-seat-round2
review_round: 2
seated: [boris, eng-failure, eng-observability, eng-test, eng-frontend, eng-release]
contributed: [eng-frontend, eng-release]
reviewed_at: 2026-10-03T00:35:54.7275558+10:00
status: PASS
categories:
  data_model: {state: DECIDED, ref: "#data-model", by: boris}
  invariants: {state: DECIDED, ref: "#invariants", by: boris}
  failure_modes: {state: DECIDED, ref: "#bound-allocation-before-image-decode", by: eng-failure}
  interface_contract: {state: DECIDED, ref: "#interface-contract", by: boris}
  concurrency: {state: DECIDED, ref: "#concurrency", by: boris}
  migration: {state: DEFERRED, reason: "Static local preview introduces no database record conversion; migration_drift.py exit2 leaves estate ledger parity unknown. Resolve before any schema-dependent change or database release.", by: eng-release}
  rollback: {state: DECIDED, ref: "#rollback", by: boris}
  observability: {state: DECIDED, ref: "#local-preview-status-and-privacy", by: eng-observability}
  budget: {state: DECIDED, ref: "#budget", by: boris}
  test_oracle: {state: DECIDED, ref: "#visible-booth-texture-oracle", by: eng-test}
disagreements:
  - "Boris classifies static migration N/A; release defers measured unknown estate ledger parity. Canonical DEFERRED preserves uncertainty without inventing a database migration in this slice."
---

# Independent round2 engineering integration

This artifact merges actual findings supplied by six independent seats through the coordinator. The integration worker did not grade its own spec. All blocking planning findings resolved; runtime evidence remains to be obtained. Independent judge permits bounded local EXPERIMENT, not production BUILD or a fabricated100 score.

## Data model
> Maintain ephemeral per-slot local preview state in browser memory only. Capture the slot and selection version before decode. Local preview state is separate from BOOTHS stored logo IDs.

By boris.

## Invariants
> Do not change cleanBooth's 32-hex stored-ID rule, applyBooth's existing editor/store contract or LIVE asset-upload path.
> Existing Save remains disabled/hidden without database.
> New choose/remove controls start disabled in HTML and remain disabled throughout pending/unavailable startup. Bind their handlers before enabling them at ready. No enabled unbound file input may remain after renderer failure.

By boris; frontend independently contributes startup/state invariants.

## Interface contract
> Use a separate public local-logo input; do not repurpose the existing viewer b-logo upload input or serialize local files into booth store data.
> If asynchronous viewer services become available after local selection or during decoding, invalidate all pending public selections, release public local resources, hide local controls and restore normal packaged/stored logos before continuing the existing editor/store path. Late public callbacks must not repaint over that transition. Preserve existing canEdit/canWrite decisions and stored-ID/upload behavior.

By boris; frontend contributes the public-preview/viewer-transition contract.

## Concurrency
> Permit at most one active native decode and one pending latest selection across all slots. Replacing the pending selection releases its resources. An active stale decode must complete and be disposed before the pending selection starts decoding. Rapid selection must never increase active decoder count above one.
> Latest selection wins within a slot. Switching slots invalidates an in-flight selection so late callbacks cannot alter either current form or booth. Removal/reset invalidates in-flight selection. A callback must check captured slot/version before any thumbnail/texture/state update.

By boris.

## Rollback
> Local feature withdrawal reverts only its named owned implementation commit and reloads, preserving the reviewed startup base and original dirty work. Remove/reset and document reload restore underlying normal logos. Before any deployment, reconsider release rollback against the actual target environment.

By boris.

## Budget
> Reject source size above 2*1024*1024 bytes.
> Before invoking any native image decoder, parse bounded PNG/JPEG/WebP metadata from the selected bytes and enforce width/height at most4096 and total width*height at most8,000,000.
> Permit at most one active native decode and one pending latest selection across all slots.

By boris.

## Bound allocation before image decode
> Before invoking any native image decoder, parse bounded PNG/JPEG/WebP metadata from the selected bytes and enforce width/height at most4096 and total width*height at most8,000,000. Reject missing, malformed, contradictory or unsupported dimension metadata conservatively.
> Metadata parsing may inspect only the bounded source file and must never decompress pixel data.
> Stale-result suppression and URL revocation are not decoder cancellation; never claim they prevent an already-started decode allocation.
> If asynchronous viewer services become available after local selection or during decoding, invalidate all pending public selections, release public local resources, hide local controls and restore normal packaged/stored logos before continuing the existing editor/store path.

By eng-failure.

## Local preview status and privacy
> Show explicit text: local preview only, nothing uploads or saves, reload resets.
> Display concise accessible error text for unsupported type, oversized source, decoded-dimension/pixel limit and corrupt decode. Do not claim upload/save success.
> No external telemetry, network upload, new storage writes, credentials or user-data logs.
> Validation errors retain the previous valid local preview and announce the error; invalid selection cannot replace the booth texture.

By eng-observability.

## Visible booth texture oracle
> Verify that this canvas is the image of the selected wall material's actual texture map, that its texture update/version advances after Preview, replace and remove, and that a subsequent rendered frame shows the expected logo output on the selected booth.
> A mutation that suppresses texture refresh must fail the same oracle.
> For over-limit compressed images or malformed dimension metadata, instrument browser-native decode and prove it was never invoked.
> During rapid selection and delayed active decode, assert active decoder count at most one and at most one pending latest selection; prove pending work starts only after active stale work completes and releases resources.
> Test delayed viewer-service arrival invalidating local state and decode callbacks without changing editor permissions or normal stored logos.
> Same unchanged dedicated test fails on the preserved base because public local-logo preview is absent, then passes on candidate.
> Final candidate passes unchanged startup test, C1/C5/CALC/SMOKE/BOOTHS and deploy.sh --check.

By eng-test.

## Local preview startup and state invariants
> New choose/remove controls start disabled in HTML and remain disabled throughout pending/unavailable startup. Bind their handlers before enabling them at ready. No enabled unbound file input may remain after renderer failure.
> Switching slots restores that slot's completed local selection and never borrows another slot's image.

Contribution by eng-frontend.

## Public preview and viewer transition
> Limit the new UI to the public no-database/no-asset-service preview. It must not override the viewer editor upload UI.
> If asynchronous viewer services become available after local selection or during decoding, invalidate all pending public selections, release public local resources, hide local controls and restore normal packaged/stored logos before continuing the existing editor/store path.

Contribution by eng-frontend.

## Candidate and release evidence
> Same unchanged dedicated test fails on the preserved base because public local-logo preview is absent, then passes on candidate.
> Capture baseline/candidate source and test hashes, test exit codes, actual local /trade-hall/ target and a booth logo screenshot.
> Strict Unlazy signed receipt runtime remains unavailable; report partial local delivery rather than terminal passed/promotion.
> No deployment without project release authority.

Contribution by eng-release.

## Local only budget
> No paid APIs, AI image-generation backend, server/backend work, storage, NFT/wallet, redesign, deployments, remote creation or harness edits. Paid-call cap A$0 from current factory intent.
> Instrument requests and prove file selection/preview sends no chosen file bytes and introduces no upload requests; existing hall import/media traffic remains allowed.

Contribution by eng-release. Migration selftest exit0, check exit2 origin/main missing; static no-record-conversion scope and unknown estate ledger parity remain distinct.

