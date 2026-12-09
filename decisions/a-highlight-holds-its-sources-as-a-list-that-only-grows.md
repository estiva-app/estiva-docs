# A highlight holds its sources inside it, as a list that only grows: adding a passage writes the list again, longer, and the relay refuses one that drops or changes a source

- Date: 2026-12-09
- Status: Accepted
- Area: Files
- Decided by: Miky, in a Claude session at the review of estiva-app/buzz#86, 9 December 2026, on the brief "Several sources, stored" ([page](briefs/a-highlights-several-sources-stored.html)): "A: inside, list only grows"

## Who it affects

Anyone who marks a passage and later adds another to the same highlight: Miky
marking a meeting page, Claude pairing the transcript with the summary, and
Katerina reading the highlight in Ship, where it quotes every passage. Every
app that draws highlights on a page, and any outside company's app, reads a
highlight's passages from the highlight itself.

## Context

- On 9 December Miky decided that a highlight can have several sources, all in
  one file, and that a person or Claude adds a further one later
  ([a-highlight-can-have-several-sources-all-in-one-file](a-highlight-can-have-several-sources-all-in-one-file.md)).
  That record left open how several sources sit on the wire.
- The code built until then stored one source, fixed on the highlight's first
  record. It was not merged, and no highlight with a source was on the relay.
- The relay's readers check
  ([an-item-shows-its-source-as-marked-and-the-relay-refuses-one-its-readers-cannot-read](an-item-shows-its-source-as-marked-and-the-relay-refuses-one-its-readers-cannot-read.md))
  and the pin to the save a person was reading do not depend on the number of
  sources: all sources are in one file, so one team check covers them.

## Decision

A highlight's sources are one of its fields, a list. Its first value is on the
highlight's first record. A further source is added by a change that writes the
whole list again with the new source at its end. The relay refuses a value that
drops a source, changes one, or names another file, and checks the readers on
every value. The file the sources are in is named once, when the highlight is
made, and never changes. Each source points as a comment does: a run of blocks
or a comment, its quote, and the save the person was reading. Carried out in
SPEC §6.1, §3.3 and TYPES.md by the Ship issue "A highlight remembers the
passage it was marked from".

## Rejected alternatives

- **Each passage as its own small mark on the page, pointing at the
  highlight.** Every app would have to join marks to highlights, and decide
  what a highlight with no marks, or a mark whose highlight is deleted, means.
  A highlight read alone, in Ship or a list, could not show its quotes. Turned
  down by Miky on the brief.
- **Sources inside, with any writer free to rewrite the list.** The least to
  build, but a quote could change or vanish under the person who marked it,
  against "a source is never re-pointed". Turned down by Miky on the brief.

## Consequences

- A reader reads a highlight's passages from one place: the current value of
  its sources, folded as any field is.
- Two people adding a passage at once: the later write is refused as stale,
  as for any field, and its app writes again on top.
- Removing one source of several is still not decided; when it is, it is an
  explicit act, not a rewrite of the list.
- One-way once highlights with several sources are on the relay.
