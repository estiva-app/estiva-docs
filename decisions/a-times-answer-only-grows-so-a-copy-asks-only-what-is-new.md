# When each file last changed only grows, so a copy keeps it current by asking only what is new, never by comparing it in full

- Date: 2026-11-30
- Status: Accepted
- Decided by: Miky, in the THE-21 kickoff session (2026-11-30), and by merging this record's PR
- Area: Devices & sessions
- Amends: [a-reopen-asks-what-is-new-first-and-compares-in-full-after.md](a-reopen-asks-what-is-new-first-and-compares-in-full-after.md), step 3, for the times read only

## Who it affects

Miky and Katerina: reopening Peek no longer downloads every file's "when it
last changed" again. That answer orders their topics and lights their dots,
and it cost 6 reads and about 170 KB of each reopen (as Miky on production,
30 Nov). Nothing they see changes: the same order, the same dots. A document
edited while Peek was closed costs its text on the reopen, as it would for any
other change.

An outside company: nothing new on the wire. SPEC §6.13 now states the
guarantee, so any client can keep the times read current with plain `REQ`s.

It came up in THE-21, "When a file changed is read from the copy on a reopen".

## Context

- §6.13's times read (`"fields": "times"`) answers, per file, its first
  record's time and each field's current change, without values. Interop's
  activity walk asks it to order topics and to count activity. On a reopen it
  was the only list Peek still asked in full.
- NIP-77 cannot compare it today: a `NEG-OPEN` with `"fields": "times"` is
  refused, and a times row carries no id for its first record. The list
  catch-up (`"fields": "newest"`) leaves out text-only changes and deleted
  files, which a times row names and activity counts, so the copy cannot work
  the rows out from its lists.
- The relay never removes a file's first record or a field's current change:
  no `kind:5`, no `kind:9005` from anyone, no NIP-40 expiry (SPEC R5–R7, C73;
  buzz `file_removal_refusal`). A file's team never changes, and every change
  carries its file's team. So a times answer changes only by a new event (a
  new file, a new change, a delete, a restore and a move are all new events)
  or by the reader's reach, a team they were removed from.
- The reopen record's step 3, the full comparison after the quick check,
  exists to find what went away. For a times answer, only lost reach can go
  away, and step 1 already compares who is in which team first.

## Decision

A copy keeps a times answer current by asking only what is newer than its
last whole answer, less the relay's floor, with plain questions: new files
under the parents it asked about by `#a`, and changes to the files it holds
by `#a`. It folds those changes into the rows it holds. A file moved in is
not in a times answer by `#a`, which picks a file by the parent it was first
filed under; a reader finds moves with its own `#A` question and asks their
times by `#d`, an answer the copy keeps current the same way. It does not compare a times answer in full afterwards. Team membership
is compared first, as the reopen record says, and that covers the files of
every team a held row names.

SPEC §6.13 states the guarantee this rests on: a times answer changes only by
a new first record or change, or by the reader's reach.

## Rejected alternatives

- **Also have the relay compare a times answer with NIP-77, in the
  background.** It keeps "one way a copy catches up" to the letter. But the
  relay would build a third kind of comparison set, and each times row would
  need an id, a shape outside clients would have to implement. It can find
  only what the quick check already finds, since nothing leaves a times answer
  silently.
- **Keep asking the times read in full, after the relay goes quiet.** Nothing
  to build, but every reopen still downloads about 170 KB, and THE-21's
  Done-when goes.

## Consequences

- The times read is the one question a copy never compares in full. The rule
  is stated in SPEC, not hidden in Peek's code.
- A file moved in, or newly put on a topic's list, brings an older subtree:
  the copy asks one small times read for that file and what sits under it.
- If the relay ever allowed removing a current change, this record would no
  longer hold. R6 would have to change first, and this record with it.
- Undo is a client change: ask the times read in full again.
