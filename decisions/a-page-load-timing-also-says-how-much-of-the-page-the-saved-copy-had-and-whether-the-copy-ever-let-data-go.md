# A page load's timing also says how much of the page the saved copy had, and whether the copy has ever let data go to make room, so a page that lost its data is told apart from a first visit and from a slow relay

- Date: 2026-12-23
- Status: Accepted
- Decided by: Miky, in a Claude session on "Leaf's copy fills two thirds of its list limit after eight screens" (LEAFO-11, 2026-12-23; the call is a Decision on the issue), and by merging this record's PR
- Area: Infrastructure
- Amends: [a-page-open-timing-also-carries-where-its-wait-went-and-a-move-inside-the-app-sends-it-too.md](a-page-open-timing-also-carries-where-its-wait-went-and-a-move-inside-the-app-sends-it-too.md), for two more fields

## Who it affects

Miky and Katerina: each page load Sentry logs for them gains one word from a fixed list and one yes or no. Nothing they see in the apps changes. What leaves the device now includes whether this browser had saved all, some or none of what the page asked for. It never includes which page, which file, a title, an address or a count.

It came up on 23 Dec 2026, in the project that makes Leaf open instantly (LEAFO-11). Leaf's saved copy has limits, and past them it lets go of what was used longest ago. A page opened in the morning can then wait for the relay in the afternoon, and nothing says why.

An outside company: nothing on the wire changes. A deployment that names no place for timings still sends none.

## Context

- A timing already says whether the copy held *anything* before the page load. That cannot tell a page whose own data was let go from a page answered slowly.
- Counted on production on 23 Dec 2026, signed in as Miky with writes refused, starting from an empty copy: 66 saved lists after the first Leaf screen, 216 after 10, 245 after 20 and 307 after 40, of a limit of 500. Nothing was lost. The same screens with the limit at 250 lost 44 of the first screen's 66 lists.
- What a copy holds after weeks of real use is not known, because nothing reports it.
- "None of the page was saved" alone would also be true of a page never opened on this device before.

## Decision

A page load's timing, in an app that keeps a saved copy, may also carry:

- **how much of what the page asked for the copy had** when it was asked, one word from a fixed list: all, some or none;
- **whether the copy has let data go to make room** since it was last started empty: yes or no.

Only page loads carry them, as with whether the copy held anything. Estiva ID's server builds them, like every other field, from its own list, and drops whatever does not fit it. Leaf sends them first; Peek and Ship may once they are on the shared package that keeps them. Everything else in the amended record stands, including that each further field is a change to the list, reviewed as one.

## Rejected alternatives

- **Only whether the copy has let data go.** It warns that a limit was reached, but not whether the page opened was the one that lost out.
- **Send nothing, and drop the check.** Nothing new would leave the device, but a copy that fills up after weeks would be found only when Miky notices a slow page and someone measures it as him.

## Consequences

- A slow load reads three ways: the page was saved (the wait is elsewhere), it was not and the copy never let anything go (a first visit), or it was not and the copy has (its data may be gone).
- The last one is a hint, not proof: a first visit in a copy that has let data go looks the same.
- Every further field is again a change to the list, reviewed as one.
