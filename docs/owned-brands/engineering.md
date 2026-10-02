---
type: engineering-requirements
spec: ./spec.md
spec_sha256: e8a644297adf16f190d8ffed29aacf6f7421d5a13c63a22308ea44f9fbb03af9
reviewer: bench
reviewer_session_id: owned-brands-fees-contract-six-seat
review_round: 1
seated: [boris, eng-failure, eng-observability, eng-test, eng-frontend, eng-release]
contributed: [eng-frontend, eng-release]
reviewed_at: 2026-10-03T08:56:23.4262576+10:00
status: PASS
categories:
  data_model: {state: N/A, reason: "Static content adds no runtime fields, payment schema, row ownership or persistence.", by: boris}
  invariants: {state: DECIDED, ref: "#invariants", by: boris}
  failure_modes: {state: DECIDED, ref: "#native-resources-and-bounded-admission", by: eng-failure}
  interface_contract: {state: DECIDED, ref: "#interface-contract", by: boris}
  concurrency: {state: N/A, reason: "Static anchors add no async queue or second writer.", by: boris}
  migration: {state: DEFERRED, reason: "Static rows and six-slot shape unchanged, no paid field. Measured migration_drift exit2 cannot determine absent origin/main; resolve estate parity before schema-dependent change or database release.", by: eng-release}
  rollback: {state: DECIDED, ref: "#rollback", by: boris}
  observability: {state: DECIDED, ref: "#resource-provenance-and-link-evidence", by: eng-observability}
  budget: {state: DECIDED, ref: "#budget", by: boris}
  test_oracle: {state: DECIDED, ref: "#bounded-brand-verification", by: eng-test}
disagreements:
  - "Chair N/A static migration versus release DEFERRED measured estate uncertainty: canonical DEFERRED keeps both scopes explicit."
---

# Independent changed-contract integration

Root relayed independent cold findings from six seats against the exact source spec. Worker integrates findings and does not grade its own spec. Current static content only; no automatic payment gate or production approval. Actual runtime verification follows.

## Invariants
> Current static public exhibitor identities are founder-approved; Booth Available is functional availability copy and private ephemeral local booth Preview is not a published listing.
> Future public viewer-store admission/payment gating is unsupported and release-blocked until a trusted evidence contract exists; this slice adds no paid flag/schema and claims no automatic payment gate.
> Set all three existing CCW pod names to exactly Carpet Cleaners Warehouse within the existing 40-character stored-name limit.
> Expand customer-facing CCW text to Carpet Cleaners Warehouse without changing constants or domains.

By boris; frontend independently contributes #preview-and-public-identity-boundary.

## Interface contract
> Add one native HTML resource section containing the three exact founder-supplied titles and all four exact supplied URLs.
> Use text wordmarks without invented logos or affiliation claims.
> Resource links remain keyboard-usable when 3D startup is unavailable.
> Check normal and renderer-unavailable pages at desktop and 390px widths with readable long titles and no horizontal resource overflow.

By boris; frontend contributes #native-resources-and-responsive-reading.

## Native resources and bounded admission
> Add one native HTML resource section containing the three exact founder-supplied titles and all four exact supplied URLs.
> Resource links remain keyboard-usable when 3D startup is unavailable.
> Future public viewer-store admission/payment gating is unsupported and release-blocked until a trusted evidence contract exists; this slice adds no paid flag/schema and claims no automatic payment gate.

By eng-failure.

## Resource provenance and link evidence
> founder approval, catalogue listing, ownership and payment evidence are distinct.
> The authority block above normalises formatting; exact original request is preserved in intake.md, with latest steering separately source-labelled.
> Verify real URL responses separately without treating HTTP200 as proof of a fragment destination or ownership.

By eng-observability.

## Bounded brand verification
> Acceptance: a dedicated browser check asserts exact resource titles/hrefs and keyboard focus, no customer-visible standalone CCW, all three full pod names after Preview, and six existing pods.
> Check normal and renderer-unavailable pages at desktop and 390px widths with readable long titles and no horizontal resource overflow.
> Keep startup and logo test files unchanged and require both on exact candidate plus C1/C5/BOOTHS and deploy.sh --check.

By eng-test; prior responsive prescription resolved. A small evidence check verifies the reversible text/link slice; existing complex tests stay unchanged.

## Rollback
> Rollback is the named isolated content commit against the preserved base; no external release.

By boris.

## Budget
> A$0 paid generation cap stays unchanged.

By boris.

## Release contribution
> Check normal and renderer-unavailable pages at desktop and 390px widths with readable long titles and no horizontal resource overflow.
> Keep startup and logo test files unchanged and require both on exact candidate plus C1/C5/BOOTHS and deploy.sh --check.
> Rollback is the named isolated content commit against the preserved base; no external release.
> A$0 paid generation cap stays unchanged.
> Independent engineering review/gate precedes product edits.
> Strict Unlazy receipt runtime remains unavailable, so report safe serial local progress without terminal promotion or invented100 score.

By eng-release: #exact-candidate-verification, #local-withdrawal-and-release-boundary and #unchanged-paid-call-cap. Reported drift-check exit2 identifies invalid origin/main; ledger parity remains undetermined. Resolve before schema-dependent change or database release. This static slice excludes backend/storage changes.

