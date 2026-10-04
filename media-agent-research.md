# Coastal media agents: public platform research and open pipeline
4 October 2026. Parallel research used two independent agents on the session model, not two verified distinct LLM providers. No vendor generation, reference upload, subscription purchase, API credential read or model-weight installation occurred.
## What can be learned and reused
Public documentation, public SDKs and licensed repositories reveal useful workflows and integration contracts. Browser/HTML extraction can create a source-backed reference library; it does not train a model or reveal a platform's private backend or proprietary weights.
Higgsfield and Artlist combine model selection, briefs/references, queued jobs, account credits, output storage and editing/tool integrations. We can own those workflow layers and connect selectable local/cloud backends. Equivalent output quality remains a matter of model capability, input quality and review.
## Verified platform routes
- Higgsfield [Python SDK](https://github.com/higgsfield-ai/higgsfield-client) and [TypeScript SDK](https://github.com/higgsfield-ai/higgsfield-js): job submission, polling/results, uploads and server integration. [Cinema Studio guide](https://higgsfield.ai/creator-hub/help-center/tools/how-do-i-use-cinema-studio): reference assets, camera/optics and shot planning. Private implementation and exact model behaviour are not disclosed by SDKs.
- [Higgsfield Blender integration](https://higgsfield.ai/plugins/blender) connects an installed desktop addon to the current scene; ordinary generation MCP access does not establish that desktop connection. Published version support conflicts, so installation compatibility needs validation.
- [Artlist official MCP guide](https://help.artlist.io/hc/en-us/articles/38948588333469-Artlist-MCP-Connect-Claude-ChatGPT-and-VS-Code-to-Artlist): image/video/voice/music generation, model discovery and asset workflows using account credits. MCP generation is not unlimited and documented submissions cannot be cancelled.
- [Artlist Enterprise API](https://developer.artlist.io/llms.txt) documents music catalog/search/download services, distinct from generation MCP.
The current session exposes media-tool metadata for both services. Authenticated entitlement, output quality and desktop bridges were not tested. Artlist help says video-to-video is unavailable while current schemas advertise reference-video features; verify live model configuration rather than promise universal support. Higgsfield estimates involving HTTPS references can upload/import them, so treat those estimates as potentially mutating.
## Open-source candidates
| Layer | Candidate and licence source | Intended use |
| --- | --- | --- |
| Public document retrieval | [Playwright Apache2](https://github.com/microsoft/playwright/blob/main/LICENSE), [Crawl4AI Apache2](https://github.com/unclecode/crawl4ai/blob/main/LICENSE) | Permitted public HTML/document extraction with URL, time and provenance; existing Playwright already covers our browser work |
| Local job graphs | [ComfyUI GPL3](https://github.com/Comfy-Org/ComfyUI/blob/master/LICENSE), [server API](https://docs.comfy.org/development/comfyui-server/comms_routes) | Pinned workflows, progress and output collection; verify custom node and model licences separately |
| Image backend | [FLUX.1 schnell Apache2 model card](https://github.com/black-forest-labs/flux/blob/main/model_cards/FLUX.1-schnell.md) | Potential local image workflow; FLUX dev uses different model terms |
| Video backend | [Wan2.1](https://github.com/Wan-Video/Wan2.1), [1.3B weights Apache2](https://huggingface.co/Wan-AI/Wan2.1-T2V-1.3B/blob/main/README.md), [Wan2.2](https://github.com/Wan-Video/Wan2.2) | Optional local text/image-to-video depending on chosen model and validated GPU |
| Narration | [Kokoro code](https://github.com/hexgrad/kokoro), [82M weights](https://huggingface.co/hexgrad/Kokoro-82M) | Local voice candidate; track individual voice/dependency rights |
| Captions | [whisper.cpp MIT](https://github.com/ggml-org/whisper.cpp/blob/master/LICENSE), [Whisper MIT](https://github.com/openai/whisper) | Local transcripts/SRT/VTT with terminology and timing review |
| Assembly | [FFmpeg licence/build options](https://ffmpeg.org/legal.html) | Cuts, voice/music mix, subtitles, resizing and web encoding |
| Scene truth | [Blender](https://www.blender.org/about/license/) + existing Three.js | Real editable architecture, camera renders and browser walking; generative media is supporting content |
Code and weights have separate licences. Repository openness alone does not establish commercial rights for every model, node, voice or asset.
## Hardware established locally
PC: NVIDIA GeForce GTX1050,2048MiB VRAM, driver576.80 from nvidia-smi. FFmpeg8.1.1 present. DisplayLink adapters are not extra inference GPUs.
Mini: existing M4/24GB evidence; /opt/homebrew/bin/ffmpeg and whisper-cli present. Python pip show did not find crawl4ai/comfyui in that interpreter; this does not prove no installations elsewhere.
Wan2.1 authors cite8.19GB VRAM for the1.3B workflow and an RTX4090 timing example; that is not a measurement on our hardware. The PC's2GB is below that cited requirement. Unquantized FLUX schnell12B main weights alone are about24GB at16bit, before encoders/runtime/OS: unsuitable for a full resident model on a24GB shared-memory Mini.
Use Mini for browser checks, scene preparation, job coordination, encoding and subtitles. Keep PC repository authority. Heavy local inference needs a separately validated lighter/quantized workflow or stronger GPU; cloud inference is optional and requires an approved cost cap. Buying another small Mini does not pool its GPU memory with the PC or existing Mini.
## Added now
tools/coastal/media-job-plan.mjs is a dependency-free JSON planning CLI/exported function. It records task/provider/model, exact scene hash, asset references/hashes, workflow hash, rights and credit budget. It returns an immutable plan hash, review gates and stages; no execution, network or credentials. Unsupported provider/task combinations, absolute/traversal/network reference paths and extra command/secret fields are rejected. Paid fallback and submission authorization are always false. Five meaningful contract tests pass on Mini.
This is an agent interface foundation, not a trained model, queue worker or working provider adapter.
## Implementation order
1. Reuse current Blender browser capture and local FFmpeg/whisper tools for reproducible actual-Expo media. Pin source hashes and keep source edit files.
2. Add persistent bounded job states: planned, validated, running, succeeded, failed, cancelled; save real provider IDs and output hashes. Reconcile restart/duplicate jobs and provider cancellation differences.
3. Add ComfyUI only after a chosen model/node licence and measured hardware fit; do not install large weights speculatively.
4. Add Artlist/Higgsfield adapters with live capability discovery, explicit quote/upload review, approved submission cap, polling and asset download validation.
5. Add branded templates for booth posters, supplier explainers, CARSI learning and approved sponsorship campaigns. Gate public assets on editorial/visual acceptance and measured delivery.
6. Multiple planning/review models may evaluate the same brief in parallel through verified adapters. Distinct-provider inference is not tested here. Disagreement triggers evidence review; votes do not establish product facts or visual acceptance.
Keep production generation out of visitor page rendering. Serve completed approved assets through the existing application. Payments remain deferred.

