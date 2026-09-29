# Plan: first gamification slices (for founder approval)

Status: WAITING FOR FOUNDER APPROVAL, 29/09/2026. Built from the JEV ranking in `intent.md` (jev 7884674).

## The constraint that decides the order

The live hall saves nothing and knows no one (`LIVE.db` is null on Vercel; no sign-in). Anything that needs
to remember a person across devices, collect entries or hand out prizes needs storage, a privacy policy and
terms first. Those are founder-gated. So the order is: what works in the browser alone first, then what
needs a backend.

## Slice 1: Booth skill quiz + a passport that remembers (build first)

- JEV rank 5 (quiz, 0.670) and it makes rank 4 (zone quest) and rank 12 (passport badge) possible.
- Each booth gets 3 technical questions (for example, the right dehumidifier for a Class 3 loss). All 3 right
  earns that booth's badge. The passport and badges are saved in the visitor's own browser (localStorage), so
  they survive a reload on the same device. No server, no personal data.
- Questions come from each exhibitor (CCW, CARSI, RestoreAssist first) and are checked by Phill before going
  live. For paying exhibitors, this becomes part of the booth.
- Tests first: `jev/probe_quiz.cjs` against the live hall must FAIL before the build (no quiz; stamp lost on
  reload), then PASS locally: answer 3 right, badge shows, reload, badge and stamps still there, 0 page errors.
  SMOKE, BOOTHS, SHOP and DETECT must still pass.
- Size: about 1 day. Cost: $0.

## Slice 2: Moisture map challenge (JEV rank 2, 0.742)

- A flooded room in 3D. The visitor reads the moisture meters and paints the wet area. The score is how closely
  the map matches the true wet area. Pure skill, scored by the code, so there is no judging dispute.
- First version: score and personal best saved in the browser. "Monthly prize: sponsor coming soon".
- Prizes switch on only after storage, terms and the lawyer's "pure skill" check (D2).
- Size: about 3 days. Cost: $0.

## Sales item (no code): sponsored competitions (JEV ranks 1-3, exhibitor value 1.70-1.81)

- Add "Sponsor a monthly competition" to the offer sheet as an add-on to the A$490 booth and the A$1,500
  sponsor slot. Price: founder decision (Q1).
- The judged job competition (rank 1) can start by email before any hall code: entries are sent to an address
  Phill chooses, a named panel judges on published criteria, and the winner goes on the Honour Board.
  Needs terms and a contact address (Q2).

## Yearly awards (rank 9)

- Content only at first: publish the 4 categories and how to nominate in the Awards Gallery (index.html 470).
  Nominations need a form and storage, so they wait on the backend.

## Gated for the founder

- Q1: price of a competition sponsorship.
- Q2: contact address for competition entries and nominations.
- Terms and conditions, and a lawyer's check of "pure skill", before the first real prize (D2).
- A privacy policy and a backend with sign-in before anything is saved about a person across devices.
- Every deploy (`./deploy.sh` is blocked for the agent).

## Later (JEV ranks 14-18)

Crew challenge, visitor levels, CARSI discount, return streak and leaderboard. All score below two of the plain
safe controls, and all need a backend. Rework "New product unveil" (harmful 0.29) without the first-come limit.
