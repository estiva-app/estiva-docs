# A signal and each of its uses keep their own conversations, and each shows one line pointing to the other's

- Date: 2026-12-14
- Status: Accepted
- Area: Files
- Decided by: Miky, in a Claude session on 14 Dec 2026, choosing A of three options put to him there

## Who it affects

Katerina, discussing in a Ship project whether a Concern matters there, and Miky,
answering in Leaf someone who says the same Concern is wrong. Each talks where
they are, and each sees in one line that there is talk on the other side, with a
link to it. An outside company's app that uses a signal does the same.

It came up on 14 Dec: with a use as its own object
([a-signals-use-is-its-own-object-that-points-at-the-signal](a-signals-use-is-its-own-object-that-points-at-the-signal.md)),
Miky noted that "if somebody comments on the source, the usage object will not
shown the comments", and that it is similar to how "Mentioned in" works.

## Context

- A file's Activity lists the places that mention it, and a child file's
  conversation is never rolled up onto its parent
  ([activity-lists-only-mentions-from-elsewhere](activity-lists-only-mentions-from-elsewhere.md)).
- Whoever marked a signal is told when someone says it is wrong or it is
  replaced, and that reaches every use's owner (the records above).
- Among comparable tools (Notion synced blocks, Loop, Productboard, Linear), a
  source shows where it is used; none documented a conversation shared across
  the places that show it.

## Decision

- **Each object keeps its own conversation.** Talk about the claim is on the
  signal; talk about what it means in one place is on that use.
- **A use shows one line about the signal's conversation**, its count and when
  the newest came ("Discussed on the signal · 3, newest 2h ago"), which opens it.
- **The signal's list of uses shows each use's comment count**, which opens that
  use's conversation.
- **A new comment on the signal tells nobody on its uses.** Only "it is wrong"
  and "it was replaced" reach them, as before.
- **Neither line is shown to someone who cannot read the other side**: a count
  would say that people are talking.

## Rejected alternatives

- **The signal's conversation shown inside each use.** Nothing is missed in a
  project, but every place carries the claim's whole argument, and showing the
  uses' talk on the signal would roll many conversations onto one file, which
  the Activity record turned down.
- **One conversation, on the signal only.** Simplest, but one project's "is this
  for us?" reaches every other place and every reader of the signal, and an HR
  app's talk about a candidate would sit on a Leaf signal.

## Consequences

- Every app that shows a signal or a use draws the same two lines.
- Reading a count is one small read per signal or use shown.
- The wire shape of the count goes in the SPEC PR with the rest of the use.
