# A page-open timing also carries its longest freeze — how long the page could not respond, when that began, and the total — so a slow wait can be told from a page that was too busy to read the answer

- Date: 2026-12-18
- Status: Accepted
- Decided by: Miky, in a Claude session on "Peek's Desk waits on the relay's information page" (EVE-10, 2026-12-18; his call is a Decision on the issue), and by merging this record's PR
- Area: Infrastructure
- Amends: [a-page-open-timing-also-carries-its-slowest-relay-request.md](a-page-open-timing-also-carries-its-slowest-relay-request.md), for one more group of fields

## Who it affects

Miky and Katerina: each open Sentry logs for them gains three durations. Nothing they see in the apps changes. What leaves the device now also says how long the page was frozen during the open. It never says what was on the screen, what the code was doing, or the name of any file, person, team or function.

It came up on 18 Dec 2026. Miky's opens of Peek's Desk waited 3.5–4.5 s, and Sentry put the wait on one relay request, the information page. The relay had answered it quickly. The page itself was frozen: its own code ran for over 4 s without a pause, so the answer could not be read. A recording made by hand in his browser showed it; nothing the apps send could.

An outside company: nothing on the wire changes. A deployment that names no place for timings still sends none.

## Context

- A request counts as waiting from when it is asked until the app reads the answer. While the page is frozen it cannot read one, so a freeze looks like a slow relay.
- The speed kit, signed in as Miky, froze for 0.6–2.3 s where his own browser froze for more than 4 s. A test run shows that a freeze exists, not how long a person waits in it.
- Browsers built on Chromium (Edge and Chrome, which Miky and Katerina use) report each stretch of 50 ms or more in which a page could not respond. Safari and Firefox do not.

## Decision

A page-open timing, a page load or a move inside the app, may also carry its **freezes**, the stretches inside the open in which the page could not respond:

- **the longest one**: a whole number of milliseconds, clipped to the open;
- **when that one began**: whole milliseconds from the start of the open;
- **all of them together**: whole milliseconds, never longer than the open.

A browser that does not report them sends none of the three, so a missing freeze is never read as no freeze.

Estiva ID's server builds them, like every other field, from its own list, and drops whatever does not fit it. An app sends them once it is on the shared package that keeps them. Everything else in the amended record stands, including that each further field is a change to the list, reviewed as one.

## Rejected alternatives

- **The longest freeze only.** It says that a page froze, but not whether the freeze covers the slow request, which is the question that took a recording to answer.
- **Also what the code was doing: the script and function behind the freeze.** The browser names only where the stretch started, which for this one was a database callback that says nothing about the cause. The speed kit names the functions, on a test run, without sending anything.
- **Leave it to the speed kit.** It showed a freeze of about 2 s and not the 4 s Miky waited.

## Consequences

- A slow relay wait in a real open says whether the page was frozen while it waited.
- A freeze in a real open is seen in Sentry without anyone making a recording. The code behind it is found with the speed kit.
- Opens in Safari and Firefox carry no freeze.
- Every further field is again a change to the list, reviewed as one.
