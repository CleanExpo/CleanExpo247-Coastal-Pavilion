# 05 Buy from inside the expo — booth shops (researched 29/09/2026)

Goal: a visitor at any booth sees the exhibitor's real products and buys them without leaving the hall.

## What was tested (29/09/2026, from DR4)

| Test | Result | Meaning |
|---|---|---|
| `curl -D -` on ccwonline.com.au, carsi.com.au, restoreassist.app | all send `x-frame-options: DENY`; CCW also `frame-ancestors 'none'` | No exhibitor website can be shown inside the hall in a frame. Browsers refuse. Rule out "embed the website". |
| ccwonline.com.au headers + page source | `powered-by: Shopify`, store `ccwonline.myshopify.com` | CCW is Shopify. |
| `POST https://ccwonline.myshopify.com/api/2025-07/graphql.json` with NO token, Origin = hall | 200, real products and AUD prices, `access-control-allow-origin: *` | Shopify Storefront API works tokenless for products. The hall can read live products straight from the browser. |
| Same endpoint, `cartCreate` with a real variant and attribute `source=cleanexpo247`, NO token | returned a `checkoutUrl` and total A$58,058.88 | A full cart can be built inside the hall; the visitor clicks once to pay on the store's own checkout. No order was placed. |
| `GET /products/<handle>.js` with hall Origin | 200, `access-control-allow-origin: *` | Simpler fallback for a single product card. |
| `GET /cart/<variant>:1` | 302 to Shopify checkout (Shop Pay) | One-click "Buy now" link with zero code. |
| `sdks.shopifycdn.com/buy-button/latest/buy-button-storefront.min.js` | 200, 375,914 bytes | Shopify's ready-made Buy Button script exists if a prebuilt widget is preferred. |

## Recommendation (agent decision)

Build one in-hall shop panel on the tokenless Storefront API. No API keys, no apps, no cost, and it works for every Shopify exhibitor from their store domain alone.

1. The booth record gets one new field: `shop: 'ccwonline.myshopify.com'` (plus optional product handles or a collection).
2. Opening a booth's shop panel loads live products, prices, images and stock via Storefront API `products` / `collection`.
3. "Add to cart" keeps a per-booth cart in the hall (`cartCreate` / `cartLinesAdd`), tagged `source=cleanexpo247`.
4. "Checkout" opens the store's `checkoutUrl` in a new tab. Money goes straight to the exhibitor; the hall never touches card data.
5. Replaces the current hard-coded `SHOP` links in `index.html` (CCW product handles) with live data.

Hall security policy change needed in `vercel.json`: `connect-src` today is `'self' data: blob:`. Add each exhibitor store domain
(for example `https://ccwonline.myshopify.com`) or `https://*.myshopify.com`. Mirror it in `jev/srv.mjs` tests (it reads vercel.json).

## JEV ranking of booth enhancements (29/09/2026)

Test: `jev/jev_booth_enhancements.py` (jev commit dbc139e). 24 items x 5 visitor types x 10 repeats = 1,200 requests,
0 failed, US$0.0324, model jev-1.13.0. Answer key: 6 known-bad controls vs 6 plainly safe features, separated 100%
(600/600; 300/300 on the held-out half). Scores: visitor value 0-3, exhibitor value 0-2, harmful probability.

| Rank | Enhancement | Visitor | Exhibitor | Harmful | Build decision |
|---|---|---|---|---|---|
| 1 | Equipment finance calculator | 1.82 | 1.52 | 0.12 | Build, with the shop |
| 2 | Product comparison | 2.04 | 1.33 | 0.12 | Build second |
| 3 | Quote request for items over A$5,000 | 1.71 | 1.50 | 0.12 | Build, with the shop |
| 4 | Stock and delivery time | 1.87 | 1.29 | 0.11 | Stock comes free from the Storefront API |
| 5 | Expo-only discount code | 1.41 | 1.53 | 0.12 | Build, with the shop |
| 6 | In-booth shop (cart) | 1.44 | 1.50 | 0.27 | Build, small items only |
| 7 | Talk to a rep | 1.84 | 1.23 | 0.13 | Later |
| 16 | Booth analytics for the exhibitor | 0.52 | 1.47 | 0.08 | Sales feature: supplier's marketing manager scored it 2.0 |
| 18 | Passport stamps shared with supplier | 0.28 | 0.82 | 0.54 FLAG | Do not share visitors' hall paths with suppliers |

What changed the plan:
- The cart alone scores low with the business owner buying a A$58,000 truckmount (visitor 1.0). So the shop ships as
  one bundle: cart for small items, "Request a quote" plus finance calculator for items over A$5,000, and a show code.
- Passport stamps were flagged as harmful (0.54) when described as telling suppliers which halls a visitor walked.
  The hall already has a passport; keep it for visitors, give suppliers totals only. The totals-only wording was not tested.
- Top scores sit close together (0.61 to 0.68 combined); treat ranks 1-7 as one "worth building" group, not a strict order.

Full table: `jev/booth_enhancements.md`. Per-visitor breakdown was read from the run log `runs/booth_enhancements-20260929T103251Z.jsonl`
(ignored by git, local only).

## Exhibitors not on Shopify

- CARSI and RestoreAssist are not Shopify (Stripe/Next.js sites) and also refuse framing.
- Use a "Buy" button per product that opens their product page or a Stripe Payment Link in a new tab.
- WooCommerce exhibitors: WooCommerce Store API is the equivalent (not tested; no WooCommerce exhibitor yet).

## Not yet verified

- Whether the `source=cleanexpo247` cart attribute shows on the exhibitor's order screen (needs one real test order).
- Tokenless Storefront access limits per store (Shopify can rate-limit; fine for a hall, not load-tested).
- Whether an exhibitor has turned off Storefront API access; the panel must fall back to the `/cart/<variant>:1` link.

## Selling point for the offer sheet (once built)

"Visitors buy your products from inside your booth, on your own Shopify checkout. You keep 100% of the sale." Not in the PDF until the panel is live.
