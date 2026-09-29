# 01 Stripe payment links — founder action (about 5 minutes)

Why the founder: this computer's safety check blocks agents from creating live Stripe objects
("Real-World Transactions") and from searching for Stripe keys ("Credential Exploration").

Account: Unite-Group, `acct_1SK3Z3…` per `~/.claude/skills/library/connections.md`.
Do NOT use the key in the Mac Mini `~/.hermes/.env`: it is the Synthex account `acct_1SzE5K…`
(checked 29/09 via GET /v1/account). Do NOT rename the Synthex account; it may take Synthex payments (not checked).

Steps. The dashboard labels below are from memory, not checked against Stripe today; they may read slightly differently.
1. Product catalogue > Add product: "CleanExpo247 Founding Exhibitor", A$490.00, Recurring, Monthly, price excludes tax.
2. Add product: "CleanExpo247 Hall Sponsor", A$1,500.00, Recurring, Monthly, price excludes tax.
3. For each: create a payment link. Turn on automatic tax collection, required billing address and business tax ID collection.
   Limit payments: 10 for Founding Exhibitor, 1 for Hall Sponsor.
4. Check the public business name on the checkout preview reads Unite-Group or CleanExpo247.
5. Paste both URLs into `02-hall-wiring.md` and tell the agent "wire the links".

Confirm first: the account is set up for Australian GST in Stripe Tax. Unite-Group Nexus Pty Ltd
(ABN 95 691 477 844) is GST-registered from 01/10/2025 (ABR, checked 30/08/2026).
Known gap: the "Clean Expo 247" business name is registered to the McGurk Family Trust, not Unite-Group Nexus.
