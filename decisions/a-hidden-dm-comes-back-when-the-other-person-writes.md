# A DM you hid comes back to your list when the other person writes

- Date: 2026-12-11
- Status: Accepted
- Decided by: Miky, in the shaping session of "Our relay stays close to upstream Buzz" (2026-12-09)
- Area: Messages

## Who it affects

Miky or Katerina, after hiding a DM in Peek: when the other person writes again,
the DM is back in the list.

## Context

Upstream Buzz brings a hidden DM back for each of its people when someone else
in it writes (`unhide_dm_for_recipients`, checked in `1d7cca83ec`). The relay we
run brings it back only when its person opens it again.

## Decision

We take upstream's behaviour. It is carried out by the merge of upstream
(BUZ-3); Peek's DM list is checked against it there. SPEC's DM section changes in the merge's companion pull
request.

## Rejected alternatives

- **Keep a hidden DM hidden.** A difference in the relay's core write path, and
  a message from a person you know is easy to miss in the Screener.

## Consequences

Hide means "out of my way until they write", not "mute".
