# Executable systems and launch inventory

Observed 4 October 2026, Australia/Brisbane. Repository baseline: `8ccdafa0c3c2f9f6b7e21364ab12bb6abfebe7fc` on `feat/coastal-authored-assets-20261003`. Source, provenance and dated browser receipts were inspected. No product backend was written, no credentials were read and no live transaction or public deployment was performed during this audit.

Current programme intent and price decisions are maintained in [intent.md](../../intent.md), [build.md](../../build.md) and [commercial operations](commercial-operations.md). This inventory describes executable baseline evidence, not the eventual implementation. [Product projects](product-projects.md) records verified cross-product repositories and the discovery limits.

## Baseline versus launch requirement

| System | Executable / inspected evidence | Remaining launch work |
| --- | --- | --- |
| Visitor application | `coastal-expo.html`, `expo.mjs` render the GLB and expose resources, theatre recordings, catalogue, advice, commercial drafts and navigation. Three.js is pinned to 0.186.0 through CDN imports. | Select deployed entrypoint; package dependencies/assets reproducibly; loading/failure and non-3D journeys; release candidate browser/device verification. |
| Twelve destinations | `expo.mjs:9–21` defines Coastal Atrium, Foyer, Supplier Boulevard, Demo Theatre, Standards Chamber, Awards Gallery, Member Lounge, CARSI Theatre, Breakout 1, Breakout 2, Live Demo Area and After Party. Walking, teleport/navigation, touch controls and collision logic exist. | Accepted visual standard and coherent contents for every destination; all routes/collisions/loading; real event programme. “Live” area names currently open recorded/sample resources, not scheduled live programmes. |
| Authored architecture | Editable master and exported canonical GLB exist under `models/coastal/`; manifest describes a 32 × 90 metre hall. Genuine official product photographs and asset provenance files exist. | Recovered Mini custody is now hash-verified; coherent first-section acceptance/promotion; authored detail, coast, planting and full hall expansion; documented asset licences and credits. |
| Lighting | `floor-bake-status.mjs` currently validates source GLB/master and floor artifacts. Direct read-only inspector returned current=true, 1024 resolution. | This pass explicitly covers architecture-only world-aligned indirect/contact light; runtime population excluded. Full-surface baked lighting for the accepted source and game fitout remains open. |
| First CCW/CARSI fitout | `booth-fitout.candidate.mjs` creates original joinery, plinths/resource shelving and collision footprints when `?candidate=fitout` is enabled. | Unbaked candidate in the older scene; selected-reference visual acceptance remains open. Do not claim new Mini scene reproduction or exact dimensional SKU geometry. |
| Games / hazard room | `tools/coastal/games-candidate/` stages logic, three introductory activities, hazard room, local progress and browser receipts from the Mini. | Missing runtime assets prevent reproduction here; approve professional content, integrate hall routes/passport and remeasure lighting/performance. No certification, prizes or earning entitlement exists. |
| Catalogue | `catalogue-feed.mjs` contains nine genuine CCW references and retrieves allowlisted official `.js` product feeds. Server refresh interval is fifteen minutes. Source status/failure/variant availability are visible. | Production API and freshness contract, verified currency/variant pricing if amounts are displayed, rate/load checks, catalogue source ownership. Product links do not establish stock reservations or technical suitability. |
| Product guide / tool adapter | Deterministic goal/category/name filter; search/get/compare; quantity-validated tab-local draft basket; host adapter restricts model tool calls to trusted executor. | Provider connection is untested; no hosted LLM advice. Any job sizing/suitability needs a professionally approved basis. Remote cart, order, tax, shipping and payment remain unimplemented in Coastal. |
| Resources / learning | Owned NRPG, CARSI, RestoreAssist, CCW, IAQ Magazine, BRII and Disaster Recovery links; recorded samples with AI disclosures. | Link/rights freshness, approved learning content and CEC claims, published recording programme, moderation/support ownership. |
| Passport | `sessionStorage` stores visited destinations and draft quantities. | Deliberate privacy decision; account-bound persistence if required; free visitor entry and VIP entitlement must be separate from local stamps. |
| Free visitor registration | No remote visitor registration/admission exists in baseline. Header/navigation allow local preview exploration. | Free walking journey; minimal signup/verification/preferences and consent where chosen; durable receipt, account recovery and privacy/deletion. |
| Paid booth booking | `expo-commercial.mjs` validates/downloads local booth drafts. Legacy `index.html` has a preview builder. | Capacity ledger and atomic booking; verified first-phase AUD payee/account and tax treatment; AUD495/month server checkout, idempotent signed webhook, persisted booking, receipt, entitlement and owner tools; failed/duplicate/expired/cancelled/refunded paths. Later USD495/month checkout remains disabled in phase one. |
| Podcasters | No Expo podcast booking/application or live recording programme exists. CARSI source has podcast marketing components. | AUD99/month first-phase membership contract, benefit/slot/content rights, application/profile, schedule/recording intake, operator review, publication and support. Prepare USD99/month for the later international phase. |
| VIP | No actual VIP plan or entitlement in baseline. Legacy member wristband toggles local access. | Define AUD11/month first-phase benefits, billing/access lifecycle and customer service; prepare USD11/month for the later phase; avoid treating a local wristband/passport as authenticated entitlement. |
| Sponsorship / posters | Proposed dimensioned poster packages and Mini-only local package draft workflow documented in `marketing-packages.md`. | Approved inventory/rates/terms, campaign dates and conflicts, artwork rights/review, receiving, ownership, placements and delivery reporting. |
| Analytics | Coastal tracks local stamps and diagnostic tool calls. Inherited dashboard only operates when a viewer injects its datastore. Growth/retention events are proposed. | Privacy/consent, purposeful funnel and attribution events, staff/bot exclusions, deduplication, receiving/revenue reconciliation and advertiser totals; no unconsented sharing of individual hall paths. |
| Commercial receiving | Coastal commercial journeys use `sessionStorage`; server has no receiving routes. | Persist validated applications/bookings/subscriptions, generate receipt IDs only after commit, authenticated operator read-back, retention/deletion and transactional notifications/outbox. |
| Operations | Render queue/worker, hash validation, locking, timeout/stop controls and overnight monitors exist as bounded scripts. | Durable task dispatcher, restart recovery, leases, evidence admission, blocked-task skipping, bounded retries, budget controls, status and human decisions; actual installed always-on runner still needs host proof. |
| Hosting / release | Static Vercel config rewrites `/trade-hall` to inherited `index.html`. Local Coastal server supplies dynamic catalogue/tool APIs. | Wire accepted Coastal runtime and production APIs intentionally; origin/CSP/session routing; staging/production account read-back; full journey gate, release/rollback and monitor. |

## Runtime facts that matter

`tools/coastal/expo-server.mjs` accepts the exact localhost Host header and binds to `127.0.0.1:8896`. It exposes GET visual-status/catalogue/tool-definitions, POST trusted read-only tools and an allowlisted static surface. Other non-GET/HEAD methods receive 405. There is no application/booth/sponsor/signup/podcast/auth receiver.

`vercel.json` still maps the public hall route to `index.html`. `deploy.sh` only extracts/parses that inherited page's inline scripts before calling production deployment. It does not verify the Coastal runtime, dynamic APIs or launch journeys.

The inherited page's “live” database, user and assets layer depends on `window.claude.use('db'/'user'/'assets')` (`index.html:774–782`). It saves visitor leads/booth records only when that injected interface exists. Its ownership checks and analytics are useful source references, not an established standalone Expo backend. Legacy local member wristband opens a gate without real NRPG identity.

The newer Games scene imports `/depth.glb`, `/depth-light-range.json`, `/depth-obstacles.json`, `/depth-light.png`, `/assets/daylight.hdr` and a detailed sofa GLB. Those exact dependencies and the packed editable latest master are now recovered under `sources/mini-recovery/20261004`, including the original Three0.180.0 runtime closure and licences/credits. All 98 original file hashes were independently checked; see `mini-source-recovery.json`. Default scene promotion, a portable preview, Games-specific rebake and visual acceptance are separate steps.

## Evidence and performance limits

[First-section review](../coastal-assets/first-section-fitout.md) and `docs/coastal-assets/fitout-proof/receipt.json` describe software WebGL on headless cloud Chromium. Its Three.js imports were fulfilled locally at the original CDN URLs because remote module startup stalled. This is disclosed verification infrastructure and does not prove normal CDN startup, owner-machine GPU performance or physical mobile behaviour.

[Expo verification receipt](../coastal-assets/expo-verification.json) contains hashes, twelve-zone mechanics, recordings, collisions, local draft and desktop/mobile-layout checks from an earlier revision. Treat it as dated evidence. Source changes require appropriate new checks; static viewport results do not stand in for moving performance, memory, loading or physical touch devices.

[Games record](../../games-area.md), [production setup](../coastal-assets/production-setup.md), [overnight record](../coastal-assets/overnight-run.md) and [selected reference review](../coastal-assets/selected-reference-review.md) distinguish studies, actual browser previews and open acceptance. The observer did not rerun browser/physical-device performance during this read-only inventory.

## Integration contracts

| Boundary | Verified existing basis | Contract required before implementation |
| --- | --- | --- |
| Expo ↔ NRPG | DR-NRPG `apps/web/next.config.mjs:265–268` deliberately redirects the hall to its own origin, without forwarding NRPG cookies or granting same-origin API access. | Explicit authentication/token or service integration, audience/scope/expiry, origin/CSRF controls and consent. No implicit shared session/database. |
| Expo ↔ CARSI | Course checkout and enrolment routes; contact receiver and CRM event log source exist remotely. | Link published courses first. Any enquiry must prove persisted ID and review access; CARSI contact currently skips persistence when DB config absent and can return ok/reference when notification is unsent. Course progress/CEC claims retain CARSI authority. |
| Expo ↔ RestoreAssist | Authenticated/idempotent `app/api/dr-nrpg/connect/route.ts` with scoped integration storage exists; billing source rejects iOS shell checkout. | Reuse current integration boundary after live health/read-back; do not duplicate tokens/accounts. Expo membership is not automatically RestoreAssist entitlement or permission to export restoration records. |
| Expo ↔ CCW ERP / Shopify | Read-only catalogue references; current ERP Shopify importer, scoped contacts, quotes/orders source. | Persist consented leads/quote requests; maintain source/event IDs and acknowledgement/retry contract. Current `contact-submissions` is admin GET only. Current Shopify order importer does not copy `note_attributes`/Expo source; attribution must survive import and reconcile. |
| Expo ↔ Unite-Group | Canonical private founder-scoped `apps/web` and existing provider/contact/campaign integration infrastructure. | Operator service inbox/outbox with authenticated sender, schema version, idempotent event ID, purpose/consent, source record, delivery acknowledgement and operator permissions. Public Expo visitors receive no founder access. |
| Expo ↔ billing | Owner confirms the existing Stripe/GST arrangement is established and linked. Expo source selects Unite-Group and tax-exclusive prices; fresh ABR evidence confirms Nexus GST registration. Cloud Stripe binding returns401 and Mini CLI needs authentication, so current account/Price/invoice API read-back remains unavailable. Base prices are AUD495/99/11 and later USD495/99/11 monthly. | Restore access to the existing selected connection; verify current AUD capabilities/settlement, tax-exclusive Price bindings and AU/NZ invoices; implement entitlements, signed webhooks, reconciliation, refund/cancellation and operator actions. International USD checkout remains disabled. Chase is later USD settlement preparation. Never substitute another product's account/tax policy or expose secret material. |
| Automation ↔ product repositories | Current product instructions and separate queues/gates exist. | Repository allowlist, isolated worktrees, one scene writer, task dependencies, leased execution, bounded resource policy, exact artifact/commit evidence and repository-specific release authority. |

Recommended event envelope for these **proposed** service boundaries: `schemaVersion`, `eventId`, `eventType`, `sourceProduct`, `sourceRecordId`, `occurredAt`, `consentPurpose/version/timestamp`, minimal payload and authenticated destination. Receiver acknowledgement must identify the committed destination record; outbox retry and deduplication must not create duplicate bookings or duplicate charges.

## Persistent automation baseline

The Windows supervisor has an exclusive lock, status/log files, a STOP sentinel, scoped awake request and maximum sixteen-hour window. It monitors reviewed Expo/render-queue processes, can restart missing owned services at most twice, and attempts bounded final browser verification. These scripts do not continue creative development independently.

Mini/PC queue documentation describes immutable source snapshots, input/output hashes, exclusive worker ownership, bounded download retries, render process group termination and durable failure markers. Their documented deployment was background processes rather than boot services. Those conditions were not observed in the initial cloud audit. A later Mini check observed AC sleep disabled, automatic restart enabled and a successful real provider request; its old overnight supervisor was deadline-complete. A later normal-user Coastal continuation LaunchAgent was installed and passed persistent STOP/explicit restart safety. Actual boot recovery remains unverified.

The cloud pilot's account read-back previously proved pod deletion, but independent pod-side shutdown returned 403. That dated failure blocks unbounded unattended cloud runs until repaired and verified. Do not treat a historical fast render or successful metadata status as a budget/shutdown guarantee.

Automation should continue by selecting the next authorised unblocked task, checkpointing, recording receipts and moving on when one item is blocked. Stop flags, cost caps, unavailable account decisions and release authority remain deliberate boundaries. The installed Mini service has real PID/mutex, STOP and explicit restart receipts. Managed source checks and actual reboot availability remain distinct; do not describe the unfinished full-source feature pipeline as always running.

## Existing task traceability

Legacy local keys in `linear-import.json` / `linear-backlog.csv` before this programme rebuild:

- Done: C01–C03, C18, C22, C25.
- In progress: C04, C16, C20, C23, C24, A02.
- Ready: C13, C19, C26, C27.
- Blocked: C05–C12, C14–C15, C17, C21, C28, A01.

Those were local states, not verified remote Linear issues. The recorded queue was awaiting reauthentication. C07 is owner visual acceptance; it remains open. Backend architecture, consent/terms, inventory, podcast/signup work and automation preparation can progress independently of that visual release gate.

## Explicit blockers / access limits

- First-section/reference acceptance, Games-specific lighting and production scene integration remain unresolved; source custody has been recovered.
- Production backend/hosting/payee account and authenticated data-plane access unverified; secrets were not inspected.
- Ordinary walking is free. Monthly base prices are AUD495/99/11 and later USD495/99/11. Launch Australia/New Zealand first in AUD. Preserve the established Expo exclusive-tax policy and verify current provider bindings/invoices. VIP research/development covers recurring value, prizes, awards and optional collectibles/NFTs; final deliverable benefits precede activation.
- The owner states Chase exists for future USD settlement; account/connection/payout readiness are unverified. This later-phase work is not an Australia/New Zealand release blocker; the first-phase AUD account/payee still requires verification.
- Physical mobile acceptance and production load/soak remain unproven.
- IAQ, BRII and podcast repository/account mappings remain undiscovered.
- All-owned scope includes product completion beyond Expo integration; additional confirmed products must be inspected against their own queues and release gates.
