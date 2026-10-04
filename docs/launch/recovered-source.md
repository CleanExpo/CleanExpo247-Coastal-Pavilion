# Recovered Mini candidate preview

The latest Mini source candidate is preserved separately beneath `sources/mini-recovery/20261004`. Its custody manifest registers 98 original files totalling 103,705,168 bytes, including the packed editable master, the existing baked runtime GLB/lightmap, current Games and booth modules, required source assets, provenance records and the exact Three.js 0.180.0 dependency closure. Original files remain byte-exact. This source recovery does not replace the selected hall, establish visual acceptance or complete public launch systems.

The separate Node adapter at `tools/coastal/recovered-source-server.mjs` supplies a portable local preview. It checks every custody file against the manifest before serving. It uses only Node builtins, binds to `127.0.0.1`, requires that exact Host and port, and accepts GET or HEAD. It exposes only manifest-registered browser resources beneath the recovered `www` directory and the manifest's two asset aliases for daylight and the sofa. The exact package-research document and vendor licence remain accessible; editable masters, author scripts, other source records, private routes and unregistered files are excluded.

Run the source check from the repository root:

```sh
node tools/coastal/recovered-source-server.mjs --check
```

Start the isolated preview when needed:

```sh
node tools/coastal/recovered-source-server.mjs --port 8897
```

Then open `http://127.0.0.1:8897/depth.html`. The four recovered entry points are `/depth.html`, `/games.html`, `/hazard-room.html` and `/booth-builder.html`. Stop the process with Ctrl+C. Starting this adapter does not start the canonical Expo host or a persistent service.

The adapter serves the original local import maps and exact version 0.180.0 vendor modules. It does not replace them with the canonical hall's version 0.186.0. The recovered lightmap shader uses version-specific hooks; integrating this candidate into the public hall requires a reviewed compatibility change.

Resource responses support full GET, HEAD and single byte ranges, including open-ended and suffix ranges for GLB and recorded media. Invalid, reversed, out-of-bounds or multipart ranges return 416. Path traversal and encoded escapes fail; symlinked files or parents are refused. If a registered resource changes after verification, the adapter refuses that response until the source is restored and the server restarted. No source file is rewritten by the adapter.

The recovered booth and media controls prepare local drafts. **Booking, subscription checkout, submissions and saved receiving are unavailable in this candidate preview.** Original package research and offer amounts are historical, dated source material; they are not current launch prices or approved entitlements. Current launch pricing and the Australia/New Zealand rollout remain governed by `intent.md`, `docs/launch/decisions.md` and the launch market configuration.

Eleven tests verify custody tampering, source/version/alias validation, real loopback responses, byte ranges, strict methods and Host, private-path rejection, traversal, symlinks and post-start changes. The actual recovered bundle test checks all 98 file hashes, the committed manifest SHA-256 `e266ecd91f86913be81a612c69b423c5666074ca4fe3630fc6a73e373dcff58d`, all local module imports and literal asset requests, active HTML resource links, embedded GLB URI closure and the protected canonical master/runtime hashes. The HTTP tests use small fixtures and do not load or render the large scene.

```sh
node --test tools/launch/recovery-preview.test.mjs
```

The actual recovered viewer has also rendered in cloud Chromium with its original local Three 0.180.0 files. [Browser receipt and captures](../coastal-assets/recovered-proof-20261004/summary.md) record walking/collision controls, Games feedback/persistence, hazard inspection, unsubmitted media and booth drafts, and 390px layout checks. Two initial harness failures are preserved with successful follow-ups; none remain unresolved. Software WebGL performance, native-device accessibility/performance, reference realism and owner acceptance remain unproved. The structural descriptor/BigInt fingerprint fix passed eleven transport regressions; the original intermittent managed failure was not reproduced or diagnosed. The previous `/section-lit.html` historical study is deliberately absent and its retained link returns 404. The current packed master contains Games stations, while the active viewer still combines the older baked GLB with generated current Games/detail modules; a Games lighting rebake remains pending. Historical author scripts can refer to older excluded masters and absolute Mini paths; use a separately reviewed portable re-export script for future changes.

Actual managed checkpoint6a898d8 retained a59/60 launch-suite failure (409 on a media suffix request), despite source-bound graph/syntax/catalogue/automation success. Failure evidence is in docs/launch/mini-service-20261004/managed-checkpoint-6a898d8-observed.json. The strict preview guard is retained. Subsequent toy-fixture allocations move outside the source into canonical OS temporary scratch; this is a verifier integration fix, not proof of the intermittent cause.
