# Public booth local logo preview

Status: DRAFT for independent engineering bench. No product implementation until engineering gate PASS.

## 1. Task and authority

Continue the authorised CleanExpo247/Trade Hall build by adding a browser-only local logo preview to the existing public booth builder. This is a usable local image-selection preview, not AI image generation. Current user continuation `Ok, if its helping with the required tasks, lets continue` continues the earlier explicit request: `Find and verify the existing repository before changing anything. Read AGENTS.md, the latest intent.md and session handoffs. Check Linear DR-953 and DR-952 for existing delivery evidence. ... Continue authorised implementation, run the required tests, and verify the experience in a browser. Preserve existing work. Follow the project's SPM/build harness and release authority.`

## 2. Project context

Original dirty checkout remains unchanged. Independently verified startup recovery is preserved as local commit cdc468d18c7a0b8fb8d5cdff09c64e6432e2b32f. This slice uses isolated worktree CleanExpo247-local-logo-preview-20261002 and branch fix/trade-hall-local-logo-preview-20261002 from that commit. Source index SHA256C6844C207DEEE6EE20C1AD8350908B72F4B4E28E5F481DE53F7F49C570062496.

## 3. Confirmed problem

Existing b-files is hidden when LIVE.assets is unavailable. Public visits have no viewer-provided service. cleanBooth accepts only stored 32-hex logo IDs and applyBooth loads /_blob/ID; no public local-file logo rendering path exists. The deployed source makes no image-generation provider request. A local selection preview addresses the reachable part of the requested image experience without inventing a backend.

## 4. Desired outcome

A public visitor can choose a supported logo, see a decoded thumbnail, preview the same image visibly painted on the selected booth, replace/remove it and switch pods without mixing images. The UI clearly explains that nothing uploads or saves and reloading resets the preview.

## 5. Scope and budget

Only index.html and a dedicated tools/test_local_logo.cjs product/test change; docs/evidence owned by the same bounded integration worker. No paid APIs, AI image-generation backend, server/backend work, storage, NFT/wallet, redesign, deployments, remote creation or harness edits. Paid-call cap A$0 from current factory intent. Existing viewer upload, database and stored-ID validation remain unchanged.

## 6. Reuse existing capability

Reuse existing form, b-slot selection, Preview in the hall action and paintBooth texture path. paintBooth draws b.logoImg into b.wall._x canvas at (42,32), enabling actual image texture pixel proof. Use a separate public local-logo input; do not repurpose the existing viewer b-logo upload input or serialize local files into booth store data.

## 7. Specialist board

Independent engineering, failure, observability, testing, frontend and release lenses will review this draft. Startup engineering gate and independent replay evidence are preserved at base. New features receive new review and tests; earlier passes do not prove this slice.

## 8. Judge-style challenge

Reduce scope: a production generation/upload service lacks provider, auth, persistence and spend evidence, so it is excluded. A local logo preview is reversible and testable within A$0. Spec remains draft and below build approval until independent mandatory criteria and engineering gate resolve. Main failure classes to challenge: decoded-image memory, stale async callbacks, per-slot leakage, stored-logo interference, resource leaks, false save/upload wording and assertions that inspect only the thumbnail.

## 9. Data and interface contract

Maintain ephemeral per-slot local preview state in browser memory only. Capture the slot and selection version before decode. Local preview state is separate from BOOTHS stored logo IDs. Do not change cleanBooth's 32-hex stored-ID rule, applyBooth's existing editor/store contract or LIVE asset-upload path. Limit the new UI to the public no-database/no-asset-service preview. It must not override the viewer editor upload UI. If asynchronous viewer services become available after local selection or during decoding, invalidate all pending public selections, release public local resources, hide local controls and restore normal packaged/stored logos before continuing the existing editor/store path. Late public callbacks must not repaint over that transition. Preserve existing canEdit/canWrite decisions and stored-ID/upload behavior. Test a delayed fake viewer-service transition while a real-image decode is held.

## 10. UX and startup invariants

Provide a labelled separate public file input accepting PNG/JPEG/WebP, a decoded thumbnail, remove/reset action and accessible status/error text. Show explicit text: local preview only, nothing uploads or saves, reload resets. Existing Save remains disabled/hidden without database. Preview paints the local logo on the selected booth using the existing action. Replacing/removing must update the thumbnail and next Preview consistently. Switching slots restores that slot's completed local selection and never borrows another slot's image. New choose/remove controls start disabled in HTML and remain disabled throughout pending/unavailable startup. Bind their handlers before enabling them at ready. No enabled unbound file input may remain after renderer failure. Preview is already startup-guarded. Native startup recovery links remain usable. The dedicated local-logo test must assert the new controls are disabled when pending/unavailable while the existing startup regression test remains unchanged. Preserve keyboard access and focus when preview controls update.

## 11. Image validation and memory budget

Accept only a user-selected File with MIME image/png, image/jpeg or image/webp. Validate actual file bytes/signature against declared MIME: PNG signature, JPEG SOI or RIFF/WEBP marker as applicable. Require successful browser decode as well. Reject renamed SVG, MIME/signature mismatches and all other types regardless of filename. Reject source size above 2*1024*1024 bytes. Before invoking any native image decoder, parse bounded PNG/JPEG/WebP metadata from the selected bytes and enforce width/height at most4096 and total width*height at most8,000,000. Reject missing, malformed, contradictory or unsupported dimension metadata conservatively. Metadata parsing may inspect only the bounded source file and must never decompress pixel data. Support static PNG with one first IHDR and reject APNG animation chunks; support 8-bit JPEG SOF0/SOF2 with nonzero frame dimensions and reject deferred-height DNL/other frame modes; support static WebP VP8, VP8L and VP8X with contained frame dimensions consistent with canvas dimensions. Reject animation/multiple-frame forms rather than decoding them speculatively. Parse unsigned dimension fields and bounded segment/chunk sizes from primary format specifications. Reject out-of-bounds/truncated traversal and unexpected duplicate or contradictory frame metadata. Traversal is capped at the 2MiB accepted source length. Report these supported variants rather than claiming every PNG/JPEG/WebP variant. Require positive finite dimensions. Only after metadata acceptance invoke browser-native decode; reject corrupt/undecodable data and revalidate actual decoded dimensions against the same limits and accepted metadata. No arbitrary URL input, dependency or remote image service. Validation errors retain the previous valid local preview and announce the error; invalid selection cannot replace the booth texture.

## 12. Concurrency and resource lifecycle

Permit at most one active native decode and one pending latest selection across all slots. Replacing the pending selection releases its resources. An active stale decode must complete and be disposed before the pending selection starts decoding. Rapid selection must never increase active decoder count above one. Latest selection wins within a slot. Switching slots invalidates an in-flight selection so late callbacks cannot alter either current form or booth. Removal/reset invalidates in-flight selection. A callback must check captured slot/version before any thumbnail/texture/state update. Revoke every created object URL on success, decode failure, stale completion, replacement, removal/reset and page teardown as appropriate, without double-disposal. Release replaced local decoded-image references and remove handlers. Stale-result suppression and URL revocation are not decoder cancellation; never claim they prevent an already-started decode allocation. Predecode metadata admission supplies the allocation bound, while callbacks still require stale guards. Preserve the underlying packaged/stored logo so removal restores the normal booth appearance. Do not dispose shared normal booth textures or other slots' images.

## 13. Failure and observability

Display concise accessible error text for unsupported type, oversized source, decoded-dimension/pixel limit and corrupt decode. Do not claim upload/save success. Local decoding must not cause uncaught errors or unhandled rejections. No external telemetry, network upload, new storage writes, credentials or user-data logs. Existing hall import/media requests remain permitted; the file operation itself introduces no network request.

## 14. Verification and genuine image oracle

Use a dedicated browser test with real PNG/JPEG/WebP fixtures that decode successfully. Assert thumbnail natural dimensions and compare known sentinel pixels in the selected booth's existing painted texture canvas after Preview. Verify that this canvas is the image of the selected wall material's actual texture map, that its texture update/version advances after Preview, replace and remove, and that a subsequent rendered frame shows the expected logo output on the selected booth. A thumbnail, status text or detached canvas-only assertion is insufficient. A mutation that suppresses texture refresh must fail the same oracle. Prove replace/remove/reset/reload behavior, per-slot image isolation and delayed decode switching/latest-selection races. Inject controllable browser-native image decoding delay while preserving real image data. Test unsupported MIME/SVG, renamed SVG with allowed MIME, MIME/signature mismatches, malformed/corrupt allowed-format bytes, source-size limit and decoded-dimension/pixel limits. For over-limit compressed images or malformed dimension metadata, instrument browser-native decode and prove it was never invoked. During rapid selection and delayed active decode, assert active decoder count at most one and at most one pending latest selection; prove pending work starts only after active stale work completes and releases resources. Assert previous valid image retained on errors and all created object URLs accounted for on completion/clear/teardown. Test delayed viewer-service arrival invalidating local state and decode callbacks without changing editor permissions or normal stored logos.

## 15. Acceptance and regression evidence

Same unchanged dedicated test fails on the preserved base because public local-logo preview is absent, then passes on candidate. Capture baseline/candidate source and test hashes, test exit codes, actual local /trade-hall/ target and a booth logo screenshot. Instrument requests and prove file selection/preview sends no chosen file bytes and introduces no upload requests; existing hall import/media traffic remains allowed. Assert zero localStorage/sessionStorage/indexedDB writes caused by the new feature. Preserve disabled no-database Save and existing viewer stored-ID/upload behavior with a bounded fake viewer-service contract check. Final candidate passes unchanged startup test, C1/C5/CALC/SMOKE/BOOTHS and deploy.sh --check. No package.json/type-check command exists; disclose that limitation. No product-wide Done claim follows.

## 16. Goal command

Pending independent bench and engineering gate; no implementation command is emitted from this draft.

## 17. Build sequence and ownership

One integration worker owns index.html, tools/test_local_logo.cjs and slice docs/evidence in the isolated worktree. Requested/effective depth1, safe serial execution: one coherent local deliverable, no concurrent product writer; independent verifier owns no edits. Freeze reviewed spec, integrate independent engineering.md and require engineering_gate.py exit0. Write meaningful failing unchanged-base test, then implement narrow local preview, run final candidate gates and independent replay. Strict Unlazy signed receipt runtime remains unavailable; report partial local delivery rather than terminal passed/promotion. No deployment without project release authority. Local feature withdrawal reverts only its named owned implementation commit and reloads, preserving the reviewed startup base and original dirty work. Remove/reset and document reload restore underlying normal logos. Before any deployment, reconsider release rollback against the actual target environment.

## 18. Handoff seed

Re-read global AGENTS.md, docs/factory/intent.md and docs/startup-recovery/handoff.md before resuming. A$0 cap still applies. Original CleanExpo247-site HEAD eb12bb17a1280fae44985e8d68974d471dc283e8 and original index SHA2567BE9AD9804A844C75D08EA85F62337F89A37AEE5A28836CB6E04AEEAA288C41B remain unchanged. Startup-only local commit cdc468d18c7a0b8fb8d5cdff09c64e6432e2b32f contains named owned files, not generated probe copies/screenshots. Existing untracked startup evidence preserved in that worktree.

## 19. Recommendation

Prepare the browser-only local logo preview through independent engineering review. Keep generation, production upload/persistence, NFTs and release outside this bounded slice. Next safe action: cold bench review this exact draft.
