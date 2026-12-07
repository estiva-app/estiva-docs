# A private team is its inside room: the team's link, chat and member list are the members-only room, and its front is added beside it

- Date: 2026-12-07
- Status: Accepted
- Decided by: Miky, in the PRI-2 kickoff session (2026-12-07), on the brief "Which room is the team" ([page](briefs/which-room-is-the-team.html)): A, as recommended
- Area: Folders

## Who it affects

Everyone in a company with a private team. Its link, its team chat and what
Follow follows name one room; which one decides what a person outside opens
from a pasted link, which chat a member writes in by default, and what turning
a team private could ever mean. An outside company building on the protocol
gets the rule for which group is "the team".

## Context

- [a-private-team-has-a-front-room-and-an-inside-room](a-private-team-has-a-front-room-and-an-inside-room.md)
  (Accepted, 2026-12-07) makes a private team one team with one name, one lock
  and one member list, and two rooms. It left open what becomes of an open
  team's files when it turns private, and so which room carries the team's id.
- An event's `h` never changes, and a team's link, its chat, its read state and
  every follow entry name the team's uuid. Whichever room holds it is "the team"
  for good.
- Buzz refuses a non-member's read, join and write on a private group, and keeps
  a private group's `39000`/`39001`/`39002` members-only today. NIP-29 splits
  this in two flags: `private` (only members read) and `hidden` (only members
  see the metadata).

## Decision

The team is its inside room. The inside group keeps the team's uuid, link, chat
and member list; it is NIP-29 `private` without `hidden`, so its name, lock and
members are read by everyone in the workspace and everything stored in it by
members only. The front is a second, open group with no member list of its own,
paired with the team by the relay in both directions, and its owners are the
team's members. Every private group that is not a team carries `hidden`.

## Rejected alternatives

- **B · The team is the front.** Its link and first chat are public, the private
  chat is a second room with its own link, the lock is an Estiva-only mark and
  the member list is copied onto an open group. Turning a team private later
  would leave everything it had readable by everyone. A plain NIP-29 client
  would show an open group whose listed members are not its real ones.

## Consequences

- The relay serves a private team's metadata to everyone and adds `hidden` to
  every other private group (direct messages, huddles).
- A secret team later is the same group with `hidden`.
- Turning an open team private, when it is shaped, narrows who reads what it
  already holds.
- One-way once the first private team has events.
