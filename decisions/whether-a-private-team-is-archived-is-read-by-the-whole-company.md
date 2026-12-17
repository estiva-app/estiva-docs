# Whether a private team is archived is read by the whole company, from its one archive, as its name and members are

- Date: 2026-12-17
- Status: Proposed
- Area: Folders

## Who it affects

Everyone outside a private team. Miky archived 34 probe teams on 17 Dec before
inviting new people. A newcomer opening Peek's Teams page still sees every one
of them under Other teams, and Ship's All projects still lists the projects
filed on their public sides. Archiving and unarchiving a private team should
work for everyone, members or not.

An outside company building on the protocol gets the rule for which facts
about a private team people outside it may read.

## Context

- Miky, 17 Dec, in the issue's conversation: archiving a private team hides
  both its sides, and its owners decide it (accepted on the Journal).
- A private team is its inside room, and its front is a second, open room
  beside it
  ([a-private-teams-id-is-its-inside-room](a-private-teams-id-is-its-inside-room.md),
  Accepted). The team's name, lock, about, owners and members are read by
  everyone in the workspace (SPEC §3). SPEC §3 also says a front "is archived
  … with the team; nothing … archives it on its own".
- A team is archived only by its `archived` field, never by the groups flag
  ([a-team-is-archived-only-by-its-field](a-team-is-archived-only-by-its-field.md),
  Accepted). The change sits on the team's own address and carries the team's
  `h`, and readers count it only from the team's owners and admins
  ([only-owners-and-admins-rename-or-archive-a-folder](only-owners-and-admins-rename-or-archive-a-folder.md),
  Accepted).
- For a private team, that `h` is the inside, so the relay serves the change to
  members only. Readers drop the front before they read archives. Someone
  outside therefore never learns that the team is archived. As QA-3 on
  production, 17 Dec: 34 of 34 archived probe teams were listed, and both
  front projects were too.

## Decision

Proposed: **C**, as the brief "Archived private teams" recommends.

- The relay serves a private team's archive change to everyone in the
  workspace, as it serves the team's name and members. The rule is narrow: a
  change setting `archived` on the team's own address.
- Readers stay as they are. A front's files follow their team's archive.
- An archive sent to a front is refused, because a front is never archived on
  its own.
- The archive dialog says that everyone in the company reads the note.

## Rejected alternatives

None yet. The brief's options:

- **C2.** As C, but a private team's archive carries no note, so nothing
  meant for members is shown company-wide. Members lose the "why" line.
- **A.** Apps also write a second copy of the archive on the front, and
  readers count it from the team's owners. That is one fact in two places that
  must agree, which is the two-switch problem a-team-is-archived-only-by-its-field
  turned down. Old tabs and other apps that write only one copy split the team
  in two.

## Consequences

- Archive and unarchive are one write and mean the same to everyone.
- A note left on a private team's archive is read company-wide under C. It
  cannot be unread.
- Two-way: lifting the read rule hides the archive from people outside again.
- Whether a private team with no owner can be archived at all, by workspace
  admins who are not inside it, is checked when this is built.
