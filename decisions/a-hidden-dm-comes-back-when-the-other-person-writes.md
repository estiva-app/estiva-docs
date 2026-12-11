# A DM you hid comes back to your list when the other person writes

- Date: 2026-12-11
- Status: Accepted
- Decided by: Miky, in the shaping session of "Our relay stays close to upstream Buzz" (2026-12-09)
- Area: Messages

## Who it affects

Miky or Katerina, after hiding a DM in Peek: when the other person writes again,
the DM is back in the list.

## Context

Upstream Buzz unhides a DM on a new message. Peek today keeps it hidden and puts
the message in the Screener.

## Decision

We take upstream's behaviour, and Peek's Screener path for hidden DMs changes to
match. It is carried out by the merge of upstream (BUZ-3) and the Peek change
that goes with it. SPEC's DM section changes in the merge's companion pull
request.

## Rejected alternatives

- **Keep a hidden DM hidden.** A difference in the relay's core write path, and
  a message from a person you know is easy to miss in the Screener.

## Consequences

Hide means "out of my way until they write", not "mute".
