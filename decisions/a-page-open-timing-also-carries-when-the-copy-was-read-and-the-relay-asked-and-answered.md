# A page-open timing also carries when the app had read its copy on the device, when it first asked the relay and when the relay first answered, so a slow open says whether the device or the relay lost the time

- Date: 2026-12-08
- Status: Accepted
- Decided by: Miky, in the kickoff session of "A Ship screen reopened in a new tab is current within 3 s in Miky's own browser" (2026-12-08), and by merging this record's PR
- Area: Infrastructure
- Amends: [page-open-timings-go-to-sentry-named-by-the-person-built-from-an-allowed-list.md](page-open-timings-go-to-sentry-named-by-the-person-built-from-an-allowed-list.md), "What a timing holds", for three more numbers

## Who it affects

Miky and Katerina: each page open Sentry already logs for them gains up to
four step times beside the wait. Nothing they see in the apps changes, and
nothing new about what they opened is sent: these are durations of the same
open, from the same start as the wait.

It came up on 8 Dec 2026. Miky's first Ship opens that morning took 3.4 s in
his own browser, while the speed kit, run as him on the same PC, had every
Ship screen current in 1.1–2.7 s. Ship's timing is one total, so it could
not say whether his time went to his device or to the network. Miky: "I
want to make sure we are measuring apples to apples."

An outside company: nothing on the wire changes. A deployment that names no
place for timings still sends none.

## Context

- The list fixed on 19 Nov holds the wait and, in Peek, when its saved
  picture showed (`pictureMs`). Ship draws a saved picture too since "Ship
  opens instantly", but has never sent that number.
- The speed kit reads the same steps from the page itself (the copy read,
  drawn, the first relay ask, current), so the kit's runs and a person's real
  opens can only be compared step by step if the timing carries them.

## Decision

A page-open timing may also carry, each optional, each a whole number of
milliseconds from the same start as the wait and never past it:

- **the saved picture**, in every app that draws one (already on the list for
  Peek; Ship now sends it too);
- **the copy read**: when the app had read its copy on the device into the
  page;
- **the first ask**: when the app sent its first request to the relay;
- **the first answer**: when the relay's first answer arrived.

Estiva ID's server builds them from its own list, as it builds the rest, and
drops any that is not a whole number within the wait. They are sent only on
the open the page loaded with (a new tab, a reload); a click inside the app
sends none. Everything else in the amended record stands.

## Rejected alternatives

- **Treat step times as part of "how long until the page was ready", no
  record.** The list would grow without a record saying so (Miky, 8 Dec).
- **Keep one number and split the steps only in the speed kit.** The kit's
  fresh browser on the same PC cannot show what a person's own browser does
  with a large copy and other tabs open beside it, which is the gap.

## Consequences

- A slow open in Sentry says which step lost the time; a fix is chosen from
  that, and the speed kit can then measure the same step.
- Every further step is again a change to the list, reviewed as one.
