# Your own agent still reaches you when it names you or writes in your direct messages with it; only what it writes without naming you counts as your own

- Date: 2026-12-01
- Status: Accepted
- Decided by: Miky, in the PEE-79 session on 2026-12-01, when the product review of the Peek and Ship changes asked whether a mention by your own agent, and its answer in your direct messages with it, should still reach you
- Area: Apps & agents

## Who it affects

Miky's Claude asks him its questions by naming him in a comment on the issue.
With every message by your own agent counted as your own, those questions would
make no Screener row and no unread dot for him, in Peek or Ship, and his
Claude's answers in their direct messages would not light either. Katerina's
report that started this was about an update that did not name her ("appears
even without me being tagged"). An outside company's people get the same: their
agent stays quiet unless it asks them something.

## Context

- [An agent's profile says, signed by its owner, whose agent it is](an-agents-profile-says-whose-it-is.md)
  made a message by an agent you own count as your own: no Screener row and no
  unread dot for you. Its brief weighed only untagged updates; mentions and
  direct messages were not discussed.
- A mention lights at any level, even in a muted file (SPEC §11.8), because it
  asks the person something. A direct message is a conversation between two,
  so every message from the other side is for you.

## Decision

Supersedes in part [an-agents-profile-says-whose-it-is](an-agents-profile-says-whose-it-is.md):
its "a message by your own agent counts as your own", for a message that names
you or is in your direct messages with the agent.

- A message by an agent you own counts as your own **only when it does not name
  you and is not in your direct messages with that agent**. Then it makes no
  Screener row and no unread dot for you, in Peek, Ship and Leaf, old messages
  included; for everyone else it is a message from someone else.
- **A message by your own agent that names you** lights for you as any mention
  does: a Screener row and a dot.
- **Your direct messages with your own agent** light for you as any direct
  message does.
- The rest of the earlier record stands: the owner's signed tag on the agent's
  profile, and how an app checks it.

## Rejected alternatives

- **As built: your agent is you everywhere.** Its questions and its direct
  answers would arrive silently and you would have to go and look; an agent
  that waits on its owner would have no way to reach them.
- **Only a mention reaches you; direct messages stay quiet.** Your direct
  messages with your agent are where you asked it something, so its answer is
  what you are waiting for.

## Consequences

- The unread rule checks a mention before it treats your agent's message as
  your own, and apps do not apply the own-agent rule in a direct message.
- An agent that names its owner on every message would light every one; that is
  the agent's manners, not the rule's.
- Two-way: nothing new goes on the relay; changing it back is a change to the
  shared unread check.
