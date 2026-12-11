# What a person's agent does on any file counts for its person, and a name of the agent is a name of the person

- Date: 2026-12-11
- Status: Accepted
- Decided by: Miky, in a Claude session on 2026-12-11 at NOA-4's kickoff (four answers, each a Decision on the issue's Journal), and by merging estiva-app/estiva-docs#608
- Area: Apps & agents

## Who it affects

Katerina replying to a comment Claude wrote on her issue, or writing "@Claude
(steered by Miky), can you check this?": today it reaches nobody, because no
person reads an agent's notifications, and the issue's Members lists Claude
beside Miky. With this, it reaches Miky, and Members lists people only. Every
company whose people run agents gets the same: what an agent does is answered
to the person it works for, and its lists are lists of people.

## Context

- [a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them](a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them.md)
  (Accepted, 7 Dec): an agent is never a member beside its person.
- [an-agents-owner-is-a-member-of-the-files-their-agent-writes](an-agents-owner-is-a-member-of-the-files-their-agent-writes.md)
  (Accepted) puts the owner on files the agent *creates*, and leaves "an agent
  that writes in a file someone else made" to be asked when it comes up.
- [naming-a-persons-agent-places-its-person](naming-a-persons-agent-places-its-person.md)
  (Accepted) does this for a file's text and says a name in a message follows
  "when agents come off member lists".
- On production on 11 Dec: Miky's Claude wrote 1,151 comments in 90 days on 445
  files, 29 of which Miky was not on, holding 61 later replies by others; 7
  `member:<agent>` Adds sit on 6 files; 769 assignee changes place an agent.
- Miky answered at NOA-4's shaping (10 Dec) and kickoff (11 Dec), recorded on
  the project's Journal.

## Decision

- **An agent's key is never a member of a file or a place.** Every key a
  reader folds stands for whom the agent's current profile names (§6.5); one
  whose profile names nobody stands for nobody.
- **A comment by your agent on someone else's file makes you a member** (Miky,
  10 Dec), and **never brings you back** to a file you left: only your own act
  undoes your own leave.
- **Naming your agent in a message is a mention of you, everywhere**: it puts
  you on the file and lights as a mention, through a mute (Miky, 11 Dec).
- **Your agent naming you on a file you left brings you back**, as any mention
  does (Miky, 11 Dec).
- **An assignment, a lead or an old Add of your agent counts for you**; your
  agent's own leave is about nobody.
- **No backlog:** nothing written before the release that started counting this
  turns unread by it (Miky, 11 Dec).
- **Being told about it lasts 30 days** after your agent last wrote on a file
  someone else made, or in a conversation of a topic or space, in every app;
  a name of you still reaches you after that, anything you do there yourself
  ends the bound, and the file's Members still names you (Miky, 11
  Dec, on load cost: 90 days would add about 3.7 MB to each cold open).

Carried out by NOA-4: SPEC §11.8 and §6.5, conformance C17; the shared fold in
`@estiva-app/conversation` 0.62.0, which Peek, Ship, Leaf and the agent read.

## Rejected alternatives

- **The owner joins only what the agent creates** (the record's reading until
  now): a reply to Claude on someone else's file reaches nobody.
- **A name of your agent only puts you on the file, and is no mention:** on a
  muted file, or a topic you follow at Important, a request to your agent
  reaches nobody.
- **Your agent naming you never brings you back:** turned down by Miky; a
  mention is a mention.
- **Count from the agent's comment, backlog included:** up to 29 files would
  have turned unread for Miky on release morning.
- **Hide agents in each app's lists:** an outside reader still gets agents, and
  every new list has to remember to filter.

## Consequences

- A person running a busy agent becomes a member of many more files; levels
  and mute keep that quiet, and the 30-day bound keeps the read small.
- A reader that does not load the agent's profile lists the agent: the fold
  needs the profiles of the keys it reads.
- The release second is a fixed date in the protocol for good.
- Two-way: nothing is written; a later fold changes every reader's answer.
