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
