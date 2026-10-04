# Coastal Expo execution plan

Generated from [launch-tasks.json](launch-tasks.json). Edit the authoritative JSON, then run `node tools/launch/generate-views.mjs`. Updated 2026-10-04, Australia/Brisbane.

## Outcome and owner decisions

Complete the Expo and all verified owned products. Launch Australia/New Zealand first: free walking/visitor signup, instant paid AUD booth booking, reviewed paid podcasters and a defined optional VIP tier. Monthly prices: A$495 / A$99 / A$11. Later global prices: US$495 / US$99 / US$11; USD activation stays disabled until the separate international gate.

The owner confirms the merchant/GST setup is established and linked. Preserve the existing Unite-Group merchant and Expo tax-exclusive policy; verify current Price/invoice/country bindings. VIP research and delivery design are delegated to us; the researched package remains inactive until fulfilment and entitlements pass. Chase is owner-stated future USD settlement preparation.

## Execution contract

Read [intent.md](intent.md) and [build.md](build.md). Source truth and product boundaries: [system inventory](docs/launch/system-inventory.md), [product registry](docs/launch/product-projects.md). Journey/commercial contracts, release gates, promotion and decisions are under [docs/launch](docs/launch/).

Independent visual, backend, owned-product, commercial, programme and operations work can proceed in parallel. Scene promotion still requires visual acceptance. One scene writer; separate repository rules/reviews apply.

Automatic tasks execute fixed local checks. Agent tasks require a working provider and a reviewed path/test contract; they never complete from self-report. The cloud Codex request failed HTTP401. The exact Mini runner probe and one independently reviewed staged artifact passed; the normal-user LaunchAgent is active and its exact managed checks, persistent STOP/restart safety and receipt retention passed. Full-source feature execution and actual reboot availability remain separate gates. Linear mirroring is recorded in [the publication receipt](docs/launch/linear-publication.json) and validated in [linear-import.json](linear-import.json). Local execution remains authoritative during connector outages. [Runner operations](docs/launch/automation.md).

## Ready-work priorities

1. Use recovered Mini source/assets (L002 complete) for the accepted art/lighting/integration work, verify selected backend/merchant/tax/terms (L013/L021/L072/L073), define VIP benefits (L040).
2. Complete actual reboot availability proof for the installed Mini service, then integrate the contained full-source worker (L050/L067–L068); L057 bounded artifact proof is complete. Local checks continue independently (L053–L056/L074).
3. Complete per-product changes, real receiving/account/billing/inventory and programmes while the art pass proceeds.
4. Prove exact-revision ANZ release (L046–L047), then activate and promote the authorised AU/NZ release (L069–L071).
5. Complete and approve global USD readiness before widening markets (L075–L078).

## Task queue

Completion needs the deliverables/criteria/evidence in JSON. `pending` is queued work, not a running agent. Historical prototype/research completion is preserved in [legacy-task-map.json](legacy-task-map.json); no old C/A key is silently promoted to production done.

| ID | Task | Priority | Source state | Execution | Depends on | Linear issue |
| --- | --- | --- | --- | --- | --- | --- |
| L001 | Reconcile current source and launch contract | P0 | completed | manual | — | [UNI-2834](<https://linear.app/unite-group/issue/UNI-2834/l001-reconcile-current-source-and-launch-contract>) |
| L002 | Recover complete Mini scene/source bundle | P0 | completed | manual | L001 | [UNI-2835](<https://linear.app/unite-group/issue/UNI-2835/l002-recover-complete-mini-scenesource-bundle>) |
| L003 | Complete first-section reference-led art | P1 | pending | agent | L002, L067 | [UNI-2836](<https://linear.app/unite-group/issue/UNI-2836/l003-complete-first-section-reference-led-art>) |
| L004 | Bake coherent scene lighting | P1 | pending | agent | L003, L067 | [UNI-2837](<https://linear.app/unite-group/issue/UNI-2837/l004-bake-coherent-scene-lighting>) |
| L005 | Verify reference views and continuous walking | P1 | pending | agent | L004, L067 | [UNI-2838](<https://linear.app/unite-group/issue/UNI-2838/l005-verify-reference-views-and-continuous-walking>) |
| L006 | Record owner first-section visual decision | P1 | pending | manual | L005 | [UNI-2839](<https://linear.app/unite-group/issue/UNI-2839/l006-record-owner-first-section-visual-decision>) |
| L007 | Promote complete accepted source/runtime coherently | P1 | pending | agent | L006, L067 | [UNI-2840](<https://linear.app/unite-group/issue/UNI-2840/l007-promote-complete-accepted-sourceruntime-coherently>) |
| L008 | Define all twelve zone programmes and Games/podcast routes | P1 | completed | manual | L001 | [UNI-2841](<https://linear.app/unite-group/issue/UNI-2841/l008-define-all-twelve-zone-programmes-and-gamespodcast-routes>) |
| L009 | Construct and integrate the twelve-zone Hall | P1 | pending | agent | L007, L008, L067 | [UNI-2842](<https://linear.app/unite-group/issue/UNI-2842/l009-construct-and-integrate-the-twelve-zone-hall>) |
| L010 | Measure full-Hall real-device usability/performance | P1 | pending | agent | L009, L016, L024, L032, L041, L067 | [UNI-2843](<https://linear.app/unite-group/issue/UNI-2843/l010-measure-full-hall-real-device-usabilityperformance>) |
| L011 | Register complete source licences and asset provenance | P1 | pending | agent | L002, L007, L067 | [UNI-2844](<https://linear.app/unite-group/issue/UNI-2844/l011-register-complete-source-licences-and-asset-provenance>) |
| L012 | Integrate professionally reviewed Games and practice room | P1 | pending | agent | L009, L016, L039, L067 | [UNI-2845](<https://linear.app/unite-group/issue/UNI-2845/l012-integrate-professionally-reviewed-games-and-practice-room>) |
| L013 | Select and verify production backend/account boundary | P0 | pending | agent | L001, L058, L059, L067 | [UNI-2846](<https://linear.app/unite-group/issue/UNI-2846/l013-select-and-verify-production-backendaccount-boundary>) |
| L014 | Build durable receiving and idempotent receipts | P1 | pending | agent | L013, L067 | [UNI-2847](<https://linear.app/unite-group/issue/UNI-2847/l014-build-durable-receiving-and-idempotent-receipts>) |
| L015 | Implement visitor identity, roles and operator access | P1 | pending | agent | L014, L067 | [UNI-2848](<https://linear.app/unite-group/issue/UNI-2848/l015-implement-visitor-identity-roles-and-operator-access>) |
| L016 | Persist passport, saved kits and member state | P1 | pending | agent | L015, L009, L020, L067 | [UNI-2849](<https://linear.app/unite-group/issue/UNI-2849/l016-persist-passport-saved-kits-and-member-state>) |
| L017 | Build operator processing/support console | P1 | pending | agent | L014, L015, L067 | [UNI-2850](<https://linear.app/unite-group/issue/UNI-2850/l017-build-operator-processingsupport-console>) |
| L018 | Implement deduplicated notifications and replies | P1 | pending | agent | L014, L015, L017, L067 | [UNI-2851](<https://linear.app/unite-group/issue/UNI-2851/l018-implement-deduplicated-notifications-and-replies>) |
| L019 | Approve privacy, consent and public terms | P1 | pending | manual | L001 | [UNI-2852](<https://linear.app/unite-group/issue/UNI-2852/l019-approve-privacy-consent-and-public-terms>) |
| L020 | Harden current read-only catalogue and freshness | P1 | completed | agent | L001 | [UNI-2853](<https://linear.app/unite-group/issue/UNI-2853/l020-harden-current-read-only-catalogue-and-freshness>) |
| L021 | Finalise booth/podcaster package terms and ANZ tax | P0 | pending | manual | L001 | [UNI-2854](<https://linear.app/unite-group/issue/UNI-2854/l021-finalise-boothpodcaster-package-terms-and-anz-tax>) |
| L022 | Register booth and sponsorship inventory | P1 | pending | agent | L008, L021, L067 | [UNI-2855](<https://linear.app/unite-group/issue/UNI-2855/l022-register-booth-and-sponsorship-inventory>) |
| L023 | Build transactional checkout holds and instant allocation | P1 | pending | agent | L014, L015, L022, L067 | [UNI-2856](<https://linear.app/unite-group/issue/UNI-2856/l023-build-transactional-checkout-holds-and-instant-allocation>) |
| L024 | Verify AUD merchant/payee and implement recurring ANZ checkout | P0 | pending | agent | L021, L023, L072, L073, L067 | [UNI-2857](<https://linear.app/unite-group/issue/UNI-2857/l024-verify-aud-merchantpayee-and-implement-recurring-anz-checkout>) |
| L025 | Confirm paid bookings from trusted events | P1 | pending | agent | L024, L067 | [UNI-2858](<https://linear.app/unite-group/issue/UNI-2858/l025-confirm-paid-bookings-from-trusted-events>) |
| L026 | Handle renewals, dunning, cancellation, refund and disputes | P1 | pending | agent | L025, L041, L034, L067 | [UNI-2859](<https://linear.app/unite-group/issue/UNI-2859/l026-handle-renewals-dunning-cancellation-refund-and-disputes>) |
| L027 | Build instant booth booking visitor journey | P1 | pending | agent | L015, L023, L025, L019, L067 | [UNI-2860](<https://linear.app/unite-group/issue/UNI-2860/l027-build-instant-booth-booking-visitor-journey>) |
| L028 | Promote module library and validated booth editing | P1 | pending | agent | L002, L009, L022, L067 | [UNI-2861](<https://linear.app/unite-group/issue/UNI-2861/l028-promote-module-library-and-validated-booth-editing>) |
| L029 | Persist allocated-owner layouts and approvals | P1 | pending | agent | L015, L025, L028, L017, L067 | [UNI-2862](<https://linear.app/unite-group/issue/UNI-2862/l029-persist-allocated-owner-layouts-and-approvals>) |
| L030 | Deliver sponsor inventory/rights/reporting workflow | P1 | pending | agent | L017, L022, L029, L044, L067 | [UNI-2863](<https://linear.app/unite-group/issue/UNI-2863/l030-deliver-sponsor-inventoryrightsreporting-workflow>) |
| L031 | Build consented supplier/member enquiry and reply loop | P1 | pending | agent | L014, L015, L017, L018, L020, L067 | [UNI-2864](<https://linear.app/unite-group/issue/UNI-2864/l031-build-consented-suppliermember-enquiry-and-reply-loop>) |
| L032 | Build podcast contributor signup and editorial review | P1 | pending | agent | L014, L015, L017, L019, L021, L067 | [UNI-2865](<https://linear.app/unite-group/issue/UNI-2865/l032-build-podcast-contributor-signup-and-editorial-review>) |
| L033 | Record podcast/guest/media rights | P1 | pending | manual | L032 | [UNI-2866](<https://linear.app/unite-group/issue/UNI-2866/l033-record-podcastguestmedia-rights>) |
| L034 | Implement podcaster monthly subscriptions/entitlements | P1 | pending | agent | L024, L032, L033, L067 | [UNI-2867](<https://linear.app/unite-group/issue/UNI-2867/l034-implement-podcaster-monthly-subscriptionsentitlements>) |
| L035 | Build actual programme calendar and capacity | P1 | pending | agent | L008, L032, L033, L067 | [UNI-2868](<https://linear.app/unite-group/issue/UNI-2868/l035-build-actual-programme-calendar-and-capacity>) |
| L036 | Publish approved podcast/replay/transcript library | P1 | pending | agent | L009, L034, L035, L037, L067 | [UNI-2869](<https://linear.app/unite-group/issue/UNI-2869/l036-publish-approved-podcastreplaytranscript-library>) |
| L037 | Register approved local media production and assets | P1 | pending | agent | L007, L011, L039, L067 | [UNI-2870](<https://linear.app/unite-group/issue/UNI-2870/l037-register-approved-local-media-production-and-assets>) |
| L038 | Repair independently bounded paid rendering before unattended use | P1 | blocked | manual | L002 | [UNI-2871](<https://linear.app/unite-group/issue/UNI-2871/l038-repair-independently-bounded-paid-rendering-before-unattended-use>) |
| L039 | Review learning, Games and member content claims | P1 | pending | manual | L008 | [UNI-2872](<https://linear.app/unite-group/issue/UNI-2872/l039-review-learning-games-and-member-content-claims>) |
| L040 | Define and approve optional VIP tier | P0 | in_progress | manual | L001 | [UNI-2873](<https://linear.app/unite-group/issue/UNI-2873/l040-define-and-approve-optional-vip-tier>) |
| L041 | Implement VIP subscription and free-access boundary | P1 | pending | agent | L015, L024, L040, L067 | [UNI-2874](<https://linear.app/unite-group/issue/UNI-2874/l041-implement-vip-subscription-and-free-access-boundary>) |
| L042 | Correct production routing/build and API deployment parity | P1 | pending | agent | L013, L009, L014, L067 | [UNI-2875](<https://linear.app/unite-group/issue/UNI-2875/l042-correct-production-routingbuild-and-api-deployment-parity>) |
| L043 | Verify backup/restore, monitoring and support recovery | P1 | pending | agent | L017, L018, L042, L067 | [UNI-2876](<https://linear.app/unite-group/issue/UNI-2876/l043-verify-backuprestore-monitoring-and-support-recovery>) |
| L044 | Implement consented useful-action and attribution reporting | P1 | pending | agent | L015, L027, L031, L036, L041, L067 | [UNI-2877](<https://linear.app/unite-group/issue/UNI-2877/l044-implement-consented-useful-action-and-attribution-reporting>) |
| L045 | Prepare verified reveal/landing/campaign materials | P1 | pending | agent | L005, L019, L021, L044, L067 | [UNI-2878](<https://linear.app/unite-group/issue/UNI-2878/l045-prepare-verified-reveallandingcampaign-materials>) |
| L046 | Prove complete Australia/New Zealand launch readiness | P0 | pending | manual | L010, L011, L012, L019, L026, L027, L029, L030, L031, L036, L041, L042, L043, L044, L045, L065, L066, L054, L055, L056, L074, L068 | [UNI-2879](<https://linear.app/unite-group/issue/UNI-2879/l046-prove-complete-australianew-zealand-launch-readiness>) |
| L047 | Review and authorise concrete live release | P1 | pending | manual | L046 | [UNI-2880](<https://linear.app/unite-group/issue/UNI-2880/l047-review-and-authorise-concrete-live-release>) |
| L048 | Rebuild coherent build/launch documents and legacy map | P1 | completed | manual | L001 | [UNI-2881](<https://linear.app/unite-group/issue/UNI-2881/l048-rebuild-coherent-buildlaunch-documents-and-legacy-map>) |
| L049 | Exercise durable task runner and independent checks | P1 | completed | manual | L048 | [UNI-2882](<https://linear.app/unite-group/issue/UNI-2882/l049-exercise-durable-task-runner-and-independent-checks>) |
| L050 | Select and supervise an always-on authorised worker host | P0 | pending | manual | L049 | [UNI-2883](<https://linear.app/unite-group/issue/UNI-2883/l050-select-and-supervise-an-always-on-authorised-worker-host>) |
| L051 | Verify real coding-worker connection on the selected host | P0 | completed | manual | L001 | [UNI-2884](<https://linear.app/unite-group/issue/UNI-2884/l051-verify-real-coding-worker-connection-on-the-selected-host>) |
| L052 | Restore external Linear mirror with read-back | P1 | completed | manual | L048 | [UNI-2885](<https://linear.app/unite-group/issue/UNI-2885/l052-restore-external-linear-mirror-with-read-back>) |
| L053 | Validate authoritative task graph | P1 | pending | automatic | L048 | [UNI-2886](<https://linear.app/unite-group/issue/UNI-2886/l053-validate-authoritative-task-graph>) |
| L054 | Syntax-check current runtime and runner | P1 | pending | automatic | L053 | [UNI-2887](<https://linear.app/unite-group/issue/UNI-2887/l054-syntax-check-current-runtime-and-runner>) |
| L055 | Verify catalogue/advice/commercial contracts | P1 | pending | automatic | L053 | [UNI-2888](<https://linear.app/unite-group/issue/UNI-2888/l055-verify-catalogueadvicecommercial-contracts>) |
| L056 | Verify runner failure/recovery contracts | P1 | pending | automatic | L053 | [UNI-2889](<https://linear.app/unite-group/issue/UNI-2889/l056-verify-runner-failurerecovery-contracts>) |
| L057 | Prove one bounded coding task with independent review | P1 | completed | manual | L049, L051 | [UNI-2890](<https://linear.app/unite-group/issue/UNI-2890/l057-prove-one-bounded-coding-task-with-independent-review>) |
| L058 | Map all owned-product canonical repositories and gaps | P1 | completed | manual | L001 | [UNI-2891](<https://linear.app/unite-group/issue/UNI-2891/l058-map-all-owned-product-canonical-repositories-and-gaps>) |
| L059 | Design cross-product identity, data and ownership contracts | P1 | completed | agent | L058 | [UNI-2892](<https://linear.app/unite-group/issue/UNI-2892/l059-design-cross-product-identity-data-and-ownership-contracts>) |
| L060 | Complete NRPG production receiving and Expo journeys | P1 | pending | agent | L059, L014, L019, L067 | [UNI-2893](<https://linear.app/unite-group/issue/UNI-2893/l060-complete-nrpg-production-receiving-and-expo-journeys>) |
| L061 | Complete CARSI learning, contact and entitlement journeys | P1 | pending | agent | L059, L019, L039, L067 | [UNI-2894](<https://linear.app/unite-group/issue/UNI-2894/l061-complete-carsi-learning-contact-and-entitlement-journeys>) |
| L062 | Complete RestoreAssist authorised integration/onboarding | P1 | pending | agent | L059, L019, L067 | [UNI-2895](<https://linear.app/unite-group/issue/UNI-2895/l062-complete-restoreassist-authorised-integrationonboarding>) |
| L063 | Complete CCW catalogue/ERP enquiry and order attribution | P1 | pending | agent | L059, L020, L031, L067 | [UNI-2896](<https://linear.app/unite-group/issue/UNI-2896/l063-complete-ccw-catalogueerp-enquiry-and-order-attribution>) |
| L064 | Complete Unite-Group and remaining confirmed owned-product work | P1 | pending | agent | L059, L013, L072, L067 | [UNI-2897](<https://linear.app/unite-group/issue/UNI-2897/l064-complete-unite-group-and-remaining-confirmed-owned-product-work>) |
| L065 | Verify cross-product end-to-end journeys | P1 | pending | agent | L060, L061, L062, L063, L064, L027, L031, L036, L041, L067 | [UNI-2898](<https://linear.app/unite-group/issue/UNI-2898/l065-verify-cross-product-end-to-end-journeys>) |
| L066 | Prepare per-product build/review/release pipelines | P1 | pending | manual | L058, L059 | [UNI-2899](<https://linear.app/unite-group/issue/UNI-2899/l066-prepare-per-product-buildreviewrelease-pipelines>) |
| L067 | Extend worker to verified multi-repository feature builds | P1 | pending | manual | L051, L057, L066 | [UNI-2900](<https://linear.app/unite-group/issue/UNI-2900/l067-extend-worker-to-verified-multi-repository-feature-builds>) |
| L068 | Activate and prove supervised continuation service | P0 | pending | manual | L049, L050, L051, L057, L067 | [UNI-2901](<https://linear.app/unite-group/issue/UNI-2901/l068-activate-and-prove-supervised-continuation-service>) |
| L069 | Release accepted products and AUD billing for AU/NZ | P1 | pending | manual | L047, L072 | [UNI-2902](<https://linear.app/unite-group/issue/UNI-2902/l069-release-accepted-products-and-aud-billing-for-aunz>) |
| L070 | Publish and distribute approved Australia/New Zealand campaign | P1 | pending | manual | L069 | [UNI-2903](<https://linear.app/unite-group/issue/UNI-2903/l070-publish-and-distribute-approved-australianew-zealand-campaign>) |
| L071 | Measure useful return, replies and commercial fulfilment | P1 | pending | agent | L070, L044, L043, L067 | [UNI-2904](<https://linear.app/unite-group/issue/UNI-2904/l071-measure-useful-return-replies-and-commercial-fulfilment>) |
| L072 | Verify selected AUD merchant/payee and AU/NZ settlement | P0 | pending | manual | L001, L058 | [UNI-2905](<https://linear.app/unite-group/issue/UNI-2905/l072-verify-selected-aud-merchantpayee-and-aunz-settlement>) |
| L073 | Verify established AU/NZ tax policy and current invoices | P0 | pending | manual | L001, L072 | [UNI-2906](<https://linear.app/unite-group/issue/UNI-2906/l073-verify-established-aunz-tax-policy-and-current-invoices>) |
| L074 | Verify revenue contracts and currency/entitlement consistency | P1 | pending | automatic | L053 | [UNI-2907](<https://linear.app/unite-group/issue/UNI-2907/l074-verify-revenue-contracts-and-currencyentitlement-consistency>) |
| L075 | Prepare and verify global USD billing and Chase settlement | P2 | pending | manual | L024, L072 | [UNI-2908](<https://linear.app/unite-group/issue/UNI-2908/l075-prepare-and-verify-global-usd-billing-and-chase-settlement>) |
| L076 | Prove international paid-market readiness | P2 | pending | manual | L069, L075, L026, L043, L044, L065 | [UNI-2909](<https://linear.app/unite-group/issue/UNI-2909/l076-prove-international-paid-market-readiness>) |
| L077 | Review concrete international release | P2 | pending | manual | L076 | [UNI-2910](<https://linear.app/unite-group/issue/UNI-2910/l077-review-concrete-international-release>) |
| L078 | Activate and promote international USD markets | P2 | pending | manual | L077 | [UNI-2911](<https://linear.app/unite-group/issue/UNI-2911/l078-activate-and-promote-international-usd-markets>) |
| L079 | Review Open Edits source/transcript for Expo production | P1 | completed | manual | — | [UNI-2912](<https://linear.app/unite-group/issue/UNI-2912/l079-review-open-edits-sourcetranscript-for-expo-production>) |
| L080 | Integrate trusted local-edit handoff and actual still-preview pilot | P1 | completed | manual | L079, L002 | [UNI-2913](<https://linear.app/unite-group/issue/UNI-2913/l080-integrate-trusted-local-edit-handoff-and-actual-still-preview>) |
| L081 | Verify consenting podcast video and subtitle production profile | P1 | pending | manual | L080, L033 | [UNI-2914](<https://linear.app/unite-group/issue/UNI-2914/l081-verify-consenting-podcast-video-and-subtitle-production-profile>) |

## History and external mirror

Thirty historical C/A keys are preserved and mapped; preceding documents/exports are under [docs/history/2026-10-04-pre-launch-rebuild](docs/history/2026-10-04-pre-launch-rebuild/). Latest recorded Linear receipt status: published-verified. [Selected Linear project](<https://linear.app/unite-group/project/coastal-expo-and-owned-products-launch-1a4aa7b597d5>). Current source, dependency and document agreement is validated in [linear-import.json](linear-import.json), using [the publication receipt](docs/launch/linear-publication.json). The local queue remains authoritative and available during connector outages.
