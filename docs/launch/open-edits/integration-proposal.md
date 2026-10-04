# Concrete local-edit adapter and reversible pilot

Status: proposed implementation, not executed. 4 October 2026. Upstream reference commit `7fbd74651ea945711792b207e8a9f0a167f78132`; use MIT attribution for any selected code. Adopt original Coastal branding/pacing, not the author's compulsory meme/Claude/celebrity styling. No global skill install or third-party fetch/provider path is required.

## First adapter scope

Wrap the existing `planMediaJob` FFmpeg `assemble` contract. Accept an immutable local edit manifest with:

- Job ID and exact existing inner media plan/hash; scene/export and actual browser-source hashes, runtime revision and review status.
- Source video/audio/image references under approved local roots, bounded sizes/duration and exact hashes; read-only originals with independent editable per-job attempt copy.
- Explicit output profile (`landscape-1080p` or `vertical-1080p`, 30fps, H264/yuv420p/AAC MP4 with faststart), duration and validated shot intervals/layout. Do not upscaling-claim a 1000px browser recording is native 1080p detail.
- Separate bounded caption/transcript/rights sidecars, schema/hash/approved-source references. Existing inner planner reference formats remain unchanged. Captions are data; no Python expressions, command strings, arbitrary imports, network URLs or credentials.
- Fixed selected renderer/template hash, policy version, requested local CPU/thread/process/storage/time limits, network disabled, external spending zero and explicit human/editorial/visual review before registration/publication.

Use a fixed trusted FFmpeg command builder for pilot one. A later reviewed Python compositor may borrow `Shot`/`Layer`/render concepts; it runs only pinned code with locally approved assets. Do not use template `exec()` on agent/user-supplied scripts or invoke `install.sh`, upstream parallel helper, fetchers, automatic yt-dlp update, DB favorites or avatar submission.

## Proposed tracked changes after this review

| Path | Concrete change | Meaningful verification |
| --- | --- | --- |
| `tools/coastal/local-edit-contract.mjs` (new) | Validate manifest; call existing `planMediaJob` with `provider:ffmpeg/kind:assemble`; validate local path/hash/profiles, timings/sidecars/rights separately. Return a planned job only, with no publication/payment/provider authority. | Reject traversal/symlink escape, remote/secret/command fields, unknown profile, non-finite/overlapping/out-of-range intervals, mismatched source/workflow hash and invented approval. Scene/source revision changes job identity. |
| `tools/coastal/local-edit-worker.mjs` (new) | Fixed command arrays, isolated attempt directory, limited environment, per-job lock/state/lease, owned child timeout/STOP, receipt/output hashing, stderr redaction and atomic success promotion. Preserve existing inputs. | One restart/retry job produces one complete artifact; forced timeout/STOP kills only owned child; duplicate launch/partial output cannot pass; rejected input starts no subprocess. |
| `tools/coastal/caption-sidecars.mjs` (new) | Validate reviewed `[word,start,end]` or approved caption groups; produce UTF8 plain transcript, SRT and WebVTT with legal ordering/time bounds and stable hashes. | Malformed/negative/overlapping/out-of-range timestamps reject; known terminology fixture round-trips correctly; missing words remain visible rather than fabricated; markup is handled as text. |
| `tools/coastal/local-edit.test.mjs` (new) | Contract/process/sidecar meaningful failures plus a tiny actual FFmpeg integration fixture in work. | Probe codec/profile/duration/audio, hash original before/after, validate output/caption artifact set, force duplicate/failure/stop. Avoid tests that merely repeat implementation. |
| Existing `media-job-plan.mjs` / media registry | Retain current planning interface; integrate approved output by manifest only after renderer checks and human review. Add rights/pinned-code attribution if borrowed implementation ships. | Planner still rejects executable/provider/secret fields; approved-media registration rejects unreviewed/missing provenance/output/rights. No edit job in visitor rendering. |
| Actual host runner/job adapter, once selected | Allowlist the new job handler and scoped work paths; keep cost/restart/verification and source binding. | Real-host process/restart/lease/independent verifier receipt; no claim of persistent execution from a plan or chat. |

These paths are proposals; none has been added to tracked source by this review. There is no existing `tools/media` directory. If the first pilot succeeds, implement a bounded reversible checkpoint on a feature branch/worktree and retain source, licences, templates, tests, receipt and rollback reference.

## Pilot one: actual Hall browser footage, no new model/provider

`pilot-manifest.json` pins an existing cloud browser capture from `work/fitout-review/`, the current canonical GLB hash and all file identities. The source is VP8, 1000×680, 25fps, approximately 238.84 seconds, with no audio stream observed. Select a **10-second** excerpt and create landscape/vertical aspect-preserving previews with an original “Build preview” label; inspect the chosen segment before execution. No speech transcription or narration is invented for silent footage.

1. Preserve/verify source hash; copy the selected source into a unique read-only source folder under work and record existing scene/runtime provenance. Distinguish original and derivative.
2. Inspect representative frames and chosen start/end to avoid startup/loading/errors. Use only actual Hall content; keep preview/owner-acceptance status visible. Stop if rights or scene identity is wrong.
3. Render a ten-second original card/footage composition locally with trusted existing FFmpeg, no remote calls, no font download and no upstream Python execution. Initial caps proposed for measurement: one job, two FFmpeg threads, two minutes maximum wall time, 256MiB source-file admission and 512MiB total job artifact ceiling. These are conservative pilot controls, not measured production capacity; enforce at the worker boundary before use.
4. Keep native framing inside the delivery canvas. The 1000×680 source may be scaled/padded; the 1920×1080 delivery file is a format target, not proof of new source detail. No claims about final realism, bookings, subscribers, demand or public release are added.
5. Probe expected codec, dimensions, frame rate, duration and stream set; inspect start/middle/end plus full playback. Record frame/output hashes and original before/after. Produce metadata, edit manifest and any on-screen-copy timing sidecar; caption export requires genuine reviewed speech/terms in a later speech fixture.
6. Independent technical check plus owner/editor visual/content approval governs acceptance. Keep draft assets under work; do not register/publish as approved Expo media until accepted. Removing the work-only attempt withdraws the pilot without changing canonical runtime/media.

`pilot-media-plan.json` has been generated by our existing trusted planner and is **planned-not-executed**, not a working renderer. No new software install, paid generation, GPU/cloud submission or remote asset download is needed for this pilot design. Confirm actual chosen host/file limits and renderer implementation before executing it.

## Pilot two after accepted source footage exists

Use a 20–30-second consenting podcast/expert source with known transcript to test real audio, caption correction, SRT/VTT, face crop and word-anchor graphics. Prefer existing Mini FFmpeg/whisper-cli when validated; adapt its output to the same word-data schema instead of installing Python Whisper/Torch just to match upstream. Pin model/license/version and measured runtime/memory if transcription is needed. Cropping/encoding never grants voice-clone, clip or advertising rights.

Only after the local pipeline is proven consider reviewed Open Edits Python primitives, selected font notices and owned-logo animation. Giphy/HeyGen/Apify/news/portrait retrieval stays optional and disabled until an actual need, rights and approved account/cost contract exist. The first adapter needs no new subscription and keeps all paid fallback false.
# Implementation checkpoint

The work-only trusted adapter and actual local pilot now exist in `implementation/`. See `implementation/README.md`, `implementation/latest.json` and `implementation/verification/summary.json`. The final 12-second silent H.264 still-preview montage uses hash-bound recovered browser captures, keeps editable JSON/SRT/VTT captions and full original notices separate, and visibly labels its private candidate status. Twenty input/handoff/rights and shared output-validation tests pass, including final-review regressions for finite duration, conventional secret filenames, FIFO/regular-file guards and caption precision. This is not a full subprocess fault suite. No upstream Open Edits code, dependency installer, agent, provider, model or network helper ran. This supersedes the earlier planned-only pilot as execution evidence; public asset approval and tracked integration remain separate root-review actions.
