# The person an agent works for is a member of every file their agent writes, so a comment on it reaches them

- Date: 2026-11-29
- Status: Accepted
- Area: Apps & agents
- Decided by: Miky, in the THE-28 kickoff session, 2026-11-29

## Who it affects

Katerina asking a question on an Update that Claude wrote on a project's
Journal: today it reaches nobody. With this, Miky, whose agent Claude is, hears
it as any member does. Every company whose people run agents gets the same:
what an agent writes is answered to the person it works for.

## Context

- A file's author is a member from its first record (SPEC §11.8, conformance
  C17), and a comment reaches a file's members.
- Claude writes Journal entries with its own key (THE-29), so its author and
  first member is the agent. No person reads the agent's notifications: an
  agent has no inbox.
- [an-agents-profile-says-whose-it-is](an-agents-profile-says-whose-it-is.md)
  puts the owner, signed by them, on the agent's profile, and makes a message by
  your own agent count as your own. Nothing says the owner hears replies to
  what their agent wrote.
- Only a decider named on a decision becomes a member besides the author
  ([a-journal-entrys-decider-becomes-a-member-of-it-as-an-assignee-does](a-journal-entrys-decider-becomes-a-member-of-it-as-an-assignee-does.md)),
  so a comment on an Update, or on a call Claude made on its own, reached
  nobody.

## Decision

- **When an agent is the author of a file, the person it works for is a member
  of that file too**, from the same second, and hears its conversation as any
  member does, under their own mute and levels, in every app.
- The owner is the one the agent's profile names, by its signed tag; an agent
  with no valid tag, or one that belongs to the workspace, adds nobody.
- The owner can leave the file as any member can.
- Carried out by THE-26 (a decision recorded in your name makes you a member of
  it), after PEE-79 puts the owner tag on Claude's profile: SPEC §11.8 and the
  shared unread check in `@estiva-app/conversation`.

## Rejected alternatives

- **Only the decider hears it:** a comment on an Update or on the agent's own
  call reaches nobody unless it mentions someone.
- **The next agent session reads it:** nobody is told; an answer waits until a
  session happens to open the project.

## Consequences

- A person running a busy agent becomes a member of many files; their levels
  and mute are what keep that quiet.
- Not decided here: an agent that writes in a file someone else made (a comment
  on an issue) makes the agent a member of that conversation; whether its owner
  joins that too is asked when it comes up.
- Two-way while it is worked out from the profile's tag rather than written as
  a membership change on the relay.
