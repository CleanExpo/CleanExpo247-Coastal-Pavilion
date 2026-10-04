# Coastal Expo execution plan

Generated from [launch-tasks.json](launch-tasks.json). Edit the authoritative JSON, then run `node tools/launch/generate-views.mjs`. Updated 2026-10-04, Australia/Brisbane.

## Outcome and owner decisions

Complete the Expo and all verified owned products. Launch Australia/New Zealand first: free walking/visitor signup, instant paid AUD booth booking, reviewed paid podcasters and a defined optional VIP tier. Monthly prices: A$495 / A$99 / A$11. Later global prices: US$495 / US$99 / US$11; USD activation stays disabled until the separate international gate.

The owner confirms the merchant/GST setup is established and linked. Preserve the existing Unite-Group merchant and Expo tax-exclusive policy; verify current Price/invoice/country bindings. VIP research and delivery design are delegated to us; the researched package remains inactive until fulfilment and entitlements pass. Chase is owner-stated future USD settlement preparation.

## Execution contract

Read [intent.md](intent.md) and [build.md](build.md). Source truth and product boundaries: [system inventory](docs/launch/system-inventory.md), [product registry](docs/launch/product-projects.md). Journey/commercial contracts, release gates, promotion and decisions are under [docs/launch](docs/launch/).

Independent visual, backend, owned-product, commercial, programme and operations work can proceed in parallel. Scene promotion still requires visual acceptance. One scene writer; separate repository rules/reviews apply.

Automatic tasks execute fixed local checks. Agent tasks require a working provider and a reviewed path/test contract; they never complete from self-report. The cloud Codex request failed HTTP401. The exact Mini runner probe and one independently reviewed staged artifact passed; the normal-user LaunchAgent is active and its exact managed checks, persistent STOP/restart safety and receipt retention passed. Full-source feature execution and actual reboot availability remain separate gates. Linear still rejects reads after the owner reconnected it. [Runner operations](docs/launch/automation.md).

## Ready-work priorities

1. Use recovered Mini source/assets (L002 complete) for the accepted art/lighting/integration work, verify selected backend/merchant/tax/terms (L013/L021/L072/L073), define VIP benefits (L040).
2. Finish managed source-check verification and reboot proof on the installed Mini service, then integrate the contained full-source worker (L050/L067–L068); L057 bounded artifact proof is complete. Local checks continue independently (L053–L056/L074).
3. Complete per-product changes, real receiving/account/billing/inventory and programmes while the art pass proceeds.
4. Prove exact-revision ANZ release (L046–L047), then activate and promote the authorised AU/NZ release (L069–L071).
5. Complete and approve global USD readiness before widening markets (L075–L078).

## Task queue

Completion needs the deliverables/criteria/evidence in JSON. `pending` is queued work, not a running agent. Historical prototype/research completion is preserved in [legacy-task-map.json](legacy-task-map.json); no old C/A key is silently promoted to production done.

| ID | Task | Priority | Source state | Execution | Depends on |
| --- | --- | --- | --- | --- | --- |
| L001 | Reconcile current source and launch contract | P0 | completed | manual | — |
| L002 | Recover complete Mini scene/source bundle | P0 | completed | manual | L001 |
| L003 | Complete first-section reference-led art | P1 | pending | agent | L002, L067 |
| L004 | Bake coherent scene lighting | P1 | pending | agent | L003, L067 |
| L005 | Verify reference views and continuous walking | P1 | pending | agent | L004, L067 |
| L006 | Record owner first-section visual decision | P1 | pending | manual | L005 |
| L007 | Promote complete accepted source/runtime coherently | P1 | pending | agent | L006, L067 |
| L008 | Define all twelve zone programmes and Games/podcast routes | P1 | completed | manual | L001 |
| L009 | Construct and integrate the twelve-zone Hall | P1 | pending | agent | L007, L008, L067 |
| L010 | Measure full-Hall real-device usability/performance | P1 | pending | agent | L009, L016, L024, L032, L041, L067 |
| L011 | Register complete source licences and asset provenance | P1 | pending | agent | L002, L007, L067 |
| L012 | Integrate professionally reviewed Games and practice room | P1 | pending | agent | L009, L016, L039, L067 |
| L013 | Select and verify production backend/account boundary | P0 | pending | agent | L001, L058, L059, L067 |
| L014 | Build durable receiving and idempotent receipts | P1 | pending | agent | L013, L067 |
| L015 | Implement visitor identity, roles and operator access | P1 | pending | agent | L014, L067 |
| L016 | Persist passport, saved kits and member state | P1 | pending | agent | L015, L009, L020, L067 |
| L017 | Build operator processing/support console | P1 | pending | agent | L014, L015, L067 |
| L018 | Implement deduplicated notifications and replies | P1 | pending | agent | L014, L015, L017, L067 |
| L019 | Approve privacy, consent and public terms | P1 | pending | manual | L001 |
| L020 | Harden current read-only catalogue and freshness | P1 | completed | agent | L001 |
| L021 | Finalise booth/podcaster package terms and ANZ tax | P0 | pending | manual | L001 |
| L022 | Register booth and sponsorship inventory | P1 | pending | agent | L008, L021, L067 |
| L023 | Build transactional checkout holds and instant allocation | P1 | pending | agent | L014, L015, L022, L067 |
| L024 | Verify AUD merchant/payee and implement recurring ANZ checkout | P0 | pending | agent | L021, L023, L072, L073, L067 |
| L025 | Confirm paid bookings from trusted events | P1 | pending | agent | L024, L067 |
| L026 | Handle renewals, dunning, cancellation, refund and disputes | P1 | pending | agent | L025, L041, L034, L067 |
| L027 | Build instant booth booking visitor journey | P1 | pending | agent | L015, L023, L025, L019, L067 |
| L028 | Promote module library and validated booth editing | P1 | pending | agent | L002, L009, L022, L067 |
| L029 | Persist allocated-owner layouts and approvals | P1 | pending | agent | L015, L025, L028, L017, L067 |
| L030 | Deliver sponsor inventory/rights/reporting workflow | P1 | pending | agent | L017, L022, L029, L044, L067 |
| L031 | Build consented supplier/member enquiry and reply loop | P1 | pending | agent | L014, L015, L017, L018, L020, L067 |
| L032 | Build podcast contributor signup and editorial review | P1 | pending | agent | L014, L015, L017, L019, L021, L067 |
| L033 | Record podcast/guest/media rights | P1 | pending | manual | L032 |
| L034 | Implement podcaster monthly subscriptions/entitlements | P1 | pending | agent | L024, L032, L033, L067 |
| L035 | Build actual programme calendar and capacity | P1 | pending | agent | L008, L032, L033, L067 |
| L036 | Publish approved podcast/replay/transcript library | P1 | pending | agent | L009, L034, L035, L037, L067 |
| L037 | Register approved local media production and assets | P1 | pending | agent | L007, L011, L039, L067 |
| L038 | Repair independently bounded paid rendering before unattended use | P1 | blocked | manual | L002 |
| L039 | Review learning, Games and member content claims | P1 | pending | manual | L008 |
| L040 | Define and approve optional VIP tier | P0 | in_progress | manual | L001 |
| L041 | Implement VIP subscription and free-access boundary | P1 | pending | agent | L015, L024, L040, L067 |
| L042 | Correct production routing/build and API deployment parity | P1 | pending | agent | L013, L009, L014, L067 |
| L043 | Verify backup/restore, monitoring and support recovery | P1 | pending | agent | L017, L018, L042, L067 |
| L044 | Implement consented useful-action and attribution reporting | P1 | pending | agent | L015, L027, L031, L036, L041, L067 |
| L045 | Prepare verified reveal/landing/campaign materials | P1 | pending | agent | L005, L019, L021, L044, L067 |
| L046 | Prove complete Australia/New Zealand launch readiness | P0 | pending | manual | L010, L011, L012, L019, L026, L027, L029, L030, L031, L036, L041, L042, L043, L044, L045, L065, L066, L054, L055, L056, L074, L068 |
| L047 | Review and authorise concrete live release | P1 | pending | manual | L046 |
| L048 | Rebuild coherent build/launch documents and legacy map | P1 | completed | manual | L001 |
| L049 | Exercise durable task runner and independent checks | P1 | completed | manual | L048 |
| L050 | Select and supervise an always-on authorised worker host | P0 | pending | manual | L049 |
| L051 | Verify real coding-worker connection on the selected host | P0 | completed | manual | L001 |
| L052 | Restore external Linear mirror with read-back | P1 | blocked | manual | L048 |
| L053 | Validate authoritative task graph | P1 | pending | automatic | L048 |
| L054 | Syntax-check current runtime and runner | P1 | pending | automatic | L053 |
| L055 | Verify catalogue/advice/commercial contracts | P1 | pending | automatic | L053 |
| L056 | Verify runner failure/recovery contracts | P1 | pending | automatic | L053 |
| L057 | Prove one bounded coding task with independent review | P1 | completed | manual | L049, L051 |
| L058 | Map all owned-product canonical repositories and gaps | P1 | completed | manual | L001 |
| L059 | Design cross-product identity, data and ownership contracts | P1 | completed | agent | L058 |
| L060 | Complete NRPG production receiving and Expo journeys | P1 | pending | agent | L059, L014, L019, L067 |
| L061 | Complete CARSI learning, contact and entitlement journeys | P1 | pending | agent | L059, L019, L039, L067 |
| L062 | Complete RestoreAssist authorised integration/onboarding | P1 | pending | agent | L059, L019, L067 |
| L063 | Complete CCW catalogue/ERP enquiry and order attribution | P1 | pending | agent | L059, L020, L031, L067 |
| L064 | Complete Unite-Group and remaining confirmed owned-product work | P1 | pending | agent | L059, L013, L072, L067 |
| L065 | Verify cross-product end-to-end journeys | P1 | pending | agent | L060, L061, L062, L063, L064, L027, L031, L036, L041, L067 |
| L066 | Prepare per-product build/review/release pipelines | P1 | pending | manual | L058, L059 |
| L067 | Extend worker to verified multi-repository feature builds | P1 | pending | manual | L051, L057, L066 |
| L068 | Activate and prove supervised continuation service | P0 | pending | manual | L049, L050, L051, L057, L067 |
| L069 | Release accepted products and AUD billing for AU/NZ | P1 | pending | manual | L047, L072 |
| L070 | Publish and distribute approved Australia/New Zealand campaign | P1 | pending | manual | L069 |
| L071 | Measure useful return, replies and commercial fulfilment | P1 | pending | agent | L070, L044, L043, L067 |
| L072 | Verify selected AUD merchant/payee and AU/NZ settlement | P0 | pending | manual | L001, L058 |
| L073 | Verify established AU/NZ tax policy and current invoices | P0 | pending | manual | L001, L072 |
| L074 | Verify revenue contracts and currency/entitlement consistency | P1 | pending | automatic | L053 |
| L075 | Prepare and verify global USD billing and Chase settlement | P2 | pending | manual | L024, L072 |
| L076 | Prove international paid-market readiness | P2 | pending | manual | L069, L075, L026, L043, L044, L065 |
| L077 | Review concrete international release | P2 | pending | manual | L076 |
| L078 | Activate and promote international USD markets | P2 | pending | manual | L077 |
| L079 | Review Open Edits source/transcript for Expo production | P1 | completed | manual | — |
| L080 | Integrate trusted local-edit handoff and actual still-preview pilot | P1 | completed | manual | L079, L002 |
| L081 | Verify consenting podcast video and subtitle production profile | P1 | pending | manual | L080, L033 |

## History and external mirror

Thirty historical C/A keys are preserved and mapped; preceding documents/exports are under [docs/history/2026-10-04-pre-launch-rebuild](docs/history/2026-10-04-pre-launch-rebuild/). Linear publication status: reauthentication required, no new issues published. Local queue stays authoritative during mirror outage.
