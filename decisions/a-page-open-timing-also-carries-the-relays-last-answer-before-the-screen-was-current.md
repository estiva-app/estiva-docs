# A page-open timing also carries when the relay last answered before the screen was current, so the time after its first answer splits into relay rounds and work on the device

- Date: 2026-12-08
- Status: Accepted
- Decided by: Miky, in the session of "A Ship screen reopened in a new tab is current within 3 s in Miky's own browser" (2026-12-08), and by merging this record's PR
- Area: Infrastructure
- Amends: [a-page-open-timing-also-carries-when-the-copy-was-read-and-the-relay-asked-and-answered.md](a-page-open-timing-also-carries-when-the-copy-was-read-and-the-relay-asked-and-answered.md), for one more number

## Who it affects

Miky and Katerina: each page load Sentry logs for them gains one more duration. Nothing they see in the apps changes, and nothing about what they opened is sent.

It came up on 8 Dec 2026, from the first of Miky's own opens carrying steps: a Ship reload had its copy read at 0.96 s and the relay's first answer at 1.58 s, and was current at 4.09 s. The 2.5 s after the first answer could be more relay rounds in the catch-up, or his device drawing; the steps could not say which.

An outside company: nothing on the wire changes.

## Context

- Since 8 Dec a page load sends when the copy was read, the first relay ask and the relay's first answer. A catch-up asks the relay several times, and only the first round was timed.
- Read on Miky's reload that day: the relay's first round took 0.2 s, and the screen was current 2.5 s after it.

## Decision

A page-load timing may also carry **the last answer**: when the relay's last answer that arrived before the screen was current came in, a whole number of milliseconds from the same start as the wait, and never past the moment the screen was current. Built and sent like the other steps: optional, page loads only, from the server's own list. Everything else in the amended record stands.

## Rejected alternatives

- **Split it with the speed kit only.** The kit's fresh browser on the same PC is the gap this work is measuring against; the question is what Miky's own browser does (Miky, 8 Dec).

## Consequences

- A slow open says whether it waited on the relay's catch-up or on the device after the last answer, and the fix follows from that.
