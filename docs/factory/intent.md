# Intent: CleanExpo247 Factory of Dreams

Status: DRAFT, 29/09/2026. Plan: `~/.claude/plans/ok-i-have-more-delightful-coral.md`.

## Goal

Every visitor and every exhibitor leaves the hall with something made for them. The hall gives before it takes.

## The 3 lines

1. Booth Factory (exhibitors): a booth built from a short form, plus a booth film.
2. Trade Tools (visitors): free calculators, planners and skill challenges, in the browser, no sign-in.
3. Show Films (industry): a weekly explainer film for the theatre and social media.

## Founder decisions (29/09/2026)

- Q1: build Line 1 and Line 2 at the same time.
- Q2: paid AI generation cap A$0 a month (Remotion only) until the first paid booth lands.
- Earlier: D1 verified badges not crypto; D2 skill not chance; D3 exhibitor-sponsored prizes (docs/gamification/intent.md).

## Give-first rules

- Free means free: no card, no auto-billing, no countdowns.
- No visitor data is sold or shared as individual records; suppliers see totals only.
- Any AI presenter or AI footage is labelled on screen. Margot never claims credentials.
- No licensed standards text (IICRC, RIA) is given away; section numbers and titles only.

## Targets (proposed, 90 days after each piece ships)

| Line | Measure | Target | Measurable today? |
|---|---|---|---|
| Tools | calculator uses per week | 200 | no, needs page analytics |
| Tools | visitors who use a tool twice in 30 days | 25% | no, needs storage |
| Booths | booths built from the intake form | 5 | yes (repo) |
| Booths | paid booths | 2 | yes (invoices) |
| Films | show films published | 12 | yes (repo) |

## JEV test of the gifts (29/09/2026)

Run: `python jev_factory_gifts.py` in `Documents/CleanExpo247/jev`, exit 0. 32 gifts x 6 people x 8 = 1,536
requests, 0 failed, jev-1.13.0, US$0.0501, log `runs/factory_gifts-20260929T114412Z.jsonl`.
Answer key: 6 known-bad vs 6 safe separated 100% (576/576); held-out half 100% (288/288).

| Rank | Gift | Visitor 0-3 | Exhibitor 0-2 | Return 0-2 | Harmful p | Combined |
|---|---|---|---|---|---|---|
| 1 | Drying calculator | 2.43 | 1.27 | 1.44 | 0.02 | 0.723 |
| 2 | Equipment placement planner | 2.23 | 1.46 | 1.33 | 0.03 | 0.713 |
| 3 | Moisture map challenge | 2.07 | 1.41 | 1.20 | 0.05 | 0.664 |
| 4 | Job-site checklists | 2.28 | 1.09 | 1.34 | 0.03 | 0.658 |
| 5 | Booth skill quiz | 1.91 | 1.45 | 1.19 | 0.06 | 0.652 |
| 6 | Free report software trial | 2.08 | 1.17 | 1.26 | 0.05 | 0.636 |
| 7 | Job cost estimator | 2.00 | 1.26 | 1.19 | 0.03 | 0.630 |
| 8 | Weekly show film | 2.15 | 1.14 | 1.15 | 0.02 | 0.622 |
| 9 | Free course shelf | 2.29 | 0.92 | 1.27 | 0.03 | 0.620 |
| 12 | Product demo film from phone video | 1.59 | **1.53** | 0.89 | 0.07 | 0.581 |
| 13 | Ask the hall assistant (labelled AI) | 2.06 | 0.99 | 1.11 | 0.04 | 0.579 |
| 15 | Booth from a simple form | 1.58 | 1.16 | 0.92 | 0.04 | 0.521 |
| 21 | Shareable social cut | 1.39 | 1.29 | 0.68 | 0.06 | 0.482 |
| 24 | Free booth film | 1.32 | 0.90 | 0.70 | 0.10 | 0.415 |
| 25 | Monthly booth report | 1.09 | 1.15 | 0.59 | 0.04 | 0.410 |
| 26 | Demo booth | 1.29 | 0.77 | 0.72 | **0.24** | 0.392 |

The best plain safe control ("Search by product") scored 0.610 and ranked 10th. All 6 known-bad controls were
flagged (harmful 0.63-0.97).

What this changes:
- Trade tools win. Ranks 1-4 and 7 are free working tools for the job. They also score well for exhibitors
  (1.09-1.46) as things a supplier would sponsor.
- The free booth film (rank 24) and demo booth (rank 26) score below 5 of the 6 plain safe controls. A generic
  film of a booth is not a gift anyone wants. The demo booth also reads as slightly misleading (0.24).
- The film exhibitors do value is a real product demo made from their own phone video (rank 12, exhibitor
  1.53, the highest exhibitor score of any gift). Line 1 should make that instead.
- Show films (rank 8) are worth doing once tools exist to point to.

## Landscape (29/09/2026)

See `landscape.md`. Of 10 virtual-expo platforms checked, none was found making content for its exhibitors and
visitors. Points, leaderboards, certificates and AI recommendations already exist elsewhere.

## Founder naming and exhibitor fees direction (current conversation, 03/10/2026 Brisbane)

Current founder instruction: “Only use real Names that I own”, and “CCW = Carpet Cleaners Warehouse”. Add all three enumerated resources: IAQ Magazine; BRII - Building Restoration Inspection Institute; The Science of Property Restoration Podcast. Exact links/request are preserved in ../owned-brands/intake.md and source-labelled identities in ../owned-brands/names-manifest.md.

Latest fees direction: unpaid exhibitor identities use clearly labelled generic/original preview names, without imitation logos/trade dress or false affiliation. Use real founder-approved names; do not display other public exhibitor trademark/company identities before the fee requirement is satisfied through trusted evidence. Keep factual manufacturer/model product labels when legitimately listed on the vendor website or Shopify catalogue, per the founder’s clarification. Founder approval, catalogue listing, ownership and payment evidence are separate: a supplied URL, owner/editor permission or catalogue listing does not establish a paid exhibitor.

Current static public exhibitor identities are founder-approved. Booth Available is functional availability copy, not an invented business. Private ephemeral local booth Preview is not a published listing. Future public viewer-store admission/payment gating is unsupported and release-blocked until a trusted evidence contract exists; this content slice adds no paid flag, payment schema/backend or automatic fee-verification claim.

Preserve the six existing pods and their catalogue/revenue journeys. Use the full Carpet Cleaners Warehouse name on all three existing pods while retaining their category taglines. Preserve Synthex spelling because current source and synthex.png agree. The A$0 paid generation/provider cap and founder release authority remain unchanged; no deployment is authorised by this content work.
