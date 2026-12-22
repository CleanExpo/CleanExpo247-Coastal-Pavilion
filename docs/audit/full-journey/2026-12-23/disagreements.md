# Where the two auditors disagreed: TradeHall, 23/12/2026

Lane A (Claude) had passed each of these. Codex did not, and was right each time. Each now has a test that fails on the earlier page.

| Journey | What Codex saw | Test |
| --- | --- | --- |
| J1 | The passport button let a visitor into the lounge without the wristband that the door asks for | `hall.spec.ts`, "visits all twelve zones" |
| J2 | An old count and total stayed on the card while more was being added, and after a failed look | `booth.spec.ts`, "the old figures go the moment more is asked for" |
| J2 | A cart that was paid for or expired was replaced without a word | `booth.spec.ts`, "a refusal is not counted" |
| J2 | A reload lost the link to the cart | `booth.spec.ts`, "the cart is still there" |
| J3 | What a supplier typed during a slow start was replaced by another business's details | `booth.spec.ts`, "nothing typed is lost to a slow start" |
| J3 | A preview asked for from Level 2 left the supplier upstairs | the same test |
| J4 | An emptied first reading left blank figures and no reason | `drying.spec.ts`, "a half-typed second reading" |
| J5 | A music file that never arrives kept everybody out | `hall.spec.ts`, "a music file that never arrives" |
| J1 | An earlier page of the hall, brought back with the Back button, wiped stamps that a later page had collected | `hall.spec.ts`, "an earlier page that comes back" |
| J2 | The same earlier page could show a cart that had closed, or link to one the tab had replaced | `booth.spec.ts`, "an earlier page that comes back" |
| J2 | A slow answer about an old cart wrote over a newer one (the independent review blocked on this) | `booth.spec.ts`, "a late answer about one cart" |
| J2 | After one refused save, a page went on writing the cart number that it no longer read | `booth.spec.ts`, "a page the browser refused to store for" |

## One fault, six times

| Kind | Where it showed |
| --- | --- |
| A page trusted its own memory, or a late answer, over the tab's record | reload, stamps, closed cart, late answer, refused save, refused look |

Repairing each case brought the next one, so the design was changed. Every question to the shop carries the cart number it was asked about.
One function applies answers, and only if the tab still has that cart. A page that cannot trust the record does not write it.

## Where lane A did not follow Codex

Codex built a reply in which the shop names one cart and links to another, and showed that the page believes it. Both parts come from one
object that the shop itself makes. To compare them the page would have to guess how the shop writes its checkout addresses. That cannot be
checked without making a real cart, and a wrong guess would hide every checkout. It is a known limit, on UNI-4269.

One of lane A's own tests passed on the old page, so it measured nothing: the visitor in it was standing against a wall. It was rewritten and
now fails there.

## Found after the last judgement

The second auditor's picture and log judgement is of commit df5d2268. Later searches of the code found four more faults, repaired in
the commits after it. Both auditors' tests were run again on the repaired page; the pictures were not judged again.

| Fault | Test that failed on the page before the repair |
| --- | --- |
| A cart number that differed only after its question mark counted as unchanged, so a late answer could write over the newer one | `booth.spec.ts`, "a late answer about one cart" |
| A 503 that carried "no cart" was read as the shop closing the cart, and a second cart could be started | `booth.spec.ts`, "an answer that is not whole" |
| The booth form was open while the page was still arriving, and what was typed then was overwritten | `booth.spec.ts`, "nothing can be typed while the page itself is still arriving" |
| After the browser refused one look at the record, a page fell back on its own older cart and added to it | `booth.spec.ts`, "a page that cannot read the tab’s record" |

The number is now compared to its last letter, also when the question fails, and no reply counts unless the shop answered with success.
A page that has once seen the tab's record, and is then refused a look at it, now shows no cart and adds nothing until it can read it again.
The booth form is now closed in the page itself, and opens once the hall has loaded and filled it in.
