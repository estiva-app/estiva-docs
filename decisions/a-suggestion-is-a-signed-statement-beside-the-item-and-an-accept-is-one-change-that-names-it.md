# A suggestion is a signed statement beside the item, an accept is one change that names it, a no is signed and kept, and anyone who can change the item may suggest

- Date: 2026-12-04
- Status: Accepted
- Decided by: Miky, in the kickoff session of "Claude's suggestion for a To-do is one any app can show and a person accepts", 4 December 2026, on the brief "[What is a suggestion?](briefs/what-a-suggestion-is.html)", choosing "B. Beside the item", "Yes, a signed no" and "Anyone who can change it". That a suggestion says the answer and never a ready change, that a project is named as that exact project, and when a suggestion lapses, were stated in the brief as true of every option; his merge of this record accepts them
- Area: Files

> Superseded in part, 2026-12-08, by [a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md): this record covers suggestions about items Ship itself makes; for a highlight made in Leaf or Peek, an accept or a no is the using app's own record, so it changes nothing on the highlight and hides nothing from other apps.

> Superseded in part, 2026-12-08, by [a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md), its "What each side does next": for a highlight made in a Leaf document, "anyone who can change the item may suggest" no longer covers where it is used. Ship finds the highlights that bear on a project and suggests them as its own, and the run that marks a page writes no suggestion for Ship. A suggestion on a Ship project nobody answers leaves that project's suggestions after 30 days.

> Fills in what
> [where-claude-would-put-a-to-do-is-a-suggestion-any-app-shows-and-a-person-accepts](where-claude-would-put-a-to-do-is-a-suggestion-any-app-shows-and-a-person-accepts.md)
> left open: "The wire shape is not decided here".

> Note, 2026-12-27: a person may also answer a To-do by telling the agent that
> works for them
> ([claude-answers-a-to-do-on-the-word-of-the-person-it-works-for](claude-answers-a-to-do-on-the-word-of-the-person-it-works-for.md)).
> Accepting or declining a suggestion is unchanged: only a person does.

## Who it affects

Miky opens a project's Issues tab in Ship. Each To-do Claude recorded shows
where Claude would put it and why. One **Accept** makes the change as Miky, and
the item's history says he made it, accepting Claude's suggestion. When he
gives another answer, the suggestion stops being offered, in every app, and it
stays on record that Claude suggested one thing and he chose another.

Later, a nightly loop that thinks an insight is outdated says so the same way,
beside Claude's suggestion and without erasing it. Katerina can suggest a place
for a To-do for Miky to accept. An outside company's agent proposes an assignee
or a date with the same shape, and an app of theirs that has not learned
suggestions shows the item alone, never something wrong.

## Context

- The record of 4 December made Claude's pick "a change one side proposes and a
  person accepts", one shape for every such change, and left how it is kept to
  this call.
- Everything on an item today is a fact someone signed. A change is signed by
  whoever acts, and each field folds "last write wins" (SPEC §6.2, §6.3), so
  anything kept as a field of the item holds one value at a time.
- The protocol already keeps a claim about a thing apart from the thing: a
  comment thread is resolved by a statement about its message, never by a
  change to it (SPEC §6.4), and
  [a-comment-is-the-same-object-in-every-app](a-comment-is-the-same-object-in-every-app.md)
  says a suggestion "is its own object beside a comment".
- The change a person's accept signs cannot be written ahead of time: making a
  To-do an issue names the accepting signer in the new form's address, and its
  number and what each field follows are known only then (SPEC §6.15).
- In our workspace only a person accepts
  ([who-accepts-an-item-is-each-companys-own-rule-and-the-protocol-carries-its-status](who-accepts-an-item-is-each-companys-own-rule-and-the-protocol-carries-its-status.md)).

## Decision

- **A suggestion is its signer's own statement about an item, kept beside the
  item.** It is an event of its own kind that names the item, says the answer
  it proposes, and carries the reason as its note. The item's fields stay what
  people decided. Several suggestions, from different signers, can wait on one
  item.
- **It says the answer, never a ready change.** Plain fields are named with
  their proposed values; a convert is named by its target type and its parent;
  a new project by its title. A project is always named as that exact project,
  never "this project". The type directory lists the answers a type's
  suggestion may propose.
- **Accepting is one change, signed by the person, that names the suggestion.**
  The person's app works out the real change at that moment and signs it as
  them; that same change points at the suggestion it accepts. A reader shows
  the suggestion as accepted by whoever signed that change. Only a change that
  makes the suggested change accepts it, so nothing reads accepted while the
  item never moved.
- **A person can say no, and the no is signed and kept.** A change that gives
  another answer names the suggestion it passed over, and a suggestion can be
  turned down on its own, without changing the item. A suggestion that was
  accepted or turned down is no longer offered, in any app, also when the item
  is later put back to be decided again: it waits with no suggestion until
  someone suggests again.
- **Who may say no is each company's own rule, as for accepting** (Miky, 4
  December 2026, at the review of the build). A no hides a suggestion from
  everyone as surely as an accept does, so an answer from a signer the rule
  does not let answer says nothing. In our workspace only a person answers;
  Claude takes back only a suggestion of its own.
- **A suggestion lapses when what it would change has changed since it was
  made.** A change to something else on the item, such as its wording or a
  comment, does not lapse it. A newer suggestion from the same signer about the
  same item replaces the older one for readers. Its signer can take it back,
  with a signed statement and never by deleting it (Miky, 4 December 2026):
  the server refuses to delete a suggestion, as it refuses for a change, so an
  answered one keeps reading accepted or turned down, with what was suggested
  and why.
- **Anyone who can change the item may suggest a change to it**, person or
  agent. The server checks a suggestion as it checks a change (it is in the
  item's team, the item exists) and serves it only to those who can read the
  item. Who may accept stays each company's own rule.

## Rejected alternatives

- **Part of the item**: one "suggested" slot, written as a field. The least to
  build. Turned down: one suggestion per item at a time, so a loop's "outdated"
  would erase Claude's suggestion; a proposal would sit among the facts of what
  the item is; and every type would gain a slot its apps must learn.
- **An item of its own**: a highlight with the word "suggestion", or its own
  named type. Nothing new to read. Turned down: suggestions would list wherever
  highlights list; accepting takes two changes that can split, leaving a
  suggestion Accepted while the item never moved; and an app that does not know
  it lets a person "accept" a plain highlight, which moves nothing.
- **Nothing written for a no**: a suggestion just stops showing once the item
  changes. Turned down: a suggestion whose no changes nothing, such as
  "outdated", would be offered until its maker withdrew it, and "not seen" would
  read the same as "declined".
- **Only agents may suggest.** Turned down: the server would have to tell an
  agent from a person, and "one side proposes, a person accepts" would become
  "the agent proposes".
- **The thread-resolving statement's kind, with a new subtype.** Turned down:
  that kind is about a message, and its readers keep only the newest per
  target, which would hide every suggestion but the last.

## Consequences

- The protocol gains one new kind of event, with a SPEC section, a row in the
  kinds list, the server's rule for it, and the answers a To-do's suggestion
  may propose in the type directory. It is the most to build of the three.
- An outside company asks one question, "what is suggested on these items?",
  and an app that has not learned the kind shows nothing wrong.
- The server must check and serve the new kind as carefully as a change. A
  mistake there would show a suggestion outside its team, so that check comes
  before the first suggestion is written.
- Every app that lets a person answer differently has one more thing to write:
  the suggestion that answer passed over. An app that forgets leaves the
  suggestion to lapse.
- Suggestions stay on the server once written. A retired one costs its bytes
  and can be ignored.
- It is hard to undo once other apps read it: the events stay, and every reader
  keeps the shape for as long as they exist.
