# Summary: TradeHall full journey audit, 23/12/2026

**0 of 5 journeys are LIVE AND PROVEN.** The repairs are on a branch, the audit ran on a MacBook, and the hall could not be walked at its
live address. A local pass is never a live pass.

## What a person could not do before, and can on this branch

| A person | Before | On this branch |
| --- | --- | --- |
| Adds two items at once | Two carts opened, and one item was lost from the checkout | One cart holds both |
| Adds an item when the reply is lost | The page said it had failed, though the shop had it | It says that it could not confirm, and to check the quantity first |
| Reloads, or visits the calculator and comes back | The link to the cart was gone | The cart is still there in that tab |
| Goes back to an earlier page of the hall | Stamps were wiped, and an old cart could show | The tab's record counts |
| Reads a demo card | It offered a callback and a "passport note" that nothing kept | It offers only what works |
| Tries a booth under a new name | It kept the last supplier's shop and links | It carries only what was typed |
| Changes pod, or types during a slow start | The words were lost | They are kept until the page is reloaded |
| Previews a booth from Level 2 | The booth was out of sight, a floor below | The visitor is taken to it |
| Meets a 3D or music file that never arrives | The page waited for ever | The hall opens without it, or says what to do |
| Presses "Reload the hall" or "Read about the hall" | The link pointed outside the hall | It works |
| Uses a touch screen | The page told them to press keys | It names the buttons on the screen |
| Types an impossible reading in the calculator | It gave a figure | It says which reading to check |

## What the two auditors found

Every check of both auditors passes on the commit named in `coverage-matrix.md`, on desktop, tablet and phone. A pass from Codex also needs
a good picture; the ones it did not accept are listed there, and a journey with such a picture is marked NOT PROVEN.

What is left is on UNI-4269. It is mostly look and wording, which are the owner's to decide: the booth sign is cropped on a phone, a button
covers part of a sign on a tablet, and some sentences describe services that do not run yet.

## What still stops the hall being proven live

1. **The way in did not answer.** At 02:50 AEST the hall's address on nrpg.business gave 503.
2. **The auditors have no entry to use there.**
3. **Enquiries are switched off on purpose**, so nothing a visitor asks reaches a person.

## What a merge changes

Only the page, the calculator, the music file and the checks. The access check, the enquiry route and the site's settings are not touched.
The hall on main opens only through NRPG, so the way in there has to answer before a release.

## To make a journey LIVE AND PROVEN

1. Merge this branch, and release it once the NRPG entry answers.
2. Give the auditors an entry to use.
3. Both auditors run the same journeys at the live address, on the released commit. No real order is placed.
