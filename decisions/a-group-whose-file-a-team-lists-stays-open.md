# A group whose file a team lists stays open, and so does a group a project names as its team

- Date: 2026-12-09
- Status: Accepted
- Decided by: Miky, at the kickoff of PRI-9 ("Server: someone outside a private team is told nothing of a topic inside it"), 8 Dec 2026, option A, in a Claude session, for a group whose file a team lists (recorded on the Private teams Journal as "A group whose file a team lists stays open: the server refuses turning it private"). The `buzz-channel` half was added at the kickoff of PRI-11 (9 Dec 2026, from the protocol pre-review) on the same principle; Miky's merge of this record accepts it.
- Area: Folders

## Who it affects

Nobody using Peek, Ship or Leaf today: each app sets a group's visibility only
when it creates the group, and never changes it afterwards.

Any other client or agent could, until this record. It made an open
conversation space, listed one of its topics on an open team, and then made the
space private. The team's public list then named a topic that nobody on the
team could open, and the team's owners could not take it off: a `remove` of a
file they cannot open is refused `not-member`, and a topic leaves a team only
by moving. An outside company building on the protocol could reach the same
state by accident, with no way back.

## Context

- A team's list names only what the server holds and the person listing it
  could read ([a-teams-list-names-only-what-the-server-holds-and-you-could-read](a-teams-list-names-only-what-the-server-holds-and-you-could-read.md)),
  and an open team lists no file whose home is a private group
  ([a-private-team-has-a-front-room-and-an-inside-room](a-private-team-has-a-front-room-and-an-inside-room.md);
  SPEC §3.1, §3.3 `other-room`). Both are checked when the list is written.
- A team's own visibility never changes (`visibility-kept`,
  [a-private-teams-id-is-its-inside-room](a-private-teams-id-is-its-inside-room.md)).
  A group that is not a team, such as a conversation space, could still change
  from open to private by a `kind:9002`, so what a list was checked against
  stopped being true afterwards.
- The same held for a root stored globally whose `buzz-channel` names an open
  group (SPEC §3.1): made private afterwards, the group would look private
  while the whole company still reads the project placed in it.
- On 9 Dec 2026 production held no private group that is not a team with a
  listed file or a project placed in it (0 of 28). The route was open: a
  probe as QA-1 made such a group private while a team listed its project, and
  the relay accepted it.

## Decision

A group that is not a team stays open while any team's list names a file whose
home (`h`) is that group, by address (`a`) or by id (`o`), a file deleted by
its own field included, or while a file stored for the whole workspace names it
as its team by `buzz-channel`. A git repository's `buzz-channel`, which says
who reads the repository, does not count. The relay refuses a `kind:9002` setting its `visibility` to
`private` with `invalid: visibility-kept:`, as it does for a team. Any list
counts, an archived team's included.

It is checked when the `kind:9002` arrives. A list change that was checked
before its group turned private, and is applied after, is not applied: the
apply step checks the room again. A root placed by `buzz-channel` is checked
when it arrives.

Once one of its topics is listed, a group stays open for good: a topic leaves
a team only by moving, and a deleted one stays listed. A project or a page
listed from it can be taken off, and then the group may turn private. An app
that wants a private place for what is listed makes a new private group.

Carried out in SPEC §3.1, the §3.3 `visibility-kept` code and conformance C55,
KINDS.md's `kind:9002` row, and estiva-app/buzz (PRI-11).

## Rejected alternatives

- **Let the group turn private, and drop its files from every list.** A team's
  owners would lose files from their list without having done anything, and
  the person who made the change could empty other teams' lists of what came
  from their group.
- **Let the group turn private, and keep the entries.** That is the stuck state
  this record closes: a public list naming a file nobody on the team can open
  or remove.

## Consequences

- This keeps
  [a-teams-list-names-only-what-the-server-holds-and-you-could-read](a-teams-list-names-only-what-the-server-holds-and-you-could-read.md)
  true over time, not only when the list is written.
- The refusal tells its sender that some team lists one of the group's files.
  Open teams' and fronts' lists are public, and a private team never lists
  another group's file, so it reveals nothing hidden.
- It does not settle turning an open team private, which
  [a-private-teams-id-is-its-inside-room](a-private-teams-id-is-its-inside-room.md)
  leaves for when it is shaped.
