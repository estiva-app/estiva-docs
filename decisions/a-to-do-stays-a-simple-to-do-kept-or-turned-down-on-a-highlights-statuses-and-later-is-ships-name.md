# A To-do stays a simple To-do, kept or turned down on the statuses a highlight already has, and "Later" is Ship's name for keeping it

- Date: 2026-12-03
- Status: Accepted
- Decided by: Miky, in the shaping session of 3 December 2026 for the project "Scope to decide in Ship": "Agree: A" to reusing a highlight's kept state; asked what other apps call a kept To-do, "I almost feel we call it Later in Ship, but the item itself it's simple TODO item and we then just decide what to do with it: 1. Turn into issue and put it either to milestone of this project or different project 2. Keep it as todo, which means it's in backlog, but no clear assignment"; on fading, "the item is never deleted, so you can always access it and pick it up. So it's fine if it's fading"; on Claude's suggested place, "A sentence, for now"; and "Yes, new ones" to Claude recording what it parks as To-dos from this project on. That another app shows a kept To-do as Open is Claude's reading of his second answer; his merge of this record accepts it
- Area: Files

> Superseded in part, 2026-12-08, by [a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md): a To-do is kept or turned down in the app that uses it (Ship's Later), not on the highlight itself.

> Superseded in part, 2026-12-08, by [a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md), its "What each side does next": for a To-do made in a Leaf document, "a To-do made an issue goes to this project or a different one … turning it back restores the status the To-do last had" now reads: added in Ship, it goes to Scope to decide, and turning it into an issue makes a new issue that links back, while the To-do stays in Leaf. "An unanswered To-do fades like any Proposed highlight" now reads: one Claude made fades for agents when nobody edits it, comments on it or adds it in 30 days, and stays on the page; one a person marked never fades.

> Supersedes in part
> [a-to-do-is-a-word-of-a-highlight-and-becomes-an-issue-by-converting](a-to-do-is-a-word-of-a-highlight-and-becomes-an-issue-by-converting.md):
> its "Not decided here: a To-do's statuses" is decided below, and its
> consequence that our skills keep writing Later lines until the project that
> carries To-dos between projects no longer holds: they switch in this one.
> A milestone as a property of an issue stays undecided.

> Superseded in part, 2026-12-04, by
> [where-claude-would-put-a-to-do-is-a-suggestion-any-app-shows-and-a-person-accepts](where-claude-would-put-a-to-do-is-a-suggestion-any-app-shows-and-a-person-accepts.md):
> where Claude would put a To-do is a suggestion a person accepts, not a
> sentence in its note.

> Superseded in part, 2026-12-27, by
> [claude-answers-a-to-do-on-the-word-of-the-person-it-works-for](claude-answers-a-to-do-on-the-word-of-the-person-it-works-for.md):
> "it never answers one" and "In our workspace only a person answers a To-do"
> now read: a person answers it, themselves or by telling the agent that works
> for them.

## Who it affects

Miky opens a project's Issues tab in Ship and sees the To-dos that came up
while it was built under Scope to decide. He makes one an issue, keeps another
for Later, and marks a third Not doing. Opening the kept one from a link in
Peek, he sees a To-do that is Open. Claude, parking something while landing a
ticket, records a To-do and says where it would put it; it never answers one.

## Context

- [a-to-do-is-a-word-of-a-highlight-and-becomes-an-issue-by-converting](a-to-do-is-a-word-of-a-highlight-and-becomes-an-issue-by-converting.md)
  left a To-do's statuses, and what "Later" and "Not doing" mean among them, to
  the project that builds the Issues tab. Until now a To-do is Proposed or
  Rejected.
- A Concern, a Question and a Blocker already have a kept status, Open, at the
  accepted stage, and Resolved at done
  ([every-app-relies-on-an-items-stage-and-core-fields-and-each-company-adds-its-own-on-top](every-app-relies-on-an-items-stage-and-core-fields-and-each-company-adds-its-own-on-top.md)).
- On 8 October a call sat in a Later list, kickoff did not see it, and Miky
  decided it again: "we looked, and it waits" had nowhere to live apart from
  "nobody has looked".
- A status has one label that every app reads, so a name only Ship uses cannot
  be the status's label.

## Decision

- **A To-do uses the statuses a Concern, Question and Blocker have**: Proposed
  until a person answers, then Open (kept) or Rejected (turned down), and
  Resolved when a kept one is simply done. No new status and no new stage.
- **"Later" and "Not doing" are the names of Ship's lists** of kept and
  turned-down To-dos. The item itself stays a To-do: kept means it is in the
  backlog with nobody assigned. Another app shows a kept one as a To-do that
  is Open.
- *Claude's, following from the first line:* **re-wording a highlight into a
  To-do keeps its meaning**, as for a Concern: a kept, outdated or superseded
  one becomes a kept To-do. In our workspace that too is a person's move:
  Claude re-wording one into a To-do leaves it Proposed.
- **A To-do made an issue goes to this project or a different one.** As the
  1 December record and the SPEC already say, it is always a To do issue,
  whatever the To-do's status, and turning it back restores the status the
  To-do last had.
- **An unanswered To-do fades like any Proposed highlight**
  ([an-item-shows-where-it-was-used-and-a-proposed-one-nobody-uses-fades](an-item-shows-where-it-was-used-and-a-proposed-one-nobody-uses-fades.md)):
  fading deletes nothing, a faded one still opens from its link, and anyone
  can restore it.
- **Where Claude would put a To-do is a sentence in its note.** In our
  workspace only a person answers a To-do.
- **Our skills record what they park as To-dos from this project on.** Old
  Later lines, and carrying To-dos between projects, wait for the project
  about that.

## Rejected alternatives

- **A status of its own called Later**, so every app says "Later". Turned
  down: the item is simply a To-do, and Later is what Ship calls keeping it.
- **A new stage, "deferred"**, apart from accepted. Turned down: a word only
  To-dos would use that every app counting stages must learn, with no moment
  yet that needed "agreed, soon" apart from "agreed, not now".
- **No statuses**: accepting makes an issue, turning down deletes, and what is
  untouched is "later". Turned down: what was turned down is gone and can be
  proposed again, and nobody can tell what was looked at.
- **A status that carries a different label for each word.** Turned down: it
  changes how every company writes its status names, for every type.
- **Claude's suggested place as a button every app can press**, in this
  project. Turned down for now: it needs a shared "change one proposes and
  another accepts", which is a project of its own, never a field only Ship
  reads.
- **To-dos never fade.** Turned down: fading deletes nothing.
- **Our skills keep writing Later lines until the project that carries To-dos
  between projects**, or move the old lines now as well. Turned down: Ship's
  lists would show a few hand-made To-dos while the real lines stay bullets,
  and moving the old ones belongs to that later project.

## Consequences

- TYPES `osnova.highlight` offers Open and Resolved for a To-do and says that
  re-wording a highlight into a To-do keeps it kept; SPEC does not change.
  Its convert may name a project the person picks; the project the To-do is
  about stays the default, and the directory's convert table gains that line.
  A convert never changes the file's team, so for now "a different project"
  is one of the To-do's own team, which the app offers.
- A kept To-do outlives the message it was marked on, because a person
  accepted it. A turned-down one does not
  ([an-item-goes-with-its-last-source-unless-a-person-accepted-it](an-item-goes-with-its-last-source-unless-a-person-accepted-it.md)):
  once To-dos are marked on messages, one in Not doing goes when its message
  is deleted. The To-dos Claude records have no source and stay.
- A chip that reads "Open" on a kept To-do in another app can be taken for
  "nobody has looked". If that confuses people, a status of its own is the
  next step, and every kept To-do is moved to the new status.
- When fading is built, an unanswered To-do nobody reads leaves Scope to
  decide after the set time, and Ship must open an archived To-do from its
  link, which it does not do today.
