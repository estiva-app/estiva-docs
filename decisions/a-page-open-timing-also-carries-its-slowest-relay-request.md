# A page-open timing also carries its slowest relay request — how long it waited, what kind of request it was, and what kinds of thing it asked for — so a slow relay wait can be pinned to one request

- Date: 2026-12-17
- Status: Accepted
- Decided by: Miky, at the kickoff of "Peek's open timing says how long its slowest relay read took" (EVE-9, 2026-12-17; his call is a Decision on the issue), and by merging this record's PR
- Area: Infrastructure
- Amends: [a-page-open-timing-also-carries-where-its-wait-went-and-a-move-inside-the-app-sends-it-too.md](a-page-open-timing-also-carries-where-its-wait-went-and-a-move-inside-the-app-sends-it-too.md), for one more group of fields

## Who it affects

Miky and Katerina: each open Sentry logs for them gains one duration, one word from a fixed list, one yes or no, and a short list of event kinds. Nothing they see in the apps changes. What leaves the device now includes, for one request per open, the *kinds* of event it asked for, for example 9 (messages) or 30851 (issues). It never includes which events, whose, or in which team. Katerina is not told separately, as with the other steps (the amended record).

It came up on 17 Dec 2026, from the rebuilt open-time pages (EVE-7). In about a third of Miky's Peek Desk opens in a new tab, 9–16 Dec, the wait was 4.1–4.7 s, of which 3.5–3.9 s was waiting on the relay over the same 8–9 requests a fast open makes. The speed kit, signed in as him, never shows that wait. Sentry keeps no per-request detail, so nobody can say whether one request held it, or which.

An outside company: nothing on the wire changes. A deployment that names no place for timings still sends none.

## Context

- Since 8 Dec an open sends how long it waited on the relay and how many requests it started, not how long any one of them took.
- A request on the live connection starts waiting when it is asked, so one asked before the connection is open also waits for the connection: a slow connect looks like a slow read unless the timing says so.
- The project that added the steps put "what each request asked for" out of scope, and turned down recording every request because each entry would name a request.

## Decision

A page-open timing, a page load or a move inside the app, may also carry its **slowest relay request**, the one whose wait inside the open was longest:

- **its wait**: a whole number of milliseconds, clipped to the open, never longer than the open;
- **its kind**, one word from a fixed list: a web read, a read on the live connection, a catch-up on the live connection, or the relay's information page;
- **whether it was asked before the live connection was open**, so its wait includes connecting;
- **the kinds of event it asked for**: at most 12 whole numbers from 0 to 65535, sorted. Never event ids, people, teams, tags, dates or text.

Estiva ID's server builds them, like every other field, from its own list, and drops whatever does not fit it. An app sends them once it is on the shared package that keeps them. Everything else in the amended record stands, including that each further field is a change to the list, reviewed as one.

## Rejected alternatives

- **Its wait and kind only, without the kinds it asked** (recommended at kickoff). It says which machinery to fix (the connection, a catch-up or a web read) and sends nothing about what was read. Miky chose to also say what was asked, so a slow request can be tied to the data it was reading.
- **Its wait only.** It says whether one request held the wait, but not where to fix it, the same gap the rebuilt pages hit.
- **Every request as its own entry.** Still about a hundred per open. One request per open answers the question.

## Consequences

- A slow relay wait in a real open says whether one request held it, which kind it was, whether it waited for the connection, and what it was reading.
- "What each request asked for" is no longer wholly out of the timings: for this one request, the kinds are sent.
- Every further field is again a change to the list, reviewed as one.
