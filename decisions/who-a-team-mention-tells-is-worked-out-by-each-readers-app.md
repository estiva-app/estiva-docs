# Who a mention of a team tells is worked out by each reader's app from the team's member list, and never written in the message

- Date: 2026-12-23
- Status: Accepted
- Decided by: Miky, in the kickoff session of PEE-123 (2026-12-23), on the brief "Naming a team with @ and its chat with #", part 2
- Area: Read state

## Who it affects

Miky writes `@GTM` in a message. Katerina is in GTM, so her app tells her.
Someone who has left GTM is not told, and someone who joins later is not told
about messages from before they joined.

An outside company's app follows the same written rule. One that reads only the
people listed on a message shows the message but gives no alert.

## Context

- On 22 Dec Miky decided that naming a team tells every member of it, and not
  its followers (PEE-123).
- SPEC §11.8 left open what a mention of a whole team does.
- The relay signs each team's member list, and everyone in the workspace can
  read it, a private team's included (SPEC §3.2).
- What a team gives its members by default is already worked out and never
  written
  ([a-teams-chat-is-followed-like-a-space](a-teams-chat-is-followed-like-a-space.md)).
- Being listed on a reply already means "this answers you" (SPEC §11.8), and the
  shared code lists at most 50 people on one message.

## Decision

- **The message names the team and nobody in it.** Each reader's app tells its
  person when the message's words name a team they are a member of now, and it
  was sent after they joined.
- **The writer's app adds no list of members.**

What happens to a member after they are told, such as whether they also hear the
replies, is not decided here. It is asked when the project "Name a team and its
chat" is shaped.

## Rejected alternatives

- **The writer's app lists every member in the message.** Apps that read only
  that list would give an alert. But it stops at 50 people, nobody checks it, it
  keeps naming people who have left, and it would make a reply read as an answer
  to every member.

## Consequences

- A mention reaches a team of any size.
- Each app looks up one more thing: messages that name one of your teams. On
  23 Dec that lookup, for Miky's 54 teams and groups, returned 2 messages (2 KB).
- Two-way: nothing extra is saved, so the rule can change without a migration.
- It is the pattern for any later way of naming a group.
