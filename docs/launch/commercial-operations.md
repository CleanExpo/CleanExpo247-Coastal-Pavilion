# Coastal Pavilion commercial operations

Updated: 4 October 2026 (Australia/Brisbane). Status: release contract and work specification; no booking, charge, outreach or publication performed.

The commercial system must fulfil exactly the package, location, term and content approved for each organisation, receive requests reliably and show their status. It must prevent conflicting allocations and publish only approved artwork/resources. A sales page alone does not establish any of those capabilities.

Owner decision: the first public paid release serves Australia and New Zealand and must include free visitor entry and instant paid booth bookings. Eligible AU/NZ buyers of approved published offers complete real inventory checkout and receive automatic paid booking confirmation from trusted payment state. Content/artwork review follows booking and precedes publication. Podcasts, sponsors and bespoke/ineligible exhibit requests can remain reviewed. Paid readiness is a mandatory AU/NZ public-launch gate; an application-only Expo does not satisfy this release. International paid activation is a separate later stage. Detailed user routes and data boundaries are in [journeys.md](journeys.md).

Current owner-set monthly amounts are **A$495 / US$495 for a booth**, **A$99 / US$99 for an accepted podcaster** and **A$11 / US$11 for optional VIP**. Both currencies' amounts are confirmed and do not need reapproval or FX conversion. Active first-launch paid eligibility is Australia/New Zealand only, billed in AUD; prepare USD prices for US/Canada/rest-of-world but keep international checkout disabled until its separate activation. The existing Unite-Group merchant and Expo tax-exclusive policy are retained, as confirmed by the owner. Current Price/invoice/country/settlement read-back, recurring terms and researched VIP fulfilment remain first-launch tasks. Free walking remains available without VIP.

The rebuild scope covers the Expo plus changes across all owned products, including NRPG, CARSI, RestoreAssist and CCW, in their distinct repositories. Discover the complete estate and link producer/consumer tasks, source/contract versions, environment, validation and rollout dependencies. Preserve each repository's history, credentials and rollback; an Expo-only passing check cannot mark every product ready.

## Commercial truth and decisions to resolve

| Subject | Existing evidence | Release treatment |
| --- | --- | --- |
| Current booth rate | Owner's 4 October instruction supersedes historical A$490: A$495/month in AU/NZ; US$495/month for later international stage | Use the decided amounts; first-launch paid eligibility AU/NZ only; verify existing exclusive-tax/provider bindings, terms and inventory; historical first-ten/locked-term conditions do not automatically carry forward |
| Current podcaster rate | A$99/month in AU/NZ; US$99/month for later international stage | Reviewed acceptance precedes paid entitlement; first-launch AU/NZ only; define inclusions/terms and preserve editorial/rights gates |
| Optional VIP | A$11/month in AU/NZ; US$11/month for later international stage; walking free | Define actual benefits before purchase; first-launch AU/NZ only; no invented perks or forced walking login/payment |
| Market/currency routing | AU/NZ first in AUD; US/Canada/rest-of-world later in USD; confirmed 495/99/11 monthly numerals in both currencies | Server-enforced active-market and validated billing-country checks, explicit price IDs and disabled international checkout; no automatic FX or IP-only eligibility |
| Historical hall sponsor rate | Same source records A$1,500/month + GST and one proposed slot | Do not apply this to new poster/banner packages; current saleable capacity and availability unconfirmed |
| Historical cancellation/fulfilment | Source records thirty days' cancellation notice and booth live within 48 hours of receiving logo/video | Reconcile contract wording, approval steps, service capacity and measured delivery before recommitting; do not automatically start the clock on unapproved/invalid assets |
| Payee | Existing source selects Unite-Group and the owner confirms the setup is linked; historical account concerns are retained as history | Verify actual production account, lawful trading/payee identity, currency, GST/tax configuration and statement/checkout labels before money is accepted; never search private credential files to infer this |
| USD settlement account | Owner states a US Chase bank account is available for later international settlement | Future-stage verification of provider connection, legal-entity/KYC, USD settlement and merchant/payee mapping; does not block AU/NZ launch. Selected AU/NZ merchant/AUD settlement verification still mandatory. Store no bank numbers/credentials |
| Five new media previews | `marketing-packages.md` proposes dimensioned placements and four package kinds | Preview count does not establish inventory available for sale |
| Twelve destinations | `PRODUCT.md` describes twelve inherited destination names in the Coastal runtime | Destination count is not booth count, saleable capacity or paid entitlement |
| Four sector-hall inclusion / mobile / leads | Older `TODO/03-outreach.md` sales message promises all four halls, any phone/laptop and every lead direct to supplier | Treat that copy as historical; verify each current capability before reusing any claim |
| Receiving | Local drafts in `expo-commercial.mjs`; no receiving endpoint in `expo-server.mjs` | Build/test the actual backend and operator queues before accepting live applications |
| Member admission / revenue | `PRODUCT.md` says live membership, admission, bookings and earnings are unestablished | Build decided paid booth/podcaster/optional-VIP services; no NRPG membership, earnings or undefined restricted-access promise follows from those purchases |
| CCW ERP | `TODO/06-ccw-erp-connection.md` records unavailable deployment/DNS on 29 September | Recheck current project and endpoint; keep supplier delivery and retries explicit rather than assuming the ERP is live |

The current owner-set amounts supersede contradictory historical prices. Historical offer conditions remain evidence and need current applicability resolved once in the offer version. The readiness ledger carries existing-account/tax binding verification, recurring terms and actual VIP delivery without preventing independent build work or requesting reapproval of already decided amounts.

## Owned operational records

Use the selected production backend for these records. The table describes required domain contracts and does not prescribe a new vendor or claim these tables exist.

| Record | Required fields / invariants |
| --- | --- |
| Organisation | Verified name, official website, authorised representatives, role grants and verification evidence; no entitlement solely from self-entered business name |
| Application | Podcast/sponsor/bespoke exhibit kind, applicant/organisation, bounded fields, receipt, review state/history and responsible operator; not required before an eligible standard booth purchase |
| Package / offer version | ID/version, published eligibility rules, scope, inclusions/exclusions, compatible inventory, term options, approved fee/currency/tax basis, artwork/specification and cancellation/renewal terms |
| Inventory unit | Stable placement/booth ID, zone, type, approved dimensions/mounts, source manifest/revision, exclusive/share rules, capacity, availability state and operational restrictions |
| Allocation | Inventory IDs, organisation/campaign/booking, start/end in UTC, display timezone, status, hold expiry if used, version and atomic conflict protection |
| Proposal / agreement | Immutable offer/package version, actual inclusions and allocation, terms version, recipient, issued/accepted time and proof of authorised acceptance |
| Checkout | Buyer/organisation, immutable offer/terms version, eligibility result, exact hold/allocation, expiry, idempotency key and provider/environment references |
| Booking | Agreement/organisation, allocation, confirmed-paid status from trusted payment, fulfilment owner, prerequisites, dates, cancellation/renewal and verified payment references |
| Content / asset | Owner, source/hash, safe type/size, rights declaration/evidence, approved content version, review outcome and publication manifest |
| Payment event | Provider/environment, event ID, account, external object references, signature validation result, handled state and reconciliation; no card details |
| Subscription / entitlement | Provider/account/country/currency/price IDs, service/offer version, subscriber/organisation, state, renewal invoices, paid-through period, cancel-effective date and any approved grace; service-specific grant/revoke history |
| Enquiry / reply | Visitor, explicit named recipient/consent, product/application reference, receiving/delivery/reply state and private content boundary |
| Notification outbox | Linked committed record, purpose, recipient reference, template/version, attempts, status, next attempt and redacted provider delivery ID |
| Support / audit | Assigned owner, case state/next action; immutable actor/time/reason and record revision for each privileged change |
| Measurement / report | Approved metric definition/version, campaign/date range, aggregate result, exclusions, missing-data disclosure and generated/approved revision |

Each status transition checks expected current revision and actor role. Preserve the agreed package and content version when later versions change. Record all privileged ownership, approval, allocation, refund/cancellation and publication decisions. Do not rely on client-side validation or a UI button being hidden.

## Inventory, packages and allocation

1. Establish the actual rendered booth/media inventory against the reviewed environment. Assign IDs and dimensions, document mounts/sightlines/access paths and distinguish editorial-owned surfaces from commercial surfaces. A proposed placement stays `preview` until it has passed visual, technical and rights checks.
2. Define published offer/package versions from approved delivery capability, including machine-evaluable eligibility rules. The candidate library has eight module types and three presets; these are tools under development, not an automatic set of purchased entitlements. State what owners can edit, what needs review, how many approved assets/resources are included and whether specific halls/placements are included. Standard eligible purchases need no per-booking manual application approval.
3. Define term start/end and fulfilment conditions. Never imply physical printing or venue installation for virtual assets. Distinguish booth graphics from promenade/lounge/learning add-ons. Confirm single/double-sided display from the rendered asset.
4. Show current bookable availability and the approved offer from the operator ledger. Create a real, expiring hold atomically when checkout starts; display its expiry and release it transactionally on the defined failure/cancellation/expiry paths. A separate interest form can request an unsupported/custom placement without charging or reserving it.
5. Confirm exclusive allocations in one atomic operation that rejects overlapping confirmed/held periods for the same unit. Checking availability in the browser before a later write is insufficient. Shared inventory needs an explicit capacity/rotation rule before use.
6. Produce an immutable checkout agreement from the published offer with package/version, exact location, term, approved fee/tax basis, prerequisites, rights, approval/revision rules, cancellation and reporting. The buyer accepts that version before hosted checkout. A bespoke request uses an operator-prepared proposal, then the same payment/allocation contract. Subsequent material changes need a new agreement/acceptance.

Proposed media dimensions remain sourced from `marketing-packages.md`: Booth Essential 1.8 × 2.7 m; Pavilion Feature 2 × 3 m; Lounge Partner 1.2 × 1.8 m; Learning Partner 1.4 × 2.1 m. Proposed 30/90-day campaign requests have no approved rate or confirmed availability. Preserve an artwork master and preview separately; the current original preview is 768 × 1,152 pixels, sRGB, with an 8% safe margin, and needs actual in-browser legibility review.

**Inventory acceptance:** replay two simultaneous confirms for the same exclusive unit/date range and prove exactly one succeeds; edits cannot bypass package compatibility; expired holds release safely after restart; cancellation preserves history and releases only appropriate future allocation; programme/scene changes cannot silently move a sold placement or remove an inclusion.

## Instant paid booking launch operation

The first public booth CTA is “Book a booth” for available approved offers to eligible AU/NZ buyers. The server checks active market, validated billing country, current offer/version, terms and buyer/account eligibility before atomically holding inventory and starting AUD hosted checkout. Trusted payment confirmation plus atomic allocation immediately creates the confirmed paid booking, receipt and purchased booth-owner permissions. Do not place an eligible buyer in a manual application queue or delay their booking confirmation for artwork review. Show post-booking setup/approval progress separately from the confirmed booking.

All non-AU/NZ paid checkout requests fail with a clear first-launch-region message, including direct API requests that bypass the UI. Prepared USD price IDs remain disabled for sale and cannot bypass this gate. Offer an international interest/waitlist only if its receiving, receipt, purpose/consent and unsubscribe/status path work; it is no reservation, approved application, launch-date promise or automatic future charge. The paid regional gate preserves free walking.

Podcaster/sponsor and bespoke/unsupported booth requests can use reviewed application forms with real receipts and responsible operators. Unknown eligibility returns a reviewed-proposal path without a charge or implied reservation. Any explicitly approved free design-partner pilot is separately documented with its scope, allocation, dates and end conditions; it does not replace paid booking readiness or silently become a subscription. Prepare promotion/outreach assets as drafts; sending or publishing them requires the user's explicit instruction and the relevant route to pass its live receiving/claims gate.

**Launch acceptance:** an eligible buyer completes sandbox checkout and receives an automatically confirmed paid booking without per-booking manual approval; concurrent purchases cannot oversell; failed/expired/cancelled holds release correctly; trusted late/duplicate/out-of-order payment events reconcile without duplicate bookings; refund/cancellation/dispute paths preserve audit and receipts. The buyer then supplies artwork and sees review/publication progress. Reviewed applications, receipt/outbox/queue records and access boundaries also reconcile after restart. An outage retains drafts and communicates actual status.

## Paid booth/sponsorship checkout gate

Keep checkout disabled in unready development environments until all of the following are evidenced; the first public release cannot proceed without this gate. A historical payment-link idea does not bypass the allocation/fulfilment contract. Approve the published offer/rules once; eligible purchases thereafter confirm automatically from trusted payment and inventory state.

1. Confirm the selected AU/NZ payee/trading identity, production payment account, AUD settlement and checkout/receipt/statement labels, with verified ownership/product mapping across the estate. Record decided AUD495/99/11 monthly amounts, AU/NZ GST/tax treatment, recurrence, start/cancel/refund policy and supply terms. Prepare the decided USD495/99/11 prices separately; international merchant/KYC/Chase/USD settlement verification is a later activation gate and does not block AU/NZ launch. Never use a different owned brand's account merely because a token works.
2. Verify real bookable inventory, offer/package versions and published eligibility rules. Choose a checkout integration that binds accepted terms and an expiring inventory hold to payment without overselling. Evaluate eligibility server-side before payment; payment alone cannot allocate an arbitrary booth.
3. Use hosted provider checkout and server-side secrets; keep card data outside the Expo. Server-enforce first-launch paid market AU/NZ and select explicit AUD price IDs from validated billing country. Prepare explicit USD495/99/11 monthly price IDs for later US/Canada/rest-of-world activation, but keep those markets and prices disabled for checkout initially. Reject unsupported market/country/price combinations before a hold/session; hiding a button is insufficient. Do not route by IP alone, accept browser/LLM prices or calculate FX. Validate return URLs, account/environment and provider object identities. Browser return parameters do not establish payment success.
4. Implement signed webhook validation and event-ID deduplication, a durable event ledger and provider reconciliation. Process out-of-order/replayed events safely. Automatically confirm the paid booking and issue its durable receipt only through verified payment state plus accepted terms/eligibility/allocation, using atomic transitions. No manual per-booking review is required for an eligible published product; content/artwork approval remains a later publication gate.
5. Specify failures: abandoned/failed checkout, expired holds, payment succeeded after hold expiry, duplicate payment, subscription failure, cancellation, disputed payment and refund. A late payment with unavailable inventory becomes an operator exception with a defined remedy; it never silently confirms conflicting stock.
6. Test in the selected AU/NZ provider's sandbox for success, decline, retry, delayed/duplicate/out-of-order webhook, missed webhook recovery, renewal success/failure, approved grace, cancellation and refund/dispute. Include non-AU/NZ direct API rejection, prepared-USD-price bypass rejection, country/currency tampering and mismatched account/price/event rejection. Demonstrate one-to-one reconciliation among provider payment, agreement, booking, allocation, entitlement and receipt. Test-mode evidence does not claim live money was received.
7. Verify monitoring, support, backup/restore and rollback/pause of new sales. Confirm authorised activation/public release before switching live mode or publishing checkout links.

No live payment objects, charges, provider credential searches or checkout links are created by this plan. An exhibitor's existing product checkout at their official site is a separate service; links must explain that provider's current terms and do not establish Expo booking readiness.

## Monthly subscriptions, renewal and service entitlements

Prepare explicit monthly products/price IDs for booth, accepted podcaster and optional VIP in each confirmed currency. Activate only AUD prices for validated AU/NZ buyers at the first launch; keep prepared USD sale paths disabled. Pin the package/price/terms version at purchase and persist the validated billing-country/active-market rule used. A later billing-country or price change requires a supported provider/terms transition and active destination market; it cannot silently overwrite the original agreement or historical invoices or bypass international activation.

The subscription ledger tracks `pending-checkout → incomplete → active`, with `past-due`, `unpaid`, `cancel-at-period-end` and `cancelled` as distinct states. Each renewal has its own invoice/payment/result and idempotent processing. The entitlement ledger records service, owner/organisation, version, paid-through instant and grant/revoke reason. Only verified initial payment and verified successful renewal grant/extend paid rights.

Specify failed-payment retries, grace duration/access, cancellation effective date, refund policy and dispute/content treatment in published terms before sale. Those decisions remain open; no duration or automatic refund right is invented here. An agreed grace period is an explicit entitlement status, not an inferred active subscription. A cancel-at-period-end request retains only the paid-through rights promised in the agreed terms. A refund is a recorded financial event linked to the service/period; its access consequence is recorded separately and follows those terms.

Booth subscription buys the agreed booth allocation/setup/presence entitlement; content review remains required before public display. Accepted podcaster subscription buys the defined service inclusions; editorial approval, rights and real recording resources remain separate. VIP subscription buys only its published benefit version; until benefits are defined, purchase cannot activate. VIP cancellation/expiry never blocks free walking. Podcaster/booth cancellation must resolve future scheduling/allocation and content treatment as specified, without deleting prior receipts or unrelated saved public work.

**Acceptance:** replay renewals and prove exactly one extension per verified period; failed renewal enters the real past-due/retry/grace path; grace expires as specified after restart; cancellation/refund/dispute update billing and entitlement coherently; missed events reconcile against the correct provider account. Prevent a booth payment granting podcaster/VIP/NRPG rights, an email login assigning organisation ownership or another product's payment granting Expo rights without an explicit contract.

## Booth fulfilment and controlled publication

| Stage | Responsible role | Required exit evidence |
| --- | --- | --- |
| Publish offer / rules | Commercial operator | Approved package/price/terms/eligibility and real bookable inventory; separate bespoke-proposal rules |
| Confirm paid booking | Trusted receiving/payment service | Server-checked eligibility/accepted agreement, verified payment, atomic confirmed allocation, durable receipt and purchased owner entitlements; no per-booking manual delay |
| Collect setup | Booth owner, fulfilment operator | Verified organisation/contact, approved logo, description, official product/resource URLs, media and rights; complete setup checklist |
| Prepare draft | Booth owner / appointed builder | Package-limited modules and assets; saved owner-only version; safe URL/media validation |
| Preview | Owner plus fulfilment operator | Actual browser preview at the target placement, labels, mobile/text route, collisions/sightlines and resource checks |
| Review | Content/technical reviewer | Approved claims/rights/version; accessibility; technically safe approved geometry/media; requested changes resolved |
| Approve delivery | Owner plus operator | Specific version accepted; term and launch prerequisites met; known exceptions recorded |
| Publish | Publisher | Immutable manifest, publication timestamp, deployed revision/status checks and rollback reference |
| Operate | Verified lead handler / operator | Received enquiries/replies, campaign status, reviewed aggregate reports and support |
| End / renew | Commercial operator / publisher | Recorded agreement decision; future allocation updated; expiry/removal checked and entitlement revoked appropriately |

Owners cannot publish directly by saving a draft. Publisher actions accept only an approved content version and active allocation. Retain the previous public manifest so a broken update can roll back without deleting the agreement or received enquiries. A content or rights complaint opens a support case and can suspend specific content while keeping operator records intact.

Validate uploads by signatures/decoded limits, safe supported MIME, rights and storage access before serving them. Set realistic file/pixel/video duration limits in the implementation against measured device/hosting constraints; old logo/video limits are evidence of an inherited editor, not automatically the new production limits. No arbitrary HTML/scripts or public executable uploads.

## Podcast production and editorial operation

Maintain two separate queues: participation review and approved episode production. For each episode assign a producer, editor and factual reviewer; track agreed brief, release completeness, recording prerequisites, source assets, transcript/captions, review, schedule and publication destination. See the state contract in [journeys.md](journeys.md).

An accepted AU/NZ podcaster can purchase the owner-set A$99/month service at first launch once its inclusions, terms, tax/payee and AUD price setup are ready. Prepare US$99/month for the separately activated later international stage, disabled initially. Maintain separate acceptance, subscription entitlement and episode editorial state: payment does not purchase approval or guarantee audience/scheduling. Define which paid podcaster services are included; an invited guest/contributor is not automatically a paying podcaster.

Prepare a small, sustainable programme from real accepted hosts/guests. Do not advertise an empty weekly slot as a live event. Recording and publishing automation may prepare, validate, encode, caption, schedule and monitor approved work; it cannot invent a contributor, sign a release, establish factual correctness or approve a sponsor claim.

Keep media tools outside visitor-page rendering. Preserve model/voice/music/stock/code licence differences documented in `media-agent-research.md`. Paid/cloud production requires actual provider capability, rights and budget evidence. `media-job-plan.mjs` currently creates plans, not running jobs or commercial entitlements.

**Podcast acceptance:** source/version and all participant rights reconcile; missing/disputed release blocks; failed media/caption job is retried within limits and visible to the producer; approval precedes scheduled publication; a publisher cannot release another private draft; takedown/correction reaches controlled destinations; captions and an accessible transcript are reviewed. No CEC/CPD claim without separately verified accreditation.

## Enquiry delivery, replies and CCW integration

The Pavilion owns receiving, receipts, consent and delivery state. A supplier owns its attributed reply and any subsequent quote/order. Use a documented signed/server-authenticated integration or verified supplier dashboard; browser clients never contain integration secrets.

Recheck the CCW-CRM deployment and existing interfaces before implementation. `TODO/06-ccw-erp-connection.md` is a dated map: it identifies a missing lead POST route and a Shopify source-tag import gap, but does not prove their present state. Record endpoint/schema version, timeout/retry/acknowledgement behaviour and the receiver's actual reference before declaring delivery.

Use outbox retries with bounded backoff and a visible dead-letter/support queue. Deliver one idempotent enquiry to the named organisation; report “received”, “delivery pending”, “delivered” and “replied” truthfully. Supplier staff see only their permitted leads; they cannot query visitors or passport histories. A meaningful reply is separate from a delivery acknowledgement.

Product checkout/ERP order attribution is a staged integration. Read-only catalogue and draft baskets remain the current authorised runtime. Creating a remote cart or order needs its own decision and acceptance. The historical `source=cleanexpo247` test did not establish that a real order/ERP import preserves attribution; report any verified attribution coverage and gaps honestly.

## Measurement and commercial reporting

Define a metric before collecting/reporting it. Relevant first-release measures are useful task completion, confirmed paid booth bookings and reconciled recurring payments, received applications, valid consented enquiries, delivered enquiries, meaningful replies, approved/published booths/episodes and useful visitor returns. Raw walking time or poster count is not customer value.

For sponsor reports, specify measured visible exposure using actual viewport visibility, occlusion and minimum duration before naming an “impression”. Keep detail opens, approved destination clicks, comparison/save actions, consented enquiries and replies distinct. Define per-user/session/event deduplication and declare anonymous/authenticated identity coverage. Exclude staff/tests/bots under a published rule and show missing periods/instrumentation failures.

Do not invoice on impressions before measurement/reconciliation is validated. Report aggregate results by campaign/term; personal lead details are shared only under explicit recipient consent. Sponsor spending never changes product-advice ranking without transparent, separately approved rules.

`industry-growth-research.md` proposes ten buyer interviews, five exhibitor design partners and activation/return/reply/willingness-to-pay hypotheses. These are pilot research goals, not observed demand, assured leads, paid revenue or market benchmarks. Publish only measured actual results with denominators, periods and uncertainty. Prepare invitations/interviews locally; do not send them from this work.

## Operating cadence and automation

The commercial queues should continue handling approved work even when a chat ends. The production implementation needs a durable scheduler/worker with leases, idempotent jobs, health/status endpoints, restart reconciliation and bounded retries. Task creation in Linear or a cron entry alone does not demonstrate working execution.

| Automated activity | Evidence/control | Human/owner decision that remains explicit |
| --- | --- | --- |
| Confirm eligible paid booth booking | Approved published offer/rules, signed/reconciled payment, atomic allocation, idempotent receipt and entitlement | Offer/rules/price approval; payment/inventory exceptions; content review after booking |
| Validate/receive submissions and issue receipts | Commit plus receipt and outbox reconciliation | Application eligibility, commercial terms and allocation exceptions |
| Reminder / delivery retries | Approved template/recipient/purpose, consent, bounded attempts and status | Promotion/outreach authorisation; response to substantive questions |
| Release hold / end confirmed campaign | Durable dates/lease, idempotent transition and audit | Changed commercial promise, dispute or refund remedy |
| Prepare approved media/captions/captures | Approved source, hashes, licence/budget and job receipt | Rights, factual/editorial and visual approval |
| Publish already approved scheduled content | Approved version/destination/time, authorised release gate and publication receipt | New/unapproved content or public-launch activation |
| Build aggregate reports / queue review | Reconciled metric version, exclusions and missing-data flags | Interpretation, pricing and externally distributed claims |

Actual working support hours, response promises, retention, processor choices and maintenance ownership must be approved and recorded before launch. Keep queues for unassigned, overdue, needs-information, delivery-failed, rights-blocked and payment-exception work. A healthy process with a growing unowned queue is an operational failure.

Every business-critical job needs a success condition tied to its domain record, not just exit code zero. Reconcile records to receipts, allocations, outbox entries and scheduled/public content after restart. Log event IDs/status without private contact messages, credentials or secret media links. Provide a pause-new-sales/receiving control, retain reviewable failure receipts and preserve completed records.

## Build order and completion evidence

These are contract-sized work items for the canonical build backlog; they are not completion claims or new remote issue IDs.

1. **Production receiving foundation:** identify the existing suitable backend; implement identity/roles, schemas, record/receipt/idempotency, queue and notification outbox. Prove synthetic create/read/retry/access/restore paths.
2. **Free visitor signup and saved work:** optional signup, verification/recovery, explicit local import, privacy/consent and accessible directory/deep links. Prove anonymous and returning paths.
3. **Reviewed applications:** podcaster/sponsor/bespoke exhibit forms, operator actions and applicant status/revision. Prove receiving and review handoff; eligible standard booth purchases use checkout.
4. **Inventory and agreement ledger:** rendered inventory, published offer/eligibility/package versions, approved rates/terms, atomic checkout holds/allocation and owner permissions. Prove concurrent-allocation and expiry/removal behaviour.
5. **Booth/media/episode fulfilment:** migrated owner drafts, uploads/rights, factual/visual review, approved publication manifests, actual browser checks and rollback. Prove an end-to-end synthetic fulfilment.
6. **Product/member support:** source-backed compare/save, explicit enquiry sharing, actual delivery/reply and verified member entitlement where needed. Recheck CCW backend contracts; prove delivery failures and unauthorised access.
7. **Measurement and pilot readiness:** declared event/consent definitions, aggregate reports and private pilot materials. Prove genuine useful actions and reporting against controlled fixtures.
8. **Mandatory AU/NZ first-release paid checkout readiness:** selected AU/NZ merchant/payee/account/AUD settlement/terms, server-enforced AU/NZ market/billing-country eligibility, decided AUD495 booth/AUD99 podcaster/AUD11 VIP monthly prices, explicit AUD price IDs, resolved AU/NZ tax and VIP benefits, sandbox webhook/reconciliation/hold/atomic allocation, instant paid booth booking/receipt/entitlement, recurring renewal/past-due/grace/cancellation/refund/late-event failures and monitoring. Prepare USD495/99/11 prices with international checkout disabled. International merchant/KYC/Chase/USD settlement is a later gate, not an AU/NZ blocker. Keep live mode behind authorised activation; an application-only launch cannot satisfy the owner's decision.
9. **Launch/promotion readiness across owned products:** accepted full hall and physical-mobile/accessibility evidence, live receiving/support/paid booth booking, licences/privacy, backup/restore, deploy/rollback proof, current truthful offers and approved campaign assets. Complete the affected NRPG/CARSI/RestoreAssist/CCW/other-owned-product contract tasks in their separate repos with end-to-end evidence. A public release or outbound campaign is a separate recorded execution, not an implied result of writing these files.
10. **Later international paid activation:** verified international merchant/legal-entity/KYC/USD settlement, regional tax/terms/privacy/support, explicit USD495/99/11 monthly price IDs, expanded server market eligibility and end-to-end USD payment/renewal/refund/entitlement evidence. Activate deliberately after the AU/NZ stage; prepared prices or a Chase account alone do not launch it.

## Cross-product build and release contract

Maintain a canonical project registry listing every owned product's actual repo, checked branch/revision, instructions, current source/backend/auth/payment identity, deployment environment, accountable owner, critical journey and release blockers. Discover additional owned products rather than treating the four named ones as exhaustive. `PRODUCT.md`, `index.html`, `TODO/06-ccw-erp-connection.md` and existing catalogue paths seed discovery but do not constitute a current estate audit.

- NRPG tasks cover the real public entry/enquiry routes and authoritative membership status when restricted access is promised.
- CARSI tasks cover current learning/product routes, podcast/media rights and delivery, and separately verified accreditation where applicable.
- RestoreAssist tasks cover current demo/signup/product terms and any agreed enquiry/account handoff.
- CCW storefront tasks cover current catalogue/source/variant links; product cart/order/payment work remains separately scoped from mandatory paid Expo booth bookings.
- CCW CRM/ERP tasks cover actual reachable deployment, signed consented enquiry receiving/acknowledgement/reply and agreed order-source import/reporting.
- Every additional owned product gets the same repository discovery, necessary contract/change tasks and validation/rollback evidence.

For each interface specify schema/version, producer/consumer ownership, authentication/consent, idempotency/retry, failure status and release order. Implement both sides when needed and verify the complete journey across actual environments. Preserve separate histories/commits/deployments/rollbacks; do not duplicate source-of-truth product terms or grant cross-product entitlements from an Expo login without an explicit supported identity contract.

## Source paths

- Owner decisions supplied in this 4 October 2026 session: free walking; AU/NZ first public paid stage with instant paid booths in AUD; AUD495/99/11 and prepared USD495/99/11 monthly booth/podcaster/VIP; US/Canada/rest-of-world later in USD with checkout disabled initially; rebuild across all owned products. The owner confirms merchant/GST are already linked; source tax-exclusive policy is preserved. VIP research and development are delegated to us, with actual fulfilment/entitlements still pending.

- `PRODUCT.md`, `intent.md`, `plan.md`, `linear-backlog.csv`: current product truth, visual/integration/receiving gates and C16–C28 commercial/media/pilot work.
- `TODO/README.md`, `TODO/01-stripe-payment-links.md`, `TODO/02-hall-wiring.md`, `TODO/03-outreach.md`: historical approvals, payment-account caveats, missing links and old launch claims requiring present verification.
- `marketing-packages.md`: original preview inventory, dimensions, requested terms, rights/artwork and reporting requirements.
- `tools/coastal/expo-commercial.mjs`, `tools/coastal/expo-commercial.test.mjs`, `tools/coastal/expo-server.mjs`, `index.html`: local-only drafts, preview server and inherited optional viewer backend.
- `tools/coastal/booth-library.candidate.json`, `tools/coastal/booth-builder.candidate.mjs`, `tools/coastal/booth-layout.candidate.mjs`: candidate reusable booth modules/editor contracts; production entitlement not established.
- `tools/purchases/README.md`, `tools/purchases/catalogue-feed.mjs`, `TODO/05-booth-shopping.md`, `TODO/06-ccw-erp-connection.md`: current trusted draft-only catalogue and dated prior shopping/ERP findings.
- `industry-growth-research.md`, `media-agent-research.md`, `tools/coastal/media-job-plan.mjs`: pilot hypotheses, useful-action/reporting definitions and rights/budget/job-execution boundaries.
