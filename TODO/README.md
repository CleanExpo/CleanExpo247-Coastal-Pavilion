# TODO — CleanExpo247 founding-booth sales (parked 29/09/2026)

Goal: sell the empty booth and the sponsor slot in the live hall to outside suppliers.
Today all 5 named booths are Phill's own businesses (CARSI, RestoreAssist, 3 x CCW); outside revenue is $0.

Founder decisions already made (29/09/2026):
- D1 Prices approved ("Go Prices"): Founding Exhibitor A$490/month + GST (first 10, locked 12 months);
  Hall Sponsor A$1,500/month + GST (1 slot).
- D2 Payee is the Unite-Group Stripe account ("Connect to Unite-Group is perfect").
- D4 Offer terms approved ("terms good"): no lock-in after 12 months, cancel with 30 days notice;
  booth live within 48 hours of logo and video arriving. Prices re-confirmed ("Yes, prices are good").
- D3 Settings-repo sync (fleet B1) stays frozen until revenue passes break-even.

Update 29/09 (session 1e6e06fc):
- Founder: "Coming soon is ok for any STRIPE required pathways". Commit 706f433 replaces the NRPG hand-off
  (nrpg.business homepage has 0 mentions of booth/exhibit/expo) with "Founding booth · A$490 a month + GST ·
  online booking coming soon"; sponsor wall "A$1,500 A MONTH · COMING SOON". Local SMOKE/BOOTHS/SHOP pass.
  LIVE 29/09 (founder deploy dpl_BbpT5FRGXH7Hia9wVqwbvpPgNyeo): PASS:C5 on live; donectl verify
  booth-offer-coming-soon-2026-09-29 = PASS, O1-O6 PROVEN.
- Factory Line 2 piece 1, free drying calculator `tools/drying.html`: LIVE 29/09, PASS:CALC 7/7 on live;
  donectl verify factory-drying-calculator-2026-09-29 = PASS, K1-K4 PROVEN. Plan: docs/factory/intent.md.
- Founder: CARSI and RestoreAssist Stripe accounts are set up, so their booth shops (which link to
  carsi.com.au and restoreassist.app) take payment today.
- Founder: CCW's new CRM/ERP lives in the Unite-Group repos; the hall should connect to it (leads + orders
  tagged source=cleanexpo247). Mapped in 06-ccw-erp-connection.md: no live ERP to connect to yet.

Do in this order:
1. [ ] `01-stripe-payment-links.md` — founder makes 2 payment links in the Unite-Group Stripe dashboard.
2. [ ] `02-hall-wiring.md` — agent connects the links to the hall, deploys, checks live.
3. [ ] `03-outreach.md` — founder sends the offer sheet to suppliers (can start before 1 and 2).
5. [x] `05-booth-shopping.md` — LIVE 29/09 (commit 7914dc1): CCW, CARSI and RestoreAssist booth shops.
   Done contract booth-shops-2026-09-29: 6/6 PROVEN on live at 7914dc1 (donectl verify 10:51Z).
   Still open: expo discount code (needs CCW to create one), rep chat, product comparison, and a real test
   order to confirm the `source=cleanexpo247` tag shows on CCW's order screen.
4. [ ] `04-cpd-idea.md` — round 2: CARSI CPD hours for seminar attendance (needs founder confirmation).

Offer sheet (ready): `docs/sales/CleanExpo247-Founding-Exhibitor.pdf` (1 page, commit 6549a07).
