# A milestone is a property of its project, and an issue names the one it is in; it is not a file

- Date: 2026-12-07
- Status: Accepted
- Decided by: Miky, in the shaping session of 7 December 2026 for the project "Issues grouped by milestone in Ship", on the brief "[What is a milestone?](briefs/what-a-milestone-is.html)", choosing "B, a property". That a milestone belongs to one project, that an issue with none is an ordinary issue, and that "being built" and "finished" are worked out from its issues, were stated in the brief as true of every option. The lines marked as Claude's below come from the protocol pre-review of the same day and are not on the brief; his merge of this record accepts them
- Area: Files

> Decides what
> [a-to-do-stays-a-simple-to-do-kept-or-turned-down-on-a-highlights-statuses-and-later-is-ships-name](a-to-do-stays-a-simple-to-do-kept-or-turned-down-on-a-highlights-statuses-and-later-is-ships-name.md)
> left open: "A milestone as a property of an issue stays undecided."

## Who it affects

Miky opens a project in Ship and reads its plan: the issues under their
milestones, the one being built first. He accepts a To-do into a milestone, and
an issue someone filed with no milestone is listed under No milestone, after
the milestones, until he places it.
Claude files an issue into a milestone and reads the plan without parsing a
description. An outside company's tracker that has milestones maps them onto a
project's; an app that has not learned them shows the same issues ungrouped,
and nothing wrong.

## Context

- Until now a milestone is text in two places: headings with issue titles in
  the project's description, and a Milestone section in each issue's
  description. Nothing reads either. `process/PROJECT.md` says "Milestones
  sequence issues; they are not objects. Ship has no milestone field."
- Miky, 17 November 2026, on the Issues tab prototype: rows grouped by
  milestone give "better clarity and readability". On 1 December: "It can be a
  issue without milestones". On 3 December: a To-do is turned into an issue and
  put "either to milestone of this project or different project".
- Since "Scope to decide in Ship" (7 December 2026) a To-do made an issue lands
  in its project with no milestone.
- Our projects are small: "Scope to decide in Ship" had four milestones for
  eight issues.
- Two changes to one property at once conflict, and the second is refused
  (SPEC §6.2); a topic's list of files keeps each entry as its own property for
  that reason (SPEC §6.14).

## Decision

- **A project carries its milestones as properties of the project**: each a
  name, a place in the order and a short note. **An issue names the milestone
  it is in**, as it names its status. A milestone belongs to one project.
- **A milestone is not a file.** It has no page, link, conversation, status or
  date of its own. What is said about it is said about the project or an
  issue.
- **An issue with no milestone is an ordinary issue**, To do, In progress or
  Done. "No milestone" is Ship's name for the group it lists such issues in,
  last, in a project that has milestones; it is not a milestone or a status
  (Miky, 7 December 2026, on the prototype: this replaced listing them in
  Scope to decide, which keeps only To-dos).
- **"Being built" and "finished" are worked out from a milestone's issues.**
  Nobody sets them.
- *Claude's:* **each milestone is kept on its own**, never as one list, so two
  people adding, renaming or reordering different milestones at once both
  succeed, and each act is one signed change in History. A milestone has a
  fixed id that is not a file's; its number is worked out from the order, so
  renaming or reordering one touches no issue.
- *Claude's:* **a reader counts an issue's milestone only if the issue's
  current project has it.** An app that does not know milestones may move an
  issue and leave the old one on it; that issue reads as having none. An app
  that knows them clears it in the same change as the move.
- *Claude's:* **removing a milestone is one change on the project and rewrites
  no issue.** Its issues read as having none; restoring it brings back those
  not placed elsewhere since.
- *Claude's:* **both are optional properties of the shared project and issue
  types** in the type directory, not Ship's own, so any app can group by them.
  A suggestion may name a milestone, and lapses when that milestone is no
  longer on the project's list.

## Rejected alternatives

- **Text that Ship reads**: the plan stays in the project's description, and
  Ship reads its headings and issue links. Nothing to adopt and nothing to
  undo. Turned down: only Ship would understand it; a tidy-up edit to the
  description would drop an issue out of the plan; Claude and every other app
  would still see prose.
- **A file of its own** under the project, with a page, a conversation and a
  status. It could be linked from Peek, and Journal entries and To-dos could be
  about it. Turned down: a third level in every list, search and link picker
  for groups of one to four issues, when the project is already the two-week
  unit; its conversation splits the project's; a status set by hand can
  disagree with its issues; and it invites "why is this not a project?". It
  stays the direction a property can grow in, with nothing lost, if milestones
  come to need a page, a conversation, or a status or date set by hand.

## Consequences

- TYPES gains the properties on `osnova.project` and `osnova.issue`, the
  milestone in a To-do's "make it an issue" answer, an answers table for an
  issue, and the convert's milestone row; SPEC §6.14 says its place rules also
  order a project's milestones. No new kind, and no relay change is expected
  (read in the relay's code on 7 December 2026, to be probed on production).
- The project "Issues grouped by milestone in Ship" builds it. Whether the
  description's Milestones section is still written, and what a project with
  no milestones shows, are that project's calls.
- Growing a milestone into a file later keeps every issue pointing at the same
  thing. Going from a file back to a property would lose its conversations.
