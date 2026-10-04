# Coastal Expo launch rebuild handoff

Updated 4 October 2026. Standalone private repository: `CleanExpo/CleanExpo247-Coastal-Pavilion`; branch `feat/coastal-authored-assets-20261003`. The prior source and Mini/PC handoff remain in `SESSION-HANDOFF-20261004.md`. DR-NRPG has a separate repository and was not edited by this rebuild.

## Current owner decisions

Finish the Expo and changes across all verified owned products. Launch Australia and New Zealand first with free walking/visitor signup and instant paid booth bookings. Monthly AUD prices are booth A$495, podcaster A$99 and optional VIP A$11. Later international prices are US$495/US$99/US$11. Australia/New Zealand pay AUD; all other countries pay USD after the separate global launch gate. International signup/checkout activation stays disabled initially. Chase is an owner-stated future USD payout option, not proof of a selected merchant/entity/payout arrangement or an ANZ launch dependency.

GST/tax treatment, VIP benefits and complete commercial terms remain unresolved. Do not infer approval from previous unanswered questions. Prepare implementation that does not depend on these decisions.

## Read and execute

Read `intent.md`, `build.md`, `docs/launch/README.md` and `launch-tasks.json`. The queue has 78 tasks. `plan.md`, `linear-backlog.csv` and `linear-import.json` are generated views; regenerate with `node tools/launch/generate-views.mjs`. The 30 earlier C/A tasks are mapped in `legacy-task-map.json`, and preceding root documents are preserved under `docs/history/2026-10-04-pre-launch-rebuild/`.

`docs/launch/product-projects.md` identifies verified repositories, heads, source-of-truth boundaries and review rules. `system-inventory.md` records actual gaps rather than inherited live claims. Other launch documents cover twelve-zone programmes, visitor/commercial/podcast journeys, operations, release gates and staged promotion. No external campaign has been sent or published.

Run from this checkout:

```sh
node tools/launch/generate-views.mjs --check
node tools/automation/runner.mjs validate
node tools/automation/runner.mjs once
node tools/automation/runner.mjs status
```

To observe changes on an available machine, run `node tools/automation/runner.mjs watch --interval-ms 30000`. Use `stop` and `resume` for durable pause/restart. Full operation is documented in `docs/launch/automation.md`. Runtime state and receipts remain under ignored `work/automation/`; preserve that directory before replacing this temporary workspace.

The implemented checks cover the 78-task graph, 58 JavaScript files, 35 catalogue/advice/commercial contracts, 48 runner/host tests and 18 launch/source tests. Passing automatic tasks complete only those checks. Source/business tasks and runtime evidence have separate statuses. The checked ANZ market resolver is not a deployed signup or payment API.

## Immediate build dependencies

- L002 is complete: 98 original source files recovered under `sources/mini-recovery/20261004` and independently hash-checked, including a master with 47 packed images, runtime assets and exact Three 0.180.0. Canonical assets remain unchanged. The separately tested portable private preview is available through `tools/coastal/recovered-source-server.mjs`; art/Games rebake, owner visual acceptance and full twelve-zone integration remain open. No new render was started.
- L059/L013/L072: verify product-specific architecture, selected backend, AUD merchant/payee/entity and payout arrangement. Ready environment bindings are not production API proof. Do not expose secret values.
- L021/L073/L040: establish GST/tax, recurring offer terms and VIP benefits before selling those offers.
- L051: cloud request failed HTTP401; a later actual Mini read-only provider request passed (dated mini-worker-readiness.json). The existing awake Mini is a candidate continuation host. Deploy/probe the reviewed runner there and independently verify bounded artifact creation before enabling its adapter. Never fabricate readiness or repeatedly retry failed providers.
- L050/L057/L067/L068: verify an always-on host and actual bounded coding, repository-specific checks, independent review and supervised continuation. The narrow artifact adapter remains disabled; it is not full unattended feature delivery.
- L052: Linear returned UNAUTHORIZED. Keep the local queue authoritative until reauthentication and verified mirror publication.

Independent implementation can proceed in a reviewed active work session without treating the failed unattended worker as a coding restriction. Follow each owned repository's actual instructions and branch/review gates; do not push Coastal history into another product or revive retired CRM/executor systems.

## Release authority and budget

Continue reversible implementation/testing and reviewed feature-branch checkpoints. Payment and subscription implementation plus sandbox tests are authorised scope. First public release must support free visitors and instant paid AUD booth booking together. L046/L047 precede ANZ release/billing activation and promotion; L075–L078 govern later USD expansion.

Prepare an exact-revision reviewable release before live activation. No public deployment, real charge, merge or external outreach was performed in this rebuild. Preserve the additional A$100/month operating budget and the existing prohibition on unverified unattended paid rendering; independent cloud termination remains unresolved.
