# Launch setup map

Current intent: [../../intent.md](../../intent.md). Implementation contract: [../../build.md](../../build.md). Authoritative execution queue: [../../launch-tasks.json](../../launch-tasks.json). Generated human plan: [../../plan.md](../../plan.md).

Launch Australia and New Zealand first: free visitors/walking, instant paid booth bookings, reviewed paid podcast participation and a defined optional VIP tier. AUD monthly amounts are A$495/A$99/A$11. Prepare US$495/US$99/US$11 for the later international phase; keep international signup/checkout activation disabled initially.

| Document | Use |
| --- | --- |
| [decisions.md](decisions.md) | Explicit owner prices/currency/scope/rollout and remaining setup inputs. |
| [system-inventory.md](system-inventory.md) | What actually exists and the gaps to production. |
| [product-projects.md](product-projects.md) | Verified owned repositories/heads/source-of-truth/review rules. |
| [zone-programme.json](zone-programme.json) | The twelve actual runtime IDs, programme owners/sources and Games/podcast subspaces. |
| [journeys.md](journeys.md) | Signup, commerce, podcast, sponsor, product and member flows with failure/access rules. |
| [commercial-operations.md](commercial-operations.md) | Inventory, paid booking, subscription/entitlement and fulfilment contracts. |
| [release-gates.md](release-gates.md) | Exact-revision AU/NZ and later-global go-live gates. |
| [promotion.md](promotion.md) | Stage-gated reveal/recruitment/owner-to-send draft campaigns; nothing sent. |
| [automation.md](automation.md) | Runnable durable queue, receipts, worker gate, STOP/retry/restart and hosting limits. |

## Implemented setup versus unfinished systems

The durable local runner, generated queue views and tested `tools/launch/market-config.mjs` price/entry resolver are implemented. The resolver rejects overseas first-phase signup/payment routing and untrusted currency/price fields; prepared USD tiers remain inactive. It does **not** create provider prices, receive payments, authenticate a visitor or deploy an API. Those are explicit build tasks.

The runner executes fixed checks and persists progress; its coding adapter stages bounded artifacts for independent review. The real Codex worker probe failed authentication, and no reboot-supervised always-on feature service is established. Fix those activation dependencies before describing the system as continuously building all products.

The Hall art/source promotion and real signup/receiving/inventory/billing/owner/podcast/VIP systems remain unfinished. GST/tax treatment and VIP benefits are unresolved. Current root documents are the contract; preceding docs/exports are snapshots under `docs/history/2026-10-04-pre-launch-rebuild/`.
