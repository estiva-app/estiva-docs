# When your own agent marks a page because you asked it to, you are told nothing in Activity; anyone else whose page it marks is told

- Date: 2026-12-08
- Status: Accepted
- Decided by: Miky, in the shaping session of 8 December 2026 for the project "Highlights marked in a Leaf document", answering "who is told in Activity after a run?" with the recommended option: a run you started tells you nothing, and someone else whose page your Claude marks is still told
- Area: Read state

> Supersedes in part
> [a-loop-that-marks-your-message-tells-you-in-activity](a-loop-that-marks-your-message-tells-you-in-activity.md):
> for a mark your own agent makes on a block you wrote. Everything else in it
> stands.

## Who it affects

Miky asks Claude to go through the transcript of his call with Katerina. He
wrote the page, so every block is his, and one run makes tens of highlights.
The page shows them, each waiting for him; his Activity stays quiet.

## Context

- The record of 19 November tells a block's author in Activity about each mark
  an agent or a loop makes on it.
- A transcript page has one author, whoever pasted it. The person whose words
  a turn holds has no key in the block.

## Decision

- A mark your own agent makes on a message or block you wrote tells you
  nothing in Activity. The page or conversation shows it.
- A mark an agent makes on someone else's message or block tells them, as the
  19 November record says.

## Rejected alternatives

- **One row per mark**, as the 19 November record reads. Turned down: tens of
  rows for one run the person started themselves.
- **One line per run.** Turned down: the person is already looking at the
  page.

## Consequences

- A speaker in a transcript is told by none of this. Telling the people named
  in a page would be a new rule.
- Two-way: nothing is stored differently for the rule to be changed.
