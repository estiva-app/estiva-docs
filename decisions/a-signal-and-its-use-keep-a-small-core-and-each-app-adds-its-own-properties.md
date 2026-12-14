# A signal and its use keep a small core that every app shares, and each app adds its own properties to its uses, as any app extends a shared type

- Date: 2026-12-14
- Status: Accepted
- Area: Files
- Decided by: Miky, in a Claude session on 14 Dec 2026, on the brief "What a signal and its use hold" ([briefs/a-signal-and-its-use-keep-a-small-core.html](briefs/a-signal-and-its-use-keep-a-small-core.html))

## Who it affects

Anyone who opens a signal or one of its uses: Miky reviewing a Concern in the Leaf
page it was marked in, Katerina setting its severity in a Ship project, and an
outside company's HR app using the same signal for an open position. Each sees a
short detail, and each app shows the properties its own people work with.

It came up on 14 Dec, reviewing the signal detail drawn after
[a-signals-use-is-its-own-object-that-points-at-the-signal](a-signals-use-is-its-own-object-that-points-at-the-signal.md):
16 properties on the signal and 12 on each use read as "chaos". Miky: "properties
are more for people, because it's structured thing vs for bots it's fine to use
the note field", and "each app should actually come up with custom properties…
We need to have simple and robust core system, that is extensible by other apps."

## Context

- Any app already adds its own properties to a shared type in its listing, with
  ids under its own app key, and other apps show them as plain values under that
  app's label or hide them
  ([a-files-type-is-a-shared-meaning-any-app-extends](a-files-type-is-a-shared-meaning-any-app-extends.md),
  in one schema shape:
  [an-apps-listing-or-a-persons-database-defines-a-type](an-apps-listing-or-a-persons-database-defines-a-type.md)).
- Who reads a file follows the team it lives in; whoever marked a signal answers
  for it
  ([a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md)).
- Comparable tools (Productboard, Linear, Jira Product Discovery, Dovetail,
  Condens, Canny, Aha!, Notion, Loop, Obsidian, MADR) keep a source to free text,
  a link back, who made it and at most tags, and a link to at most one judgement.

## Decision

- **A property earns its place when a person sorts, filters or acts on it.**
  Context, reasons and guidance for an AI go in the note.
- **The signal's core:** type, title, note, the source it was marked from, who
  marked it and when, accepted or proposed, replaced by or replaces, and, on a
  Decision, who decided it.
- **Not properties of the signal:** who reads it (its team), who answers for it
  (whoever marked it, or for a run, whoever started it), whether readers find it
  right (reactions), where it is used (worked out from its uses), and comments and
  history (every file has them).
- **A use's core:** which signal, which place, who added it and when. Removing a
  use says "not for this place". A file made from a signal, such as an issue made
  from a To-do, is itself a use.
- **Everything else on a use is its app's own**, declared in that app's listing
  under its own key, as for any shared type: Ship adds Severity and Later; an HR
  app adds its own. Another app shows them as plain values under the app's
  label, or hides them, and never acts on them.
- **No shared weight in the core for now.** A signal counts its uses; a shared
  "important here" waits until a second app needs one.

## Rejected alternatives

- **Every property in the shared shape** (16 on the signal, 12 on a use, as drawn
  on 14 Dec). Most fit one type or one app; the detail read as chaos, and every
  app would write fields it has no use for.
- **A shared weight on every use** ("Important here", as Productboard's importance
  or Linear's important flag). It would let a signal say "important in 3 of 5",
  but every app must fill it before a second app needs it; a core property added
  later costs little, one removed later costs every app that wrote it.

## Consequences

- Narrows what a use holds in
  [a-signals-use-is-its-own-object-that-points-at-the-signal](a-signals-use-is-its-own-object-that-points-at-the-signal.md):
  its status, severity and the rest are its app's own properties; owner, outcome
  and "helped here" are not properties (the place has its own owner; an outcome
  is a note or a Journal entry).
- Category and "for agents" leave the signal; "comes up" becomes more sources.
- Comments across a signal and its uses are not decided here.
- The core's wire shape and Ship's extension ids go in the SPEC PR.
