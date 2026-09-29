# 06 Connect the hall to CCW's new CRM/ERP (researched 29/09/2026)

Founder 29/09: "We are also building CCWs new CRM/ERP that project is in the Unite-Group Repos to connect to".

## Where the ERP is today (checked 29/09/2026)

| Check | Result |
|---|---|
| Repo | `github.com/CleanExpo/CCW-CRM`, main at `c5381fd9` (29/09 00:59Z). Local `D:/CCW-ERP-CRM` is stale at `d0d72ec4` (31/08). |
| Latest GitHub deployment | `6724175921`, environment `staging`, by Muzamal9900, state **failure**, target `https://staging.ccw-erp.com` |
| `ccw-erp.com`, `staging.ccw-erp.com` via public DNS 1.1.1.1 | **DNS name does not exist** (control `cleanexpo247-hall.vercel.app` resolves) |
| `https://ccw-crm-web.vercel.app/api/health` | 404 `DEPLOYMENT_NOT_FOUND` |
| Unite-Group Vercel team, project search "ccw" | 0 projects (control search "cleanexpo" finds `cleanexpo247-hall`) |

So there is no running ERP for the hall to connect to yet. Not checked: other Vercel accounts, DigitalOcean, or a domain not named in the repo.

## What the ERP needs so hall sales and leads land in it

1. **Keep the hall tag on Shopify orders.** Hall carts carry the cart attribute `source=cleanexpo247`, which Shopify
   stores on the order as `note_attributes`. The ERP imports orders by pulling `/orders.json`
   (`POST /api/integrations/shopify/import-orders`, nightly cron `max_orders=25`), but `importShopifyOrderToErp`
   in `src/lib/.../shopify-ops.ts` never reads `note_attributes`, so the tag is dropped.
   Ask: save `note_attributes.source` on the imported order (or as a tag) so CCW can report hall sales.
2. **Receive hall callback requests.** The hall's "Request a callback" form collects booth, name, business,
   contact, note and time, but today saves only to the hall's own database. The ERP has no public lead route
   (`contact-submissions` and `demo-requests` are GET only; `/api/webhooks` needs an HMAC signature and only logs
   `task.*` events). Ask: one POST route for leads with a per-source secret and rate limit; the hall posts to it.
3. **A live address.** Tell the hall the production URL once `ccw-erp.com` (or another domain) resolves.

## Owners

- Items 1-3: CCW-CRM developer (latest deployer: Muzamal9900). Blocking: the connection, not hall sales.
- Hall side (agent): once 2 and 3 exist, point the callback form at the route and add a live check that a test lead arrives.
