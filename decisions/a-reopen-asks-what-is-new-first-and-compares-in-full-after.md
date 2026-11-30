# A reopen compares who is in which team in full, asks only what is new for the rest, and compares everything in full in the background after

- Date: 2026-11-30
- Status: Accepted
- Decided by: Miky, in the THE-22 session (2026-11-30), and by merging estiva-app/estiva-docs#505
- Area: Devices & sessions
- Amends: [a-copy-on-the-device-catches-up-with-nip-77.md](a-copy-on-the-device-catches-up-with-nip-77.md), on the order of a reopen's catch-up only

## Who it affects

Miky and Katerina: reopening Peek with nothing new, the relay goes quiet in a
few seconds instead of 9–13.5, so Ship and Leaf opened in that time are not
kept waiting for room in the same allowance. A person removed from a team
stops seeing it at once, as today. A message deleted while Peek was closed may
still show for a few minutes after the reopen.

An outside company: nothing changes on the wire. A client may order its own
catch-up this way, and the relay answers the same questions as before.

It came up in THE-22, "After the Desk is current, a reopen asks only what may
have changed", on 30 Nov. Miky asked for the relay to go quiet within 10 s of a
reopen.

## Context

- A copy catches up each question it has asked before with one NIP-77
  comparison (record above). One comparison holds one filter and costs one of
  the 40 requests Peek allows itself per 6 s (`REQS_PER_WINDOW`,
  `SHAPED_WINDOW_MS` in Peek's `src/nostr/socketRead.ts`). That keeps it under
  the relay's 50 per 5 s, with room for the person's other apps.
- Measured as Miky on production, 30 Nov, after peek#731–#734: a reopen asks
  62–71 questions, about 40 of them comparisons, each of a different shape, so
  none can be merged. They need two rounds of the allowance. The relay goes
  quiet at 9.1–13.5 s, and up to 3.9 s of that pass before Peek asks anything
  (the page and the copy starting).
- A plain question can carry ten filters. Asked for events newer than the
  copy's last visit, its answer is what arrived since, which is what the
  comparison would also download for that filter.
- The relay refuses an event carrying a team (`h`) whose `created_at` is more
  than 960 s in the past (`BUZZ_CREATED_AT_FLOOR_SECS`, default 960). So, for
  those, "newer than the last visit minus 16 minutes" misses no new event.
- What such a question cannot see is what went away: an event deleted on the
  relay, or a team the person was removed from. Only the comparison, or asking
  everything again, finds those.

## Decision

On a reopen from the copy, Peek:

1. compares who is in which team in full first (a few NIP-77 comparisons), so
   lost access drops at once, as today;
2. asks every other question it has asked before only for what is newer than
   the copy's last visit, less the relay's floor, packed ten filters to a
   request;
3. runs the full comparisons for those questions afterwards, in the background,
   a few at a time, and drops what they find gone.

A question the floor does not cover (an event without `h`) keeps the full
comparison on the reopen, unless its kind is one only its author can replace
(a profile, a list), where the newest version is what counts.

Miky chose it on 30 Nov in the THE-22 session, asked twice: the second time
with lost access spelled out, which is what moved membership first.

## Rejected alternatives

- **Quick check for everything, full comparison later.** The quietest (~5–6 s).
  But a person removed from a team would keep seeing it for minutes after a
  reopen. Miky turned it down once that was spelled out.
- **Keep the full comparisons and promise 13 s.** Nothing about the copy
  changes, and it was met in every run on 30 Nov. But the relay stays busy
  about twice as long as asked, at the cost of the person's other apps.
- **Measure the 10 s from Peek's first question rather than from opening.**
  It was met only about half the time at busy hours, and the relay stays busy
  for two rounds either way.
- **Raise Peek's own allowance towards the relay's 50 per 5 s.** It is what
  keeps room for Ship and Leaf, which THE-22 exists to protect.

## Consequences

- A reopen fits one round of the allowance, so how long it keeps the relay
  busy depends little on the hour.
- For a few minutes after a reopen, the copy may still show a message that was
  deleted while Peek was closed. Lost access is not delayed.
- The copy has to remember when it last caught up, per question, and the
  background comparisons need their own pace, so they never crowd out a click.
- Undo is a client change: go back to comparing first. Nothing new is on the
  relay.
