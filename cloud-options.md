# Cloud assistance within A$100/month
4 October 2026. User supplied an additional budget of A$100/month. Research and proposed controls only; no cloud account purchase, paid workload or automatic recharge configured.
## Recommendation
Keep the existing Mini. Use Runpod Secure Cloud A40 48GB for an owned ComfyUI workflow when a measured local workload cannot fit the PC. It offers far more inference memory than the PC's confirmed GTX1050 2GB. Treat the first session as a bounded workflow/quality test, not an overnight unlimited run.
Use fal.ai only for occasional hosted Blender-reference image/video tasks when setup time matters more than owning the inference environment. Generated clips may alter geometry: actual Pavilion camera animations still belong in Blender.
## Published compute prices (USD)
| Service | GPU | Hourly | 10 h | 30 h | 60 h |
| --- | --- | ---: | ---: | ---: | ---: |
| [Runpod Secure](https://www.runpod.io/pricing) | A40 48GB | $0.44 | $4.40 | $13.20 | $26.40 |
| Runpod Secure | RTX4090 24GB | $0.74 | $7.40 | $22.20 | $44.40 |
| [RunComfy PAYG](https://www.runcomfy.com/pricing) | A10G/A5000 24GB | $1.75 | $17.50 | $52.50 | $105 |
| RunComfy PAYG | A6000 48GB | $2.50 | $25 | $75 | $150 |
Rates are published listings, not reserved capacity, measured shot timings or guaranteed current checkout quotes.
[Runpod network storage](https://docs.runpod.io/pods/storage/types) below1TB is $0.07/GB/month:100GB adds $7/month. Compute termination does not delete charged storage. Container disks, taxes, payment conversion and transfer costs can add charges. Ordinary Pod volume storage uses different rates and lifecycle; do not conflate it with network volumes.
RunComfy includes10GB storage; inactive files may be removed after90days. It is easier to start with native ComfyUI but costs more per GPU hour. Interactive ready-to-stop billing differs from its serverless cold-start/idle billing. [AutoStop](https://comfyui-guides.runcomfy.com/ultimate-comfyui-how-tos-a-runcomfy-guide/autostop-save-time-money-with-ease) supports queue-finish shutdown and a maximum timer.
## Budget allocation proposal
- Up to A$60/month for cloud GPU and storage.
- Up to A$20/month for occasional hosted image/video tasks.
- Keep A$20/month for tax, conversion and unexpected processing/retries. Do not automatically use the reserve.
For planning arithmetic only, assume A$1.60 per US$1; this is not a verified exchange-rate quote. At that assumption,40A40 hours +100GB network storage cost US$24.60 ≈A$39.36 before extras.60hours +storage cost US$33.40 ≈A$53.44 before extras; that leaves little room inside the A$60 GPU allocation. Start with40hours maximum planned usage, not a standing always-on worker.
## Hosted media comparison
[fal regular Wan2.2 image-to-video](https://fal.ai/models/fal-ai/wan/v2.2-a14b/image-to-video/llms.txt),720p:US$0.08 per billed video-second.81frames at16fps imply US$0.405 per short clip. [Kontext Pro reference-image edit](https://fal.ai/models/fal-ai/flux-pro/kontext/llms.txt):US$0.04 per image.10paired edits+clips:US$4.45 ≈A$7.12 under the illustrative conversion, before retries/tax. The model terms for proprietary Kontext differ from open Wan. Initial top-up minimum remains unverified.
[Replicate pricing](https://replicate.com/pricing/) lists older Wan2.1i2v720p at US$0.25/sec; compare model/version and successful output quality, not price alone.
[Artlist](https://artlist.io/page/pricing/voiceover) publishes a full AI16500credit tier at US$19.99month-to-month. Annual headline US$11.99/month means US$143.88 upfront. Model-specific current clip counts/costs remain unverified; MCP consumes credits and unlimited website generation does not extend to it. Existing subscription entitlements have not been checked.
[Higgsfield API](https://higgsfield.ai/creator-hub/help-center/integrations/what-is-the-higgsfield-api) uses separate dollar billing, with a US$5 minimum top-up; an existing website subscription does not automatically fund API usage.
## Buying another Mini
A second Mini provides another authoring/editing/coordination machine. Its GPU memory does not combine with the current Mini or PC, and it does not replace a CUDA GPU.
The exact current Apple24GB configuration price is unverified, so no purchase-price quote is assumed. Illustrative payback: an A$2000 computer that actually avoids A$50/month of equivalent cloud work takes40months before electricity and resale. Equivalent shot throughput and quality must be measured first.
Reconsider hardware purchase after2–3months of actual usage records: accepted outputs, retries, GPU hours, elapsed production time and total billed AUD. Buy capacity for an observed bottleneck.
## Proposed first paid pilot (not submitted)
Choose one reviewed open workflow and one actual Blender reference; verify model/node licences, input rights and GPU availability. Pin container/model/workflow versions. Limit the session to1hour, one retry and a small explicit pilot cost; save outputs and hashes, terminate compute and inspect retained storage charges. Review the image/clip before expanding.
Implement a monthly AUD spend ledger, quote reconciliation, no automatic top-up, session timeout and queue-empty shutdown. These controls are proposed; a local JSON budget file is not a provider-enforced billing cap. Live FX and taxes must be checked before submission.
