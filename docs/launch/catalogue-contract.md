# Read-only catalogue contract

L020 implements a bounded CCW reference catalogue for the local Expo host and its five tool functions. This is implemented source code with offline and loopback verification. Production deployment, supplier credentials, real stock synchronisation, orders and payments have not been established by this work.

The nine reference IDs and their exact official URLs are pinned in `tools/purchases/catalogue-policy.mjs`. Changing a product URL, adding a product, duplicating an identity or substituting another CCW URL requires a reviewed registry change. The local snapshot retains the existing references and page-retrieval history; it is frozen and cannot acquire a current feed claim through mutation. Successful refreshes must match the pinned handle, a bounded non-empty title and one to 100 uniquely identified variants. Categories and tags remain the reviewed reference classifications, rather than technical recommendations.

| Boundary | Implemented behaviour |
| --- | --- |
| Source requests | Only the nine pinned `https://ccwonline.com.au/products/<handle>.js` endpoints; redirects rejected. Unexpected final response URLs fail closed. |
| Time and size | A twelve-second deadline covers each fetch and its body, with an abort on failure. Bodies are bounded to 1 MiB of UTF-8 bytes, including streaming reads and declared Content-Length. |
| Partial or complete failure | Each failed product retains its pinned official page link and its unverified reference identity. Its availability and price remain unknown. Other successfully checked products remain usable. A full failure exposes unverified references without a live claim. |
| Failure information | Safe error codes such as `HTTP_503`, `FEED_TIMEOUT`, `RESPONSE_TOO_LARGE` and `INVALID_PRODUCT`; arbitrary upstream messages and credential-bearing URLs are omitted. Rejected unread bodies are cancelled. |
| Observations | At least one boolean `true` variant means available **at that check**; all boolean `false` variants mean unavailable at that check; missing or mixed false/unknown flags remain unknown. No stock count or reservation is inferred. |
| Freshness | Source `retrievedAt`, endpoint, age and expiry are evaluated at every tool response and `/api/catalogue` read. After thirty minutes, status becomes `official-feed-stale`, top-level and variant availability become unknown, and `live` becomes false when no references remain current. Missing, invalid or future timestamps cannot establish a current observation. |
| Price | Product price, currency, shipping, tax, basket lines and totals remain null. Raw supplier variant amount fields are inspection data without a verified currency contract; they do not become displayed prices or calculated totals. Expo subscription prices are a separate commercial contract. |
| Visitor display | Supplier cards distinguish unknown availability from a false observation and show a dated feed check. Browser access is permitted only to the exact `source-format.mjs` helper; the purchase executor and its tests are not public assets. |
| Runtime receipts | The preview host saves new feed observations under `work/catalogue/latest.json`. It does not overwrite `docs/coastal-assets/catalogue-feed-evidence.json`, which remains a historical reviewed receipt. Receipt write failure does not turn a read-only catalogue response into an unhandled refresh rejection. |

Thirty minutes is an engineering cache policy, not evidence that the supplier updates stock on that schedule. `live` means at least one recently retrieved reference passed source validation. It does not mean live commerce, supplier stock synchronisation or checkout readiness. A displayed observation still needs confirmation on the official product page.

The executor snapshots trusted host data, validates the exact registry, and projects that snapshot against the current clock for each request. Models and visitors can provide bounded function arguments and product IDs; they cannot provide a replacement catalogue, source URL, currency, price or transaction function. Baskets remain local unpriced drafts with `orderCreated:false`, `remoteCartCreated:false`, no checkout URL, and explicit revalidation requirements.

Verification uses fixtures for all source refreshes, including deadlines, UTF-8 and streaming size limits, unknown flags, partial failures, malformed variants, redirects, timestamp expiry and upstream message redaction. A real local HTTP host runs with its supplier fetch replaced by an offline fixture. That test proves the exact helper is served, other purchase modules remain inaccessible, unknown availability reaches both HTTP catalogue and tool responses, and the historical receipt is unchanged. No supplier request, payment, credential access, hosted inference or production write is part of these tests.

Run the contract suites from the repository root:

```sh
node --test tools/purchases/purchase-cli.test.mjs tools/purchases/host-adapter.test.mjs tools/coastal/expo-advice.test.mjs tools/coastal/expo-commercial.test.mjs
```

Before public deployment, retain these source and failure rules in the selected backend, prove that the actual public routing serves the selected hall and helper, and complete the CCW receiving/order-attribution work. This task does not supply those integrations or claim supplier approval of the registry.
