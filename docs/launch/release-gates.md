# Coastal Pavilion release gates

Updated: 4 October 2026 (Australia/Brisbane). This is a release contract to implement and verify, not a declaration that the Expo is live. Read it with [intent.md](../../intent.md), [build.md](../../build.md) and [promotion.md](promotion.md).

The owner's selected first public release is **Australia and New Zealand first**, with **free walking plus instant paid booth bookings**. Active ANZ monthly prices are **booth A$495, podcaster A$99 and optional VIP A$11**. Later international prices are **US$495 / US$99 / US$11** for US/Canada/rest-of-world, prepared but disabled server-side until the separate global release stage. The identical numeric amounts are the owner's decision, not an exchange-rate conversion. The established Unite-Group merchant and Expo tax-exclusive policy are preserved; current provider bindings, VIP fulfilment and remaining terms require verification/implementation; approved price amounts/currency policy do not need reapproval.

An approved booth package with eligible ANZ buyer and available capacity proceeds to AUD checkout; verified payment creates a paid booking immediately. Booth artwork/publication review remains separate. Podcasters complete editorial/rights review, then subscription checkout; payment does not itself approve an episode. Free walking remains free. International paid signup/checkout is disabled on the server during ANZ launch; hidden UI alone is insufficient. Public launch date and audience size are unestablished.

Scope includes the Expo and changes required across **all owned products**, in their separate repositories. Each product needs its own source/deployment/readiness evidence; tests in this checkout cannot close another project's release gates.

## Evidence baseline

| Source inspected | What it establishes | What remains open |
| --- | --- | --- |
| [expo.mjs](../../tools/coastal/expo.mjs), [PRODUCT.md](../../PRODUCT.md) | Twelve destination names, keyboard/touch controls, resources, recordings, tab-local passport and draft baskets exist in the older visitor runtime | Completed reference-level hall, durable visitor registration, account saves, live community and events |
| [first-section-fitout.md](../coastal-assets/first-section-fitout.md), [fitout receipt](../coastal-assets/fitout-proof/receipt.json), [source recovery](mini-source-recovery.json) | An opt-in CCW/CARSI fitout candidate has actual browser views, collision/walking checks and a 390px layout check; the newer Mini master/runtime/source kit is recovered and hash-verified in isolated custody | Scene promotion, Games rebake, visual acceptance, physical-phone and whole-Expo performance |
| [expo-commercial.mjs](../../tools/coastal/expo-commercial.mjs) | Booth, sponsor and member drafts validate and save in `sessionStorage`; their status explicitly says not submitted | No remote receipt, application queue, registration, booth reservation, podcast application or operator access control |
| [expo-server.mjs](../../tools/coastal/expo-server.mjs), [purchase tools](../../tools/purchases/README.md) | A loopback server supplies read-only catalogue/tools; nine bounded product references; draft selections do not order | Public server deployment, registration/receiving endpoints, account authentication and hosted-model inference |
| [vercel.json](../../vercel.json), [deploy.sh](../../deploy.sh) | Current public route rewrites `/trade-hall` to inherited `index.html`; deploy script checks that page's inline syntax | Deployment of the Coastal runtime/API, environment configuration and a production release check |
| [Games notes](../../games-area.md), [marketing packages](../../marketing-packages.md) | Isolated Mini Games and dimensioned poster/module proposals have recorded development evidence | Accepted full-hall integration, expert approval, saleable allocation, receiving and delivery reporting |
| [TODO sales record](../../TODO/README.md), [old outreach](../../TODO/03-outreach.md), [CCW ERP research](../../TODO/06-ccw-erp-connection.md) | Historical prices, offers and a dated ERP investigation are preserved | Reconcile these with the rebuilt scope; old statements about lead delivery, 48-hour setup, prices or a live ERP do not establish current delivery |

The newer Mini source is now available in isolated custody for scene integration. Its hashes and the private preview are independently checked; accepted art, Games rebake and promotion remain open. Backend, accessibility, operational and promotion preparation can continue independently. Tests of the older scene do not establish acceptance of the recovered candidate.

## Release stages

| Stage | Entry condition | Allowed result | Exit evidence |
| --- | --- | --- | --- |
| R0 — build and recover | Authoritative checkout and task/evidence ledger identified | Reversible isolated work, local/private review, drafted offers and messages | Named runnable next tasks; blockers have owners; repeatable checks and recovery |
| R1 — closed review | G01–G03 pass for the review artifact | Owner/designer review of actual scene; private operator rehearsal | First-section visual decision and reproducible source/export; no public completion claim |
| R2 — invited rehearsal | G04–G10 pass for rehearsed journeys; first visual section accepted | Free guest exploration, genuine signup/intake, and test-mode instant-booking rehearsals; only complete routes described | Participants complete their tasks; booking/inventory/payment records reconcile; operator handles actual test records and replies |
| R3 — first ANZ public launch | All twelve destinations have G03 acceptance; G04–G15 pass for ANZ release scope, including mandatory AUD monthly booking, approved podcaster checkout, AU/NZ merchant/tax/region checks and cross-product readiness | Free walking; ANZ signup and instant AUD booth subscriptions; approved podcaster checkout and separate content review; VIP only after defined benefits/entitlements pass | Product/release manifests, public-browser smoke, owner release decision, AUD booked/subscribed receipts, rejected international paid-checkout attempts and operating rota |
| R4 — international release | R3 stable; G16 passes and owner selects international scope | Activate prepared USD packages for approved countries with verified tax/settlement/terms/support | USD country/price/invoice/settlement checks, regional terms/support evidence and separate release decision |
| R5 — controlled expansion | Relevant regional stage stable, measured value/capacity and approved additional scope | More packages, campaigns, content, integrations and traffic within verified capacity | Per-product jobs, inventory/payment reporting and monitoring continue to pass |

An interest page can be prepared independently, but it may collect real data only after the relevant G04/G05/G08/G12 checks pass. It describes the hall as upcoming while R3 is incomplete. A partial rehearsal is labelled a rehearsal and does not bypass the final twelve-zone visual gate. An application-only public hall is not the selected first release; an open paid-booking gate keeps R3 open while independent work continues.

The current L046 queue represents the owner's complete setup scope, including defined/tested optional VIP and supervised continuation. VIP benefits are a separate build lane: their absence does not block booth checkout implementation or free walking. A narrower first offer can omit VIP sales only through an explicitly amended release manifest and matching queue; an omitted feature is not marked completed.

## Gate register

Each gate records status, source revision, environment, accountable person, check date, evidence and the next action. Initial status is **open** unless the exact released scope has fresh evidence. Roles below must resolve to named people before release; an unassigned operational role is an open gate. The owner is Phill; engineering/content/operations/commercial roles may initially be held by the owner, with time and coverage made explicit.

### G01 — authoritative source and repeatable artifact

**Trigger:** importing a scene, promoting a candidate or preparing a release. **Accountable:** engineering lead.

- Preserve dirty files and active worktrees; record branch, commit and input hashes. Confirm the intended PC authoritative source before promoting cloud/Mini changes.
- Reverify the recovered Mini `.blend`, runtime GLB, lightmaps/textures, scene scripts and source licence/hash receipt against the exact release manifest. Preserve the byte-exact custody archive. Record the reference/camera inputs used for the new art pass. Verify required assets load and hashes match. JavaScript copied without its geometry/materials is incomplete.
- Build in a clean staging directory; syntax/import checks and deterministic export checks pass. Record runtime/source correspondence, not just an output filename.
- Evidence: release manifest with included paths/hashes, clean-build log, missing-file check and source/export comparison. Current custody evidence is `mini-source-recovery.json`; that receipt does not approve scene promotion or a later export. Work on independent lanes continues.

### G02 — rights and identity for every released asset

**Trigger:** adding geometry, textures, fonts, logos, product photographs, videos or recordings. **Accountable:** content lead; owner approves owned identities.

- Inventory every shipped asset: owner/creator, source URL, exact licence/version or permission, attribution, allowed use, modifications, local path and hash. Preserve CC0 receipts and fulfil CC-BY attribution; unknown licence assets remain excluded. Barcelona Pavilion remains research-only while its licence version is unresolved.
- Start with [daylight](../coastal-assets/daylight-provenance.json), [fern](../coastal-assets/fern-provenance.json), [stone](../coastal-assets/stone-provenance.json) and [product-photo](../coastal-assets/product-photo-provenance.json) receipts. Product-photo provenance identifies origin; confirm publication rights separately. Review inherited model/font/media rights too.
- Approved NRPG/CARSI/RestoreAssist/CCW/IAQ/BRII/podcast identities are distinguished from original unpaid previews. Third-party exhibitor participation is published only with approval.
- Evidence: completed asset register, permission references, shipped credits page and check that excluded assets are absent from the release.

### G03 — owner visual decision in the actual browser

**Trigger:** first-section expansion, pilot hall invitation or full public release. **Accountable:** owner for acceptance; scene lead for corrections.

- Compare entrance, CCW booth and lounge with the selected reference at matched camera height, direction, field of view and viewport. Supply a continuous walking recording and fixed actual-browser views.
- Review open proportions, timber/stone material scale, coastal outlook, depth/shadows, planting, furniture and legible displays. Expand accepted visual language across every destination. The owner records accepted revision or concrete remaining gaps.
- Verify lighting is connected to the exported browser geometry and hashes. An offline Cycles study remains labelled separately. The opt-in fitout is unbaked in the older environment and has not passed this gate.
- Evidence: matched reference/browser sheet, full walk, all-zone visual checklist and dated owner decision. A screenshot receipt, passing unit tests or an offline image cannot close this gate.

### G04 — genuine visitor registration and receiving

**Trigger:** showing “sign up”, “book”, “submit proposal”, “request information” or “we received it”. **Accountable:** backend lead; operations lead for handling.

- Select the existing production backend from repository/account evidence. Record target project, deployment URL, data tables, authentication provider and server-owned credential boundary. The current loopback server has no receiving route; a static rewrite cannot add one.
- Implement visitor registration/verification/recovery, durable booth booking/subscription records, reviewed podcast proposals followed by subscription checkout, and optional VIP account entitlements once benefits are defined. Minimum collected data and any optional promotional consent are disclosed at collection. Guest discovery remains useful. G14 defines trusted payment/subscription status; a general enquiry/application must not substitute for it.
- A success message follows a committed durable record and returns a receipt ID/status. Network failure, validation failure or timeout cannot display success. Double-click/retry with the same idempotency key produces one record. Reopen from another device and prove recovery/access.
- Run a real controlled submission per journey. Correlate browser receipt with its backend record and operator queue; the assigned operator reads and acts on it. Optional email acknowledgement failures are visible/retried without losing the record. Use test addresses/accounts and remove test records under the retention policy.
- Evidence: browser recording, redacted receipt/record pairs, failure/retry result and operator handling result. Local JSON exports and opening NRPG's homepage are drafts/links, not receiving evidence.

### G05 — visitor, exhibitor, podcaster, optional VIP and operator permissions

**Trigger:** enabling accounts, saved profiles, booth editing, inboxes or approvals. **Accountable:** backend lead.

- Derive roles/ownership from the server. Visitor accounts access only their own saved work/submissions. Booked exhibitors access their own booking, booth content drafts and only enquiries explicitly routed to their booth. Approved subscribed podcasters access only their own proposals/media and agreed package capabilities. VIP entitlements match defined paid benefits without restricting free walking. Operators review content/submissions under assigned responsibilities.
- Test unauthenticated access and two separate accounts for every read/write action. Changing an object ID, booth ID, role field or client “approved” flag must not grant access. A rejected/deactivated owner loses publication rights immediately.
- Content draft → submitted → under review → changes requested → approved → published transitions have an actor/time/version record. This is separate from available → held → paid booked and subscription active → payment failed/grace → cancelled/refunded/expired states under the defined policy. An exhibitor cannot self-approve/publish through the API; payment grants the booked entitlement and does not publish unapproved uploads. Renewal failure/cancellation changes entitlements through trusted server events, not a client flag.
- Evidence: role/action matrix, negative cross-account/API checks and a complete approval/revocation audit trail. An inherited local member wristband is not authentication.

### G06 — catalogue and useful enquiry route

**Trigger:** promoting product discovery, comparisons, saved kits or supplier follow-up. **Accountable:** catalogue/integration lead; recipient business for replies.

- Revalidate official product names/variants and approved links. Show dated source status and explicit stale/unavailable behaviour. Keep currency, prices, stock, totals and suitability unconfirmed unless authoritative data establishes them.
- Preserve bounded tool validation and quantity checks. Local baskets remain labelled drafts; account saves require G04/G05. Hosted advice is enabled only after a separate verified provider/cost test and uses trusted tool data.
- Send a consented controlled enquiry to its actual recipient, observe a reply and recover it as the visitor. If CCW ERP is proposed, recheck the old [ERP findings](../../TODO/06-ccw-erp-connection.md); verify the live route and durable source tag with the integration owner. A proposed repository is not a connected CRM.
- Evidence: current feed receipt, offline/stale test, actual enquiry/recipient/reply pair and integrations map. Hide unimplemented reply/chat controls from the released scope.

### G07 — podcasts, media and expert content

**Trigger:** inviting podcasters, publishing episodes/clips, advertising an event or promoting Games as learning. **Accountable:** content lead; named host/expert for content accuracy.

- Podcast application captures topic, host/contact, format, rights owner, proposed recording/distribution and review status. Editorial/rights approval precedes **A$99/month ANZ** subscription checkout under resolved tax/terms. The prepared **US$99/month** package stays disabled until G16. Submitting or paying does not book an uncommitted studio/session or automatically publish an episode. Review rejection before checkout produces no subscription charge.
- Obtain written rights for guest name/image/voice, recording, music, edits, clips, captions and permitted distribution; record consent scope/version and removal contact. AI presenters/voices have verified authorisation and visible disclosures. Do not imply a physical recording venue or built-in live studio.
- Every advertised scheduled session has a committed host, Brisbane date/time, playable destination, moderation owner and cancellation/replay policy. Remove “on the hour”, awards, membership or accreditation claims lacking actual delivery.
- Review technical/safety learning with a qualified responsible person. Games are practice activities unless a genuine accreditation agreement establishes more. Published media has captions/transcript, accurate names, complete playback and usable failure fallback.
- Evidence: proposal/approval/subscription receipt, rejection-without-charge check, consent/rights register, content review, caption/playback check and host/session record. Current recorded introductions and isolated Games do not prove a live programme.

### G08 — public routing, data collection and deployment contract

**Trigger:** creating a public preview, intake page or production release. **Accountable:** deployment lead.

- Choose the hosting/runtime for Coastal HTML, static assets, API and durable backend. Verify `/trade-hall` serves the chosen Coastal artifact rather than inherited `index.html`; record expected revision and asset hashes. `deploy.sh --check` checks inherited inline syntax only.
- Use a private staging deployment first. Verify normal CDN imports, API paths/origins, media byte ranges and route refresh/deep links with deployed headers. Replace or adapt loopback host/origin restrictions deliberately; do not expose the development server as production.
- Keep secrets server-side. Inspect the shipped bundle and public config for private bridge URLs, tokens and development-only routes. Enforce the tested role checks on production routes. Add bounded intake throttling and upload type/size limits, then prove legitimate retries still work.
- Publish contact/privacy/terms text that matches collected fields, recipients, retention/deletion and email preferences. Promotional subscription is optional, records its consent version and has a working unsubscribe. Operational receipts do not silently subscribe people.
- Evidence: staging/public route manifest, ordinary-browser network log, header/CSP checks, rejected excessive/invalid request checks and consent/deletion/unsubscribe rehearsal.

### G09 — browser, accessibility and physical mobile journeys

**Trigger:** inviting users or claiming phone/laptop access. **Accountable:** frontend/QA lead.

- On a fresh ordinary desktop browser, enter, visit every enabled zone, open resources/recordings, compare products, save a draft and complete signup, paid-booking rehearsal, booking recovery and podcast proposal flows. Verify loading failures, missing media, lost connection and disabled storage have clear usable outcomes.
- Complete equivalent useful content routes with keyboard only and a screen reader. Check focus entry/return, dialog escape, visible focus, announced form errors/status, headings/labels, contrast, zoom/reflow, reduced motion and captions. Provide a direct accessible content route without compulsory 3D movement. Target WCAG 2.2 AA for those released journeys; automated scans are supplemented by manual evidence.
- On at least one physical iOS Safari phone and one physical Android Chrome phone, verify touch release/cancel, movement/look, orientation changes, readable text, modal scroll, forms, links and thermal/memory stability. Record models, OS/browser and viewport. The existing 390px emulation is labelled emulation.
- Check collisions along entrances, every booth/zone, theatre, lounge and candidate furniture; no trapping, out-of-bounds route or blocked display. WebGL unavailable/context loss offers the direct content route.
- Evidence: journey/device matrix, keyboard/screen-reader results, physical-phone recordings, failure cases and resolved critical defects. No blocking journey defect remains open.

### G10 — measured performance and bounded load

**Trigger:** pilot cohort invitations or public traffic. **Accountable:** engineering/operations lead.

- Declare device/network profiles and numerical release budgets before claiming a pass. Measure cold/warm loading, time to usable content, actual walking frame-time distributions, dropped frames, asset transfer, GPU/texture memory and a sustained full-hall walk. Report medians/p95 and sample duration, not just draw calls. The local module target of 100 calls/250k triangles is not a full-scene result.
- Verify usable direct content under slow-network/low-power/WebGL failure conditions. Set quality levels from actual device results rather than assuming high-resolution assets fit every phone.
- In authorised staging, begin with ten concurrent controlled signup/proposal requests and competing checkout attempts for the same available inventory, include retries and one denied abusive client; verify record counts, latency/errors, no duplicates/overselling and normal users remain able to act. Broaden only to a declared expected cohort/capacity. Synthetic ten-user checks do not prove mass-event capacity.
- Evidence: measured profile/budget table, full-hall trace, load script/result and backend record reconciliation. Public traffic is capped or invites paused when measured limits are reached.

### G11 — measurement that can support honest promotion

**Trigger:** reporting attendance, leads, sponsor delivery or growth. **Accountable:** growth lead; operations lead for data quality.

- Define events and identity coverage: useful route started/completed, registration verified, checkout hold/payment confirmed/paid booked, content submitted/approved/published, podcast proposal received/reviewed, consented enquiry received/replied and useful return. Distinguish guest/session/account; exclude staff/test/bots and deduplicate retries. An application is not a booking, a booking is not a published booth, and a local stamp is not a registered visitor.
- Confirm event delivery with a known test journey; explain missing data and report actual cohort denominators. Sponsor exposure requires an agreed visibility/duration definition; offscreen geometry and raw page loads are not viewed impressions.
- Record consent/retention choices and report aggregate partner data restricted to their scope. Verify reports against actual receipts. No personal contact details in public build receipts/screenshots.
- Evidence: event dictionary, test reconciliation and baseline dashboard/report. Audience and earnings claims remain absent until supported.

### G12 — operating owner, monitoring, backup and rollback

**Trigger:** any public intake or sustained pilot. **Accountable:** operations lead, with named backup.

- Check entry/API health and a non-writing intake dependency probe at least every five minutes. Alert after two consecutive failures; test alert delivery to the named operator. Review queue age and acknowledgement failures daily. Contacting/alert subscription destinations are configured only through authorised channels.
- Set a realistic application response window before displaying it. Provide an online support form/category for access, application, content and privacy issues; prove a test reaches its assigned operator. Record escalation, absence cover and a way to disable a broken journey without removing useful content.
- Back up durable accounts/bookings/payment reconciliation/content approvals/proposals and source/assets; protect restore access. Before release, choose data recovery targets and restore a backup into isolated staging. Initial proposed targets are no more than 24 hours of lost data and restoration within four hours; they become promises only if agreed and proved. Payment-provider records must reconcile with restored bookings before checkout reopens.
- Keep the previous known-good artifact/config and a tested rollback command per product. Rehearse schema compatibility and preserve received bookings/proposals and payment events. An irreversible migration needs a separate reviewed recovery plan. Record trigger/decision rights: data loss, leaked cross-account records or oversold inventory disables affected receiving/checkout immediately; sustained failed entry or duplicate/lost receipts pauses promotion and rolls back the affected release.
- Evidence: monitor/alert test, support receipt, restored record/hash check, timed recovery and rollback rehearsal. A background process without a boot/restart contract does not establish continuous service.

### G13 — recurring cost and release decision

**Trigger:** paid tooling, hosted inference/rendering, traffic expansion or R3 release. **Accountable:** owner for spending/release; operations lead for controls.

- Keep additional recurring spend within the authorised **A$100/month**. Record existing/new service, billing currency, fixed cost, usage allowance, FX/tax assumption, alert/limit and responsible person. Runpod credited currency/settled charges are not assumed AUD. No automatic recharge or uncapped run is enabled.
- Paid unattended rendering remains blocked until independent shutdown is tested successfully. Local/provider-independent planning, source work, tests and bounded local jobs continue. Public launch does not require a continuous paid GPU stream.
- Produce a concrete release pack: included/deferred features, all gate evidence, open non-blocking issues, budget, support owner, exact artifact and rollback. Owner records the release decision for that scope. This task prepares the pack; it does not publish, send outreach, merge or start a paid job.
- Evidence: spend ledger with limits, independent shutdown result if needed, signed scope decision and post-release public smoke. A new feature stays disabled when its gate is open.

### G14 — instant paid booking, mandatory for first public release

**Trigger:** showing a current price, “book/reserve”, paid sponsor slot or checkout. **Accountable:** commercial owner; backend lead for inventory/payment implementation.

- Record active ANZ monthly prices: **A$495 / A$99 / A$11** for booth/podcaster/optional VIP. Prepare **US$495 / US$99 / US$11** for the later global stage, disabled server-side. These supersede historical booth 490; do not add a price/currency-reapproval task. The USD values are explicitly owner-approved; no FX conversion or NZD offer is used. Historical sponsorship rates/terms do not become a current package automatically.
- Verify existing exclusive-tax presentation/collection and current country-specific invoices; define actual capacity, inclusion, monthly term/start, renewal, cancellation timing, payment-failure grace, refund, artwork deadline, review timeline and delivery definition. Verify customer-visible legal payee/account and invoice consistency; do not silently select another owned product's payment account. VIP benefits/entitlements must be defined before sale. No automatic 48-hour claim, first-ten limit or guaranteed lead promise is inherited.
- Use distinct trusted provider price IDs for product × monthly interval × currency. For first release, verified billing country/address must be **AU or NZ**, with trusted AUD monthly price IDs. Reconcile invoice currency, amount and applicable AU/NZ tax; a client country/currency field cannot override eligibility. Test AU/NZ against AUD 495/99/11 and reject international billing countries, forged AUD-country combinations and USD checkout attempts before creating a hold/subscription/payment. Free walking is not charged or disabled by these paid-region checks.
- Give each booth/media placement a stable inventory ID, zone/mount/dimensions and availability state. “Illustrative preview” cannot count as stock. Preapprove saleable packages and define buyer/category eligibility. A server-side check of approved package + eligibility + capacity creates a bounded checkout hold immediately; the standard booking path does not wait for manual application review. Concurrent buyers cannot obtain the same exclusive placement; abandoned/expired holds release reliably. Specify booth graphics separately from shared sponsorship.
- Verify the selected **AUD merchant legal entity/payee**, provider account/KYC readiness, customer-visible tax/receipt details, AU/NZ selling eligibility and AUD settlement configuration. USD/Chase linkage belongs to G16 and does not block ANZ release. Keep bank details out of repository/chat evidence. First use provider test mode: trusted server price, signed webhook, idempotent processing, abandoned/failed checkout, delayed/duplicate/out-of-order events, cancellation/refund and operator reconciliation. A redirect or successful browser page never confirms payment by itself.
- Trusted payment confirmation atomically converts the held inventory to **paid booked**, creates the monthly subscription and durable booking/payment receipt, and grants the purchaser their agreed booth entitlement immediately. Define a late-payment-after-expiry path: reconcile availability atomically or refund/escalate; never charge two people for the same unavailable exclusive slot. A returning buyer can recover the booking from another device. Approved podcasters enter their 99/month subscription checkout in the billing-country currency separately; optional VIP's 11/month checkout follows defined benefits.
- Review logo/artwork/claims/links and rights separately before content publication. The booking remains paid booked while content is awaiting approval, with that status/timeline disclosed before checkout. Keep customer access, fulfilment and refund records when a booth is removed. Recurring billing has a working account cancellation path, trusted renewal/payment-failure processing, policy-defined grace and auditable entitlement expiry/restoration. Free walking does not require a subscription.
- Evidence: ANZ offer/terms/tax and verified AUD payee, AU/NZ price/invoice cases, rejected international/forged-currency attempts, inventory concurrency/expiry, checkout/webhook/ledger/booked receipt, booking recovery, renewal success/failure/grace, cancellation/refund, podcast review-before-checkout, VIP benefit/entitlement checks if sold, delayed-event handling and separately approved test-booth publication. Payment activation/public deployment follow the concrete reviewed release pack; a live-money smoke needs explicit transaction authorisation. No live payment is created by this documentation task.

### G15 — all-owned-product manifests and repository jobs

**Trigger:** completing the owner's all-products scope, changing a linked product or preparing R3. **Accountable:** portfolio engineering lead; each product's named technical/operational owner.

- Create a canonical inventory of every owned system/project. Resolve owner, canonical repository/worktree, branch, running environment, domain, source of customer/financial data and service integrations. Include the Expo and required CCW catalogue/CRM/ERP, CARSI, RestoreAssist, NRPG/Disaster Recovery, Synthex and Unite-Group work where ownership/scope is confirmed. IAQ Magazine, BRII and podcast links need explicit ownership/operating responsibility evidence; a displayed logo/resource link does not establish repository ownership. Discover remaining owned products rather than stopping at this candidate list.
- For **every confirmed product**, create a readiness manifest with exact source revision, intended release, task owner, contract/dependency versions, applicable gates, verification commands, evidence paths, budget/monitor/support owner, backup and rollback. An unchanged service still needs current integration/operational evidence; changed services need repository-specific implementation and regression checks.
- Give each repository its own job definition and bounded runner context. The scheduler dispatches to the correct checked-out branch and required environment, holds a per-repository mutation lock, respects dependencies, saves receipts and resumes from checkpoints. Never edit all products through a guessed path or claim portfolio completion from the Expo's checks.
- Verify shared contracts end to end: signup/account identity where intentionally shared, consented enquiry delivery, source tags, catalogue identity, payment payee/event reconciliation and deep links. Do not silently merge account data or route one product's payment to another account.
- The R3 portfolio release manifest lists each product as verified for its required scope or explicitly blocked with reason/owner. All products in the owner's launch scope require completion evidence. Independent product jobs continue when one dependency is blocked; no cross-product public completion claim is made while required manifests are open.
- Evidence: canonical product/repository inventory, per-product manifest and job receipt, integration contract tests, operating/rollback checks and portfolio release decision.

### G16 — later international USD release

**Trigger:** enabling paid signup/checkout outside AU/NZ or promoting international availability. **Accountable:** commercial/operations owner; payment and each affected product's engineering lead.

- Keep approved monthly **USD 495/99/11** configurations prepared and server-disabled during R3. A deployment flag alone cannot bypass country/merchant/price entitlement checks. The global phase is separate from ANZ readiness; USD settlement work does not hold up a passing ANZ release.
- Verify approved international selling countries, merchant legal entity/provider eligibility, customer-visible USD payee, charge currencies and actual USD settlement. The owner reports an American Chase bank account is available; this is potential settlement input, not proof of linked provider/KYC capability. No bank details enter repository/chat evidence.
- Resolve country-specific tax/invoice/terms, renewal/cancellation/refund, privacy/support coverage and promised response hours. Match provider price IDs to verified billing country and USD package; retain AUD for AU/NZ. Verify valid/invalid country combinations, trusted invoice currency/amount/tax, settlement reporting, inventory concurrency, subscription lifecycle and cross-product account/entitlement delivery.
- Produce the separate global release pack, named support coverage, measured capacity and portfolio manifests/job receipts for affected products. Activate only approved country scope after its release decision; unsupported countries remain blocked from paid checkout with an honest explanation.
- Evidence: country capability matrix, verified USD merchant/settlement configuration, regional tax/terms/support, USD booking/podcast/VIP tests where enabled, negative region/currency tests, per-product receipts and global-stage decision.

## Release evidence and ongoing execution

Store release evidence under `docs/launch/evidence/<revision>/`: manifest, gate register, logs, screenshots, device results, redacted receipt pairs and owner decision. Keep raw personal data/secrets in the authorised backend/private evidence location, not Git. Each receipt states whether it was local, staging or production and whether CDN traffic was substituted.

The local runner selects the next eligible task in authoritative queue order, saves a checkpoint after every bounded attempt, and records failures accurately. Repository selection and reviewed source execution remain L066/L067 implementation gates. A blocked visual import may coexist with completed backend/operational work; a failed payment gate keeps the first public launch open while free-entry/other-product development continues. Continuous operation means recoverable scheduling, limits, an accountable operator and visible state; it does not mean claiming completion or bypassing review. The detailed execution contract belongs in [build.md](../../build.md).

Before any outward launch action, review the exact deployment/message/offer and its evidence. No launch date is announced until the relevant gates have named owners and a credible completed release pack.
