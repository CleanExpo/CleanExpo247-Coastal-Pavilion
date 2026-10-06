# Nexus integration readiness — NRPG TradeShow Hall

Prepared 06/10/2026. The owner confirms TradeShow Hall is an **NRPG project linked to DR/NRPG**, with CARSI and RestoreAssist downstream. Its technical source stays in CleanExpo/CleanExpo247-Coastal-Pavilion. This source change implements inert receiving and local database proof; it does not establish live receiving or delivery.

Source baseline: `33782d7d477808013a2f682998657877d5f992e1` from the repository's actual default `feat/coastal-authored-assets-20261003`; candidate branch `codex/tradehall-nexus-integration`. Each future prepared enquiry requires a server-supplied reviewed `sourceRevision`; client-provided revision/ownership fields are rejected. This baseline is source custody, not the deployed SHA or a cleared release base.

## Existing infrastructure reused

`tools/coastal/nexus-adapter.mjs` adapts the existing trusted catalogue executor to `@cleanexpo/front-desk`'s actual registry factory. Five tools stay read-only. It reuses member-draft validation, checks consent bound to the exact recipient product and organisation, rejects arbitrary recipient products and catalogue items outside the approved CCW supplier contract and produces minimal contact/question/product data with `sourceProduct:dr-nrpg`, `nrpg-trade-show-hall` attribution, source revision and catalogue provenance. Stable event ID and payload hash bind retries. It does not grant qualification, suitability, booking, membership or marketing subscription status. Contact data remains outside model prompts/traces.

The authorised primary receiving domain is NRPG's existing **ContactEnquiry** (`apps/web/prisma/schema.prisma`, mapped `contact_enquiries`), not damage-specific LeadCapture. The latter requires property/damage data and queues contractor matching; it must not receive fabricated damage for exhibitor enquiries. NRPG's existing BackgroundJob table supplies the transactional source outbox; no second lead store, private founder CRM, shared cookie assumption or new Supabase project is introduced.

`tools/coastal/enquiry-store.mjs` injects the selected NRPG PostgreSQL pool. A stable tenant/user/event identity, transaction-scoped advisory lock, immutable payload-hash comparison and one transaction create a ContactEnquiry plus BackgroundJob. The job uses `HALL_ENQUIRY_HANDOFF` and **HELD**: existing processors select PENDING/RETRY and lack this handler, so it cannot send notifications, matching jobs or supplier messages accidentally. A separately reviewed NRPG handler/support/access lane must precede releasing held work. Existing source fields retain NRPG Hall attribution and consent time/version. The complete supplied name is preserved without inventing a surname. Jobs bind the actual NRPG `tenantId` and `initiatedBy` columns. Transaction context uses `app.current_tenant_id`, matching NRPG migration semantics, plus `app.current_user_id`. Both receipt queries explicitly constrain the job columns and immutable input to the same user/tenant before joining its contact reference; missing identity is rejected before opening a database connection.

`tools/coastal/enquiry-api.mjs` requires injected verified authentication, same origin, JSON, abuse allowance, bounded request, server-derived verified user and tenant and scoped persisted read-back. It emits the existing Nexus witness shape through an injected `postWitnessEvent` binding, with no name/email/question; a returned `{delivered:false}` remains a failed witness delivery. Identical replay does not repeat witness notification. This is local receiving only; supplier delivery stays pending.

`api/enquiries.mjs` is the Vercel source entrypoint, **inert by default**: POST returns 503 `not_connected` before reading the body or accessing any database. `package.json`/lockfile pin pg8.23.1. No environment values or credentials are read. `createHallHandoff` remains synthetic-only until the reviewed producer/consumer delivery profile is activated; a synthetic acknowledgement plus scoped read-back cannot become live success.

## Fresh provider metadata

Read-only metadata on 06/10/2026 confirms Vercel `cleanexpo247-hall`, project `prj_bMiO5XHq9tKoISi7xccyUROa79CY`, Unite-Group team `team_KMZACI5rIltoCRhAtGCXlxUf`, Node24.x and framework null. Latest production deployment `dpl_4AaR8aDffmYtQX1o14GBAf2itdF1` is READY, source CLI, region iad1, URL `https://cleanexpo247-hall-j5whavj1s-unite-group.vercel.app`. Even with Git info requested, no gitSource/SHA was returned: deployed revision **UNPROVEN**. Metadata READY is not receiving proof.

Supabase currently lists nine healthy existing projects; none is evidenced as the NRPG Hall data-plane binding. Names alone cannot exclude an existing binding. Owner linkage narrows discovery to NRPG's canonical database/runtime; it does not justify using Phills CRM/Unite founder-private tables or creating a replacement database. The Vercel Hall can remain a separate origin with an authenticated NRPG receiving boundary.

NRPG production alias `nrpg.business` resolves to READY deployment `dpl_Cba6wH5yziKMKq2xU7HbtMEWcXUs`, main SHA `2b4c86d543730db67f6edeb1c263101ebcd7d91b`, region syd1. Its existing read-only database health endpoint returned HTTP200; this proves connectivity only. Anonymous auth session is empty. Historical Supabase reference `ywxwcrmyfovqnquglynh` is INACTIVE and is not a live binding. No deployed database host, role, membership policy or credential value was retrieved.

The NRPG source migration reinstates `background_jobs` RLS using `app.current_tenant_id`; its policy admits null context/tenant and does not include `contact_enquiries`. Accordingly this adapter adds explicit tenant/user ownership conditions independently of RLS. The local fixture has stricter scoped policies and is not proof of production RLS. Authentication activation must validate an actual active, verified user and current tenant membership; the current session callback alone does not establish verification. Owning receiving workflow: Linear DR-956, related DR-953.

## Verification

```sh
npm test
node tools/launch/generate-views.mjs --check
node tools/automation/runner.mjs validate
# Explicit local PostgreSQL integration; refuses any host other than fixed 127.0.0.1:
HALL_TEST_POSTGRES_PORT=<ephemeral-loopback-port> npm run test:receiving:postgres
```

`docs/launch/enquiry-schema.sql` is a **minimal local test fixture of existing NRPG table contracts**, not a production migration. It is never applied to the estate. Actual local PostgreSQL17 tested eight concurrent retries producing exactly one contact and one held job, changed-payload conflict, two-user/two-tenant scoped lookup and local RLS denial, and full rollback when the second domain insert failed. The disposable loopback container was stopped afterwards. This proves local transaction behaviour against fixture policies; actual NRPG policies, all schema columns and deployed permissions remain unverified.

`.github/workflows/ci.yml` runs the full suite, syntax verification, task validation and generated-view checks on `main`, this candidate branch and pull requests to `main`. A separate PostgreSQL17 service runs only the synthetic fixture transaction/isolation proof; it has no estate connection or production secrets. Node22 matches the local verification runtime; Hall production metadata is Node24. Hosted CI execution remains unproven until the reviewed candidate is pushed. Official checkout/setup-node action revisions are pinned to GitHub-retrieved commit SHAs.

The existing purchase-tests handler fingerprints the source/API/schema/lockfile and runs receiving tests. Actual Nexus registry/executor compatibility was also exercised against sibling package source; no write tools were exposed.

## Exact remaining engineering and release gates

- **L013/L014:** resolve the current NRPG database/auth/runtime binding from its canonical deployed service; verify product-specific server identity and scoped auth/access. Review adapter compatibility with actual ContactEnquiry/BackgroundJob defaults, column contracts, existing RLS/tenant/operator policies and Prisma migrations. No schema change is implied by the local fixture. Source work can continue; credentials/resource creation are not requested here.
- **L018/L019/L060/L065/L066:** reviewed HALL_ENQUIRY_HANDOFF processing, immutable sender/recipient and purpose/version consent, qualified-enquiry routing, bounded recovery, scoped recipient/operator read-back, actual visitor reply, privacy retention/withdrawal and source attribution. CARSI/RestoreAssist follow as explicitly consented downstream contracts; shared ownership grants no cross-product private access.
- **G04/G05/G06/G08/G11/G12:** actual private staging origin/auth/read-back, two-user and operator denial tests under real NRPG policies, retry/restart/witness reconciliation, monitoring/rollback. Current public route still serves inherited index.html; loopback preview stays private. Default API activation remains off.
- **G06/G13:** hosted model access/spend requires separate verified authority. Pro subscription supports authorised engineering work; no billed OpenAI request or API entitlement is claimed.
- **Global release law plus L046/L047/G13:** fresh exact-final-SHA checks and independent PASS precede publication. The owner explicitly authorised release bootstrap; `main` was established at existing authoritative remote baseline `33782d7d477808013a2f682998657877d5f992e1`. This resolves the missing-main conflict without changing the default branch or deployed source. Release still requires the mandatory CI mirror, independent review and hosted same-revision checks. Human merge/owner release decision precede public deployment. Visual/commercial/payment/rights/device/operation gates remain open.

No live contacts, notifications, supplier forwarding, matching, billing, outreach, resource creation, estate migration or deployment occurred. The launch queue remains authoritative; this code is not a DONE claim.
