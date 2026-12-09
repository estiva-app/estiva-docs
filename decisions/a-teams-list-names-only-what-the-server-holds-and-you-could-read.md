# A team's list names only what the server holds and the person listing it could read themselves, whatever its type

- Date: 2026-12-09
- Status: Accepted
- Decided by: Miky, at the kickoff of PRI-9 (8 Dec 2026, option A: the rule for every file type) and at the kickoff of PRI-10 (9 Dec 2026, B: any kind the person could read themselves), both in Claude sessions; merged as estiva-docs#573
- Area: Folders

## Who it affects

Someone who left Leadership still has an old link to a Leadership page or
project. They paste it into a team of their own to list it there. Until this
record, the server accepted any project, issue or page address it did not hold,
and refused one inside a private team they cannot read. The two answers
differed, so the refusal told them the file still exists inside a private team,
though not where it is or what it says.

A second way in: a move between two open teams that names one file the source
lists, plus a private team's project or issue, put that project on an open
team's list (found at the review of estiva-docs#552, 8 Dec 2026; reproduced on
production as QA-2 on 9 Dec).

Nobody using Peek, Ship or Leaf sees a change: each app publishes a file before
it lists it, and moves only what it draws. An outside company building on the
protocol gets one rule for every file type instead of one for topics and
another for the rest.

## Context

- A team's list is its `kind:30890`, changed by `kind:1852` `add`, `set`,
  `remove` and `move` (SPEC §3.3). The whole company reads an open team's list.
- Since 10 Nov, the server refuses `restricted: not-member:` to an `add` or
  `set` that newly lists a topic the signer cannot open, and gives the same
  answer for a topic address or an id it holds nothing at, so it never tells a
  private topic from a missing one. A project, an issue or a page named by an
  address the server holds nothing at was accepted.
- Since 8 Dec (buzz#82), an `add` or `set` that newly lists a project, an issue
  or a page the server holds, inside a group the signer cannot read, is refused
  `not-member` too. A `move` ran neither check for those types.
- [A private team has a front room and an inside room](a-private-team-has-a-front-room-and-an-inside-room.md)
  and [a refusal starts with a reason code every app reads](a-refusal-starts-with-a-reason-code-every-app-reads.md):
  an access refusal comes before `other-room`, so `other-room` is said only to
  someone who may read the file.
- No relay-to-relay exchange exists yet:
  [a shared Folder lives on both relays and its host runs it](a-shared-folder-lives-on-both-relays-and-its-host-runs-it.md)
  is decided, not built, and no partner shares a team.

## Decision

A team's list names only what the server holds and the person changing the
list could read themselves, whatever its type: a topic, page, project, issue or
named file, or any other kind an app defines. "Holds" means a first record the
server still serves; a file deleted by its own field, which a delete only
marks, is still held. An id is held only when the address it stands for is.
"Could read" is the server's own read rule for that event: reading the group it
is stored in, everyone for a file stored in no group, and only its author for
something the server keeps for its author alone, which therefore answers anyone
else as missing.

- An `add` or `set` that newly lists something the server does not hold, or
  something the signer could not read, is refused `restricted: not-member:`,
  with the same sentence for both.
- The rule applies on every step the topic rule always did: what an `add`,
  `set` or `move` newly lists, and what a `remove`, a `set` leaving it out or a
  `move` takes off. A `remove` of an entry the server no longer holds is
  accepted, so a list can always be cleaned up.
- A `move` names files the source lists. One the server no longer holds still
  moves, off the source and onto the target, so a page moves with everything
  listed under it. An entry the source does not list is put on the target only
  when the server holds it and the mover could read it; otherwise the move is
  refused `not-member` and neither list changes. A `move` naming a topic the
  source does not list still answers `changed` first when the mover could
  open that topic; one named by an id of a topic the mover could not open
  answers `not-member`, exactly as a made-up id does (Miky, 9 Dec 2026, at
  the review of estiva-app/buzz#87).
- `other-room` follows, for a person who may read the file.
- What a list already names is not checked again when a command keeps it.

Carried out in SPEC §3.3 (the list rule, `not-member` and `other-room`) and
conformance C55; the server change is PRI-10, estiva-app/buzz.

Decided by Miky on 8 Dec 2026, at the kickoff of PRI-9 ("Server: someone
outside a private team is told nothing of a topic inside it"), option A; and
on 9 Dec 2026, at the kickoff of PRI-10, that a list may name any kind the
server holds which the person could read themselves (B, as recommended). This
record states both.

## Rejected alternatives

- **Keep the rule to topics, and check only access for other types** (what
  buzz#82 shipped). A made-up project address then answers differently from a
  private one, which is the leak this closes.
- **Accept an address the server does not hold, for every type**, so a list
  could name a file before it arrives. The refusal for a private file would
  then be the only one, and it would tell an outsider the file exists. An app
  can always publish first.
- **Only the five file kinds** (topic, page, project, issue, named file), with
  any other kind refused before a lookup (Miky, 9 Dec: not taken). Simplest,
  and cheap to widen later, but an app's own new type, which is one kind with
  one meaning ([an app's listing or a person's database defines a type](an-apps-listing-or-a-persons-database-defines-a-type.md)),
  could not go on a team's list until SPEC named it.
- **Count anything stored in no group as everyone's** (the first sketch).
  Something the server keeps for its author alone would then be listable by
  anyone, and the answer would tell whether it exists.
- **A distinct code for "not held"** (`unknown-file`). Clearer to a developer,
  but it splits the one answer an outsider gets into two, again telling them
  which files exist.

## Consequences

- An app, an agent or an import must publish a file and have it accepted
  before the `kind:1852` naming it. Sending both at once can now be refused.
- A team two companies share: the host's server alone judges a list change,
  against what it holds. A partner's server passes a file to the host before
  any list change naming it, and applies the host's signed list as it is,
  never judging it again. So a shared team's list never names a file the
  host has not got, and two servers never disagree about one list. No
  server-to-server exchange exists yet; this is what it must do.
- A list written before this rule may still name files that were never held;
  they stay until removed, and readers already draw only files they can read.
- Undoing it is cheap: it refuses writes, and stores nothing new.
