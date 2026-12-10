# What every app called a highlight is now called a signal, in every word a person reads; the type's name on the wire is decided on its own

- Date: 2026-12-10
- Status: Accepted
- Decided by: Miky, in a Claude session on 10 December 2026, after comparing Linear's 2026 launch (Journal Decision about the project "Highlights marked in a Leaf document"); Katerina agreed, as Miky said in the same session. Whether the wire name changes is not decided here.
- Area: Files

## Who it affects

Miky and Katerina mark a passage in Leaf, a message in Peek, or add one to a
project in Ship, and every app calls the result a **signal**: "Mark as signal",
"Delete signal", a project's Signals. The idea is wider than a passage someone
marked. A number an analytics tool sends, a Decision, a Risk or a To-do is a
signal of what matters, and the intelligence layer is built from them.

An outside company building on Osnova reads the same word in SPEC and in every
Estiva app.

## Context

- On 10 December, after comparing Linear's 2026 launch, Miky chose the name:
  "I like the Signal and yes in our case it's broader idea then just customer
  signals, but I think it fits better and better work with Intelligence"
  (Journal Decision about the project "Highlights marked in a Leaf document",
  accepted the same day). Katerina agreed, as Miky reported in the same
  session.
- Linear launched "Signals" that week for customer feedback from support and
  sales. Ours is broader: anything an app or a person says matters.
- "Highlight" names ten Accepted records (`a-highlight-…`), what Leaf, Peek and
  Ship show today, the agent CLI's words, and the shared type
  `osnova.highlight` on the wire (SPEC, TYPES): the `k` of its named first
  record (`30852`), which readers filter by.
- estiva-ui already has a theme called Signal.

## Decision

Every word a person reads says **signal**, for the object and for its list:
a signal, the Signals, "Mark as signal", "Delete signal". Its words (Insight,
Decision, Update, Concern, Question, Blocker, To-do) stay as they are.

The records named `a-highlight-…` keep their names and words; read "highlight"
in them as "signal". Nothing in them changes but the name.

Whether the shared type on the wire is renamed (`osnova.highlight` to
`osnova.signal`) is a protocol question, brought to Miky as its own brief: it
changes what every reader filters by and what is already on the relay.

## Rejected alternatives

- **Keep "Highlight".** It names the act, marking a passage, not what the
  thing is for, and reads oddly for a number a tool sends or a Decision. It
  also stays clear of Linear's word, which was weighed and not enough.
- **Two names: Highlight for the act, Signal for the object.** Not chosen in
  this record; what the act on a passage is called is left to the rename
  project, with Katerina.

## Consequences

- Leaf, Peek, Ship, estiva-ui and the agent CLI change their words. A rename
  project carries it, and the Leaf project now building highlights keeps one
  word until it lands, so no screen shows both.
- The wire name waits for its brief. Until then, code and wire keep
  `highlight`, as code names keep `folder` while people read "team".
- Katerina decides whether estiva-ui's Signal theme keeps its name.
- "Signals" will read as Linear's customer feedback to some people; the
  product says what ours are where it introduces them.
