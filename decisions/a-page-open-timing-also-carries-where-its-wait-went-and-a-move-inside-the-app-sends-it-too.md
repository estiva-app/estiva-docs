# A page-open timing also carries where its wait went — sign-in, the app's code, the copy, Estiva ID and the relay with their counts, and the app's own work — and whether the browser had anything kept, and a move inside the app sends it too

- Date: 2026-12-08
- Status: Accepted
- Decided by: Miky, in the shaping session of "Every open says where its time went" (2026-12-08; his three calls are Decisions on that project's Journal), and by merging this record's PR
- Area: Infrastructure
- Amends: [a-page-open-timing-also-carries-the-relays-last-answer-before-the-screen-was-current.md](a-page-open-timing-also-carries-the-relays-last-answer-before-the-screen-was-current.md), for the steps of the wait; and reverses one line of [a-page-open-timing-also-carries-when-the-copy-was-read-and-the-relay-asked-and-answered.md](a-page-open-timing-also-carries-when-the-copy-was-read-and-the-relay-asked-and-answered.md), "a click inside the app sends none"

## Who it affects

Miky and Katerina: each open Sentry logs for them gains a handful of
durations and two counts, and a move inside an app is logged with them too.
Nothing they see in the apps changes, and nothing about what they opened,
asked or read is sent. Katerina is not told separately before Ship or Peek
sends the new steps of her opens (Miky, 8 and 9 Dec 2026, at the kickoffs of
EVE-1 and EVE-4: "no need to say it to her"; this replaces "Katerina is told
what more her opens send before Peek sends it").

It came up on 8 Dec 2026. Miky asked for each screen's wait "broken into what
the time consist of", and the answer took a script and a day, because a real
open records no wait for Estiva ID at all. Three things the script could not
answer: why Miky's Peek Desk in a new tab is typically 7.2 s against the
script's 3.3 s; why Katerina's move to Ship's Topics took 18 s in the week of
19–25 Nov; and which opens had nothing kept in the browser, since a first
open and a new tab are one number today.

An outside company: nothing on the wire changes. A deployment that names no
place for timings still sends none.

## Context

- Since 8 Dec a Ship page load sends five moments inside the wait: when its
  saved picture showed, when the copy was read, the relay's first ask, its
  first answer and its last answer before the screen was current. They say
  *when* something happened, not how long each kind of waiting took, and they
  are sent on page loads only. Estiva ID's server drops them on a move inside
  the app.
- In the 8 Dec review a cold open asked Estiva ID to sign or decrypt about a
  hundred times, and Estiva ID was busy for 60–90% of the wait. No timing
  records a request to Estiva ID.
- Peek and Ship each know whether their copy on the device held anything
  before the open; nothing sends it. Leaf keeps no copy.
- In Ship a change of tab or filter on the same screen, and in Peek a DM
  opened on the Desk, are not timed at all.

## Decision

A page-open timing may also carry:

- **The steps of the wait**, each a whole number of milliseconds, which
  together add up to the wait:
  1. **sign-in** — the pass through Estiva ID's sign-in page, when the open
     went through it;
  2. **the app's code** — until the app's code was loaded and running;
  3. **the copy** — reading the copy on the device (Peek and Ship);
  4. **Estiva ID** — while at least one request to Estiva ID (a signature or a
     decryption) was waiting for its answer;
  5. **the relay** — while at least one request to the relay was waiting for
     its answer; a subscription counts until the relay says it has sent what
     it has stored, not while it then stays open for live updates;
  6. **the app's own work** — the rest of the wait.

  Each moment of the wait is counted in exactly one step: when two overlap,
  the one first in this list wins. So a moment in which the app waits for
  both Estiva ID and the relay is Estiva ID's.
- **Two counts**: how many requests to Estiva ID, and how many to the relay,
  the open started. Whole numbers.
- **Whether anything was kept**: in an app that keeps a copy on the device,
  whether it held anything before a page load. With the existing "a new tab,
  a reload, a click inside the app", this gives each open one of three kinds:
  nothing kept in this browser, a new tab or reload, or a move inside the app.
- **A move inside the app carries the steps and counts too**, timed from the
  click. This reverses "a click inside the app sends none". The five moments
  of 8 Dec stay as they are, on page loads only: they say when; the steps say
  how long. A chart of where the time went is drawn from the steps.
- **Every move counts as an open**: in Ship a change of tab or filter on the
  same screen, and in Peek a DM opened on the Desk, are timed like any other
  open.

Estiva ID's server builds all of it from its own list, as it builds the rest:
it drops a step that is not a whole number within the wait, a count that is
not a whole number, and the steps altogether when they do not add up to the
wait. They are never what was asked, signed, decrypted or opened: only
durations, counts and the kind of open. Everything else in the amended
records stands.

The project [Every open says where its time went](https://docs.estiva.app/architecture/every-open-says-where-its-time-went.html)
carries it out, Ship first; Peek and Leaf adopt it only once Ship's tally has
been measured against the speed kit's own record of every request.

## Rejected alternatives

- **A one-off measurement**: steps in Peek, five cold runs, the pages rebuilt
  once. Leaves the next slow open unexplained, and each later speed project
  would measure its own before and after by hand (Miky, 8 Dec).
- **Record every request as its own entry in Sentry.** Shows the most, but
  sends about a hundred entries per open, and each would name a request.
  Counts and durations answer the question.
- **Measure Estiva ID's work on its server.** Sees how long Estiva ID worked,
  not how long the person waited, and sees neither the relay nor the device.
- **More moments instead of steps.** Moments say when the first or last of
  something happened, not how long the open spent waiting on it while
  requests overlap; the review needed the second.

## Consequences

- A slow open, a move inside the app included, says which kind of waiting
  lost its time, and from which kind of open, so each speed project can be
  checked against what Miky and Katerina waited rather than the script.
- Each app tells the shared timer about its requests at the one place they
  already pass through. A request that goes around that place is counted as
  the app's own work, which is why the tally is measured against the speed
  kit before Peek and Leaf adopt it.
- More timings are sent, since moves within a screen now count; they stay
  inside the timings' own limits, apart from errors.
- Every further step is again a change to the list, reviewed as one.
