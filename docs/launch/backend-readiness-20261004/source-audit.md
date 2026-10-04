# Expo backend and AUD merchant source audit

Observed 4 October 2026. Read-only source inspection of `/workspace/Coastal-Pavilion` at `0c6692f` (`Recover pavilion source and harden catalogue and continuation setup`). No repository files, branches, external applications, database records, payment objects or charges were changed. Only this sanitized scratch note was created. No credential values or environment files were read into context. No applicable `AGENTS.md` was found in `/`, `/workspace`, or this repository tree; the current `.Codex/LAUNCH-HANDOFF.md` was read as source context.

## Findings that govern L013 and L072

**Owner steering received after this source-only pass:** the merchant and GST arrangements have already been established and linked. This audit must not reopen merchant selection or claim that the owner has not set up Stripe. The authoritative Expo owner record selects Unite-Group Stripe; the follow-up provider/legal audit in `readiness-report.md` distinguishes that settled decision from this host's runtime binding and current account/price read-back evidence. Public ABR read-back on 4 October independently verified Nexus GST registration. Wording below about selections being open describes the inspected documentation at `0c6692f`, which contains stale planning statements; it is not a current owner-decision request.

1. **The current source has not evidenced an Expo production database/auth/runtime binding or current merchant API acceptance.** `build.md:56`, `docs/launch/decisions.md:23`, `docs/launch/cross-product-contracts.md:15`, and `.Codex/LAUNCH-HANDOFF.md:33` leave bindings open. Their implication that merchant selection is undecided is superseded by owner steering. `launch-tasks.json:478` is L013, pending; `launch-tasks.json:2469` is L072, pending. Setup-ready bindings alone cannot close either implementation task.
2. **There is no working Expo production signup, application, paid-booking or webhook receiver in the inspected source.** `tools/coastal/expo-server.mjs:25` exposes visual status, catalogue and tool definitions; line 28 accepts only the bounded read-only tool dispatcher; line 34 rejects other non-GET/HEAD methods. It binds to loopback at line 43. `docs/launch/journeys.md:18` and line 24 record identity and receiving as unimplemented. No tracked application/API/database schema or migration directories exist; the only tracked `package.json` belongs to the recovered Three library.
3. **The established Stripe selection traces to Unite-Group.** `TODO/README.md:9` records the founder's decision: “Payee is the Unite-Group Stripe account (‘Connect to Unite-Group is perfect’).” The owner now states the arrangement is already established and linked. `TODO/01-stripe-payment-links.md:6` records the partial account reference `acct_1SK3Z3…`; line 7 records a different Mini account, `acct_1SzE5K…`, as Synthex, checked historically on 29 September. These partial account references are not credentials. Current host/account read-back results are in the follow-up report.
4. **Historical legal-name/GST evidence contains an unresolved mapping concern.** `TODO/01-stripe-payment-links.md:18` identifies Unite-Group Nexus Pty Ltd, ABN 95 691 477 844, and a historical note that its GST registration began 1 October 2025 (ABR checked 30 August 2026). Line 20 states the “Clean Expo 247” business name is registered to the McGurk Family Trust, rather than Unite-Group Nexus. This audit has not independently rechecked either statement or established the lawful present payee/trading-name arrangement. Do not select either entity by guess or transplant another product's account.
5. **Current static deployment instructions still target the inherited page.** `vercel.json:4` rewrites `/trade-hall` to `index.html`; `deploy.sh:11` extracts/parses that page's inline JavaScript and line 21 invokes production Vercel deployment under scope `unite-group`. The historical public URL is `https://cleanexpo247-hall.vercel.app/trade-hall` (`TODO/02-hall-wiring.md:20`). Neither the scope nor this old URL establishes a currently selected production runtime/account ID or a deployed Coastal API. No local `.vercel/project.json` was found.

## Decided owner policy, already authorised

Source basis: `docs/launch/decisions.md:8`, `:9`, `:10`, `:11`, `:12`, `:13`, `:14`, `:15`; `.Codex/LAUNCH-HANDOFF.md:7`; `docs/launch/cross-product-contracts.md:13`.

| Policy | Current selected outcome | Limits |
| --- | --- | --- |
| First public product | Free walking/visitor entry plus instant paid booth booking | An application-only public launch does not satisfy the selected scope. |
| First active markets | Australia and New Zealand | Registration and paid activation elsewhere stay disabled until the separate global gate; free walking remains free. |
| AU/NZ monthly pricing | Booth AUD 495; accepted podcaster AUD 99; optional VIP AUD 11 | The established Expo tax-exclusive policy applies; current linked Price/invoice read-back is still required. Service terms and VIP benefits remain open. |
| Later international monthly pricing | Booth USD 495; accepted podcaster USD 99; optional VIP USD 11 | Fixed same-number amounts; no FX conversion. International checkout and registration activation remain disabled initially. |
| Currency selection | Verified AU/NZ billing country uses AUD; later other active countries use USD | Explicit provider price IDs, server enforcement, no IP-only routing or user/LLM price overrides. |
| Later USD settlement | Owner states a Chase US bank account exists | Not verified provider/entity/KYC/payout linkage; not an AU/NZ release blocker. No bank details belong in evidence. |

Do not request reapproval of these amounts or currency/phase choices. A tax-inclusive/exclusive assumption cannot be derived from historical A$490 + GST copy. The new A$495 amount supersedes that old offer.

## Executable current configuration versus production enforcement

`tools/launch/market-config.mjs:3` freezes `phase: 'anz'` and AU/NZ eligibility. Line 4 stores minor-unit amounts 49500/9900/1100. Lines 6–11 reject unsupported tiers/fields/country formats and countries outside AU/NZ; the result explicitly includes `taxTreatment: 'unconfirmed'` and `liveCheckoutReady: false`. Lines 13–15 expose prepared USD prices with `active: false`. Line 17 defines free walking; lines 18–21 restrict the prepared entry-market resolver to AU/NZ.

The non-test runtime search found no caller/import of `resolveLaunchPrice`, `resolveEntryMarket` or `market-config.mjs` beyond the module itself. This is a checked contract helper, **not a deployed signup, billing or checkout API**. Its input shape alone cannot establish that a country has been verified by a trusted provider.

Current local commercial draft behaviour:

- `tools/coastal/expo-commercial.mjs:2` supports only booth, sponsor and member drafts, not podcast or VIP workflows.
- Lines 5–16 validate recognized bounded fields; name/email/message required, business required except member, safe HTTPS website, unsupported fields rejected.
- Lines 19–23 serialize `coastal-commercial-draft-v1`, explicitly `local-draft-not-submitted`, with historical offer metadata, and no payment/admission/booking outcome.
- Line 30 uses `sessionStorage`; line 45 reviews/saves locally. Lines 55–59 explain that no enquiry was submitted and that opening NRPG does not transfer the draft.
- The old A$490/month and A$1,500 sponsor text at line 4 is labelled historical. It is not a current provider price, tax specification or inventory record.

## Inherited viewer datastore is not an Expo backend

`index.html:774` requires injected `window.claude`; line 775 requests `db`/`user`; line 776 obtains viewer `user.id()`, `canEdit()` and `can('data.write')`; line 777 optionally requests viewer `assets`. There is no standalone backend project binding in this code.

Observed legacy records and behaviour:

- `index.html:605` writes `visitors/<viewer uid>` with visitor state and a browser-generated update timestamp. The state includes visited zones, booth counts and embedded leads.
- `index.html:619` constructs a callback lead with booth/slot, name, business, contact, note, **visited zones**, and a browser timestamp. Lines 621–623 append that lead to the visitor record and then display “Sent. It is on the exhibitor dashboard now” after the viewer datastore write. This does not establish an external exhibitor/ERP receiver, dedicated consent, server receipt, idempotency contract or tested supplier access boundary.
- `index.html:769` writes `booths/slot<N>`; line 779 subscribes to `booths`; line 780 subscribes to `media/theatre`; lines 781–782 read `visitors/<uid>` and the visitor collection for a viewer editor.
- Lines 766–767 upload logos/videos through the injected asset service. These references are source context, not authorization to reuse that service in production.

The production rebuild must not migrate visited zones/passport paths into supplier enquiries. Consent and ownership remain explicit per purpose.

## Required implementation contracts (specified; not implemented here)

| Journey / domain | Required trusted behaviour | Source anchors |
| --- | --- | --- |
| Receiving | Versioned bounded schema; recognized fields; server-managed ownership/status/price; submitter-and-journey idempotency; one committed record/receipt; replay returns original result, changed payload rejected; errors retain drafts | `docs/launch/journeys.md:32`, `:33`, `:34`, `:35`; `build.md:58` |
| Receipts and operations | Receipt contains opaque record/receipt IDs, record kind, received status, server time and authenticated status/support route; durable outbox tied to committed record; delivery failure does not undo receiving | `docs/launch/journeys.md:35`, `:36`, `:37`; `docs/launch/commercial-operations.md:49`, `:52`, `:53` |
| Signup and identity | Email/preferred name; privacy/service terms version; separate unchecked marketing consent; verification/recovery and return destination; server roles; owner-only saved work; account export/deletion under agreed retention | `docs/launch/journeys.md:46`, `:48`, `:50`, `:52`, `:58`; `build.md:56`, `:60` |
| Booth booking | Published eligible offer, exact terms/offer version and real availability; transactional expiring hold; validated AU/NZ billing country; trusted AUD checkout; verified payment atomically confirms booking/allocation/receipt and grants agreed owner entitlement without manual per-booking approval | `docs/launch/journeys.md:62`, `:64`, `:66`, `:70`, `:82`; `docs/launch/commercial-operations.md:73`, `:85`, `:86`, `:87`, `:88` |
| Booth content | Post-booking artwork/rights/technical review precedes publication; private revisions and owner controls; approved publication version and rollback; buyer cannot edit another booth or self-grant roles | `docs/launch/journeys.md:80`, `:82`; `docs/launch/commercial-operations.md:103`, `:112` |
| Podcasters | Editorial acceptance before checkout; AUD99 service buys defined participation, not guaranteed editorial publication, audience or unlimited resources; applications/episodes/rights/releases/real host/capacity/transcript/captions and publication approval are distinct | `docs/launch/journeys.md:86`, `:88`, `:90`, `:92`, `:94`, `:96`, `:98`, `:100`, `:102` |
| VIP | AUD11 optional tier activated only after concrete benefits/terms; server entitlement grants only approved benefits; expiry/cancellation never blocks walking; no implied NRPG membership or podcast/booth rights | `docs/launch/journeys.md:54`; `docs/launch/commercial-operations.md:103`; `launch-tasks.json:1442`, `:1467` |
| Webhooks | Correct provider/account/environment/object/price/country/currency; signature validation; event-ID dedupe; durable payment ledger; out-of-order and missed-event reconciliation; browser returns cannot confirm paid state | `docs/launch/commercial-operations.md:87`, `:88`, `:90`; `docs/launch/cross-product-contracts.md:62` |
| Monthly lifecycle | Separate renewal invoice/result, verified paid-through entitlement, failures/retries/explicit agreed grace, cancel-at-period-end, refunds/disputes, capacity/publication transitions and account-specific reconciliation | `docs/launch/commercial-operations.md:97`, `:99`, `:101`, `:103`, `:105` |
| Tests and release | Sandbox success/decline/retry/late/duplicate/out-of-order/missed events; renewal/cancel/refund; inventory concurrency/expiry; direct overseas and prepared USD bypass rejection; two-user/operator denials; exact revision/support/restore/rollback; explicit live release | `docs/launch/commercial-operations.md:89`, `:90`, `:91`; `docs/launch/release-gates.md:172`, `:174`, `:175`, `:177` |

## Backend and product ownership boundary

The source says to select and evidence actual account/transport/storage/merchant bindings before implementation (`docs/launch/cross-product-contracts.md:17`). It does not prescribe Supabase or another vendor (`docs/launch/commercial-operations.md:36`). If Supabase is selected, `build.md:112` requires explicit grants/RLS, immutable authorization claims and two-user denial checks; the source does not establish an Expo Supabase project ID.

- Expo owns its selected visitor identity/saves, inventory/holds/bookings, subscription entitlements, programme rights/approvals and receipts (`docs/launch/cross-product-contracts.md:23`).
- DR-NRPG keeps its separate-origin hall boundary and owns contractor/network identity. The registry's attached source observation records its public lead capture as log-only and its contractor application as a different record type (`docs/launch/cross-product-contracts.md:11`, `:24`). This audit did not fresh-query that other repository.
- CARSI retains course billing/learning/CEC authority; RestoreAssist retains workspace/job/claim data and its own entitlements; CCW retains supplier storefront/orders/finance. Those payments do not become Expo subscriptions (`docs/launch/cross-product-contracts.md:25`, `:26`, `:27`).
- Unite-Group is a **founder-private CRM/product**, potentially an optional scoped operator service integration; it is not the selected public Expo backend (`docs/launch/cross-product-contracts.md:28`). The established merchant selection is Unite-Group; its current Expo runtime binding is a separate verification task.
- Synthex is a separate product/account and cannot receive Expo charges merely because a token works (`docs/launch/cross-product-contracts.md:30`). No credentials were used in this audit.
- Product-local identity remains authoritative. Matching email, common ownership, links and deployment status grant no shared cookies/database/roles/entitlements (`docs/launch/cross-product-contracts.md:69`, `:70`, `:73`, `:76`).

## Exact remaining account/tax evidence for the parent audit

**L013:** selected Expo-specific environment/account/database/auth/storage/runtime identifiers; source and ownership basis; permitted production access; first-stage region/privacy fit; supported auth method; staging/production origin/API/session boundaries; migration and rollback route; server roles/storage policies with separate-user/operator denial proof. Current source provides no selection. Provider metadata discovery can narrow candidates, but another owned application's project must not be adopted implicitly.

**L072:** preserve the established Unite-Group Expo payee/account and recover its correct runtime binding; read back current nonsecret full merchant identity, supported AU/NZ sales/AUD receipt-payout readiness, checkout/invoice/statement labels and explicit account/environment/price ownership mapping. The source distinguishes the wrong Synthex binding. Current public ABR registration/business-name evidence is in the follow-up report. Do not choose another account from a usable key or Vercel team name. Future Chase linkage is outside ANZ blocking scope.

**L073/L021:** retain the already established tax-exclusive Expo policy, update the base amounts to owner-set 495/99/11, and verify linked Price tax behavior and AU/NZ invoices/collection. No tax-choice question is needed. Monthly start/renewal/grace/cancellation/refund/fulfilment terms, capacity and inclusions still need implementation. Old first-ten/12-month/48-hour conditions do not automatically carry forward.

**No account writes are justified by this note alone.** Source audit is complete. The owner-established merchant/tax selection and fresh public GST proof are preserved; current production binding, linked Price/invoice evidence and executable journeys remain to be verified. Variable existence, a provider login, helper tests or a successful deployment status cannot mark receiving, checkout or product readiness complete.
