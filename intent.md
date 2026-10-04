# Coastal Expo launch intent

Updated 4 October 2026, Australia/Brisbane. This replaces the first-section-only working contract; the preceding version is preserved in `docs/history/2026-10-04-pre-launch-rebuild/`.

## Outcome

Build and operate a high-end Australian Coastal Pavilion that people can enter, use and return to; businesses can apply for and book approved booths; podcasters and experts can contribute reviewed programmes; and operators can receive, fulfil and measure those commitments. Complete the actual Hall and its systems before promoting unbuilt capabilities.

The product promise is practical learning, genuine equipment discovery, useful saved work and contact with accountable people inside a convincing Coastal environment. The first market is Australian restoration, cleaning and indoor-environment professionals. Recruitment targets and desired revenue are hypotheses until measured.

## Scope and release sequence

The owner selected **Expo plus changes across all owned products**: NRPG, CARSI, RestoreAssist, Carpet Cleaners Warehouse/CCW systems, Unite-Group and other verified owned projects. Each needs an audited build lane, source-of-truth repository, task-specific changes and release manifest. Their repositories, identities and commerce accounts remain separate; no standalone Hall history is pushed into another product.

The owner selected **free visitor entry plus instant paid booth bookings** for the first public release. Owner-set monthly AUD base prices are **booths A$495, podcasters A$99 and optional VIP A$11**; walking remains free. Australia and New Zealand pay AUD; the US, Canada and all other countries pay USD. USD monthly amounts are confirmed as US$495/US$99/US$11. The owner confirms Stripe/GST are already established and linked. Preserve the existing Unite-Group merchant and Expo tax-exclusive policy documented in `TODO/01-stripe-payment-links.md`; verify current Price, country/tax and invoice bindings through that connection. Develop VIP benefits around practical recurring value, prizes, awards and optional digital collectibles/NFTs. Launch Australia and New Zealand first in AUD. International USD plans remain inactive until the separate global release gate. Do not invent exchange rates, committed rewards or verified billing access.

Eligible published booth packages can be booked instantly from real available inventory: bounded checkout hold → trusted provider confirmation → paid booking receipt. Operator review of identity/artwork/content governs publication and fulfilment, not a false promise of instant artwork approval. Podcast contribution can require editorial acceptance before its paid monthly plan. VIP is optional and cannot restrict the promised free walking route.

1. **Private working preview/pilot:** build and verify all owned-product source, visuals, receiving, subscription billing and operator workflows.
2. **First public launch — Australia/New Zealand:** accepted Hall with free visitor entry/signup, instant paid booth booking, real receipts/support, approved podcast contribution and optional VIP offers only where their terms/benefits are defined and tested.
3. **Promotion and growth:** launch first through Australia/New Zealand channels, then open international USD markets after settlement/tax/terms/support proof and the global release decision; publish verified reveal media and distribute through approved owned/partner channels after the complete first-launch gate; expand paid acquisition after useful actions, replies and return behaviour are measured.

“Application received”, “eligible”, “checkout hold”, “booked”, “paid”, “published” and “subscription active” are distinct states. A successful browser redirect alone never confirms payment or a booth allocation.

The owner-set AUD/USD amounts and currency policy above are recorded decisions. No public release date, tax treatment, audience size, certification, guaranteed leads, earnings or turnaround promise is invented.

## Hall quality contract

The selected Australian Coastal Pavilion remains the architectural target: open proportions, timber structure, warm stone, credible glazing/coastal outlook, dense planting, fitted booths, curved learning theatre and a welcoming lounge. Entry/corridor rendering is the minimum for every area. Authored source, PBR materials, coherent lighting and free walking must produce the result in the actual browser.

Preserve the twelve named destinations and approve a programme/navigation register for each. Integrate Games and podcasts through explicit routes/subspaces, with readable wayfinding and accessible non-3D alternatives. Empty rooms and placeholder recordings do not count as completed programmes. Owned identities and original unpaid previews remain distinguishable.

The newer Mini candidate is recovered as byte-exact source custody under `sources/mini-recovery/20261004`: packed editable master, runtime/lightmaps/collisions/furniture, provenance and exact Three0.180.0 closure. Its 98 original file hashes are independently verified. Source recovery does not promote the candidate, rebake Games lighting or establish reference acceptance; the default canonical scene remains unchanged.

Visual completion needs matched reference cameras, actual desktop/mobile-width browser captures, a continuous walk, source-to-export hashes and recorded owner acceptance or specific gaps. Physical-phone tests and PC/Mini GPU measurements are distinct from cloud software-WebGL evidence. Preserve the 250k proposed source-geometry and 100-draw module budgets; measure full-scene draw passes, frame times, loading and texture/memory costs separately.

## Required systems

| System | Required operational result |
| --- | --- |
| Visitor entry/account | Clear entry path; verified signup/session; saved passport, comparisons and drafts restore on another session/device according to published policy; consent and deletion work. |
| Catalogue/advice | Genuine allowlisted source identities, freshness/failure disclosure, bounded comparison and unpriced drafts where currency/stock are unconfirmed; no unsupported equipment sizing or sponsored ranking. |
| Enquiries/member receiving | Server-validated persisted submission, receipt ID, ownership/access checks, operator assignment, status and real reply; local drafts remain labelled until submission succeeds. |
| Booth applications/bookings | Published eligible packages, real capacity/checkout holds, trusted recurring-payment confirmation, conflict-safe instant booking, terms acceptance, receipts, renewal/cancellation/refund and operator fulfilment. |
| Booth owner tools | Allocated owner access, persisted layout/artwork revisions, valid module geometry and circulation, operator review, entitlement-aware publication and rollback. |
| Sponsorship | Approved inventory/rights/term/rate, capacity allocation, artwork review, fulfilment and measured delivery; no invented impressions or guaranteed leads. |
| Podcasts/programmes | Contributor application, editorial acceptance, A$99/US$99 monthly plan, recording/guest/music rights, schedule/timezone, approved media/transcripts, accessible replay and attribution. |
| VIP and billing | Optional A$11/US$11 monthly plan; explicit benefits, subscription renewals/dunning/cancellation, entitlement changes and free-access preservation. |
| Operations | Authenticated work queue, support ownership, failure/retry handling, receipt search, audit trail, backup/restore, deployment monitoring and rollback. |
| Promotion/reporting | Accepted browser reveal media, truthful landing/CTA routes, consented attribution, useful-action/return/reply measures and approved outreach. |
| Automation | Durable task state and evidence, dependency-aware execution, single scene writer, independent verification, bounded retry, restart recovery and a clear blocker report. |

Detailed journey contracts live in `docs/launch/journeys.md` and `docs/launch/commercial-operations.md`; release and promotion contracts live in `docs/launch/release-gates.md` and `docs/launch/promotion.md`.

## Automation and completion

`launch-tasks.json` is the machine-readable execution source. `build.md` describes implementation order and acceptance. `plan.md`, `linear-backlog.csv` and `linear-import.json` are generated views; they must not become separate conflicting queues. Linear is the verified external mirror of this queue; actual project, issue and document mappings are recorded in `docs/launch/linear-publication.json`. Local task IDs remain distinct from Linear issue IDs, and local execution continues during mirror outages.

The runner continues independent eligible work when another task is blocked. It persists task attempts, source revisions, status and verification receipts; resumes after an interrupted process; and exposes status, STOP and retry controls. A process supervisor on an always-on host is required for reboot/unattended continuity. An open chat or a background monitor alone is not that service.

Automatic checks may complete only their own check tasks. A coding worker's exit or assertion is not feature acceptance. Feature work needs a verified provider connection, a bounded task contract, isolated changes, independent acceptance evidence and review/promotion. Manual business/content/visual decisions remain explicit tasks. Idle or blocked work is reported as such; it never becomes synthetic progress.

The cloud Codex probe returned HTTP401 despite signed-in status. The exact published Mini runner probe passed and one real bounded artifact passed independent review; see `docs/launch/worker-proof/20261004/`. Its normal-user LaunchAgent is installed; persistent STOP and restart safety passed. Full-source feature execution and actual reboot availability remain separate activation gates. Linear access is restored; all 81 launch tasks, six documents and 243 required dependency links have been published and read back. Continue verified work without treating one host failure as universal or a passing request as an operating feature service.

## Working authority, budget and release

Continue reversible implementation, source restoration, tests, draft launch material and reviewed feature checkpoints. Feature-branch publication remains authorised. Payment and subscription implementation/testing is now part of the authorised build scope. Prepare public deployment, live charging and campaigns as concrete reviewable releases; activate them after the required readiness and release authorisation. This document does not charge anyone or publish a site.

Preserve the additional A$100/month total operating budget until changed. Costs, currency, current infrastructure and licence/credit entitlements need live verification before new spend. No automatic recharge, paid fallback or uncapped rendering. Unattended paid cloud rendering remains blocked until independent termination is repaired and tested.

Do not send external outreach from these drafts, retrieve/expose secret values, treat setup-ready environment variables as API authorisation, or issue bookings/admission/paid promises from local previews. Record approved decisions and evidence in the task queue. Keep all prior source, receipts and rejected studies recoverable.

## Definition of ready to go live

The relevant release gates have evidence tied to the exact release revision: visual match; working visitor and commercial/podcast routes; persisted receiving and access control; approved inventory/terms/content/rights; deployment/API parity; real-device usability; operator/support/monitoring/restore readiness; truthful promotion and a rollback path. The owner has reviewed that concrete release. Passing syntax or interaction checks alone does not meet this definition.
