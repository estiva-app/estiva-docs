# A change an agent or a loop makes says why in its note, and every app shows that note beside the change

- Date: 2026-11-29
- Status: Accepted
- Decided by: Miky, in the kickoff session of 29 November 2026 for "Claude can record a Journal entry" (The Journal in Ship, with Claude recording into it): "the change's note"
- Area: Apps & agents

## Who it affects

Miky opens a Journal entry in Ship and reads in its history "Claude (Miky's
agent) accepted · why: Miky answered in the session, 29 Nov". Katerina sees
the same line in Peek or Leaf once they draw a file's history, and an outside
company's app shows it the same way. When a loop later re-sorts an Insight into a Concern, its why is on that
change, not lost in the text.

## Context

- [nothing-an-agent-does-to-memory-is-hidden](nothing-an-agent-does-to-memory-is-hidden.md)
  (Accepted, 19 Nov) says every change an agent or a loop makes says who,
  what and why, and its Consequences say an item's events carry a reason
  field every app draws. SPEC had no such field.
- SPEC §6.2 already lets every change carry a human-readable note in its
  `content`, "what makes an activity feed readable", and an archive's
  resolution is that note (§6.5). A NIP-09 delete carries its reason in its
  `content` the same way.
- A first record's `content` must be empty (§6.1); the relay refuses one with
  text.
- The first writer is Claude recording Journal entries (THE-29); nothing
  else on production writes an agent's why yet.

## Decision

- **A change's note is its why**, in words a person can check. A change an
  agent or a loop signs MUST carry one; a person's change may.
- **Every app shows the note beside that change** in the file's history.
- **A creation's why goes on its first change**, since a first record's
  `content` stays empty.
- An archive's resolution stays the same note. SPEC §6.2 carries it.

## Rejected alternatives

- **A separate `reason` tag beside the note.** It could sit on a first
  record. Turned down: an outside company gets two free-text slots that mean
  nearly the same, an archive's resolution sits in one and an accept's why in
  the other, and a new tag stays on the relay for good.
- **The why only in the entry's text.** Cheapest to build. Turned down: an
  accept or a loop's re-sort says nothing in the history, every status change
  rewrites the text, and it does not meet the record of 19 November.

## Consequences

- Every agent and loop fills the note; a reader can treat an agent's change
  without one as unexplained.
- Apps draw the note in a file's history; Ship's Journal tab is the first.
- Two-way: notes are free text, so moving the why later means readers look
  in two places for the changes already written.
