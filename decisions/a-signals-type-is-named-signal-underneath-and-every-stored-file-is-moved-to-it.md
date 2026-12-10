# A signal's type is named signal underneath too, and every file stored under the old name is moved to it, so no reader ever reads two names

- Date: 2026-12-10
- Status: Accepted
- Decided by: Miky, in a Claude session on 10 December 2026, on the brief "A signal's name underneath" ([page](briefs/a-signals-name-underneath.html)), option B
- Area: Files

## Who it affects

An outside company's developer reads "a signal" in the specification and asks
the relay for the same word. There is one name for the type, and nothing in
the protocol recalls that Estiva called it a highlight for its first six weeks.

Miky and Katerina see nothing change beyond the word itself: every Journal
entry, To-do and marked passage keeps its link, its comments, its history and
who made it.

## Context

- On 10 December Miky renamed what every app called a highlight to a signal,
  in every word a person reads
  ([what-every-app-called-a-highlight-is-called-a-signal](what-every-app-called-a-highlight-is-called-a-signal.md)),
  and left the type's name on the wire to its own brief.
- The type's name, `osnova.highlight`, is written in the first record of every
  such file, which can never be edited, and in every change and comment on it.
  Apps, the agent and the relay find, check and search these files by it.
- TYPES says a shared type's name "is final before the first file of that type
  is written". The name was chosen on 28 November
  ([a-highlight-is-one-type-and-its-word-is-a-field](a-highlight-is-one-type-and-its-word-is-a-field.md)).
- On 10 December at least 789 such files were readable on production as QA-1,
  the oldest from 2 November, nearly all Journal entries and To-dos the agent
  recorded. All of them are on Estiva's one relay.
- A file can take a second form of another named type only when another author
  signs it (SPEC §6.15). No app had done so when this was decided, so whether
  the move keeps links, comments, history and search was not proven.
- [early-shapes-are-migrated-or-deleted](early-shapes-are-migrated-or-deleted.md)
  (Accepted, 15 September) already says a shape left over from early
  experiments is never kept on the relay for compatibility.

## Decision

The shared type is named `osnova.signal`. New files are written under it, and
every file stored as `osnova.highlight` is moved to it. After the move no
reader, and no relay rule, names `osnova.highlight`.

The move is tried on test files first. If it would lose anything a person
would notice (a link, a comment, the history, who made the file), the result
goes back to Miky before any real file is moved.

TYPES' line that a name "is final before the first file" is rewritten by the
project that carries this out, to say when a shared type's name becomes final.
Its wording is brought to Miky with that change.

## Rejected alternatives

- **Keep `osnova.highlight` on the wire** while people read "signal", as code
  keeps `folder` while people read "team". A developer would read one word
  and type another for as long as the protocol lives, and open Nostr already
  has an unrelated "highlight" (NIP-84). It costs nothing to build. Moving
  later costs more each week and is closed once an outside company's relay
  holds such files.
- **Two names for good**: new files `osnova.signal`, old ones left as
  `osnova.highlight`, every reader asking for both. Each later rename would
  add a name to that list, and it is the shape
  early-shapes-are-migrated-or-deleted turned down.

## Consequences

- SPEC, TYPES, the shared packages, the relay, Leaf, Peek, Ship and the agent
  switch names together, and the relay's source checks and search switch on
  the same day, or new files would go unchecked and unfound.
- What else is stored under the old word (the read-state key that starts
  `highlights:`, Leaf's `#highlight-` link ending) is sorted by the same
  project: moved, or kept with the reason said.
- Going back is the same move again. Once an outside company stores signals
  on its own relay, the name can no longer be changed by moving files.
- The records named `a-highlight-…` keep their names; read `osnova.highlight`
  in them as `osnova.signal` once the move is done.
