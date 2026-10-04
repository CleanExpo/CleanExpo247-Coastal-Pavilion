# Owned product and project registry

Observed 4 October 2026, Australia/Brisbane. Scope: the owner's requested Expo launch and completion work across all owned products. This register records what was actually discovered; repository existence, documentation, a green deployment status and an operational customer journey are separate evidence.

## Repository discovery and authority

The connected GitHub app returned the `CleanExpo` account and 77 accessible repositories through `github_list_repositories(owner=CleanExpo, page_size=100)`. Targeted installed-repository searches independently located the core product repositories below. These calls were read-only. No other account or organisation was returned by the installation-account call; another organisation's repository access is unverified.

[Unite-Group SOURCE-OF-TRUTH](https://github.com/CleanExpo/Unite-Group/blob/main/SOURCE-OF-TRUTH.md) names `CleanExpo/Unite-Group/apps/web` as its sole product surface. Its [CONTROL-PLANE.v1.json](https://github.com/CleanExpo/Unite-Group/blob/main/.portfolio/CONTROL-PLANE.v1.json), version 2026-09-06.1, explicitly registers Unite-Group, Synthex, RestoreAssist, Disaster-Recovery, DR-NRPG, ATO, CARSI, CCW-CRM and Pi-Dev-Ops. The older `PORTFOLIO.yaml` is a legacy deployment catalogue and cannot override this identity authority.

The Expo is separately verified through connected GitHub discovery and this checkout. NRPG/DR mobile, onboarding and the marketplace were discovered but their relationship to current production is unverified. The full discovery appendix preserves every returned repository without turning tooling, historical copies or upstream forks into product claims.

## Core product observations

| Product / project | Verified repository and numeric ID | Observed source revision | Inspection / status limits |
| --- | --- | --- | --- |
| CleanExpo247 Coastal Pavilion | [CleanExpo/CleanExpo247-Coastal-Pavilion](https://github.com/CleanExpo/CleanExpo247-Coastal-Pavilion), 1404058134 | Audit base `8ccdafa0c3c2f9f6b7e21364ab12bb6abfebe7fc`; launch rebuild published on `feat/coastal-authored-assets-20261003` at `e287d80a59a92442a46561e814f2e8aa5295781d` | Rebuilt goal/queue/runner publication and exact tree read-back verified, followed by 66 checks on that revision. Further build work proceeds in separate checkpoints. Latest Mini source custody is subsequently recovered at isolated source commit `5b800a9fcabe8c824e95a727d572779121eff8ec`, with 98 original hashes independently checked; art/integration acceptance remains open. |
| NRPG contractor platform | [CleanExpo/DR-NRPG](https://github.com/CleanExpo/DR-NRPG), 1056606402 | Clean local branch `work`, `31aee871a88ba0ca6606da9527c528896fdedb1f`; remote `main`, `117c9d067f3d24fc24cf451372e4d582bdbdeb41` | Local source inspected read-only; remote is one observed commit newer. Vercel platform status success; sandbox status failure. Neither proves current authenticated journeys or database health. |
| CARSI learning platform | [CleanExpo/CARSI](https://github.com/CleanExpo/CARSI), 1171262846 | Remote `main`, `25b8fc69d77d2f01457dd2d6a288a5b35941b6cb` | Remote instructions, goal/backlog, package, tree, checkout/contact/CRM source sampled; no local clone, tests or live transactions. Vercel status success for `carsi-web`; README also describes DigitalOcean deployment, so current hosting topology needs account read-back. |
| RestoreAssist | [CleanExpo/RestoreAssist](https://github.com/CleanExpo/RestoreAssist), 1078569568 | Remote `main`, `a8e5c2f7dee85ce034c47f42b96acbf89b18ab49` | Remote instructions, release gate, package/tree, checkout and DR-NRPG integration source sampled. Vercel success points to `restoreassist-sandbox`; production/mobile release acceptance unverified. |
| CCW-Online ERP | [CleanExpo/CCW-CRM](https://github.com/CleanExpo/CCW-CRM), 1132441841 | Remote `main`, `b53afa7a2bafb0a572b5ce49f7b3f41aaab53b20` | Current root package/README define equipment supplier ERP. Auth, contacts, Shopify imports source sampled. No commit statuses returned; deployed host, real database and integrations unverified. |
| Unite-Group | [CleanExpo/Unite-Group](https://github.com/CleanExpo/Unite-Group), 1195653032 | Remote `main`, `8eb9491b826b45fbd311b7fdfc9848ce8bd8c7a3` | Canonical instructions/registries sampled. Vercel product/sandbox statuses success; Railway runner status success is historical deployment metadata, not authority to revive the retired executor. Private founder CRM is not a public visitor backend. |

Remote heads were read through GitHub branch/commit APIs on this audit date. Commit statuses are a partial surface: absence is not a pass/failure verdict, and these observations do not include the complete GitHub Actions check suite.

## Additional confirmed portfolio products and delivery projects

| Project | Verified repository / numeric ID | Authority and remaining discovery |
| --- | --- | --- |
| Disaster-Recovery consumer product | [CleanExpo/Disaster-Recovery](https://github.com/CleanExpo/Disaster-Recovery), 1043639583 | Control-plane registry plus current AGENTS identify separate claim-intake/contractor-network product; source instructions read. Current head, journey health, hosting and backlog not inspected. |
| Synthex | [CleanExpo/Synthex](https://github.com/CleanExpo/Synthex), 1031531685 | Explicit portfolio product in control-plane registry. Head, code, live deployment and commercial readiness uninspected. |
| ATO | [CleanExpo/ATO](https://github.com/CleanExpo/ATO), 1137187407 | Explicit portfolio product in control-plane registry. Role beyond this record, head and product readiness uninspected. |
| Pi-Dev-Ops | [CleanExpo/Pi-Dev-Ops](https://github.com/CleanExpo/Pi-Dev-Ops), 1203131792 | Explicit delivery-runtime project. Inspect its current authority, launcher, leases, evidence and shutdown controls before integration. |
| NRPG mobile | [CleanExpo/NRPG-Mobile](https://github.com/CleanExpo/NRPG-Mobile), 1208527955 | Connected repo/default `master` discovered; current application/production relationship uninspected. |
| DR mobile | [CleanExpo/DR-Mobile](https://github.com/CleanExpo/DR-Mobile), 1208527850 | Connected repo/default `master` discovered; current application/production relationship uninspected. |
| NRPG onboarding framework | [CleanExpo/NRPG-Onboarding-Framework](https://github.com/CleanExpo/NRPG-Onboarding-Framework), 1066995335 | Connected repo/default `master` discovered; authoritative use and current backlog uninspected. |
| Unite marketplace | [CleanExpo/unite-group-marketplace](https://github.com/CleanExpo/unite-group-marketplace), 1335641331 | Connected private repo/default `main` discovered; product/deployment relationship uninspected. |
| Restore-Assist-Web | [CleanExpo/Restore-Assist-Web](https://github.com/CleanExpo/Restore-Assist-Web), 1253180422 | GitHub contents request explicitly returned “This repository is empty.” This is not evidence of a second running RestoreAssist product. |

IAQ Magazine, BRII and podcast-specific installed-repository searches returned no matches. Their sites/resources exist in Expo references, but canonical repository, operator account and hosting mapping remain undiscovered. CARSI has podcast marketing components; this does not establish an Expo podcast booking service.

## Product completion programmes

The owner confirmed ordinary hall walking free and fixed monthly base prices in both currencies: booth AUD495 / USD495, podcaster AUD99 / USD99 and VIP AUD11 / USD11. These are explicit same-number prices, not currency conversions. Phase one launches Australia and New Zealand with AUD checkout. Rest-of-world USD checkout remains disabled at the first release. Stripe/GST are already established and linked: preserve the selected Unite-Group merchant and existing Expo tax-exclusive policy. Verify current provider Price/invoice/country bindings through that connection. VIP research/development now covers recurring advantages, prizes, awards and optional digital collectibles/NFTs; final benefits and terms precede sale. Historical A$490/A$1,500 amounts do not define the new plans. The source trace and host-specific access limits are in `backend-readiness-20261004/readiness-report.md`.

The owner states a Chase account exists for future USD settlement; its identity, billing-provider connection and payout readiness have not been verified. That later-phase settlement work is not an Australia/New Zealand release blocker. The first-phase AUD payment account and legal payee still require verification before accepting paid bookings.

| Product | Full-product work required | Expo interface to prove |
| --- | --- | --- |
| Expo | Complete selected visual standard across twelve destinations; usable non-3D journeys; free entry/signup; paid booth, podcaster and VIP entitlements; content/rights review; operator inventory and approvals; receiving, receipts, billing lifecycle, reporting, support, backup and rollback; deploy accepted revision. | Visitor registration, receipt/read-back, capacity-aware instant paid booth booking, account ownership, published booth, podcast application/programme and accepted sponsor placements. |
| DR-NRPG | Refresh current main safely; walk claim/contractor onboarding, auth/RBAC, directory/search, training and operational support; remeasure actual backend and billing/integration health. | Retain deliberate separate-origin hall boundary; define token exchange or explicit server integration only after auth/consent design. Replace log-only lead capture before treating it as durable receiving. |
| CARSI | Reconcile live backlog with current revenue journeys; verify purchase/enrolment/lesson/progress/certificate/admin/renewal paths; preserve Australian production and licence-critical CEC terminology and approvals. | Published course/resource deep links; truthful course and CEC status; consented leads with persisted IDs; authenticated learning progress only after a deliberate contract. Expo games cannot award course certification automatically. |
| RestoreAssist | Execute current web and mobile release profiles separately; walk signup/login, workspace/storage, restoration/inspection/claim/attestation/PDF; prove billing entitlements, renewal/cancellation, integration scope, monitoring and support. | Link real product/demo resources; preserve existing DR-NRPG integration rather than duplicate it; exchange only explicitly consented records under scoped service contracts. |
| CCW-Online ERP | Walk products/customer/contact/quote/order/fulfilment/inventory/procurement/finance; prove real Shopify/Cin7/Xero connections, access scope, migration health, backups and operator training. | Trustworthy read-only catalogue; callback/quote receiver; preserve Expo attribution in imported Shopify orders; reconcile record IDs and failures. |
| Unite-Group | Verify founder-scoped CRM/contact/campaign/integration/finance/provider routes against current main; resolve actual founder connection blockers and reconcile existing doctrine. | Operator CRM/outbox may receive consented events through a service contract. Public visitors must not gain founder privileges or direct database access. |
| Other registered products | Read applicable instructions, confirm canonical surface and live deployment, reconcile actual issues/backlog, inspect all customer journeys, then implement and verify current release scope. | Product-specific contract and owner must exist before treating repository presence as a connection. |

Every product retains its own implementation tasks and release criteria. Cross-product changes must name both repositories, exact revisions, schema/permission changes, migration plan, test evidence and rollback; no “all systems completed” claim follows from this registry alone.

## Governing constraints and historical boundary

- CCW [AGENTS](https://github.com/CleanExpo/CCW-CRM/blob/main/AGENTS.md) and [CLAUDE](https://github.com/CleanExpo/CCW-CRM/blob/main/CLAUDE.md) require dedicated persistent worktrees, no credential handling, eleven quality checks and independent review of the exact final commit before push/PR actions; human merge only.
- Unite-Group [SOURCE-OF-TRUTH](https://github.com/CleanExpo/Unite-Group/blob/main/SOURCE-OF-TRUTH.md) says a former standalone CRM was retired/deleted in June. It does not name CCW-CRM; this report does not conflate the two. Current CCW repository evidence separately establishes its active product identity.
- Explicit legacy/history only: Unite-Group-Spine is archived; brain-1, hermes-workspace and pi-ceo-operator-mcp have frozen external writes under Unite doctrine. Their code/history has canonical locations in Unite-Group. Do not route new automation into those external repositories.
- Unite instructions describe the Linear executor as permanently retired and the existing autopilot runner as design/test-only. Inspect and respect that boundary when selecting a persistent execution substrate.
- RestoreAssist's [release gate](https://github.com/CleanExpo/RestoreAssist/blob/main/docs/RELEASE_GATE.md) requires exact-release evidence and distinct web/mobile profiles. Its dated measurement examples are not present-day results.
- CARSI [CLAUDE](https://github.com/CleanExpo/CARSI/blob/main/CLAUDE.md) requires reading GOAL/DECISIONS/BACKLOG and preserving licence/CEC approval rules. Those product rates and course entitlements are separate from Expo membership prices.

## Discovery appendix

All entries below were returned by the connected GitHub repository list. Default branch and archived flag are metadata observations; numeric ID is the verified GitHub repository ID. Unless covered above, current head, contents, production role and release status are uninspected. Account access does not imply deployment/account access or authorise deletion. Repository grouping and active product mapping remain a discovery task.

| Repository | GitHub ID | Default branch | Metadata state |
| --- | --- | --- | --- |
| [CleanExpo/Fitterville](https://github.com/CleanExpo/Fitterville) | 1027585572 | `main` | available |
| [CleanExpo/Synthex](https://github.com/CleanExpo/Synthex) | 1031531685 | `main` | available |
| [CleanExpo/Disaster-Recovery](https://github.com/CleanExpo/Disaster-Recovery) | 1043639583 | `main` | available |
| [CleanExpo/DR-NRPG](https://github.com/CleanExpo/DR-NRPG) | 1056606402 | `main` | available |
| [CleanExpo/NRPG-Onboarding-Framework](https://github.com/CleanExpo/NRPG-Onboarding-Framework) | 1066995335 | `master` | available |
| [CleanExpo/RestoreAssist](https://github.com/CleanExpo/RestoreAssist) | 1078569568 | `main` | available |
| [CleanExpo/v0-fluid-cta-animation-template](https://github.com/CleanExpo/v0-fluid-cta-animation-template) | 1092615899 | `main` | available |
| [CleanExpo/visual-intelligence-fabric](https://github.com/CleanExpo/visual-intelligence-fabric) | 1102408777 | `main` | available |
| [CleanExpo/_archived_Downunder-Miles_2026-05-24](https://github.com/CleanExpo/_archived_Downunder-Miles_2026-05-24) | 1103572960 | `main` | archived |
| [CleanExpo/Downunder-Miles](https://github.com/CleanExpo/Downunder-Miles) | 1103573124 | `main` | available |
| [CleanExpo/LinkedIn-Scrapper](https://github.com/CleanExpo/LinkedIn-Scrapper) | 1105724522 | `main` | available |
| [CleanExpo/SC-Generator](https://github.com/CleanExpo/SC-Generator) | 1105726611 | `main` | available |
| [CleanExpo/AuRestor](https://github.com/CleanExpo/AuRestor) | 1106860945 | `main` | available |
| [CleanExpo/NodeJS-Starter-V1](https://github.com/CleanExpo/NodeJS-Starter-V1) | 1107294191 | `main` | available |
| [CleanExpo/_archived_abacus_crypto_intelligence_2026-05-24](https://github.com/CleanExpo/_archived_abacus_crypto_intelligence_2026-05-24) | 1108862120 | `main` | archived |
| [CleanExpo/Abacus-Crypto-Intelligence](https://github.com/CleanExpo/Abacus-Crypto-Intelligence) | 1108863237 | `main` | available |
| [CleanExpo/CCW-CRM](https://github.com/CleanExpo/CCW-CRM) | 1132441841 | `main` | available |
| [CleanExpo/ATO](https://github.com/CleanExpo/ATO) | 1137187407 | `main` | available |
| [CleanExpo/claude-code-remotion](https://github.com/CleanExpo/claude-code-remotion) | 1155747886 | `main` | available |
| [CleanExpo/CARSI](https://github.com/CleanExpo/CARSI) | 1171262846 | `main` | available |
| [CleanExpo/bron-workspace](https://github.com/CleanExpo/bron-workspace) | 1173260507 | `master` | available |
| [CleanExpo/kanban](https://github.com/CleanExpo/kanban) | 1175090879 | `main` | available |
| [CleanExpo/taste-skill](https://github.com/CleanExpo/taste-skill) | 1184117310 | `main` | available |
| [CleanExpo/Marketing-with-Gemini](https://github.com/CleanExpo/Marketing-with-Gemini) | 1185015871 | `master` | available |
| [CleanExpo/gstack](https://github.com/CleanExpo/gstack) | 1191939814 | `main` | available |
| [CleanExpo/awesome-codex-subagents](https://github.com/CleanExpo/awesome-codex-subagents) | 1192179682 | `main` | available |
| [CleanExpo/Unite-Group](https://github.com/CleanExpo/Unite-Group) | 1195653032 | `main` | available |
| [CleanExpo/everything-claude-code](https://github.com/CleanExpo/everything-claude-code) | 1197098556 | `main` | available |
| [CleanExpo/oh-my-codex](https://github.com/CleanExpo/oh-my-codex) | 1200333122 | `main` | available |
| [CleanExpo/clawhip](https://github.com/CleanExpo/clawhip) | 1200333634 | `main` | available |
| [CleanExpo/opensrc](https://github.com/CleanExpo/opensrc) | 1201000209 | `main` | available |
| [CleanExpo/Pi-Dev-Ops](https://github.com/CleanExpo/Pi-Dev-Ops) | 1203131792 | `main` | available |
| [CleanExpo/thepopebot](https://github.com/CleanExpo/thepopebot) | 1203374705 | `main` | available |
| [CleanExpo/DR-Mobile](https://github.com/CleanExpo/DR-Mobile) | 1208527850 | `master` | available |
| [CleanExpo/NRPG-Mobile](https://github.com/CleanExpo/NRPG-Mobile) | 1208527955 | `master` | available |
| [CleanExpo/claude-code-telegram](https://github.com/CleanExpo/claude-code-telegram) | 1211152711 | `main` | available |
| [CleanExpo/DR-Sandbox](https://github.com/CleanExpo/DR-Sandbox) | 1215603397 | `main` | available |
| [CleanExpo/OpenMythos](https://github.com/CleanExpo/OpenMythos) | 1217827309 | `main` | available |
| [CleanExpo/claude-memory](https://github.com/CleanExpo/claude-memory) | 1227986688 | `main` | available |
| [CleanExpo/hermes-workspace](https://github.com/CleanExpo/hermes-workspace) | 1228499105 | `main` | available |
| [CleanExpo/brain-1](https://github.com/CleanExpo/brain-1) | 1239441411 | `main` | available |
| [CleanExpo/AgentVibes](https://github.com/CleanExpo/AgentVibes) | 1245618435 | `master` | available |
| [CleanExpo/DIY-Home-Loan](https://github.com/CleanExpo/DIY-Home-Loan) | 1248691604 | `master` | available |
| [CleanExpo/pi-ceo-operator-mcp](https://github.com/CleanExpo/pi-ceo-operator-mcp) | 1248786955 | `main` | available |
| [CleanExpo/synthex-mcp-app](https://github.com/CleanExpo/synthex-mcp-app) | 1248818960 | `main` | available |
| [CleanExpo/ITR-Button](https://github.com/CleanExpo/ITR-Button) | 1248862905 | `main` | available |
| [CleanExpo/Restore-Assist-Web](https://github.com/CleanExpo/Restore-Assist-Web) | 1253180422 | `main` | available |
| [CleanExpo/Unite-Group-Spine](https://github.com/CleanExpo/Unite-Group-Spine) | 1264856048 | `main` | archived |
| [CleanExpo/autogit](https://github.com/CleanExpo/autogit) | 1265631247 | `main` | available |
| [CleanExpo/skills-library](https://github.com/CleanExpo/skills-library) | 1266170830 | `main` | available |
| [CleanExpo/Fabel-Prompt-Engineer](https://github.com/CleanExpo/Fabel-Prompt-Engineer) | 1266780810 | `main` | available |
| [CleanExpo/claude-memory-phillmcgurk](https://github.com/CleanExpo/claude-memory-phillmcgurk) | 1274995034 | `main` | available |
| [CleanExpo/cruise-ship-discount-finder](https://github.com/CleanExpo/cruise-ship-discount-finder) | 1275557416 | `main` | available |
| [CleanExpo/compound-engineering-plugin](https://github.com/CleanExpo/compound-engineering-plugin) | 1276972842 | `main` | available |
| [CleanExpo/dr4-claude-memory](https://github.com/CleanExpo/dr4-claude-memory) | 1294836208 | `main` | available |
| [CleanExpo/NEXUS](https://github.com/CleanExpo/NEXUS) | 1296204703 | `main` | available |
| [CleanExpo/Home-Loan-Essentials](https://github.com/CleanExpo/Home-Loan-Essentials) | 1299552102 | `main` | available |
| [CleanExpo/CLIProxyAPI](https://github.com/CleanExpo/CLIProxyAPI) | 1302335466 | `main` | available |
| [CleanExpo/nexus-task-bootstrap](https://github.com/CleanExpo/nexus-task-bootstrap) | 1304458877 | `main` | available |
| [CleanExpo/DreaMS](https://github.com/CleanExpo/DreaMS) | 1322785424 | `main` | available |
| [CleanExpo/gauntlet-loop](https://github.com/CleanExpo/gauntlet-loop) | 1324838049 | `main` | available |
| [CleanExpo/Mortgage-House-Smart-Structure-Calculator](https://github.com/CleanExpo/Mortgage-House-Smart-Structure-Calculator) | 1326126590 | `main` | available |
| [CleanExpo/reverse-skill](https://github.com/CleanExpo/reverse-skill) | 1327332823 | `main` | available |
| [CleanExpo/buzz](https://github.com/CleanExpo/buzz) | 1327339664 | `main` | available |
| [CleanExpo/unite-group-marketplace](https://github.com/CleanExpo/unite-group-marketplace) | 1335641331 | `main` | available |
| [CleanExpo/chrome-agent](https://github.com/CleanExpo/chrome-agent) | 1336061873 | `main` | archived |
| [CleanExpo/watermarks-remover](https://github.com/CleanExpo/watermarks-remover) | 1338783688 | `main` | available |
| [CleanExpo/5-persona-advisory-board](https://github.com/CleanExpo/5-persona-advisory-board) | 1342462549 | `main` | available |
| [CleanExpo/hermes-agent](https://github.com/CleanExpo/hermes-agent) | 1344358536 | `main` | available |
| [CleanExpo/open-seo](https://github.com/CleanExpo/open-seo) | 1345122272 | `main` | available |
| [CleanExpo/ODS](https://github.com/CleanExpo/ODS) | 1349235080 | `main` | available |
| [CleanExpo/claudex-loop](https://github.com/CleanExpo/claudex-loop) | 1351613905 | `main` | available |
| [CleanExpo/OmniRoute](https://github.com/CleanExpo/OmniRoute) | 1351615880 | `release/v3.8.51` | available |
| [CleanExpo/freellmapi](https://github.com/CleanExpo/freellmapi) | 1358970871 | `main` | available |
| [CleanExpo/jevlike](https://github.com/CleanExpo/jevlike) | 1373816759 | `main` | available |
| [CleanExpo/reticle](https://github.com/CleanExpo/reticle) | 1373829129 | `main` | available |
| [CleanExpo/CleanExpo247-Coastal-Pavilion](https://github.com/CleanExpo/CleanExpo247-Coastal-Pavilion) | 1404058134 | `feat/coastal-authored-assets-20261003` | available |
