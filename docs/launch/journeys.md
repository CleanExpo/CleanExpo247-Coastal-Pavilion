# Coastal Pavilion launch journeys

Updated: 4 October 2026 (Australia/Brisbane). Status: implementation contracts; these journeys are not all live.

The launch should give visitors a useful task, exhibitors a handled application, podcasters a clear editorial route and the operator a reliable queue. Every successful submission must create a persisted record and a receipt. A browser draft, saved record, reviewed application, booked allocation and published booth are different outcomes.

Owner decision: the first public paid launch serves Australia and New Zealand, with free visitor entry and instant paid booth bookings. Eligible AU/NZ purchasers book published, approved booth offers through real inventory and trusted payment confirmation. Per-booking manual review does not precede confirmation for those offers; booth content/artwork is reviewed after booking and before publication. Podcasts, sponsors and bespoke/ineligible exhibit proposals may follow reviewed applications. International paid activation follows a separate later stage. This document creates no live rate, admission entitlement, calendar appointment or allocation. Commercial fulfilment is specified in [commercial-operations.md](commercial-operations.md).

Owner-set monthly prices are booth **A$495 / US$495**, accepted podcaster **A$99 / US$99** and optional VIP **A$11 / US$11**. First-launch paid eligibility is Australia/New Zealand only, billed in AUD. Prepare the confirmed USD prices for US/Canada/rest-of-world, with international checkout disabled until its separate activation gate. Both currencies' numerical amounts are confirmed; do not ask for amount reapproval, convert them through FX or reuse historical A$490 booth pricing. GST/tax treatment, the selected AU/NZ merchant/payee/account/terms and VIP benefits remain unresolved first-launch tasks. Free walking stays available regardless of VIP.

The build scope covers the Expo and all owned products, including NRPG, CARSI, RestoreAssist and CCW, in their distinct repositories. Treat every cross-product route as a producer/consumer contract with verified source, owner, environment, identity and acceptance evidence. Keep each repository's history, secrets, deployment and rollback separate; do not assume similarly named accounts or domains share a backend.

## What exists and what must be built

| Journey | Repository evidence | Launch gap |
| --- | --- | --- |
| Walk or find a destination | `coastal-expo.html`, `tools/coastal/expo.mjs`; twelve destinations, keyboard/touch controls, resources and recordings | Reference visual acceptance, complete hall integration, physical mobile and accessible text alternatives remain open |
| Visitor registration and return | Tab-local passport and selection in `tools/coastal/expo.mjs` | No production signup, email verification, account recovery or remote saved-work contract |
| Exhibit / sponsor / member interest | `tools/coastal/expo-commercial.mjs` validates, restores, exports and deletes three kinds of local draft | No paid Expo booth booking, receiving, server receipt, operator queue or account ownership in the Coastal runtime |
| Booth editor | Inherited `index.html` editor plus candidate module library | Editor migration, production owner permissions, review, inventory allocation and publication missing |
| Podcast participation | Approved podcast identities in `PRODUCT.md`; owned learning/video resources | Recruitment, submission, release, editorial queue and real schedule unimplemented |
| Equipment compare / basket | `tools/purchases/README.md`, catalogue/CLI/host adapter and visitor guide | Remote save and consented enquiries missing; catalogue currency, price totals and checkout remain unconfirmed |
| Member services | Local opportunity-profile draft; inherited demonstration wristband | Verified NRPG entitlement, authenticated access and member fulfilment missing |
| Production receiving | `tools/coastal/expo-server.mjs` is a loopback preview and read-only catalogue/tool host | Production backend, durable data, access control, delivery/retry and support workflow must be implemented |

`index.html` conditionally uses `window.claude` viewer `db`, `user` and `assets`; this does not establish a backend available to the public Expo. Its visitor lead records also include visited zones. The launch receiving implementation must use deliberately selected production storage and explicit sharing consent, without migrating hall-path data into supplier enquiries.

## Shared interaction and receiving contract

- Every journey has a direct URL and a readable text route. Users can reach a product, application or recording without walking the scene. The hall and text routes use the same approved records and status labels.
- Visitor-facing forms retain entered text after a validation, network or service error. Errors attach to fields and a focused summary; status messages are announced accessibly. Forms work with keyboard, touch and narrow screens.
- Start with the existing draft limits: name 80 characters, business 100, email 160, website 240 after normalisation and message 1,200. Require name, valid email and message; require business for exhibitor/sponsor applications. New podcast and buying-brief fields receive their own schema and limits before implementation.
- The server validates recognised fields, enum values, text limits, safe HTTPS links and all identifiers. User input cannot set price, role, approval, payment status, owner, inventory allocation or publication state. Display user text as text; do not execute supplied HTML.
- Each create request uses an idempotency key scoped to its journey and submitter. One accepted request creates one record and one receipt. Retrying after a timeout returns the existing result; changing the payload under the same key is rejected. Rate and payload limits apply independently of browser controls.
- A local draft uses `local-draft-not-submitted`. A production receipt contains record ID, receipt reference, record kind, `received` status, server timestamp and status/support link. Show “Received by the Pavilion” only after durable commit. Supplier delivery and editorial approval are later states.
- Notifications use a transactional outbox tied to committed records. A bounced email does not undo receiving or cause another submission. A receipt remains available in the authenticated status route; a public lookup cannot reveal another person's record.
- Expired login, unavailable receiving or provider failures show actionable recovery. If receipt status is unknown, offer an idempotent status/retry path and retain the draft. Never show a success state merely because a button was clicked.
- Store instants in UTC and display Expo schedules in Australia/Brisbane with an explicit timezone. A launch date or real session date remains unset until a responsible person and delivery resources are confirmed.

## 1. Visitor signup, entry and return

**Route:** approved landing page or deep link → enter hall / open directory → choose a task → complete useful action → optionally create an account to resume work.

Entry is free by the owner's launch decision. Browsing public booths, approved recordings and catalogue references does not require an account. If the 3D runtime cannot start or loads too slowly, offer the same directory, products, recordings and forms as HTML. A registration CTA explains the benefit: keeping a shortlist, tracking an enquiry or subscribing to selected updates.

Signup asks for email and a preferred name; role, business and topic interests are optional unless a particular application needs them. Collect the published privacy-notice version and service terms where applicable. Marketing opt-in is separate and unchecked by default. Do not make a newsletter a condition of hall entry.

**States:** account `unverified → verified → active`; service states `disabled` or `deletion-requested` are operator controlled. A signup request and an active authenticated account are distinct. Choose one supported authentication method against the selected backend, implement verification and recovery, and test its actual provider configuration. Account creation does not grant exhibitor editing, paid membership or restricted training access.

**Data:** stable user ID, email verification timestamp, name, consent versions/timestamps, optional interests, account status; saved-work references owned by that user. Track source/campaign parameters as attribution with limits, not as authentication evidence. Paid accounts additionally link the provider's validated billing country, launch-market eligibility, explicit currency-specific price ID, subscription/payment references and server-managed entitlement. Server-side market/country validation must reject non-AU/NZ paid checkout at first launch even when direct API calls bypass hidden buttons; IP-only or browser country guesses cannot authorise a market or determine the charge.

**Return:** preserve the original deep-link destination through login. Offer an explicit, validated import of the user's tab-local shortlist/passport into their account; do not claim previous anonymous activity belonged to them. Users can remove saved items and revise notification preferences. Account export/deletion follows the agreed retention policy.

**Optional VIP:** free entry/walking remains the primary public route. First-launch paid VIP eligibility is Australia/New Zealand at A$11/month. US$11/month is prepared for the later international stage and remains disabled initially. Define and publish actual benefits, terms and renewal/cancellation/access behaviour before enabling purchase; no perks are established by this document. VIP cannot imply NRPG membership, accreditation, booth ownership or podcaster rights. Trusted subscription status grants only the approved VIP benefit version, and losing VIP cannot block free walking.

**Unsupported paid markets:** show a clear “Paid services launch in Australia and New Zealand first” response; no charge, reservation or paid entitlement is created. An international interest/waitlist option is available only if its receiving, receipt, purpose/consent and unsubscribe/status path actually work. It must not imply a launch date, accepted booking or automatic future charge. The paid-market gate does not turn free walking into a paid or VIP route.

**Acceptance:** an anonymous visitor completes a core task; valid signup creates one account and a usable verification flow; expired/replayed links do not verify another account; failed delivery and account recovery have usable paths; a returning visitor retrieves only their saved work; registration remains optional for public entry; mobile/keyboard users complete the same route.

## 2. Instant paid exhibitor booking and booth fulfilment

**Standard route:** view approved published exhibit offer and real availability → complete required business/account details → server evaluates published eligibility/package rules → accept versioned terms → checkout hold → hosted payment → trusted payment confirmation → confirmed paid booking and receipt → owner setup/artwork → preview → content/technical review → published booth → enquiries/reporting → renewal or removal.

The standard CTA is “Book a booth” when its approved offer and inventory are available. Collect only business/contact, account and package/term details needed for eligibility and agreement; evaluate documented rules server-side. An eligible purchase does not wait in a manual application queue. Unknown/unsupported eligibility or custom/exclusive requests use a separate “Request a reviewed proposal” route and cannot charge or imply confirmation. Rights attestations accompany post-booking uploads; production assets use controlled storage and validation. Do not collect unnecessary identity documents or visitor customer/job files.

**Eligibility/offer:** the published package records its offer version, rules, scope, price/currency/tax basis, real inventory and terms. Eligibility evaluation returns eligible, needs reviewed proposal or unavailable, with a useful explanation. The server, rather than client flags or an applicant's claimed role, determines the result. Approving the offer/rules is an operator setup action; it is not a per-booking delay.

**Optional reviewed-proposal states:** `draft → received → under-review → needs-information → accepted` or `declined / withdrawn`. `needs-information → under-review` records a new revision. Acceptance permits the agreed proposal to proceed to the same inventory/payment contract; it does not mean paid, booked or published.

**Commercial states:** checkout `created → awaiting-payment → paid / failed / expired / cancelled`; allocation `available → held → confirmed → released`; booking `pending-payment → confirmed-paid → fulfilling → fulfilled → ended`, with explicit `cancellation-requested / cancelled` and `payment-exception`. Terms acceptance, inventory hold and payment references bind to one immutable offer version. Only a verified payment event/provider reconciliation plus atomic allocation confirms the paid booking; the browser return page is insufficient. Post-booking content review does not delay a valid booking receipt or mislabel it as an application. Paid readiness is mandatory before the first public release; checkout stays disabled in unready development environments.

**Recovery:** failed/cancelled/expired checkout releases the correct hold idempotently. A late successful payment after hold expiry attempts atomic confirmation only if the accepted inventory remains available; otherwise it creates a visible payment exception and applies the agreed refund/remedy without overselling. Replayed/out-of-order webhooks and browser retry cannot duplicate bookings or charges. Cancellation, failed recurring payment, refund and dispute have distinct recorded states and effects defined by the approved terms; none can silently delete the agreement or old receipts.

**Price/currency:** first-launch paid booth price is A$495/month for Australia/New Zealand only. US$495/month is the confirmed later-stage international price, prepared but disabled at first launch. Use server-validated billing country/active market, explicit price IDs and immutable price/currency/terms in the agreement; reject unsupported markets and mismatched country-price combinations before payment. Neither hidden UI, IP-only location, browser amounts nor LLM/exchange-rate estimates establish eligibility or price. AU/NZ GST/tax presentation remains an unresolved first-launch task.

**Content states:** `draft → submitted → in-review → changes-requested → approved → published → withdrawn`. Owner edits create a new version, leaving the approved published version intact. Approved ownership and package entitlement determine available modules, resources and media slots. Server authorisation, rather than editable browser fields, enforces these limits.

**Data:** application and contact, decision/reason/reviewer, package/version and agreed terms, allocation IDs and term, content versions, assets/rights receipts, owner membership, publication manifest, campaign links and support history. Commercial records preserve the agreed version after package changes.

**Roles:** buyer sees their checkout/booking and receipt; applicant sees their reviewed proposal where needed; the confirmed booking grants the authorised buyer/organisation the agreed booth-owner entitlements. Verified booth owner edits their authorised draft and sees consented enquiries to their booth; commercial operator handles offers/rules/allocation exceptions; content reviewer approves artwork/claims; publisher promotes only approved content. One user must not claim another booth, change an owner or broaden entitlements by modifying a request.

**Acceptance:** an eligible purchaser completes sandbox checkout and receives an automatically confirmed paid booking without manual application approval; invalid eligibility or unavailable inventory cannot charge; duplicate requests/events create one payment-linked booking; two concurrent purchasers cannot confirm overlapping exclusive inventory; browser success parameters cannot confirm payment; delayed/failed/expired/late payment follows the documented hold/refund/exception path; cancellation/refund/dispute is auditable and reconciled. A non-owner cannot view/edit private records; paid booking grants only the purchased entitlement; no unapproved artwork becomes public; preview does not alter public content; publication has approved version, receipt and rollback revision. Optional rejected/withdrawn proposals cannot bypass eligibility/payment/publication rules.

## 3. Podcaster recruitment, submission, release and schedule

**Route:** view approved participation brief → apply as host/guest/contributor → operator reviews fit and identity → agree episode brief and format → secure releases/rights → confirm recording slot → collect/record media → editorial and factual review → contributor sign-off where promised → approve → schedule → publish → measure and maintain corrections.

**Paid podcaster:** reviewed acceptance precedes checkout for the approved podcaster service. First-launch paid eligibility is Australia/New Zealand at A$99/month; US$99/month is prepared but disabled until later international activation. Publish actual service inclusions and terms before sale; accepted podcaster checkout uses the shared server-enforced active-market/country/price, trusted recurring-payment and entitlement contract. Payment grants the agreed podcaster-service entitlement, not guaranteed editorial approval, audience, recording availability or unrestricted publication. Contributor/guest roles must be distinguished from a paid podcaster package; do not charge every invited guest by implication.

Prepare recruitment materials and an opt-in application; no outreach or public invitation is sent merely by implementing this route. Ask for professional name, business, contact, proposed topic, intended audience, relevant experience, existing show/work links, recording format and availability with timezone. A request for a slot is not a confirmed appointment. Published claims about expertise, accreditation or partnerships require evidence.

**Participation states:** `received → under-review → needs-information → accepted / declined / withdrawn`. **Episode states:** `briefing → awaiting-release → ready-to-record → recording-confirmed → recorded → editing → factual-review → changes-required → approved → scheduled → published → corrected / withdrawn`. An accepted contributor can still lack a publishable episode. A schedule must reference an approved episode version and real delivery channel.

**Rights gate:** store the versioned contributor release, scope (audio/video, name/image, clips, distribution and term), signatory/authority, timestamp and source asset. Record guest, interviewer, music, photographs, stock/generative assets and third-party logos separately. Consent to appear in a full episode does not automatically permit unrelated advertising, synthetic voice cloning or every derivative use. Establish correction, withdrawal and takedown processes before collection. No automatic publication when a release is absent or disputed.

**Editorial gate:** named editor checks actual technical claims and distinguishes education, sponsored content and owned commercial interests. Record a transcript, captions, title, description, source links and technical/factual review. Avoid implying a podcast or informal game grants CEC/CPD credit; any accredited content needs separately verified approval and attendance evidence.

**Data:** contribution application, approved identity, episode brief, participant roles, release versions, recording/session ID, asset hashes and rights, review notes, captions/transcript, accessibility checks, approved version, scheduled UTC instant plus display timezone, distribution destinations and publication receipt. Secret media links stay private; public pages serve only approved assets.

**Roles:** applicant sees their own application; contributor accesses only assigned briefs/assets; producer controls capture/editing; factual reviewer comments; editor approves; publisher schedules/releases. Sponsorship does not grant editorial approval or product-advice ranking.

**Acceptance:** a contributor can correct and withdraw an application; duplicate uploads/submissions do not duplicate episodes; missing release/rights/review blocks publication with a visible reason; media survives the chosen restart/recovery path; dates render correctly in Brisbane and the contributor timezone; a cancelled recording is not advertised as live; scheduled publication is idempotent; corrected/withdrawn assets update all controlled destinations with an audit receipt. Live streaming is excluded until its own host, moderation, rehearsal and fallback contract passes.

## 4. Sponsor enquiry, rights, delivery and report

**Route:** view proposed/approved inventory → submit campaign brief → operator checks fit, rights and availability → receive defined offer → accept terms/allocation → submit artwork → review/approve → schedule/display → measure → report → renew/remove.

Sponsor applications extend the shared fields with campaign objective, target category, desired package/placement IDs, requested duration and approved destination URL. `marketing-packages.md` offers proposed dimensions and 30/90-day requests; neither those requests nor five preview placements establish saleable availability.

**States:** enquiry follows the application review states; campaign follows `proposed → awaiting-artwork → in-review → approved → scheduled → active → completed`, with `paused / withdrawn / cancelled`. Commercial proposal/booking states are separate. Activation requires confirmed allocation, approved artwork version, start/end dates and agreed terms.

**Data/permissions:** placement and package version, term, explicit inclusions, artwork rights, destination, reviewer, activation/publication manifest and reconciled metrics. Sponsors see their campaign and aggregate report; personally identifying leads require explicit visitor consent to that named recipient. Category exclusivity, naming rights, newsletter placement and editorial endorsement must never be inferred from a banner purchase.

**Acceptance:** incompatible package/placement/term is rejected; overlapping exclusive allocation cannot confirm; rights or destination changes return to review; an expired campaign is removed reliably; scheduled display is checked in the actual browser; reports disclose missing data and exclude staff/tests/bots under the published measurement definition. No guaranteed impressions, leads or returns.

## 5. Product discovery, compare, save and supplier enquiry

**Route:** task/category/search → official product reference → compare → local shortlist → optional account save → prepare enquiry → review named recipient and shared fields → send → receipt → supplier queue → reply/status → visitor return.

The existing catalogue tools accept trusted product IDs and quantities, never user/LLM-supplied prices or stock. Preserve genuine names, variants, official source links, retrieval timestamps and failure status. The current product JSON feed lacks a currency field: numeric variant amounts must not become confirmed AUD prices or basket totals. Job-specific suitability, chemical use, electrical compatibility and equipment sizing require appropriate source/professional review.

Local shortlist/basket is `local-draft`; authenticated server save is `saved`; neither creates a product-stock reservation, product order or product payment. The separate paid Expo booth checkout does not change that catalogue contract. A supplier enquiry contains selected product/variant IDs and quantities plus the visitor's question and contact details; the supplier receives the immutable source snapshot/unknowns for context rather than an invented quotation.

**Enquiry states:** `received → delivery-pending → delivered → acknowledged → replied → closed`, with `needs-information`, `delivery-failed` and `withdrawn`. “Received by Pavilion” follows durable commit; “Delivered to supplier” follows the configured receiving acknowledgement, not an attempted email. The supplier can reply only to enquiries shared with their verified organisation. A supplier's quoted price is a separate attributed/versioned response, not a catalogue fact.

**Consent:** before submit, display the named organisation and exact shared fields. Send no passport, hall path, unrelated interests or other booth history. Marketing consent is separate. Visitors see status and replies through authenticated access; replies and email notifications follow the same audit/outbox rules.

**Acceptance:** feed failure still offers official links and visible unknowns; category differences and invalid quantities are handled; saved work restores across authenticated sessions; no product-order/product-cart mutation occurs in this catalogue release; rejected receiving never reports “sent”; duplicate retry produces one enquiry; supplier failure enters an operator queue; recipient A cannot read recipient B's lead; replies reach only the submitting visitor; sharing contains no zone/passport history.

## 6. Member opportunity and verified access

**Route:** view public opportunity → prepare/submit member interest profile → receipt/review → verify actual membership if required → select supported service → request/receive fulfilment → manage status and preferences.

An opportunity profile records interests and an enquiry, not active NRPG membership, work allocation, income or insurance approval. Use approved online NRPG routes; do not invent phone CTAs. Public resource access follows the resource's actual terms. A demonstration wristband in inherited `index.html` does not verify membership.

**States:** profile `received → under-review → needs-information → resolved / withdrawn`; entitlement `unverified → verified-active → expired / revoked`, sourced from an agreed authoritative membership record with verification time. Define each restricted feature and its requirement before access implementation. If the entitlement source fails, retain a readable public route and explain restricted-service recovery; do not grant rights from a browser toggle.

**Data/access:** member user ID, optional professional interests, request, membership-source reference/status/expiry and reviewer; collect only fields needed for the selected service. Member views their own requests; support sees assigned cases; suppliers never obtain a member roster or passport automatically.

**Acceptance:** submitting a profile creates one receipt; a public visitor cannot self-assign membership; expired/revoked access loses protected rights without deleting legitimate saved public work; outage behaviour is explicit; no earning, certification or job promise appears without an implemented, approved service.

## 7. Operator support, receiving and reconciliation

**Route:** incoming record → triage → assigned accountable owner → action/response → evidence/status update → resolution or escalation. Every received application, enquiry, artwork review, rights dispute and delivery failure appears in a queue with age, owner, next action and blockers.

Case states are `open → triaged → waiting-on-applicant / waiting-on-supplier / in-progress → resolved → closed`, with `reopened`. A case is not resolved by sending an automated acknowledgement. Operators can link a case to an application, booking, campaign, episode or enquiry without copying unrelated personal data.

Set the actual support hours and response commitments before advertising them. Research proposes a two-working-day meaningful reply hypothesis for willing pilot partners; this is not a current service guarantee. Escalations and backlog age must work even when a supplier never replies. A user can obtain help without entering a 3D scene.

**Acceptance:** unassigned/stale/failed cases are visible; roles cannot browse unrelated personal records; operator edits record actor/time/reason; support notifications retry from committed outbox records; recovery reconciles submissions to receipts and queues; backup restoration recovers a test application, asset reference and audit event; disable/pause receiving shows truthful service status and preserves drafts.

## Data, privacy and access requirements

| Record class | Minimum boundary | Required policy/control |
| --- | --- | --- |
| Public approved booth/product/episode | Public read; owner drafts private | Versioned approval and publication manifest; safe URLs/media |
| Account and saved work | User plus limited authorised support | Authentication, export/delete, recovery; no public IDs revealing email |
| Application and commercial agreement | Applicant/organisation plus assigned operators | Versioned terms/decisions; server-managed status/ownership |
| Supplier enquiry/reply | Visitor, named receiving organisation and assigned support | Explicit sharing consent; no unrelated passport/history |
| Releases/source media | Assigned contributor/production/editorial team | Restricted asset access; rights versions; takedown/export policy |
| Aggregate measurement | Authorised operator and relevant report recipient | Declared identity coverage, deduplication, consent and retention |
| Audit/outbox | Service/authorised operations only | Immutable transition trail; redact contact/secret content from operational logs |

Before production data collection, approve controller/payee identity, privacy notice, necessary processors, retention periods, deletion/recordkeeping exceptions and user contact route. Pending decisions must be visible in the launch readiness ledger; do not invent retention durations. Use dedicated roles for applicant, booth owner, supplier lead handler, producer, reviewer, commercial operator, support and publisher. A verified email alone grants none of the organisation/operator roles. Server credentials never ship to the browser.

The owner states a US Chase bank account is available for later USD settlement. This does not verify provider/legal-entity/KYC/settlement configuration or merchant/payee mapping across owned products. Resolve those international-stage tasks without putting bank numbers or credentials in the repository; they do not block the AU/NZ launch. Verification of the selected AU/NZ merchant/payee/provider and AUD settlement remains mandatory.

## Recurring subscriptions and entitlements

Booth, accepted podcaster and optional VIP monthly subscriptions share a trusted billing ledger; their entitlements remain distinct. Billing states include `pending-checkout`, `incomplete`, `active`, `past-due`, `unpaid`, `cancel-at-period-end` and `cancelled`. Track each renewal attempt/invoice/payment separately. Refunds and disputes are separate financial events, not replacements for subscription state. A service entitlement records package/version, owner, paid-through period, grant/revoke history and any explicitly approved grace treatment.

Define renewal notice/charge, failed-payment retry, grace duration and access during grace, cancellation effective time, refund policy and content treatment before checkout. No grace duration or refund entitlement is invented here. Verified successful renewal extends only the purchased service period; an unverified/replayed event cannot grant rights. Pending cancellation can preserve agreed paid-through rights; refund/dispute consequences follow the versioned terms and a traceable state transition. Billing-provider outages show payment status pending and reconcile later rather than guessing.

Acceptance covers successful renewal, renewal failure/past-due, documented grace entry/expiry, customer cancellation, duplicate/out-of-order billing events, refund/dispute and restart reconciliation. Prove non-AU/NZ direct checkout requests cannot create paid sessions/holds/entitlements at first launch and prepared USD price IDs cannot bypass the disabled international gate. Check that a booth subscription changes only its purchased booth entitlement; podcaster payment cannot bypass rights/editorial approval; VIP expiry cannot close free entry; organisation/account payment records cannot cross to a different owned product or payee without an explicit supported contract.

## Cross-product contract tasks

For every owned product, identify and inspect its actual repository, local instructions, current branch/dirty state, source-of-truth docs, backend/auth model and deployment environment before edits. Record exact paths and evidence in the canonical project registry; the following source references are starting points rather than a complete current estate inventory.

| Product / interface | Required coordinated changes | Acceptance evidence |
| --- | --- | --- |
| Expo ↔ NRPG | Approved public entry/registration links, online enquiries, membership verification where restricted service is promised, identity/consent/status contracts | Correct deep-link return, public access, genuine member verification/revocation and receiver receipt; `PRODUCT.md`, `index.html` identify existing public routes |
| Expo ↔ CARSI | Real learning/product routes, approved podcasts/hosts, replay/media rights and accessible content; verified accreditation only where authorised | Actual current CARSI route, episode/media/version/rights and receiver checks; no imported accreditation claim from an old scene label |
| Expo ↔ RestoreAssist | Real demo/signup/product routes, status/claim verification and any approved account/enquiry handoff | Current RestoreAssist route and genuine advertised terms; no cross-account entitlement assumption; existing links in `index.html` and `PRODUCT.md` are evidence to recheck |
| Expo ↔ CCW storefront | Read-only product/variant/source contract, real official URLs; product-cart/order mutation only under separately approved product-commerce scope | Proven identity/freshness/failure/currency behaviour; existing `tools/purchases/README.md` and `tools/purchases/catalogue-feed.mjs` plus dated `TODO/05-booth-shopping.md` |
| Expo ↔ CCW CRM/ERP | Consented lead receiving/acknowledgement/reply, signed integration, idempotent retry; approved order-source import/reporting contract | Both producer and consumer tests plus durable received reference; current repo/deployment discovery required against dated `TODO/06-ccw-erp-connection.md` |
| Expo ↔ any additional owned product | Registry discovery, approved identity/destination, necessary account/data/billing/content interfaces and release dependency | Repository-specific change/validation/rollback receipt and end-to-end interface check; no project marked complete from an Expo-only pass |

Each integration has tasks in both affected repositories when both sides need changes, an agreed schema/version, failure behaviour, secret ownership, release order and rollback. Keep histories separate and link evidence through the project registry. Website links require current destination/claims checks even when no code change is needed in the destination repository.

## Evidence required to call a journey ready

For each released route store its revision, environment, scenario, role, timestamp and expected/observed result, with redacted screenshots/receipt IDs and the responsible reviewer. Use synthetic fixtures for acceptance, not real promotion or customer contact.

Verify one useful successful path and the material failures: field/schema rejection, duplicate retry, timeout after commit, unauthorised record access, unavailable dependencies, unsent notification, accessible keyboard/mobile completion and restart/restore. Separate tested frontend drafts from tested production receiving. One journey's passing tests do not establish another service's release readiness.

## Source paths

- `PRODUCT.md`: audience, approved identities, online NRPG routes and current local-only commercial truth.
- `intent.md`, `plan.md`, `linear-backlog.csv`: visual gates, C08–C12 receiving/integration, C16–C21 booth/media operations and C26–C28 useful-action/pilot work.
- `tools/coastal/expo.mjs`, `tools/coastal/expo-commercial.mjs`, `tools/coastal/expo-commercial.test.mjs`, `tools/coastal/expo-server.mjs`: current visitor/draft behaviour and preview server scope.
- `index.html`: inherited editor, optional viewer services, demonstration member gate and historical lead behaviour.
- `tools/purchases/README.md`, `tools/purchases/catalogue-feed.mjs`, `tools/purchases/purchase-cli.mjs`, `tools/purchases/host-adapter.mjs`: trusted catalogue, null price/currency, comparison and draft-only tools.
- `marketing-packages.md`, `TODO/README.md`, `TODO/01-stripe-payment-links.md`, `TODO/06-ccw-erp-connection.md`: proposed media inventory, dated rates/account concerns and dated ERP integration findings requiring current verification.
- `industry-growth-research.md`, `media-agent-research.md`: useful-action/partner hypotheses, reporting cautions and media rights/provider limits.
