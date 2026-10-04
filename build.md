# Coastal Expo build and launch contract

Updated 4 October 2026, Australia/Brisbane. Read `intent.md` first. This file is the implementation contract; `launch-tasks.json` is the execution queue. No root build.md existed before this rebuild.

## Current evidence and architecture

Source checkpoint at planning start: `8ccdafa` in the standalone private `CleanExpo/CleanExpo247-Coastal-Pavilion` feature branch. DR-NRPG is a distinct history; its attached checkout was read-only during this audit.

| Area | Actual source/evidence | Gap to close |
| --- | --- | --- |
| Hall/navigation | `coastal-expo.html`, `tools/coastal/expo.mjs` | Twelve named routes exist; reference realism, completed programmes and whole-scene acceptance are open. |
| Scene | `models/coastal/`, `fitout-proof/receipt.json` | Older canonical master remains the default. Latest Mini source/runtime is recovered in isolated custody with hashes verified; reference finish, Games rebake and scene promotion remain open. Fitout evidence is cloud software WebGL. |
| Games | `tools/coastal/games-candidate/` | Complete dependency custody now exists with exact Mini Three0.180.0; portable preview and authored integration/rebake are distinct from production integration. |
| Commerce | `expo-commercial.mjs`, `tools/purchases/` | Local booth/sponsor/member drafts and read-only comparison exist; no production booking, signup, owner receiving or podcast workflow. |
| Legacy backend | `index.html` injected `window.claude.use` | Viewer API is not a standalone production connection. Do not copy its apparent permissions as an operational backend. |
| Hosting | `vercel.json`, `deploy.sh`, `expo-server.mjs` | Rewrite still selects inherited index.html; deployment check targets old inline scripts. Current Node service is localhost-only, not a production API. |
| Cross-product integration | DR-NRPG `apps/web/next.config.mjs` | Separate Hall origin deliberately does not share NRPG cookies/APIs. Integration/auth must be designed explicitly. |
| Receiving reuse | DR-NRPG public routes | Lead-capture logs then claims success while DB save is TODO; do not use it as trusted Expo receiving. Contractor-inquiry persists a different contract, not a booth booking. |
| Automation/accounts | Existing supervisors, runtime observations | Render monitors are bounded Windows/host-specific processes. Linear publication/read-back is restored; cloud Codex HTTP401 remains a host-specific blocker; the exact Mini runner probe and reviewed bounded artifact passed, with the user LaunchAgent installed and STOP/restart safety verified; full-source/reboot proof is separate. Setup-ready Stripe/Supabase bindings do not establish selected production account/API acceptance. |

Full inventory: `docs/launch/system-inventory.md`. Historical claims/rates are preserved under `docs/history/` and in the original TODO; they are not current launch acceptance.

The launch sequence is **Australia/New Zealand first in AUD**, then the rest of the world in USD. Prepare international pricing now, but enforce the first-phase market restriction server-side. USD/Chase settlement readiness is a later-stage gate rather than an Australia/New Zealand release blocker. Existing owned-product customers are not migrated or restricted implicitly by this Expo rollout.

## Workstreams and order

| Lane | Build result | Starts independently | Release dependency |
| --- | --- | --- | --- |
| Source/visual | Complete reproducible Mini bundle, coherent first section, lightmaps, matched browser proof, then twelve-zone fitout | Source recovery and programme design | Owner first-section acceptance before scene promotion; whole Hall visual review before reveal. |
| Owned products | Verified NRPG/CARSI/RestoreAssist/CCW/Unite-Group source manifests and product-specific repairs/integrations | Per-product audits and contracts | Each repository’s migration/review/release rules and cross-product journey proof. |
| Accounts/receiving | Chosen backend, schema/migrations, auth roles, receipts, operator queue, email/replies | Backend selection and contracts | Tested cross-role access, persisted read-back and failure handling before public forms. |
| Commercial | Approved booth/media inventory, packages, applications, allocations, owner layouts, fulfilment | Draft inventory/terms and module contracts | Trusted receiving and operator workflows before booking; payment gate before charging. |
| Programmes | Games, resources, podcasters, editorial calendar, recordings/transcripts | Contributor terms and programme register | Source integration, professional content/rights approval and accessible playback. |
| Product utility | Catalogue refresh, deterministic advice, saved kit, enquiry/reply and member account loops | Read-only feed hardening and contracts | Account persistence/receiving before cross-device saves and real enquiries. |
| Operations/promotion | Production build/API parity, support, monitoring, rollback, truthful landing/reveal/attribution | Deployment plan, draft copy and measurement spec | Full relevant release gates before public promotion. |
| Automation | Durable runner, working agent provider, supervision and external queue mirror | Local checks and durable state | Real worker probe + recovery/verification proof before claiming unattended feature execution. |

Art is a release gate; it does not block independent backend, podcast, inventory or launch-preparation work. One scene writer; parallel workers use isolated task paths/worktrees and coordinated integration.

## Authoritative task contract

Every task has a stable `L###` ID, workstream, priority, owner role, launch phase, dependencies, execution mode, deliverable, measurable acceptance criteria, evidence and blockers. Previous C/A IDs are mapped in `legacy-task-map.json`; old completed research/prototypes remain historical evidence rather than completed production systems.

States: pending → in_progress → completed; blocked and cancelled remain explicit. Runner state adds attempt/review/verification details without overwriting business facts. A dependency is satisfied only by a completed task with its required evidence. A source change can invalidate an automatic receipt; run the relevant acceptance again before release.

- `automatic`: a fixed trusted local handler, never a shell string taken from task JSON.
- `agent`: bounded implementation through an authenticated coding worker; isolated changes and independent verification/review are required.
- `manual`: source transfer, business decisions, professional/rights review, physical-device evidence and release actions needing the responsible person.

Blocked tasks name the missing asset, credential access, decision or predecessor and the role that can unblock it. No false green statuses from logging a submission, creating a task, exiting a worker or saving a draft.

## Implementation contracts

### Backend, visitor entry and receiving

Choose the actual project/database/auth/runtime based on verified account and repository evidence (`L013`). Decide whether the Hall has its own backend or an explicitly authenticated cross-origin API; never reuse NRPG cookies by assumption. Keep service credentials server-side. Define versioned schemas for identities, visitor profiles, applications, enquiries, replies, inventory, allocations, layout/artwork revisions, programmes, consent and audit events.

A successful submission returns an opaque receipt only after durable persistence; duplicate retries reuse the same idempotent result. Client error, provider outage or failed write returns an honest failure and preserves the visitor's draft. Verify read-back under authorised operator access and denial under another applicant/owner. Operator notifications are side effects with retry/deduplication; an email alone is not the receipt.

Guest discovery should work without login under the default first-launch assumption. Signup is for returning/saved work and application ownership. Session restore, passwordless/login provider flows, deletion/withdrawal, consent and account boundaries are tested with two distinct identities and an operator. Provide an accessible 2D route to all meaningful tasks.

### Booths, sponsors and bookings

Import approved booth and media inventory with stable IDs, size/mount/circulation constraints, capacity, term and availability. Owner-set monthly AUD prices are booth A$495, podcaster A$99 and optional VIP A$11, with free walking. AU/NZ bill in AUD; all other countries bill in USD. USD amounts are confirmed with the same numeric monthly values. Preserve the established Unite-Group merchant and existing exclusive-tax policy; verify current country/invoice bindings and customer-visible tax totals. Define inclusions, artwork deadlines, cancellation/refund and fulfilment ownership. The booth A$495 decision supersedes the old A$490 offer. The old A$1,500 sponsor offer remains historical unless its current inventory/terms are established.

For eligible published booth products: select available booth/plan → validate billing country/currency and terms → transactional expiring hold → checkout → trusted provider confirmation → instant paid booking receipt → identity/artwork/content review → fulfilment → publication. Flagged/ineligible applications enter explicit review instead of an unavailable instant offer. Only trusted provider confirmation can produce paid status. Transactional capacity checks prevent concurrent double allocation; failed/expired payments or cancellation release capacity according to the approved policy. A payment redirect or webhook retry cannot duplicate bookings.

Module editing requires the allocated owner's role. Persist revisions, validate overlap/aisles/mounts, review uploads, apply package entitlements and approve publication separately from saving. Keep the accepted prior revision available for rollback. Sponsorship never buys unlabelled advice ranking; delivery reports use measured visible exposures/actions with declared missing data.

### Podcasters, experts and programmes

Create a contributor route with topic, audience, format, official links, guest details and sample media. Publish no affiliation, schedule or release until editorial and rights approval. Define application/review/accepted/scheduled/recorded/edited/approved/published/withdrawn states, contributor ownership and operator editing responsibilities. Recording, guest/image/music/transcript permissions and a correction/withdrawal path are recorded.

The podcaster A$99 monthly plan (US$99 in the later global phase) starts under approved contribution terms after editorial eligibility; payment buys defined participation benefits rather than unconditional publication. Programme slots have actual hosts, timezone, format and available capacity. Approved media has validated playback, transcript/captions, rights metadata and an accessible replay route. CARSI learning and Games require professional review; local progress is not certification, CPD or prize entitlement.

### Catalogue, saves and member utility

Use one trusted read-only catalogue executor across browser, host and tools. Declare source timestamps, refresh failures, variant/category relationships and unknown currency/stock. Do not infer technical suitability, totals, shipping or orders. Keep hosted LLM connection optional; deterministic browsing/compare works without a model. A future model must invoke trusted tools and cannot supply price/availability as authority.

Saved kits, passports and member profiles become account records with ownership/version checks. Consent precedes supplier forwarding. Real enquiries have receipts and actual replies. Existing destination stamps show visits, not learning competence or commercial interest.

### Production and promotion

Correct production entry routing only after the accepted runtime is selected. Implement server APIs in the chosen deployment runtime; the loopback preview is not deployed as-is. Bundle/pin browser dependencies or verify CDN cold loading normally, not only with test interception. Serve all models/textures/media with correct types and caching; test unavailable assets and low-bandwidth fallback.

Private staging must prove entry/signup, application receipt, operator processing, contributor rights/schedule, compare/save and reply, owner layout publication, and rollback on the exact release revision. Validate physical mobile routes, keyboard/focus, load/frame-time budgets and prolonged operation. Dry-run backup restoration and rollback; route support to a real operator.

Promotion uses accepted working-browser footage, approved programme/contributor identities and truthful CTAs. Draft distribution can proceed now; actual sending/publication stays tied to the release decision. No unverified bookings, audience, earnings, accreditation or sponsor ROI. Distinguish visitor registration, received application, booked booth, published booth and attended programme in reports.

### Payment readiness

Payment/subscription implementation and sandbox testing are in scope. Record current offer/payee/account selection before creating offer-specific checkout wiring. Use sandbox/test-mode end-to-end checkout/webhooks, signature validation, idempotency, refund/cancellation, allocation races, expired/failed flows and reconciliation. Test money must never become live booked status. The paid-booking gate is mandatory for the first public launch. Activate live charging only for the reviewed release after account/offer/entitlement/operations acceptance. Never read or expose secret values to make a readiness claim. Recurring monthly billing tests include renewals, past-due/grace transitions, cancellation effective date, refunds and booth/podcast/VIP entitlement updates. Use explicit currency-specific provider price IDs based on verified billing country; do not choose currency by IP alone, silently fall back to another currency or invent an FX conversion.

## Completion evidence and release gates

Detailed gates are in `docs/launch/release-gates.md`. Evidence includes source/export hashes; actual browser views/walk; owner visual decision; backend migration/schema version; two-role access checks; persisted receipt read-back; accepted package/rights records; inventory race results; playback/accessibility; actual-device measurements; staging smoke; monitoring alerts; restore/rollback evidence; tested programme/operator responsibilities; truthful promotion links.

The first public launch in Australia/New Zealand requires free visitor entry and instant paid AUD booth bookings together; an application-only public launch does not satisfy the owner-selected scope. Paid podcaster and VIP offers require their defined terms/benefits and subscription acceptance before sale. Features outside a release remain labelled unavailable or absent from that release's offer; they must not be advertised as delivered. Full Expo completion requires all system tasks, including its podcasts, owner tools and commercial operations, not only the first launch gate.

## Automation operation

Use `docs/launch/automation.md` for exact runner commands and recovery procedures. Local execution state stays in `work/automation/` and is not committed as production truth. Automatic source/plan/syntax/purchase checks are useful but do not build the missing commercial systems. The cloud worker still fails authentication; an actual Mini provider request passed. The exact Mini runner probe and one bounded artifact passed independent review. Its installed normal-user LaunchAgent passed STOP/restart safety; contained full-source execution and actual reboot availability remain separate gates.

Host supervision must survive process exit/reboot on an approved always-on host. Verify stop, stale-lock recovery, timeout, retries, source binding, independent validation and operator status before unattended operation. Do not install a paid hosted runner or activate an unverified coding provider as a fallback. When no eligible task remains, persist the blockers and idle status; resume on evidence/queue change, rather than hammering the same failed provider.

## Owned-product build contract

The owner selected changes across all owned products. Use `docs/launch/product-projects.md` as the verified repository registry. For each product, record current head/default branch, canonical app, applicable AGENTS/source-of-truth rules, account/data boundary, actual defects/integration gaps, task-specific acceptance, local/staging evidence and release/rollback manifest. Do not replace this with a list of logos or external links.

NRPG needs truthful persisted receiving and public journey/support boundaries. CARSI needs approved learning/programme/entitlement handoffs. RestoreAssist needs the actual authorised demo/onboarding integration. CCW needs verified current ERP/catalogue/enquiry/order-attribution contracts; its repository review restrictions apply. Unite-Group supplies only verified selected account/runtime integrations; a private founder CRM is not public Expo membership storage by assumption. Resolve duplicate web/mobile/legacy repositories before assigning writes. Existing source-of-truth rules say not to revive permanently retired executors or wound-down CRM systems.

Cross-product accounts may stay separate; a shared identity design needs explicit validation and scoped tokens/roles. Never share cookies by assuming common ownership. If Supabase is selected, exposed tables/storage need ownership and operator policies, explicit grants/RLS verification, non-editable authorisation claims and two-user denial tests. Service credentials stay server-side. Product-specific migrations require that product's approved branch/review procedure.

## Decisions still required

`docs/launch/decisions.md` records current evidence and remaining implementation. The owner confirms Stripe/GST are already linked; preserve the existing Unite-Group merchant and Expo exclusive-tax policy while verifying current Price/invoice/country bindings. VIP benefit research/development around prizes, awards and optional collectibles/NFTs is delegated to us. Commercial capacity/terms, backend binding, contributor/programme ownership, feature-worker/reboot proof and release acceptance still require concrete results. Free walking, instant paid booth booking, all-owned-product scope, amounts and country/currency policy remain fixed owner decisions. Independent implementation continues.
