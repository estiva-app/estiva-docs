# Naming a person's agent in a file's text adds its person, never the agent, and the relay refuses an Add that names a person's agent

- Date: 2026-12-09
- Status: Accepted
- Decided by: Miky, in the kickoff session of CLAU-7 (9 December 2026), on the brief "Naming someone's agent" ([page](briefs/naming-someones-agent.html))
- Area: Apps & agents

## Who it affects

Katerina writes "@Claude (steered by Miky), can you check this?" in a Leaf page
and saves. Until now her app also added Claude to the page's Members, beside
Miky. With this record the page lands quietly in Miky's lists in Peek, Ship and
Leaf, as "@Miky" would, and Members lists people only. Miky's Claude can read
the page because Miky can.

An outside company's app with a mention picker gets one rule: an agent's name is
another way to reach its person.

It came up in the review of CLAU-4, when the agent's own description writes
were found adding Claude to files.

## Context

- A mention in a file's text adds the person, as the Add button does
  ([record](a-mention-in-a-files-text-adds-the-person-with-no-unread.md)).
- A person's own agent is "not added to a team or a file, not listed on its own"
  ([record](a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them.md)).
  Since CLAU-1 the relay refuses adding one to a team's roster (`agent-not-member`,
  SPEC §3.3), but not to a file.
- Every app that writes the mention's Add (Ship's description, Leaf's page, the
  agent's own description writes) added any newly named key except the writer's,
  agents included. Peek's panel writes no Add.
- Two Accepted records already route an agent's involvement to its person:
  assigning an issue to an agent
  ([record](an-issue-is-assigned-to-a-person-and-handed-to-their-agent.md)) and an
  agent authoring a file
  ([record](an-agents-owner-is-a-member-of-the-files-their-agent-writes.md)).
- On production, read as Claude on 9 Dec 2026: 5 Adds of an agent to a file were
  ever written, all on 9–10 Nov 2026.
- A file's membership grants no access; it decides who is told (SPEC §11.8).

## Decision

- **A save of a file's text that newly names a person's agent adds that agent's
  person**, with the same Add a mention of the person writes, and no unread. The
  person is the one the agent's profile names by its owner's signed tag
  ([record](an-agents-profile-says-whose-it-is.md)), read when the save is made.
- **The agent itself is never added.** Naming your own agent adds nobody. A key
  whose profile names no person, such as the relay's own, adds nobody.
- **"Newly named" compares people, not keys.** A person who left a file is not
  brought back when its text swaps their name for their agent's, or the reverse.
- **The relay refuses an Add that names a person's own agent on any file**
  (`agent-not-member`, as for a team's roster). An agent leaving a file stays
  accepted.
- **A name in a message follows the same rule** when agents come off member lists
  (stage 2 of "Claude changes a team wherever you may"). Until then, a message
  mention, being assigned, creating a file and writing in it still make an agent
  a member by the fold.

Carried out by CLAU-7: SPEC §11.8 *A mention in a file's text*, C28, §2.1 and
§3.3; the shared helper in `@estiva-app/conversation`; Ship, Leaf, the agent and
the relay.

## Rejected alternatives

- **Naming an agent adds nobody: the name is only a link.** Small to build, and
  an outside app only skips agent keys. Turned down: a request written to
  someone's agent reaches nobody when the person is not already on the file, since
  no person reads an agent's notifications; it would be the one place where naming
  someone does nothing; and saves made under it write nothing a later change could
  recover.
- **Leave it until stage 2, which would read an Add of an agent as its person's.**
  Nothing to build now. Turned down: the wire keeps carrying what the twins record
  says never happens, and every reader, an outside company's included, has to
  learn to translate it.

## Consequences

- An agent's name means its person in a file's text, as assigning and authoring
  already do.
- A company that names agents often gets people added to more files, quietly;
  their mute and levels apply as for any Add.
- A writer that does not hold an agent's profile treats the key as a person, and
  the relay refuses that Add: a stale tab shows a failed write after its text
  saved.
- The 5 Adds of agents already on production stay until stage 2's fold rule.
