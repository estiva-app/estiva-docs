# Where Claude would put a To-do is a suggestion any app can show, and a person accepts it with one press

- Date: 2026-12-04
- Status: Accepted
- Decided by: Miky, in the ticket session of the prototype "Scope to decide on today's Issues tab", 3–4 December 2026: "I think that was just temporary decision as Journal was the first piece. At the end Journal should have 0 actions, only log of what happened. Scope should be decided on Issues, Open Questions on Risk & Open"; asked whether Claude's pick should be a field only Ship reads or a suggestion any app can show and accept, "C makes sense"; and "It's also about suggesting where it goes … often we recommend to do follow-up project or add it to existing one". That accepting a new follow-up project makes it in the same team with the To-do as its first issue, and that Outdated suggestions and the Journal's answers are expected to use the same shape, are Claude's reading; his merge of this record accepts it
- Area: Files

> Superseded in part, 2026-12-08, by [a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md): this record covers suggestions about items Ship itself makes, such as our skills' To-dos; a suggestion about a highlight made in Leaf or Peek, with its accept or no, is the using app's own record and never changes the highlight for other apps.

> Superseded in part, 2026-12-08, by [a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md), its "What each side does next": for a highlight made in a Leaf document, "Claude's pick is a suggestion … any app that shows the To-do can show the suggestion" now reads: Ship finds the highlights that bear on a project and suggests them, and the suggestion is Ship's. Claude may do that finding for Ship, but the run that marks a page writes no note for Ship, and Leaf never names who uses a highlight. A suggestion nobody answers leaves that project's suggestions after 30 days.

> Supersedes in part
> [a-to-do-stays-a-simple-to-do-kept-or-turned-down-on-a-highlights-statuses-and-later-is-ships-name](a-to-do-stays-a-simple-to-do-kept-or-turned-down-on-a-highlights-statuses-and-later-is-ships-name.md):
> its "Where Claude would put a To-do is a sentence in its note". Everything
> else in it stands: a person still gives every answer, and a To-do keeps the
> statuses a highlight already has.

> Superseded in part, 2026-12-27, by
> [claude-answers-a-to-do-on-the-word-of-the-person-it-works-for](claude-answers-a-to-do-on-the-word-of-the-person-it-works-for.md):
> "a person still gives every answer" and "In our workspace only a person
> answers a To-do" now read: a person answers it, themselves or by telling the
> agent that works for them. A person still accepts a suggestion.

## Who it affects

Miky opens a project's Issues tab in Ship and reads the To-dos that came up
while it was built. Each line shows where Claude would put it: this project,
another project of the team, a new follow-up project, Later or Not doing. He
agrees with most of them, so one **Accept** per line puts each where Claude
suggested. For the rest he opens the line and picks another answer. Another
app that shows the To-do (Peek, an outside company's) shows the same
suggestion and can offer the same Accept.

It came up on the Scope to decide prototype, 3–4 December 2026: "There is no
suggestion that you would accept", and "It's not just about the accepting the
To-dos. It's also about suggesting where it goes … often we recommend to do
follow-up project or add it to existing one."

## Context

- On 3 December Miky chose that Claude's pick be "a sentence, for now". At the
  prototype he said that was temporary, because the Journal was the first piece:
  "At the end Journal should have 0 actions, only log of what happened. Scope
  should be decided on Issues, Open Questions on Risk & Open."
- A sentence cannot be acted on. Ship cannot start its project picker on the
  project Claude named, and nothing can be accepted.
- The project "Scope to decide in Ship" left one Accept out of scope because
  it "needs a shared 'change one proposes and another accepts', which
  suggestions to mark an item Outdated will need too". It was turned down there
  as "a field only Ship reads".
- In our workspace only a person answers a To-do
  ([who-accepts-an-item-is-each-companys-own-rule-and-the-protocol-carries-its-status](who-accepts-an-item-is-each-companys-own-rule-and-the-protocol-carries-its-status.md)).

## Decision

- **Claude's pick is a suggestion: a change to the To-do that one side proposes
  and a person accepts.** It names the answer: make it an issue in this
  project, in another project of the team, or in a new follow-up project Claude
  names; keep it (Later); or turn it down (Not doing). Any app that shows the
  To-do can show the suggestion and offer Accept.
- **Accepting applies the change, signed by the person who pressed it**, as if
  they had given that answer themselves. A follow-up project that does not
  exist yet is made then, in the same team, with the To-do as its first issue.
  Not accepting leaves the To-do waiting, and the person can give any other
  answer.
- **It is one shape for every "one proposes, a person accepts" change**, not a
  field for To-dos only. A suggestion that an item is Outdated, and the Journal's
  own answers as the Journal becomes a log, are expected to use it.
- **The wire shape is not decided here**: how a suggestion is stored, who may
  write one, how an accept points at it, and how the SPEC and the type directory
  say it. The project shapes it before Ship builds Accept, and brings it to Miky
  as its own record.

## Rejected alternatives

- **Keep the sentence** (the call of 3 December). Turned down: it was
  temporary, and nothing can be accepted from a sentence.
- **A field on the To-do that only Ship reads**, which Ship pre-selects.
  Turned down: other apps and an outside company would not know it, and Outdated
  suggestions would need a second mechanism (Miky, 4 December: "C makes sense").

## Consequences

- The protocol gains a general "proposed change a person accepts". An outside
  company gets "the agent proposes, a person accepts" as one shape across apps.
- It adds a protocol piece before Ship's Accept can be built: a record for the
  wire shape, the type directory, the shared package, Ship and the CLI.
- Suggestions stay on the relay once written. One nobody accepts costs nothing
  but its bytes.
- Ship's Issues tab becomes where scope is decided. The Journal is expected to
  lose its Accept and turn-down as it becomes a log of what happened. That move
  is its own call.
