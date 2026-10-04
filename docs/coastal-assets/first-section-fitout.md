# First-section booth fitout candidate — 4 October 2026

The standalone Coastal Pavilion branch was restored into an isolated cloud checkout from `fe8d30c`. DR-NRPG was not edited. The newer Mini `depth-pass` master, GLB, lighting atlases and source-kit assets are absent from this repository; staged Games JavaScript is not a complete reproducible Games environment. This candidate does not claim to reproduce or supersede that Mini scene.

Run `node tools/coastal/expo-server.mjs`, then open `http://127.0.0.1:8896/trade-hall/?candidate=fitout`. The normal URL retains the prior layout. The candidate adds original fitted joinery only in the first CCW/CARSI section: shadow-gap equipment plinths, rear timber battens and cabinetry, a CARSI side-wall resource desk, open shelving, illustrative publications and an upholstered stool. Exact official product photographs/names remain in the existing display. Equipment geometry remains illustrative rather than a dimensionally verified SKU model. No new exhibitors or availability claims are added.

The editable procedural source is `tools/coastal/booth-fitout.candidate.mjs`. Geometry is merged into four material batches, with deterministic original oak grain. The candidate supplies furniture footprints to the existing walking collision system. Existing first-booth equipment is raised to the plinth top only when the candidate is enabled. The first CCW and CARSI poster planes are moved forward of the older GLB shelving so their text is unobstructed. No canonical Blender master or GLB was replaced.

Reproduce browser review:

```sh
npm install --prefix work/browser-check playwright three@0.186.0
work/browser-check/node_modules/.bin/playwright install ffmpeg
node tools/coastal/review-fitout.cjs
# Repeat only the candidate after a visual correction:
node tools/coastal/review-fitout.cjs --candidate-only
```

Chromium defaults to `/usr/bin/chromium`; set `COASTAL_CHROMIUM` for another installed executable. The review supplies the exact pinned Three.js package locally at its original CDN URLs because remote module loading stalled in this cloud browser. This is disclosed test infrastructure, not proof of normal CDN startup. It captures baseline/candidate arrival, CCW and CARSI views, records keyboard walking, verifies stable before/after source hashes and checks candidate furniture collision and 390px layout. Screenshots and receipts are written under `work/fitout-review`.

Visual acceptance C04–C07 remains open. This is an unbaked fitout study in the older canonical environment. Source fidelity, Mini-source promotion, matched reference review, full-scene frame times and physical mobile use remain unfinished. The newer Mini scene must be supplied as a complete source/asset/provenance bundle before coherent promotion. No payments, merge or public deployment.

## Browser review

The final review captures are saved in [fitout-proof](fitout-proof/). The older GLB's rear shelves visibly crossed the resource/product displays; the candidate moves the first two poster planes forward and places the CARSI desk on the side wall. Captures confirm those poster faces are now unobstructed. Sparse activity, broad unoccupied walls, older environment foliage and lighting still fall short of the selected reference.

![CCW candidate interior](fitout-proof/candidate-ccw-interior.png)

![CARSI candidate interior](fitout-proof/candidate-carsi-interior.png)

![Mobile layout study](fitout-proof/candidate-mobile.png)
