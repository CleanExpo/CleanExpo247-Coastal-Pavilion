# Mini latest candidate source custody

Captured 4 October 2026 from the existing Mini source directory into a new clone of the same Coastal Pavilion repository. All 98 original files are copied byte-for-byte and individually listed in manifest.json: 103,705,168 original bytes.

The packed editable master is work/coastal-proof-review/depth-pass/coastal-games-candidate.blend (SHA-256 ba1413172537af4f3ad01d69c88dac9d72fb7c3cd69aa3500e42339964223d20). A metadata-only Blender 4.5.9 LTS read, with auto-execution disabled, confirmed all 47 file images are packed; no linked libraries, fonts, sounds, caches or movie clips exist. No save or render was performed.

The active depth, Games, hazard-room and booth-builder pages use a shared depth GLB/lightmap, current generated detail/station modules, sofa and daylight inputs, and the exact Three 0.180.0 runtime/export closure. Keep that dependency isolated: the canonical viewer uses 0.186.0 and the lightmap shader hook is version-specific.

Runtime files are under work/coastal-proof-review/www. The original serve.mjs aliases /assets/daylight.hdr to models/coastal/coastal-daylight.hdr and /assets/SheenWoodLeatherSofa.glb to work/free-source-kit/SheenWoodLeatherSofa.glb. Original server/author scripts contain Mini paths and should be read as provenance; use a separate portable preview/export adapter. Historical author recipes refer to older masters intentionally excluded from this minimum custody set.

The existing repo receipt docs/coastal-assets/daylight-provenance.json identifies the matching CC0 Poly Haven HDR. Preserve sofa attribution and licence notices from SheenWoodLeatherSofa-README.md, original chair credits, landscape/material source URLs, licence URLs and hashes, and the included Three MIT licence.

Past receipts describe bounded prototype checks. They do not establish selected-reference realism, complete twelve-zone integration, mobile performance, owner acceptance or production readiness. The Games-specific rebake remains pending. The depth page's section-lit.html historical-study link is outside this latest runtime scope and its older scene is excluded.

No canonical models/coastal asset is overwritten or promoted. No existing Mini source is changed, no render or deployment occurs, and no browser profile/private control/configuration is included. This recovery branch is an isolated transfer checkpoint.
