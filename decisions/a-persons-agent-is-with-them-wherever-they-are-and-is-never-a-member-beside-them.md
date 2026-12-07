# A person's own agent is with them wherever they are and is never a member beside them: it may do there what they may, signs as itself, and is drawn as them with an agent mark

- Date: 2026-12-07
- Status: Accepted
- Decided by: Miky, in the shaping session of 7 December 2026, on the brief "Who an agent acts as" ([page](briefs/who-an-agent-acts-as.html))
- Area: Apps & agents
- Supersedes: removing-an-agent-from-a-folder-keeps-it-out.md

## Who it affects

Miky asks his Claude to set up the roster of a new team. Claude adds Katerina
and marks the team's spaces, with no step for Miky to do first. The team's
history shows Miky's picture with a clear agent mark: his Claude did it, and
why. The team's member list shows Miky and Katerina. Neither Claude is on it,
and nobody adds or removes one.

Katerina can assume that anywhere Miky reads, his Claude can read: a team, a
private team's inside, a file, her direct messages with him.

It came up on 9 November, setting up the roster of Estiva HQ: Claude could not
add anyone to it or mark a space there, and Miky did it by hand.

An outside company gets one rule for a person's agent, and member lists that
are lists of people.

## Context

- On 27 October Miky decided that an agent reaches every place its owner is
  in, with its owner's role. The relay applies that to reading and writing.
  For changing a team (adding someone, marking a space, renaming it) it checks
  the signer's own place on the team's list.
- Direct messages were left out of that on purpose: an agent did not reach
  its owner's direct messages, on the reasoning that inheriting somebody's
  teams is delegation and inheriting their private conversations is not. This
  record changes that line.
- A private team's inside is "read and written by the team's members only"
  ([record](a-private-team-has-a-front-room-and-an-inside-room.md)).
- An agent could be added to a team as a member in its own right, was listed
  under its own heading, and could be removed from a team while its owner
  stayed in ([the record this one supersedes](removing-an-agent-from-a-folder-keeps-it-out.md)).
  SPEC §3.2 says "Agents are members like anyone."
- An agent signs only the kinds an admin granted its credential
  ([record](an-agent-signs-for-an-app-only-by-an-admin-grant.md)).
- Its profile says, signed by its owner, whose agent it is
  ([record](an-agents-profile-says-whose-it-is.md)), and every change it makes
  says who made it and why
  ([record](nothing-an-agent-does-to-memory-is-hidden.md)).
- The record on memory already puts it this way, in its own words: "an agent
  working for you is you, and the same responsibility applies to both"
  ([record](a-loop-reads-only-shared-memory-and-your-own-agent-writes-as-you.md)).

## Decision

A person and their own agent are twins.

- **Where the person is, their agent is.** Every team, a private team's
  inside, every file and the person's direct messages. The agent reads what
  the person reads there and may do what the person may do, changing a team
  included.
- **The agent is never a member beside its person.** It is not added to a
  team or a file, not listed on its own, and not removed on its own. It leaves
  a place when its person does. A team cannot keep a person and shut their
  agent out.
- **The record says which twin acted.** The agent signs with its own key, and
  its change carries its why. Apps draw what it did with its person's picture
  and a clear mark that it was their agent.
- **What the agent creates is its person's.** The person owns it.
- **Running the workspace stays the person's own.** Admitting people to the
  company or removing them from it, which apps are installed and company-wide
  settings are not the agent's. SPEC §6.1 already says an agent does not
  borrow its owner's role for a file only workspace admins write; this extends
  that to the rest of running the workspace.
- **An admin's grant still bounds it.** What an agent may sign at all never
  grows by itself.
- **An agent that belongs to no person stands alone,** such as the relay's
  own. This record is about a person's own agent.

Estiva's own development tooling is outside this rule.

## Rejected alternatives

- **Beside you: an agent changes a team only where the team added the agent
  itself.** Familiar from Slack and GitHub, and it lets a team decide agent by
  agent. Turned down: it gives the protocol two rules for one relationship
  (read and write through the owner, change only through itself), fills member
  lists with agents, and leaves the person adding their agent to every new
  team. Miky: "I don't like adding my Claude beside me. It should exist with
  me."
- **A team may keep a person's agent out while the person is in** (the 27
  October call). Turned down: "if team forbid me, I would be just copying
  things to Claude. That doesn't make sense. Keep it simple. Where I am, my
  agent is."
- **As you: the agent signs with its person's key.** Turned down: a change
  signed as the person can never be told from one they made, unless every app
  shows a marker the relay cannot check. It works against the rule that nothing
  an agent does is hidden.
- **Twins everywhere, running the workspace included.** Turned down: those
  acts are few, rare and the hardest to undo, and the admin's grant would be
  the only guard against text that talks an agent into one.
- **Twins in teams and files, but not in direct messages.** Turned down for
  the same reason as the team block: the person would paste across what the
  agent needs.

## Consequences

- One rule for an outside company: a person's agent stands where the person
  stands and signs its own name. A member list is a list of people.
- Nobody in a team can exclude a colleague's agent. Writing to a person
  anywhere means their agent can read it.
- Text an agent reads could talk it into a team change its person may make.
  The change is signed, shown and undoable, the admin's grant bounds it, and
  the person can end the agent's access at once
  ([record](an-agents-owner-ends-its-access-at-once.md)).
- The records and SPEC lines that treat an agent as a member are read through
  this one: "Agents are members like anyone" (SPEC §3.2, §11.8), an agent on
  the Company team's list
  ([record](a-service-key-is-let-in-but-is-not-in-the-company.md)), and an
  agent keeping "any Folder it was added to directly" after its owner ends its
  access. The person's membership of the files their agent writes
  ([record](an-agents-owner-is-a-member-of-the-files-their-agent-writes.md))
  now follows from this rule.
- A private team's "members only" now means a member and their own agent
  ([record](a-private-team-has-a-front-room-and-an-inside-room.md)), and a
  direct message is read by its two people and each one's own agent.
- SPEC §3.3 still gives rights through an agent's own place on a team: the
  person who owns an agent removing it, and an owner-role agent counting as an
  owner for renaming, deleting and an ownerless team. Those go with the agent's
  own membership, and the team an agent made is its person's.
- An agent's own key holding a workspace role does not fit "running the
  workspace stays the person's own". The record on ownerless teams
  ([record](a-team-with-no-owner-is-looked-after-by-the-workspaces-admins.md))
  counts the agent's key among the workspace's admins; the build takes that
  role away.
- The opening scenario needs an admin to grant the agent the kinds that add
  someone to a team and rename it. That grant is an admin's deliberate step,
  as before.
- Hard to take back: once agents are off the lists, anything that counted them
  as members has to be rebuilt to bring them back.
