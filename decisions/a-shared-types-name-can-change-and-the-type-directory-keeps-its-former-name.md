# A shared type's name can change: new files carry the new name, files already stored are left as they are, and the type directory keeps the former name in one place

- Date: 2026-12-10
- Status: Accepted
- Decided by: Miky, in a Claude session on 10 December 2026. He first chose "one name, and move the stored files" on the brief "A signal's name underneath" ([page](briefs/a-signals-name-underneath.html)); the protocol pre-review then showed that option's premise was false, and on the corrected options he chose "Former name, noted once"
- Area: Files

## Who it affects

An outside company's developer reads "a signal" in the specification and
writes the same word. The type directory tells them, in one line, that the
type was formerly named highlight, and the shared reader they build on
already finds files stored under that name. A company that renames one of its
own types follows the same rule on its own relay.

Miky and Katerina see nothing change beyond the word itself: every Journal
entry, To-do and marked passage keeps its link, its comments, its history and
who signed each part of it.

## Context

- On 10 December Miky renamed what every app called a highlight to a signal,
  in every word a person reads
  ([what-every-app-called-a-highlight-is-called-a-signal](what-every-app-called-a-highlight-is-called-a-signal.md)),
  and left the type's name on the wire to its own brief.
- The type's name, `osnova.highlight`, is in the first record of every such
  file and in every change and comment signed about it (SPEC §6.1, §6.2).
  Signed events can never be rewritten, so nothing removes the old name from
  what is already stored without losing those events.
- The brief said moving each file would leave one name and lose nothing. That
  was wrong. A file's second form (SPEC §6.15) carries only its id, team and
  name, so readers would still read the old first record for who made the
  file, when, and what it was marked from; each of about 800 files would gain
  a move signed by someone other than its maker; and a deleted file could not
  move.
- On 10 December at least 789 such files were readable on production as QA-1,
  the oldest from 2 November.
- TYPES said a shared type's name "is final before the first file of that
  type is written". The name had been chosen on 28 November.
- Nobody can move files on a relay another company runs.

## Decision

A shared type's name can change. From the change on, every writer writes the
new name, `osnova.signal`. Files stored under `osnova.highlight` stay exactly
as they were signed. The type directory lists the former name once, under the
type, and one shared read function and the relay treat a file of the former
name as a file of the type. No app names the former name itself.

A change or comment on a file carries that file's own name, as SPEC §6.2
already requires.

This is also when a name is final: it is not. TYPES' line is rewritten to say
a shared type's name can change and the directory keeps the former one.

## Rejected alternatives

- **Keep `osnova.highlight` on the wire** while people read "signal". A
  developer would read one word and type another for as long as the protocol
  lives, and open Nostr already has an unrelated "highlight" (NIP-84).
- **Move each stored file to the new name** by a second form signed by
  another member. First chosen, then turned down on the corrected facts: the
  old name stays for readers anyway, every file gains a move line signed by
  someone else, marks and Journal entries stop being found until the
  specification and the readers change, and it cannot be undone.
- **Re-post every file under the new name and delete the old ones.** The only
  way to leave no trace of the old name. Every existing link breaks, and the
  history and who signed each comment are lost.
- **Every app asks for both names for good.** The old name would be spread
  through every app's requests; here it lives in one directory line and one
  shared function.

## Consequences

- [early-shapes-are-migrated-or-deleted](early-shapes-are-migrated-or-deleted.md)
  is narrowed: a type's former name is not an early shape to migrate or
  delete. That record still holds for a shape of event, tag or flow.
- The former name is in the protocol for good, in one place. A reader that
  does not use the shared function must handle it itself.
- The relay's rules for these files stop depending on the name where they
  can: a check on a mark's sources follows the field, so a file written under
  either name is checked.
- Renaming again adds another former name to the same line. Undoing this
  rename is the same step in reverse.
- The records named `a-highlight-…` keep their names; read `osnova.highlight`
  in them as the type's former name.
