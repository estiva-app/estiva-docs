# Where a signal is taken up, its use is an object of its own that points at the signal: the signal keeps the claim, and each use keeps what it means in that one place

- Date: 2026-12-14
- Status: Accepted
- Area: Files
- Decided by: Miky, in a Claude session on 14 Dec 2026, on the brief "A signal and its uses" ([briefs/a-signals-use-is-its-own-object.html](briefs/a-signals-use-is-its-own-object.html))

## Who it affects

Anyone who takes up someone else's signal: Miky adding a Leaf meeting's Concern to
a Ship project, the same Concern added to four more projects because it keeps
mattering, or an outside company's HR app using it for a candidate or an open
position. Each place sees what the signal means for it (how serious, who owns it,
what came of it, the talk about it) without overwriting any other place, while a
correction to the claim itself reaches every place.

It came up on 14 Dec, reviewing the signal detail in Ship's prototype: the detail
had grown every property a place keeps about a signal, and read as "chaos". Miky:
"there is one supply signal… but there could be multiple demand signals… It's not
just the project. The Signal can live in HR app for candidate or open position."

## Context

- A signal is made once (Leaf, Peek) and stays as it was made; each place that uses
  it answers for itself, and the signal stays for every other place
  ([a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md)).
- Since 10 and 11 Dec a place lists a signal with an entry on its own file, and keeps
  its answer (a status) beside that entry, on itself
  ([an-app-that-uses-a-signal-lists-it-on-its-own-file-and-the-add-counts-for-that-files-readers](an-app-that-uses-a-signal-lists-it-on-its-own-file-and-the-add-counts-for-that-files-readers.md),
  [a-file-made-from-a-signal-lists-it-and-the-using-file-keeps-its-answer-beside-its-add](a-file-made-from-a-signal-lists-it-and-the-using-file-keeps-its-answer-beside-its-add.md);
  SPEC §6.14). Ship's code on `main` writes those entries.
- An issue made from a To-do is already its own file that lists the To-do and leaves
  it unchanged (SPEC §6.14, "A file made from a signal lists it").
- Beyond a status, a place now keeps a severity, the person the signal turns on
  there, who owns it there, how it helped there, its outcome when the work closes,
  and comments and history about it there. On the entry-and-field shape each is one
  more field per signal on the place's file, and comments and history about the
  signal in one place have no object to belong to.

## Decision

- **Two objects.** The **signal** holds the claim: its type, title, note, sources,
  who marked it and why, who reads it, who keeps it true, and whether readers find
  it right. The **use** holds what the signal means in one place: its status there,
  severity, the person it turns on, its owner, how it helped there, its outcome,
  and its own comments and history.
- **A use points at its signal and is listed by its place** — a Ship project, an
  issue, an HR app's candidate or open position, any app's file — as a project lists
  its issues. One signal may have many uses, in many apps.
- **The view follows the object.** Where the signal is opened (in Leaf, say), it is
  reviewed and corrected as a claim, with every use the reader can read listed by
  name. Where a use is opened (a Ship project, say), the signal is a compact head
  and the page is about this place.
- A correction to the claim (an edit, "found wrong", replaced because it stopped
  being true) is on the signal and reaches every use's owner; "not relevant here
  any more" is on the use.

The use's wire shape, how today's entries and answers move onto uses, and what a
reader sees of a use whose signal they cannot read, go in this record's SPEC PR.

## Rejected alternatives

- **Keep today's shape: an entry and one field per property on the using file.**
  Nothing to build now, but every new property is another field per signal on the
  place, every app learns the pattern again for each, and comments about one
  place's use land on the signal, where every other place sees them.
- **Each place copies the signal into an object of its own.** Fully independent and
  cheap, but the copies drift: fixing a wrong claim fixes one copy, and the link to
  where it came from is lost.

## Consequences

- Supersedes, in part, the two records of 10 and 11 Dec: a place still lists what
  it took up, but its answer and everything else it keeps live on the use, not
  beside the entry on the place's file.
- Every app that takes up a signal makes the same kind of object, so an outside
  company's app gets "our use of your signal" as a thing it can hold, show and talk
  about.
- A project with many signals reads one small object more per signal.
- Two-way today, while only Ship lists signals; once other apps write uses, changing
  the shape means migrating every app's uses.
