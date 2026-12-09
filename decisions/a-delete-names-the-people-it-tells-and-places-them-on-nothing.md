# When a highlight is deleted, the delete itself names the people it tells, so any app finds what was done to them with one read; naming them this way puts them on nothing

- Date: 2026-12-09
- Status: Accepted
- Decided by: Miky, in the kickoff session of HIGH-4 ("Mark a passage in Leaf, and edit, comment on or delete a highlight"), 9 December 2026, on the brief "Told about a delete" ([page](briefs/told-when-a-highlight-is-deleted.html)): option A, and "only whoever marked it" for who counts as the author of the words on a page
- Area: Read state

> Supersedes in part
> [anyone-can-delete-a-highlight-and-only-activity-keeps-a-trace](anyone-can-delete-a-highlight-and-only-activity-keeps-a-trace.md):
> its "the author of the marked message" reads, for a highlight marked from a
> page's text, as nobody beyond the person who marked it. A highlight of a
> message or a comment still tells its author.

## Who it affects

Katerina deletes a Concern Miky marked on the 7 December meeting page in Leaf,
because she disagrees with it. Miky should find out, in whichever app he reads
his Activity, and be able to open it and restore it. The same holds for an
outside company's app built on the protocol: it should find "what was done to
me" without knowing anything about Leaf.

## Context

- Anyone who can read a highlight may delete it, and the person who marked it
  and the author of the marked words are told in Activity, from which they can
  open and restore it (record of 19 November, written for marked messages).
- A delete is a change to the highlight, which anyone in its team may write
  ([SPEC §6.5](../protocol/SPEC.md)). It named nobody.
- Activity is made only of messages and reactions; a change never lights
  anything ([SPEC §11.8](../protocol/SPEC.md)). Naming a person on a change
  already means placing them on the file.
- Two more Accepted rows promise the same kind of line: an agent that marks
  your words tells you, and Ship adding your highlight to a project tells you.
- A Leaf page is saved whole; no block says who wrote it. On a meeting page the
  words are a transcript one person pasted.
- No highlight a person marked was on the relay when this was decided, so
  nothing had to be migrated.

## Decision

- **A delete names the people it tells.** The app that deletes a highlight
  writes on the delete the person who marked it (for a highlight a Claude run
  made, the person who started the run) and, for a highlight of a message or a
  comment, that message's author. Each finds such lines with one read of the
  changes that name them.
- **Naming a person this way places them on nothing.** It tells them; it does
  not make them a member of the highlight, and the delete still touches nothing
  else.
- **On a page, the author of the words is nobody beyond whoever marked it.**
  The person who saved a block is often not who said its words.
- **The same rule carries the other lines** that tell a person something was
  done to their highlight, such as Ship adding it to a project, when those are
  built.
- The line in Activity ("Katerina deleted your Concern", with Open and
  Restore) is drawn and built as its own issue in the project "Highlights
  marked in a Leaf document". Until then, Leaf's Delete offers Undo at once and
  already writes the names, so the line finds every delete made since.

## Rejected alternatives

- **The delete also writes a comment on the highlight** carrying the reason.
  No new rule, but two events for every delete, an empty comment when no reason
  is given, a line that reads as a comment instead of a delete, and a habit an
  outside company has to learn instead of a rule.
- **Undo only, and nobody else is told.** Simplest, but a person's mark can
  disappear without them ever knowing, against the 19 November call.
- **Each reader works it out** by re-reading every highlight they marked and
  every page they wrote. Nothing new on the wire, but the read grows with every
  highlight and page a person has, which fails the speed work, and no outside
  company would build it.
- **For a page, whoever first saved the block**, or **the page's creator**, as
  the author of the words: on a meeting page the first is whoever pasted the
  transcript, and the second tells the page's owner about someone else's words.

## Consequences

- SPEC §11.8 gains the line: a delete naming `P` is a line in `P`'s Activity,
  and that naming places nobody; the KINDS row for changes says so. Written in
  HIGH-4's build.
- The relay must accept the names on a delete; probed before the build.
- An app that does not know the rule shows nothing, as before.
- One-way once deletes carrying names are on the relay: changing what the name
  means later leaves old deletes read the old way.
