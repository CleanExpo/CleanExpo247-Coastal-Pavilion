# Coastal Expo launch rebuild handoff

Updated 4 October 2026. Standalone private repository: `CleanExpo/CleanExpo247-Coastal-Pavilion`; branch `feat/coastal-authored-assets-20261003`. The prior source and Mini/PC handoff remain in `SESSION-HANDOFF-20261004.md`. DR-NRPG has a separate repository and was not edited by this rebuild.

## Current owner decisions

Finish the Expo and changes across all verified owned products. Launch Australia and New Zealand first with free walking/visitor signup and instant paid booth bookings. Monthly AUD prices are booth A$495, podcaster A$99 and optional VIP A$11. Later international prices are US$495/US$99/US$11. Australia/New Zealand pay AUD; all other countries pay USD after the separate global launch gate. International signup/checkout activation stays disabled initially. Chase is an owner-stated future USD payout option, not proof of a selected merchant/entity/payout arrangement or an ANZ launch dependency.

The owner confirms the Stripe/GST arrangement is already established and linked. Expo source selects Unite-Group and tax-exclusive prices; preserve those choices and verify current 495/99/11 Price/invoice/country bindings. VIP benefit research/development is delegated to us around prizes, awards and optional collectibles/NFTs. Final deliverable benefits and recurring terms precede sale.

## Read and execute

Read `intent.md`, `build.md`, `docs/launch/README.md` and `launch-tasks.json`. The queue has 81 tasks. `plan.md`, `linear-backlog.csv` and `linear-import.json` are generated views; regenerate with `node tools/launch/generate-views.mjs`. The 30 earlier C/A tasks are mapped in `legacy-task-map.json`, and preceding root documents are preserved under `docs/history/2026-10-04-pre-launch-rebuild/`.

`docs/launch/product-projects.md` identifies verified repositories, heads, source-of-truth boundaries and review rules. `system-inventory.md` records actual gaps rather than inherited live claims. Other launch documents cover twelve-zone programmes, visitor/commercial/podcast journeys, operations, release gates and staged promotion. No external campaign has been sent or published.

Run from this checkout:

```sh
node tools/launch/generate-views.mjs --check
node tools/automation/runner.mjs validate
node tools/automation/runner.mjs once
node tools/automation/runner.mjs status
```

To observe changes on an available machine, run `node tools/automation/runner.mjs watch --interval-ms 30000`. Use `stop` and `resume` for durable pause/restart. Full operation is documented in `docs/launch/automation.md`. Runtime state and receipts remain under ignored `work/automation/`; preserve that directory before replacing this temporary workspace.

The fixed checks passed the 81-task graph, syntax for 67 JavaScript files, 35 catalogue/advice/commercial tests, 73 runner/host/source-preparation tests and 60 launch/custody/VIP/media tests (168 total). Passing automatic tasks complete only those checks. Source/business tasks and runtime evidence have separate statuses. The checked ANZ market resolver is not a deployed signup or payment API.

## Immediate build dependencies

- L002 is complete: 98 original source files recovered under `sources/mini-recovery/20261004` and independently hash-checked, including a master with 47 packed images, runtime assets and exact Three 0.180.0. Canonical assets remain unchanged. The separately tested portable private preview is available through `tools/coastal/recovered-source-server.mjs`; art/Games rebake, owner visual acceptance and full twelve-zone integration remain open. Actual browser rendering/interaction proof is archived; this is not an accepted offline rebake.
- L059/L013/L072: verify product-specific architecture, selected backend, AUD merchant/payee/entity and payout arrangement. Ready environment bindings are not production API proof. Do not expose secret values.
- L021/L073/L040: verify existing tax configuration/current invoices, complete recurring terms and develop actual VIP benefits before selling those offers. VIP research proceeds independently of finance tasks.
- L051/L057 complete: exact Mini runner probe and one real independently reviewed narrow artifact passed; custody is under docs/launch/worker-proof/20261004. Cloud auth still fails. The installed user LaunchAgent passed STOP/restart safety; full-source and reboot availability are separate.
- L050/L067/L068: actual reboot availability and contained full-source execution remain open. Reviewed preparation helpers exist under tools/automation/feature-pipeline; disabled product profiles and the missing broker cannot be called complete. Narrow artifact production on Mini has been proved.
- L079/L080 complete: pinned Open Edits review plus trusted local-edit adapter and actual silent credited 12-second still montage. L081 covers future real podcast/audio/subtitle production; the preview is not a walkthrough or public reveal.
- L052: Linear returned UNAUTHORIZED. Keep the local queue authoritative until reauthentication and verified mirror publication.

Independent implementation can proceed in a reviewed active work session without treating the failed unattended worker as a coding restriction. Follow each owned repository's actual instructions and branch/review gates; do not push Coastal history into another product or revive retired CRM/executor systems.

## Release authority and budget

Continue reversible implementation/testing and reviewed feature-branch checkpoints. Payment and subscription implementation plus sandbox tests are authorised scope. First public release must support free visitors and instant paid AUD booth booking together. L046/L047 precede ANZ release/billing activation and promotion; L075–L078 govern later USD expansion.

Prepare an exact-revision reviewable release before live activation. No public deployment, real charge, merge or external outreach was performed in this rebuild. Preserve the additional A$100/month operating budget and the existing prohibition on unverified unattended paid rendering; independent cloud termination remains unresolved.

## Actual managed service checkpoint

The normal-user Mini LaunchAgent passed all168tests,67syntax checks and81-task graph on exacta518476; each automatic task used one attempt and unchanged inputs. It remains active, with PID/mutex/receipt retention verified. Evidence is docs/launch/mini-service-20261004/post-fixture-managed-summary.json. Earlier59/60 failures and non-reproducing diagnostics remain preserved; no source guard was weakened. This documentation checkpoint follows that checked build. Core runner/runtime code is unchanged; the supervisor verifies any further source transition. Actual reboot and contained full-source feature delivery remain pending L050/L067/L068.
