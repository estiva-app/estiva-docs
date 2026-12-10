# A shared type's name can change: new files carry the new name, files already stored are left as they are, and the type directory keeps the former name in one place

- Date: 2026-12-10
- Status: Accepted
- Decided by: Miky, in a Claude session on 10 December 2026. He first chose option B, "One name, signal, and the stored files move over", on the brief "A signal's name underneath" ([page](briefs/a-signals-name-underneath.html)); the protocol pre-review then showed that option's premise was false, and on the corrected options he chose "Former name, noted once"
- Supersedes in part: [early-shapes-are-migrated-or-deleted.md](early-shapes-are-migrated-or-deleted.md), its "never kept on the relay for compatibility", for a type's former name; [every-file-is-an-artifact-the-relay-keeps-in-order.md](every-file-is-an-artifact-the-relay-keeps-in-order.md), its "The protocol's name is final before the first file is written"
- Area: Files

## Who it affects

An outside company's developer reads "a signal" in the specification and
writes the same word. The type directory (TYPES.md) will tell them, in one
line, that the type was formerly named highlight, and the shared code they
build on will find files stored under that name for them. A company that
renames one of its own types follows the same rule on its own relay.

Miky and Katerina see nothing change because of this: every Journal entry,
To-do and marked passage keeps its link, its comments, its history and who
signed each part of it.

## Context

- On 10 December Miky renamed what every app called a highlight to a signal,
  in every word a person reads
  ([what-every-app-called-a-highlight-is-called-a-signal](what-every-app-called-a-highlight-is-called-a-signal.md)),
  and left the type's name on the wire to its own brief.
- The type's name, `osnova.highlight`, is in the first thing written about
  each such file and in every change and comment signed about it (SPEC §6.1,
  §6.2). What is signed can never be rewritten, so nothing removes the old
  name from what is already stored without losing those events.
- [every-file-is-an-artifact-the-relay-keeps-in-order](every-file-is-an-artifact-the-relay-keeps-in-order.md)
  says "The protocol's name is final before the first file is written", and
  the type directory repeats it. The name was chosen on 28 November
  ([a-highlight-is-one-type-and-its-word-is-a-field](a-highlight-is-one-type-and-its-word-is-a-field.md)).
- The brief said moving each file would leave one name, and was unsure only
  whether the move would lose anything. Leaving one name was wrong. The
  record a file gains when it is converted to another type (SPEC §6.15)
  carries only its id, team, type and who may write it, so readers would
  still read the old first record for who made the file, when, and what it
  was marked from. Each file would gain a move signed by someone other than
  its maker, and a deleted file could not move. Today's reads find a page's
  marks and a project's Journal entries by the type's name, and would stop
  finding moved ones.
- On 10 December at least 789 such files were readable on production as QA-1.
  All of them are on Estiva's one relay.
- Nobody can move files on a relay another company runs.
- [early-shapes-are-migrated-or-deleted](early-shapes-are-migrated-or-deleted.md)
  turned down readers reading an old shape for good. The brief said that
  choosing two names "means replacing that decision".

## Decision

A shared type's name can change. From the change on, every writer writes the
new name, `osnova.signal`. Files stored under `osnova.highlight` stay exactly
as they were signed. The type directory lists the former name once, under the
type, and one shared read function and the relay treat a file of the former
name as a file of the type. No app spells the former name in its own code.

A change or comment on a file carries that file's own name, as SPEC §6.2
already requires: an app copies it from the file it changes, and the relay
goes on refusing a change that carries any other. The former name and the new
name are one type: a file never holds a form of each, and every rule of the
type holds under either name.

A shared type's name is never final. The type directory's line saying it is
final before the first file is rewritten to say a name can change and the
directory keeps the former one.

## Rejected alternatives

- **Keep `osnova.highlight` on the wire** while people read "signal". A
  developer would read one word and type another for as long as the protocol
  lives, and open Nostr already has an unrelated "highlight" (NIP-84).
- **Move each stored file to the new name** by converting it, signed by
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

- This brings back, for a type's former name only, what
  early-shapes-are-migrated-or-deleted turned down: a reader that reads an
  old name for good. The new facts are that signed changes and comments
  cannot be rewritten, and that files on another company's relay cannot be
  reached. That record still holds for a shape of event, tag or flow.
- The former name is in the protocol for good, in one place. A reader that
  does not use the shared function must handle it itself.
- The order is a requirement: the relay checks a mark's sources by the field,
  whichever name the file carries, and that is deployed and verified before
  any writer or shared reader uses the new name.
- Renaming again adds another former name to the same line. Undoing this
  rename is the same step in reverse.
- The records named `a-highlight-…` keep their names; read `osnova.highlight`
  in them as the type's former name.
