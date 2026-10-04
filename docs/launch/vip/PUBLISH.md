# Curated VIP review package

Publish only the files explicitly listed in `publish-manifest.json`. This is a research/development review package for L040; no benefit version is approved, consumer sale is activated, prize is funded, badge is issued or token is minted by publication.

- `proposal.md`, `benefit-catalogue.json` and `integration-proposal.md` contain the recommended A$11-base-plus-applicable-tax package and implementation acceptance.
- `regulatory-evidence.md` and `sources.md` contain qualified AU/NZ official evidence and compact source links.
- `phase2-programmes.md` contains specific uncommitted award, scholarship, prize and optional collectible candidates.
- `practitioner-pack-001.md` and `practitioner-pack-002.md` are original editorial draft samples. `content-review.md` records independent source/editorial review and unresolved domain, delivered-format and member-access acceptance. Neither sample is released content; they do not satisfy the two-reviewed-pack sale gate.
- `recognition-preview.svg` is an original labelled layout preview, not an issued merit credential or NFT.
- `vip-policy.mjs` and `vip-policy.test.mjs` demonstrate synthetic policy invariants. They provide no real authentication, provider read-back, durable membership or authorised judging.
- `research-receipt.json` records actual research/test scope; `verify-deliverables.py` checks curated artifact hashes, formats and decided price/tax invariants.

Run `node --test tools/launch/vip-policy.test.mjs` and `python3 docs/launch/vip/verify-deliverables.py` from the repository root. The latter uses the explicit manifest allowlist; it never adds discovered files to the publication set.

Do not publish `raw-*.json`, `fetch-*.json`, `source-*.md` or `source-register.json`. They are private work evidence containing uncurated external extracts and possibly raw HTML. Do not publish a recursive work-directory dump or deploy the synthetic policy files as a service. Future consumer copy must display the actual applicable tax-inclusive recurring total; the AU10%-GST A$12.10 example is not a tax result for all transactions.

The existing linked Expo merchant and exclusive-tax policy are preserved. Before purchase activation, read back the selected merchant/Price/tax/rates binding and prove actual AU/NZ invoices, renewal, cancellation and remedy paths. This package does not request price, merchant or tax-policy reapproval.

Root integrated the curated package here and relocated its synthetic policy/tests to tools/launch. The verifier uses those two fixed relocated paths; all other artifacts remain beside this manifest. This projection preserves the original research hashes in sourceArtifacts and binds the adjusted documentation/verifier separately.
