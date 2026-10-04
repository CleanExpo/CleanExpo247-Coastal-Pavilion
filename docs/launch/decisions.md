# Owner decisions and setup gaps

Recorded 4 October 2026, Australia/Brisbane. Amounts and scope below are explicit owner decisions, not recommendations awaiting another approval.

| Decision | Recorded result | Build implication |
| --- | --- | --- |
| Portfolio scope | Expo plus changes across all owned products | Each verified active product gets an audit/build lane, repository-specific checks and release manifest; separate histories preserved. |
| First public product | Free visitors with instant paid booth booking | Paid AUD checkout, transactional inventory, payment confirmation and real receipts/support are first-launch gates. |
| Booth monthly price | A$495 and US$495 | Supersedes historical A$490 booth offer; no rate conversion. |
| Podcaster monthly price | A$99 and US$99 | Editorial eligibility/rights and paid participation entitlement are distinct. |
| VIP monthly price and development | A$11 and US$11; owner delegates research/development around prizes, awards, NFTs and useful advantages | Define a deliverable recurring package, eligibility, cost and fulfilment; proposals are distinct from funded/available rewards. |
| Existing Stripe/GST arrangement | Owner confirms it is already established and linked; Expo source selects Unite-Group and tax-exclusive prices | Preserve that selection/policy; recover the existing runtime binding and verify updated Price/invoice/country configuration, rather than asking for a new account or tax choice. |
| Walking | Free | Paid VIP cannot turn the free walking route into a paywall. |
| Currency | Australia/New Zealand AUD; US/Canada/rest of world USD | Explicit server-selected currency-specific prices based on validated billing country; no IP-only choice or guessed FX. |
| Rollout | Australia/New Zealand first, rest of world later | First active registration/paid markets AU/NZ in AUD. Prepare fixed USD plans but keep overseas sale/registration activation disabled until global gate. Promotion first targets AU/NZ. |
| US banking | Owner has Chase US bank account | Future USD settlement option is owner-stated; provider/entity/payout verification still required, and does not block first AUD release. No account details are stored here. |
| Continuation | Automate so work does not stop between chats | Durable runner plus an authenticated coding worker, independent verifier and always-on host; disclose real blockers and continue independent tasks. |

## Remaining configuration decisions

1. **GST/tax verification:** The established Expo policy is tax-exclusive, with automatic tax, billing address and tax-ID collection (`TODO/01-stripe-payment-links.md`). Fresh ABR evidence verifies Nexus GST registration. L073 verifies the updated 495/99/11 Price bindings, AU/NZ treatment and invoices; product-specific inclusive SaaS policies must not override Expo.
2. **VIP research/development:** The owner asks us to identify benefits and advantages around prizes, awards and NFTs. L040 develops a concrete sustainable package, recurring value, eligibility and fulfilment independently of billing work; final actual benefits precede activation.
3. **Subscription terms:** Capacity, programme inclusions, renewal, grace, cancellation effective dates, refunds/disputes and publication treatment need current written terms. Price amounts do not need reapproval.
4. **Existing account bindings:** Trace the already selected Unite-Group Expo connection. This cloud Stripe binding returns HTTP401, and the Mini CLI needs authentication; those host-specific failures do not negate the owner's linked arrangement. Backend/runtime and sender mapping still need observed access. Separate USD/Chase verification belongs to the later global phase. See `backend-readiness-20261004/readiness-report.md`.
5. **Source integration:** The complete newer Mini scene/master/lightmap bundle is recovered and hash-verified in isolated custody (L002 complete). Finish the art/Games rebake and accepted scene integration while preserving the originals.
6. **Automation activation:** The cloud probe returned401; an actual Mini provider request subsequently passed. Deploy/probe its reviewed runner, verify bounded artifact/source execution and boot-supervised hosting, and maintain the now verified Linear task/document mirror. No paid provider fallback is enabled.
7. **Release:** Review exact ready revisions and account/terms/market/campaign scope before live deployment, charging and external publication. This turn builds setup/contracts; it does not activate customer billing or outreach.

Independent work continues while these tasks wait. Unanswered questions and elapsed time are not configuration values or approval.
