# NRPG-owned Hall access and Coach8 exclusion

06/10/2026. Owner instruction: Coach8 must not gain entry or enquire about any participation. Follow-up branch codex/tradehall-coach8-exclusion starts at b459dc8e51664fff749637091c0e38376da116b1; PR1 source is unchanged. New source is not deployed or live verified.

## Server boundary and actual allow lane

Root middleware.js is Vercel Routing Middleware, matcher /(.*) with no exclusions. Every actual Hall HTML alias, API, source, model, media and private asset requires an authenticated NRPG server request. Public / alone returns standalone marketing with one NRPG /hall/view/index.html entry link and no Hall scene/script/form/assets. A client business name, query, cookie or eligibility header never grants access.

NRPG authenticates the current member and current tenant and applies the hard-coded business policy for every proxied request. The producer does not have the NRPG identity database. Coach8 Pty Ltd/Coach8, ABN62664157573 and coach8.com.au/subdomains are hard-coded producer policy identifiers; the actual authoritative identity denial is enforced by the NRPG proxy before signing. The producer refuses unknown eligibility rather than trusting submitted business text. This cannot identify an unrelated account covertly controlled by Coach8 without authoritative affiliation evidence.

Shared contract: x-nrpg-hall-proof is canonical base64url JSON with exactly v:1, method:GET|HEAD, path:exact pathname, aud:https://cleanexpo247-hall.vercel.app, exp:Unix seconds, nonce:32 lower-case hex. x-nrpg-hall-signature is base64url HMAC-SHA256 over the exact proof header. Producer compares signatures in constant time, checks method/path/audience, rejects query strings, expired and >90-second future expiry, extra claims and missing/mismatched binding. Issuer signs 60-second proofs after each authenticated request. Browser never receives proof or shared secret; NRPG never forwards browser cookies, bearer tokens, query strings or identity claims upstream. Random nonce is not claimed to provide global replay prevention; no shared replay store is invented. Use HTTPS, server-only proof and bounded expiry.

Bindings NRPG_HALL_PROXY_SECRET (at least32UTF8bytes), NRPG_HALL_PRODUCER_ORIGIN exactly https://cleanexpo247-hall.vercel.app, NRPG_HALL_ISSUER_ORIGIN exactly https://nrpg.business must be approved on both real server hosts. No real secret is set/read here. Missing binding returns503; configured invalid proof returns403. There is no flag to turn the gate off. Vercel preview hosts require a separately reviewed exact audience rather than permissive matching. Allowed responses use the official @vercel/functions next helper with private/no-store cache headers; direct raw aliases and assets are denied.

Existing Hall HTML base is /hall/view/ so relative models/modules/media stay on the authenticated NRPG proxy; the inherited index absolute links are also corrected. No content/store duplication. Existing catalogue API/function gaps and held supplier receiving remain separate: the read proxy does not invent an operational POST/booking/sponsor service.

## Evidence and remaining live gate

Tests use an explicit testOnly synthetic key/vector, never a production key or grant. Both repository sides must prove byte-identical encoded proof/signature against tools/coastal/hall-proxy-vector.json, good authenticated requests, wrong key/path/method/query/audience/schema/expiry, missing configuration, direct aliases, forged cookie/client headers and public landing source isolation.

Vercel primary routing API: https://vercel.com/docs/routing-middleware/api documents project-root middleware.js, all-route static interception and Node runtime. Package @vercel/functions is exact3.9.11 from official npm registry metadata with lockfile.

Release hold: approved server key/host binding, exact NRPG proxy dependency review/merge, actual packaged Vercel middleware routing proof, hosted eligible non-Coach8 entry and Coach8 denial across every asset/intake path, independent exact-SHA PASS, official CI mirror, human merge/deployment authority. Source tests are not a hosted policy proof. Do not deploy an all-denied closure as a normal operational Hall or claim Coach8 is blocked live before these pass.

## Local verification and instruction precedence

The user's explicit Coach8 no-entry requirement supersedes build.md's default unauthenticated guest-discovery assumption for actual Hall entry. Walking can remain free; business eligibility must be verified before access. Public marketing outside the Hall remains available. Neither this source nor the NRPG proxy identifies undisclosed affiliations from an unrelated identity.

Fresh explicit private-cache npm ci passed, then 203/203 tests passed; syntax/task graph81/generatedviews passed; real isolated PostgreSQL receiving fixture passed and container stopped. Real HMAC vector bytes are shared with NRPG tests. Signature, expiry and hard-coded ABN guard removal each made the focused suite fail and restored source passed byte-identically. An intervening default-cache npm ci failed with sandbox EPERM and left a missing dependency, causing197/198 test pass; that failure is retained, repaired through explicit private-cache frozen install, and not counted as passing evidence.

The initial actual Vercel build packaged Node24 middleware before filesystem and rewrites, but generated /:path* matcher did not cover double-slash aliases. Source now uses /(.*), and verify-middleware-build.mjs requires the actual final built manifest to match raw/double-slash/encoded/dot/query paths, exact packaged source and default-closed packaged entry. No source test alone proves the middleware deploys.

Final actual platform build passed (Vercel CLI62.2.0, configured existing project, no env download). Artifact verifier passed on the universal matcher before filesystem/rewrites, Node24 runtime, exact packaged source and default-closed packaged entry. This is local packaging proof; no hosted deployment, eligibility binding or real Coach8/non-Coach8 journey was activated.
