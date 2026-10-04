# Launch setup map

Current intent: [../../intent.md](../../intent.md). Implementation contract: [../../build.md](../../build.md). Authoritative execution queue: [../../launch-tasks.json](../../launch-tasks.json). Generated human plan: [../../plan.md](../../plan.md).

Launch Australia and New Zealand first: free visitors/walking, instant paid booth bookings, reviewed paid podcast participation and a defined optional VIP tier. AUD monthly amounts are A$495/A$99/A$11. Prepare US$495/US$99/US$11 for the later international phase; keep international signup/checkout activation disabled initially.

| Document | Use |
| --- | --- |
| [decisions.md](decisions.md) | Explicit owner prices/currency/scope/rollout and remaining setup inputs. |
| [system-inventory.md](system-inventory.md) | What actually exists and the gaps to production. |
| [product-projects.md](product-projects.md) | Verified owned repositories/heads/source-of-truth/review rules. |
| [cross-product-contracts.md](cross-product-contracts.md) | Reviewed producer/consumer, identity/data, receiving and release contracts for the complete confirmed portfolio. |
| [catalogue-contract.md](catalogue-contract.md) | Implemented exact-source validation, freshness, unknown-stock display and safe read-only failure rules. |
| [zone-programme.json](zone-programme.json) | The twelve actual runtime IDs, programme owners/sources and Games/podcast subspaces. |
| [journeys.md](journeys.md) | Signup, commerce, podcast, sponsor, product and member flows with failure/access rules. |
| [commercial-operations.md](commercial-operations.md) | Inventory, paid booking, subscription/entitlement and fulfilment contracts. |
| [release-gates.md](release-gates.md) | Exact-revision AU/NZ and later-global go-live gates. |
| [promotion.md](promotion.md) | Stage-gated reveal/recruitment/owner-to-send draft campaigns; nothing sent. |
| [automation.md](automation.md) | Runnable durable queue, receipts, worker gate, STOP/retry/restart and hosting limits. |
| [host-setup.md](host-setup.md) | Reviewed host preflight and user-service templates; actual reboot supervision remains to be proved. |
| [recovered-source.md](recovered-source.md) | Byte-exact source custody and portable private preview instructions. |
| [mini-worker-readiness.json](mini-worker-readiness.json) | Initial actual Mini request success; later exact runner proof and installed-service evidence are separate. |
| [mini-source-recovery.json](mini-source-recovery.json) | Independent verification of recovered editable/runtime source and unchanged canonical assets. |
| [worker-proof/20261004/README.md](worker-proof/20261004/README.md) | Actual bounded coding artifact and independent source-preserving review. |
| [mini-service-20261004/README.md](mini-service-20261004/README.md) | Installed Mini service, real managed failures, STOP/restart safety and diagnosis limits. |
| [feature-pipeline.md](feature-pipeline.md) | Reviewed private-source preparation helpers; contained broker and operational product profiles still pending. |
| [open-edits/assessment.md](open-edits/assessment.md) | Pinned video source/transcript assessment and local editing fit. |
| [../coastal-assets/local-edit-pilot-20261004/README.md](../coastal-assets/local-edit-pilot-20261004/README.md) | Actual 12-second silent credited still-preview and editable sidecars. |
| [vip/proposal.md](vip/proposal.md) | Researched VIP Toolkit benefits, delivery/costs and separate awards/prizes/collectible programmes. |
| [linear-publication.json](linear-publication.json) | Verified project, 81 real task IDs, six documents, dependency bindings and preserved authentication-failure history. |

## Implemented setup versus unfinished systems

The durable local runner, generated queue views and tested `tools/launch/market-config.mjs` price/entry resolver are implemented. The resolver rejects overseas first-phase signup/payment routing and untrusted currency/price fields; prepared USD tiers remain inactive. It does **not** create provider prices, receive payments, authenticate a visitor or deploy an API. Those are explicit build tasks.

The runner executes fixed checks and persists progress; its coding adapter stages bounded artifacts for independent review. The cloud Codex probe failed authentication; the exact Mini runner probe and independently reviewed bounded artifact passed. Its normal-user LaunchAgent is installed and persistent STOP/restart safety passed. No reboot-supervised always-on feature service is established. Prove the selected host's runner, artifact review and full-source pipeline before describing continuous development across all products.

The latest source is recovered in isolated custody; Hall art/lighting/promotion and real signup/receiving/inventory/billing/owner/podcast/VIP systems remain unfinished. The owner confirms the merchant/GST setup is already established. Preserve the source-selected Unite-Group merchant and tax-exclusive pricing while verifying current provider bindings. VIP research/development around practical value, prizes, awards and optional collectibles is delegated to us; delivery and paid entitlement are not live. Current root documents are the contract; preceding docs/exports are snapshots under `docs/history/2026-10-04-pre-launch-rebuild/`.
