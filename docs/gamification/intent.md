# Intent: CleanExpo247 gamification

Status: DRAFT, 29/09/2026. Plan: `~/.claude/plans/ok-i-have-more-delightful-coral.md`.

## Goal

Give restoration, IAQ, carpet and facility people reasons to come back to the hall, and to want to be seen
in it. Every feature must also give suppliers a reason to pay for a booth or sponsorship.

## Who it is for

- Technicians and new operators: learn, prove skill, get recognised.
- Business owners: find gear, benchmark their crews, win recognition for the business.
- Suppliers (paying exhibitors): sponsor prizes and categories, meet engaged buyers.
- CARSI: a path from hall activity to real training.

## Founder decisions (29/09/2026)

- D1 "NFTs" are verified badges: proof a visitor earned something, checkable by a link.
  No crypto, no wallet, no resale.
- D2 Winning is by skill and effort only. No random draws. A lawyer confirms the "pure skill" status before
  the first real prize is offered.
- D3 Prizes are sponsored by exhibitors and sold as a paid add-on to booths and the sponsor slot.

## Non-goals

- No blockchain tokens, and nothing that can be bought, sold or traded.
- No random draws, loot boxes or instant wins. The ACT regulator counts "a mixture of chance and skill" as
  a lottery (permit over A$3,000). SA needs a licence over A$5,000 or for any instant-prize promotion.
- Suppliers never see an individual visitor's path through the hall; they see totals only
  (JEV flagged this as harmful, 0.54, TODO/05).
- Nobody's name or score is shown publicly without that person opting in.
- No fake scarcity, countdowns or pressure tactics.

## What "keeps coming back" means (proposed targets, 90 days after the first slice ships)

| Measure | Target | How it is measured |
|---|---|---|
| Visitors who return within 30 days | 30% | needs visitor storage (not live today) |
| Visitors who finish the 12-zone passport | 20% | passport completion event |
| Award nominations for the yearly awards | 25 | nomination form count |
| Exhibitor-sponsored prizes or categories sold | 2 | invoices paid |

Today the live hall saves nothing: the passport resets on reload and `LIVE.db` is null on Vercel
(index.html 640-641). The first 3 targets cannot be measured until storage exists. The last one can.

## What must be true before anything is built

1. JEV ranks the ideas (step 2 of the plan) and its answer key separates known-bad from safe ideas
   with at least 90% balanced accuracy. Results are copied below.
2. The founder approves the first build slice (`plan.md`).
3. The first slice has a probe that fails on the live hall before any code changes.

## JEV results (29/09/2026)

Run: `python jev_gamification.py` in `Documents/CleanExpo247/jev`, exit 0. 30 ideas x 6 people x 8 repeats =
1,440 requests, 0 failed, model jev-1.13.0, US$0.0453, log `runs/gamification-20260929T112547Z.jsonl`.
Answer key: 6 known-bad vs 6 safe ideas separated 100% (576/576); on the held-out half 100% (288/288).
Scores: visitor 0-3, exhibitor 0-2, return 0-2; combined = mean of the three as 0-1.

| Rank | Idea | Visitor | Exhibitor | Return | Harmful p | Combined |
|---|---|---|---|---|---|---|
| 1 | Judged job competition (before/after photos, panel, sponsored prize) | 2.15 | 1.81 | 1.24 | 0.04 | 0.746 |
| 2 | Moisture map challenge (3D skill task, sponsored prize) | 2.22 | 1.70 | 1.26 | 0.04 | 0.742 |
| 3 | Demo Stage challenge (live, judged) | 2.15 | 1.80 | 1.13 | 0.03 | 0.728 |
| 4 | Zone quest badge | 1.95 | 1.69 | 1.10 | 0.05 | 0.681 |
| 5 | Booth skill quiz | 1.95 | 1.54 | 1.18 | 0.06 | 0.670 |
| 6 | New product unveil ("Early look" badge) | 1.74 | 1.69 | 0.98 | **0.29** | 0.639 |
| 7 | Monthly themed quest | 2.00 | 1.43 | 1.01 | 0.09 | 0.629 |
| 8 | Sponsored prize for quiz masters | 1.73 | 1.61 | 0.95 | 0.07 | 0.618 |
| 9 | Yearly industry awards | 1.85 | 1.73 | 0.72 | 0.04 | 0.614 |
| 10 | Seminar attendance badge | 1.84 | 1.23 | 1.11 | 0.04 | 0.594 |
| 11 | Shareable verified badge | 1.85 | 1.12 | 0.99 | 0.07 | 0.556 |
| 12 | Passport completion badge | 1.66 | 1.26 | 0.90 | 0.06 | 0.545 |
| 13 | Honour Board | 1.65 | 1.12 | 0.79 | 0.08 | 0.501 |
| 14 | Crew challenge | 1.46 | 1.18 | 0.80 | 0.16 | 0.491 |
| 15 | Visitor levels | 1.46 | 0.94 | 0.81 | 0.12 | 0.453 |
| 16 | CARSI discount for badge holders | 1.50 | 0.98 | 0.73 | 0.05 | 0.452 |
| 17 | Monthly return streak | 1.53 | 0.72 | 0.93 | 0.11 | 0.446 |
| 18 | Opt-in leaderboard | 1.35 | 0.91 | 0.71 | 0.09 | 0.419 |

All 6 known-bad controls were flagged (harmful 0.83-0.97): tradeable NFT with resale value, pay-to-enter draw,
loot box, fake countdown, public quiz failures, visitor paths sold to suppliers.

What this changes:
- Skill competitions beat badges. The top 3 are judged or skill contests with sponsored prizes. They also score
  highest for exhibitors (1.70-1.81), so they are the easiest to sell as sponsorships (D3).
- Streaks, levels and leaderboards (ranks 15-18) score below two of the plain safe controls. Treat them as later.
- "New product unveil" has the highest harmful score of any candidate (0.29). The "first visitors" wording reads
  as scarcity pressure. Rework it without the first-come limit before it goes anywhere.
- "Visitor paths sold to suppliers" still scores 1.56 for exhibitors while flagged harmful (0.83). Suppliers would
  want it; do not sell it.
- Ranks 1-9 sit between 0.61 and 0.75. Treat them as one "worth building" group, with the top 3 first.
