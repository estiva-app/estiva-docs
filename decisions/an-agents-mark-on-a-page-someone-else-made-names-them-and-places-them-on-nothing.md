# When an agent marks a page someone else made, each mark names that person, so any app tells them with one read; naming them this way puts them on nothing, and Activity shows a run as one row

- Date: 2026-12-10
- Status: Accepted
- Decided by: Miky, in the kickoff session of HIGH-5 ("Ask Claude to go through a Leaf page and mark it"), 10 December 2026, answering "when your Claude marks a page someone else made, how does she find out?" with the recommended option: the mark names her
- Area: Read state

## Who it affects

Miky asks his Claude to go through a meeting page Katerina made. The run marks
tens of passages. Katerina should find out once, in whichever app she reads her
Activity ("Miky's Claude marked 6 passages in your page"), and open the page
from there. Miky, who started the run, is told nothing. An outside company's
app should find the same line without knowing anything about Leaf.

## Context

- A run you started tells you nothing in Activity; anyone else whose page your
  agent marks is told
  ([a-run-you-started-tells-you-nothing-in-activity](a-run-you-started-tells-you-nothing-in-activity.md)).
  A mark by an agent names the person it is about, and ranking and grouping
  the lines is the Activity indicator's job
  ([a-loop-that-marks-your-message-tells-you-in-activity](a-loop-that-marks-your-message-tells-you-in-activity.md)).
- The approved prototype draws one row per run, opening the page (story
  "Katerina's Activity row", project "Highlights marked in a Leaf document").
- A delete already names the people it tells and places them on nothing
  ([a-delete-names-the-people-it-tells-and-places-them-on-nothing](a-delete-names-the-people-it-tells-and-places-them-on-nothing.md)).
- Today a mark names nobody, and a `p` on a file's first record makes that
  person a member of it ([SPEC §11.8](../protocol/SPEC.md), "was named on it
  when it was made").

## Decision

- **Each mark an agent makes on a page someone else made names that person.**
  "Someone else" is whoever made the page: the signer of its first record, or,
  when an agent made it, the person that agent works for. It is never the
  person who started the run; that person is told nothing.
- **Naming a person this way places them on nothing.** It tells them; it does
  not make them a member of the highlight, so its comments do not light up for
  them.
- **A passage added later to a highlight names nobody.**
- **An app groups a run into one line**: marks by the same agent on the same
  page, close in time, are one row that opens the page. No mark carries a run
  id.
- A person's own mark names nobody, as today.

## Rejected alternatives

- **One comment per run on the page, mentioning its creator.** Turned down:
  everyone reading the page would see a comment that is not a conversation,
  the habit turned down for deletes on 9 December.
- **Nobody beyond the person who started the run is told.** Turned down: it
  overturns the 8 December record and the approved story; the creator would
  find the marks only by opening the page.
- **A run tag on every mark, so apps group exactly.** Not chosen: grouping is
  presentation, and two runs minutes apart merging into one row is harmless.

## Consequences

- SPEC §6.1 and §11.8, TYPES `osnova.highlight` and the KINDS `30852` row say
  that an agent's mark may name whom it tells, that this places them on
  nothing, and how an app finds the line, in the same ticket.
- An app on an older release folds the name as a membership until it updates.
- On a page, "whose page it is" is whoever made it, not who said its words;
  the 9 December record's "the author of the words is nobody beyond whoever
  marked it" stays for deletes.
- One-way per event: a mark already on the relay keeps the name it was
  written with.
