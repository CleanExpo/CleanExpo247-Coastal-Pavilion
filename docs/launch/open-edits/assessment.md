# Open Edits source assessment for Coastal Pavilion

4 October 2026, Australia/Brisbane. Reviewed `https://github.com/kevinbadi/open-edits.git` at commit **`7fbd74651ea945711792b207e8a9f0a167f78132`** (2 October 2026). The README calls the project “OPEN VIDEO EDIT” and its install example uses the earlier `open-video-edit` repository name; the requested `open-edits` checkout is pinned here. The upstream review is static; a separately authored trusted local adapter and actual pilot have since passed independent review. No upstream installation or Python execution occurred.

**Recommendation:** use selected local editing code/patterns as an optional post-production layer around our existing owned footage and media planning contract. Start with an owned Hall browser recording and calm original Coastal graphics; then evaluate reviewed podcaster footage and captions. Keep the existing Blender/Three.js scene, actual walking proof, durable task runner and production receiving/billing work moving. This repository does not build the Hall, operate a persistent agent or replace those systems.

## What is actually provided

The repository has six skill playbooks plus scripts/templates/examples, rather than a packaged video-editing application or service. `requirements.txt` is Python dependencies: Pillow, OpenCV, NumPy, openai-whisper and yt-dlp. No root `package.json`, UI timeline, backend API, plugin service or production job queue was found. The optional screenshot helper uses Playwright separately.

| Capability | Concrete source | Assessment for our work |
| --- | --- | --- |
| User-footage vertical talking head | `skills/split-animated-talking-head/scripts/prep_talking_head.py` uses FFmpeg, OpenCV Haar face detection, cover crop and optional Whisper | Suitable for real consenting podcast/expert clips after crop/word review. Native source preserved as a copy or transcode; original input must remain separately hash-preserved. Default 1056×960 band at 30fps in 1080×1920 output is the author's preferred layout, not a universal requirement for our brand. |
| Landscape talking head | `skills/longform-animated-talking-head/templates/longform_engine.py`, `render_template.py`, prep/setup/render scripts | Real split/PiP/full-head compositions, timed graphics and captions; suitable reference for longer approved interviews/demos. Product-specific choreography, assets and words still need authoring. |
| Avatar short | `skills/split-animated-short/SKILL.md` refers to HeyGen/API workflow; templates share split composition | Optional paid/external generation, not needed for initial pilot. Do not upload voice/face/media or submit generation without verified rights, entitlements and approved cap. |
| Faceless walkthrough/explainer | `skills/fireship-style-edit/templates/fireship_engine.py` has `Shot`, `Layer`, `video_bg`, `render`, `mux`; vertical wrapper under `fireship-style-short` | Best candidate for actual Hall/browser or booth product footage with approved overlays. Supports 1920×1080 or 1080×1920, 30fps, frame sequences and H.264/AAC MP4. Adapt to original Coastal visual language and readable pace; no copied show identity or news montage needed. |
| Word-timed captions/marks/counters | Prep writes `audio/words.json` as `[word,start,end]`; `hyper_edits.py`, `media_marks.py`, `claude_marks.py`, `apple_counter.py` provide callable animation helpers | Reusable timed-graphics approach; make owned-brand cards rather than adopting Claude marks or celebrity portraits. A number counter is not proof a financial/performance claim is true. |
| Style analysis and scaffolding | `skills/reverse-engineer/scripts/study.py`, `scaffold_skill.py` | Measures cuts, event density, motion, face layout, palette, loudness, words; contact sheets and an initial skill with TODOs. Useful for studying our own/reference pacing. It does not train model weights, automatically understand every editorial choice or confer rights to source footage. |

The supplied example render scripts omit their original source/asset directories, as the README states. The talking-head compositor reads and executes the top of a missing `render2.py`; it is an example requiring adaptation, not an immediately runnable universal renderer. The vertical faceless starter has an empty `SHOTS` list until edited. The source contains real compositors; the examples are not ready production jobs.

## Transcript claims compared with code

The uploaded transcript is retained as source input with its hash in `source-receipt.json`. Its transcription appears to render “Claude” as “cloud/Clawed” in places; the repository is designed around Claude Code skills.

| Transcript claim | Evidence / qualification |
| --- | --- |
| Six skills | Confirmed: six directories/playbooks appear in the checkout. |
| Local Whisper word timestamps and OpenCV face band | Confirmed implementation. Talking-head default uses `small.en`, English and configurable product-name prompt; face detection is Haar-based, not semantic scene understanding. Whisper weights/runtime are separate dependencies and first-use downloads need controlled preparation. |
| `marks.py` brings any logo/character to life | The repo has specialised `claude_marks.py`/`media_marks.py` helpers, not one general `marks.py` that learns arbitrary animation automatically. New owned mascot/logo behaviours require actual authored code and rights. |
| Render merges outputs and QA agent watches them | Frame rendering and FFmpeg mux are present. QA is a playbook requiring preview/contact sheets and visual review; no packaged independent QA-agent scheduler or complete automated acceptance verifier was found. Our worker/verifier/owner gates must provide that function. |
| Learns any style / pre-trains an agent | It measures a reference and scaffolds instructions/code, then asks an agent/person to inspect and fill TODOs. This is reference analysis and instruction iteration, not model fine-tuning or a guaranteed matching result. |
| No timeline / edit in one shot | It replaces a GUI timeline with authored timed sections/shots/layers and word anchors. A timing model remains; code and render iteration still take work. “The timeline is dead” is promotion, not a measured technical result. |
| Everything free / no paid generation | Core local editing needs no generation provider. Claude usage, compute/storage, dependencies, Whisper models and optional HeyGen/Apify/Giphy services have separate terms/cost/limits. The README's own avatar path is external; we have not verified account entitlements or costs. |
| Giphy includes every meme and is free | Helper API search/download exists; universal catalogue/free production quota and media advertising/reuse rights are not established by this code. API access is not a blanket commercial content licence. Disable GIF fetching for the first pilot. |
| Replaces editors / industry outcome / growth result | No comparative benchmark, customer study or independently measured growth/quality evidence is bundled to establish those claims. Keep people responsible for factual, rights, visual and accessibility approval. |

## Licence and operational boundaries

`LICENSE` grants MIT rights to the code, with copyright/license preservation. It does not grant rights to trademarks, fetched portraits/news clips/GIFs/music or an unrelated creator's show identity. The README explicitly distinguishes those rights and font licences.

`font-metadata.json` records the bundled font hashes and embedded names/notices/URLs using already-installed trusted FontTools, without importing upstream Python. Metadata identifies OFL references for Anton, Bangers, Inter, Oswald, Press Start 2P and Space Mono; Luckiest Guy identifies Apache 2.0. No separate full font licence files were found in this checkout. Preserve proper upstream font notices/full licences before redistributing selected fonts. A local system font such as SF Pro, Menlo or Georgia must not be copied into a web/runtime package by assumption. A fonts licence is separate from the repository's MIT licence.

The playbooks' “10 s third-party clip” house rule is not a blanket rights permission. Our initial pilot uses only owned/approved footage, source rights receipts, original overlays and no fetched media. Trademarks/portrait/voice/guest rights still apply when relevant.

| Source operation | Actual effect / risk | Initial integration treatment |
| --- | --- | --- |
| `install.sh` | Default writes under `~/.claude/skills`; removes each same-named destination before copying. | Do not run globally or overwrite existing user skills. Pin a reviewed subset under a work-only project; explicit selected-copy manifest. |
| `fetch_giphy.py` | Searches ancestor `.env.local`, merges environment values, calls Giphy/downloads; favorites use `DATABASE_URL`, and `--mark-used` updates a `gifs` table. | Exclude from local pilot. No environment discovery, DB access, key retrieval or arbitrary download on visitor input. |
| `fetch_figure.py` / `fetch_brand_asset.py` | Public network downloads, third-party identity/media; arbitrary `--url` option; SVG conversion may call macOS `qlmanage`. | Replace with approved local asset manifest. Validate identity/rights manually; no network fetching in worker render stage. |
| `fetch_footage.py` / style study URL path | yt-dlp search/download; automatic `yt-dlp -U` on failures; user-controlled paths. | Exclude fetch/update paths. Use local hash-verified files only and pinned dependencies; never auto-update installed tools inside a job. |
| Screenshot helper | Playwright visits arbitrary URL; injects CSS hiding banners/modals/paywalls then captures page. | Existing own-Expo capture tools remain source of scene proof. Do not use cleaned screenshots as evidence of original UI or permission to access third-party material. |
| Python choreography/templates | Execute normal Python; split example uses `exec(compile(...))` on local project source. | Render only reviewed pinned code under a fixed command/isolated workdir, with no arbitrary command or Python payload fields exposed to visitors/tasks. |
| Render/setup scripts | Delete frame output, create/copy project files, use fixed filenames, spawn parallel workers, overwrite final MP4, copy to `~/Downloads`. | Use isolated unique attempt directories, owned-process timeout/STOP and atomic output promotion. Keep outputs in work until approved; no home writes or automatic publication. |
| Longform parallel helper | Spawns workers; `wait`/grep for Traceback and reports frame count, then mux. No durable lease/state/restart/complete-frame-set verification was found. | Existing bounded runner must own processes/recovery; verify exit statuses, contiguous frames, duration/audio and artifacts independently. Do not call this an always-on service. |
| Publishing/staging playbook | Refers to INSFORGE/APIFY/etc environment and creator-specific channels/approval. | Exclude those workflow parts. Our product release/operator approval and explicit external-publication instruction govern. |

The review found ordinary local subprocess/media-processing code and optional fetch/account helpers. It does not establish a security audit of all dependencies or prove media decoder robustness. Apply actual input/path/output/process limits to the selected adapter. No repo script, pip install, model download, provider request or service installation ran during this review.

## Fit to the real Expo tools

`tools/coastal/media-job-plan.mjs` already accepts `provider: "ffmpeg", kind: "assemble"`, exact scene hash, up to eight local media/image references with SHA256, workflow hash, rights and zero credits. It is planning only: returns `planned-not-executed`, `paidFallback:false`, `submissionAuthorized:false`. Do not register an imagined `tools/media` directory or claim a renderer exists from a plan.

Use a separate narrow edit manifest around that existing plan to describe shots, caption/rights sidecars, profiles and review gates. Current planner references intentionally exclude JSON/SRT/VTT; do not smuggle sidecars through those fields. Validate permitted sidecars and hash them in the wrapper workflow separately. First integration can stay within the existing FFmpeg assemble provider; optional reviewed Python composition is an internal fixed implementation, not a new public arbitrary-code provider.

`media-inventory.candidate.json` is proposed virtual marketing inventory, not a publishing sink or sold placement. `docs/coastal-assets/video-content-plan.md` supplies draft briefs/claims/placements, not approved release copy or a new job submission. `media-agent-research.md` already separates local editing, model/provider rights, hardware and paid caps; reuse that distinction.

**Hall walkthrough:** edit an actual browser recording with revision/hash, readable labels and honest build-preview disclosure until visual acceptance. The repo cannot generate accepted Blender geometry, bake lighting or prove walking/performance from an edited montage.

**Booth promotions:** approved local product/booth footage, versioned script/price/term claims, owned asset rights and selected 16:9/9:16 deliverables. Sponsor art does not imply sponsorship approval or bookable capacity. Crop must not hide required disclosures/controls.

**Podcast clips:** consenting real speakers with original audio as master; preserve full episode and releases, review face crop, terminology/timing and accessible transcript. Clip/advertising rights can differ from full-episode rights. Existing voice/avatar generation is separate and not necessary for this pilot.

**Subtitles:** use reviewed words/timing plus editable transcript and explicit SRT/VTT export. Repo source supplies burnt-in kinetic captions and words JSON, but no native SRT/VTT exporter was found. Add a narrow converter; word correction changes captions, not spoken audio. Full playback/name/content/timing/accessibility checks precede registration/publication.

## Ready next step

See `integration-proposal.md` for exact adapter contracts, file changes and failure acceptance, and `pilot-manifest.json` / `pilot-media-plan.json` for a concrete provider-free first job using an existing owned browser capture. The capture is older cloud build-proof footage, not the missing Mini master or accepted final Hall. That initial plan remains historical. The subsequent tracked adapter produced an actual private 12-second silent still-preview montage from recovered browser captures, with editable on-screen-copy captions and full notices; see ../../coastal-assets/local-edit-pilot-20261004/README.md. It is not a walking recording or speech transcript.

Current cloud environment already has FFmpeg/FFprobe 7.1.5, Pillow 12.3.0 and NumPy 2.3.5. Distribution metadata does not show OpenCV, openai-whisper, Torch or yt-dlp. First FFmpeg-only fixture pilot can run without new packages/model weights; upstream face/Whisper workflows need a separately bounded environment/dependency/hardware check. Mini remains the likely real media/preparation machine from existing evidence, but current installed versions/process/provider state there were not checked for this review.

Spend authorised here: no paid provider or cloud generation; incremental external spend **A$0**. Existing local/agent time and compute are real costs. The additional A$100/month portfolio cap remains; no paid fallback, auto-recharge, speculative model install or uncapped parallel run is introduced. Code adoption requires a reviewed implementation checkpoint; external posting/outreach/charges are separate release actions.

## Source evidence

- Pinned upstream tree and file hashes: `source-receipt.json`; no `.git` data/credentials included. Local source directory `source/` is review-only.
- Upstream primary files: `README.md`, `LICENSE`, `requirements.txt`, `.env.example`, `install.sh`; all six `skills/*/SKILL.md` playbooks and scripts/templates cited above at pinned commit `7fbd746`.
- Uploaded transcript SHA256/path: `source-receipt.json`; claims above attributed to transcript chapters 5–13.
- Existing Expo contracts: `tools/coastal/media-job-plan.mjs`, `media-job-plan.test.mjs`, `media-inventory.candidate.json`, `docs/coastal-assets/video-content-plan.md`, `media-agent-research.md`, current `intent.md`/`build.md` and launch rights/release gates.
