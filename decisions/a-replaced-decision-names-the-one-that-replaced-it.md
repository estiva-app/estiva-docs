# A decision marked Superseded names the one that replaced it, in the same change, so the old one says "Replaced by" and the new one "Replaces"

- Date: 2026-11-30
- Status: Accepted
- Decided by: Miky, in the kickoff session of 30 November 2026 for the issue "Accept or turn down an entry, and write one by hand" (THE-27), on the brief "What replaced it" ([page](briefs/what-replaced-this-decision.html)): option B, "the old decision says what replaced it"
- Area: Files

## Who it affects

Miky opens a project's Journal in Ship and sees an older decision struck
through. He clicks "Replaced by" and lands on the decision that holds now; the
newer one says "Replaces" the old one. Claude, reading the Journal as memory,
goes from an old call to the one that holds without guessing. An outside
company's app reads the same link from one field.

The moment it came up: on 8 October a call that sat in a project's Later list
was missed by the next ticket's kickoff, and Miky decided again. A replaced
decision that does not say what replaced it leaves the same question open.

## Context

- A highlight's statuses already include Superseded, at stage `superseded`
  ([a-highlight-is-one-type-and-its-word-is-a-field](a-highlight-is-one-type-and-its-word-is-a-field.md)),
  but its shared description (TYPES.md `osnova.highlight`, 30 November) had no
  field for a link to another highlight.
- The project "The Journal in Ship, with Claude recording into it" parked the
  link "until sources ship with marking" (its Later list, 28 November), while
  its issue THE-27, shaped the same day, promised "shows Replaced by", and the
  approved prototype draws "Replaced by" on the old decision and "Replaces" on
  the new one (estiva-ship `concept/insights-journal-risks`).
- SPEC §6.2 already lets a change carry `["o", <id>]` beside a field whose
  value names a file, so a link needs no new rule.
- Marking will give a highlight its sources, "where this came from", with a
  readers check on the relay
  ([an-item-shows-its-source-as-marked-and-the-relay-refuses-one-its-readers-cannot-read](an-item-shows-its-source-as-marked-and-the-relay-refuses-one-its-readers-cannot-read.md)).
- No highlight on the relay carries a link today, so nothing is migrated.

## Decision

- **The old highlight names what replaced it.** A field, `replacement`, holds
  the id of the newer highlight, with `["o", <id>]` beside it (TYPES.md
  `osnova.highlight`).
- **It is set in the same change that marks the old one Superseded**, signed by
  whoever replaced it, so the link and the status cannot disagree. Setting the
  status back clears the field in the same change: undo is one change.
- **Where a person makes the link is each app's**: from the old decision
  ("Mark as replaced, by which?") or while writing the new one ("Replaces…").
  Either way it is written on the old one.
- **A reader shows "Replaced by"** on the old one only while its status is at
  stage `superseded`, and may show "Replaces" on the new one by reading the
  changes whose `o` is its id.
- **A replacement is not a source.** Sources, specified with marking, keep
  meaning "where this came from".

## Rejected alternatives

- **Superseded only, no link, until marking** (option A). Turned down: the old
  decision is struck through with no way to what holds now, and the ticket's
  "Replaced by" would have been reworded away. It cost nothing to build and
  nothing to undo.
- **The new decision says what it replaces** (option C), as a field on the new
  one or as a source. Turned down: two signed facts on two files, possibly by
  two people, that can disagree (a "Replaces" while the old one is still
  Accepted); a writer the team's rule would not let change the old decision
  could still claim to replace it; as a source it overlaps with marking and
  meets the readers check, which a replacement should not. Undo is two changes
  on two files, and the old one finds its replacement only by an extra read.
- **A link written only in the text.** Not an option of its own on the brief:
  agents and other apps cannot follow it.

## Consequences

- TYPES.md's `osnova.highlight` gains `replacement`. Adding a field only adds
  to the shape: an app that does not know it ignores it.
- One highlight names one replacement; one decision split into two new ones
  names one and says the other in its text.
- A reader who cannot open the newer highlight sees that a replacement exists,
  not its title.
- A re-sort that moves a Superseded highlight's status off stage `superseded`
  leaves the field set but unshown.
- Hard to undo once links are on the relay: moving the link to the other end
  later would mean every reader understands both forms.
- Ship builds it in THE-27; Claude's record command can write the same change
  when it records a decision that replaces an earlier one.
