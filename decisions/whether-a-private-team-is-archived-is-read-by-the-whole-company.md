# Whether a private team is archived is read by the whole company, from its one archive, as its name and members are

- Date: 2026-12-17
- Status: Accepted
- Decided by: Miky, in the kickoff session of "An archived private team still shows under Other teams for everyone outside it" (2026-12-17), on the brief "Archived private teams" ([page](briefs/archived-private-teams.html)): C, as recommended
- Area: Folders

## Who it affects

Everyone outside a private team. Miky archived 34 probe teams on 17 Dec before
inviting new people. A newcomer opening Peek's Teams page still saw every one
of them under Other teams, and Ship's All projects still listed the projects
filed on their public sides. Archiving and unarchiving a private team now works
the same for everyone, members or not. A note left with the archive is read by
the whole company.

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
- For a private team, that `h` is the inside, so the relay served the change to
  members only. Readers dropped the front before reading archives. Someone
  outside therefore never learned that the team was archived. As QA-3 on
  production, 17 Dec: 34 of 34 archived probe teams were listed, and both
  front projects were too.

## Decision

- **Whether a private team is archived is a company-wide fact about the team**,
  like its name, lock and members. The relay stores a private team's archive
  change where it stores the team's name and members, so everyone in the
  workspace reads it, at a read and live. The rule is narrow: a `kind:1851`
  changing `archived` whose only `a` is the private team's own `39000`,
  accepted from whoever may archive the team. Nothing else stored inside is
  widened. Archives stored inside before this are moved there once.
- **Readers are unchanged.** They count the change from the team's owners and
  admins, as for any team. A front's files follow their team's archive in
  every app.
- **A front is never archived on its own.** The relay refuses an archive sent
  to a front (`front-of-team`), and readers ignore the ones already stored.
- **The archive note is company-wide.** An app's archive dialog on a private
  team says that everyone in the company reads the note.

SPEC §3, §3.1, §3.2 and §3.3 carry it, in the issue's work.

## Rejected alternatives

- **C2 · one archive, no note.** As above, but the relay refuses a note on a
  private team's archive and apps do not offer one, so nothing meant for
  members is shown company-wide. Turned down: members would lose the "why it
  was archived" line every other archived file has, and the team's about is
  already company-wide.
- **A · a second copy on the public side.** Apps write the archive twice,
  inside for members and on the front for everyone else, counted from the
  team's owners. The note could stay members-only. Turned down: one fact in
  two places that must agree is the two-switch problem
  [a-team-is-archived-only-by-its-field](a-team-is-archived-only-by-its-field.md)
  turned down. An old tab, the agent's tool or an outside app that writes one
  copy splits the team in two, private teams archived before it stay visible,
  and the copies pile up on the relay.

## Consequences

- Archive and unarchive are one write and mean the same to everyone. Private
  teams archived before this hide for everyone as soon as the relay serves
  their archive, with no new writes.
- A note left on a private team's archive is read company-wide, and it cannot
  be unread.
- Two-way: storing the change inside the team again, and moving the stored
  ones back, hides the archive from people outside again.
- Whether a private team with no owner can be archived at all, by workspace
  admins who are not inside it, is checked when this is built.
