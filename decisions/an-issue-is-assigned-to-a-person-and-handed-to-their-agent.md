# An issue is assigned to a person and handed to their agent: the person stays the one answerable, and the agent is shown under them

- Date: 2026-12-07
- Status: Accepted
- Decided by: Miky, in the shaping session of 7 December 2026, on the brief "Who an agent acts as" ([page](briefs/who-an-agent-acts-as.html))
- Area: Apps & agents

## Who it affects

Miky hands an issue in Ship to his Claude. The issue reads "Miky", with Claude
drawn under him, as Linear draws a person and the agent they handed an issue
to. Katerina, looking at the board, sees whose work it is and that an agent is
on it. When Claude stops for a question, the issue is still Miky's.

## Context

- An issue Claude works on was assigned to Claude itself, "Claude (steered by
  Miky)", as if the agent were one more colleague.
- A person and their own agent are twins: the agent is with its person
  everywhere and is never listed beside them
  ([record](a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them.md)).
  An assignee list with agents in it is the same "beside me" that record ends.
- What an agent writes is its person's to answer for
  ([record](a-loop-reads-only-shared-memory-and-your-own-agent-writes-as-you.md)).

## Decision

An issue's assignee is a person. A person may hand an issue assigned to them to
their own agent. The issue then says both: the person, and their agent under
them. The person stays the one answerable for it and is told about it as any
assignee is.

Whether the same holds for other files that name who is doing them is decided
when one needs it.

## Rejected alternatives

- **The agent is the assignee** (as built). Turned down: it puts the agent
  beside its person in the one list where "whose is this?" matters most, and
  hides the person who answers for the work.
- **The person is the assignee and nothing says an agent is on it.** Turned
  down: Katerina could not tell work Miky is doing from work his Claude is
  doing, and the record of who acted would be less than the truth.

## Consequences

- Every assignee is a person, so "who do I ask?" always has an answer.
- "Assigned to the agent means ready to build", Estiva's own working rule,
  becomes "handed to the agent".
- Issues assigned to an agent today are moved to its person, handed to the
  agent.
- A person hands work only to their own agent. Handing an issue to a
  colleague's agent is not decided here.
