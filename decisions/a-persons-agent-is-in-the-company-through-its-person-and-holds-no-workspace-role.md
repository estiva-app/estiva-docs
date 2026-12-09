# A person's own agent is in the company because its person is: it has no entry on the company's list, holds no workspace role, and leaves with its person

- Date: 2026-12-08
- Status: Accepted
- Decided by: Miky, Claude session at the kickoff of CLAU-4, on the brief "Agents on the company list" ([briefs/agent-on-company-list.html](briefs/agent-on-company-list.html))
- Area: Apps & agents

## Who it affects

Miky and Katerina: the company's list of who is in shows people and the
services the company runs, never their agents. When a person leaves the
company, their agent is out the same moment, with nothing left to clean up.
An outside company gets one rule for a person's agent, the same one as for
teams: it is wherever its person is and is never listed beside them.

It came up on 8 Dec, at the kickoff of
"Claude's key holds no workspace role": the question was whether an agent
keeps an entry of its own on the list at all.

## Context

- The company keeps one list of who is in (the relay's roster, `kind:13534`),
  with the roles owner, admin and member, and a mark for service keys.
- On 8 Dec it held people, service keys, and agents with entries of their
  own.
- The relay already lets an agent in when the person it proves it belongs to
  (NIP-OA) is on the list, with no entry of its own.
- The record
  [a person's agent is with them wherever they are](a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them.md)
  says an agent is "not listed on its own, and not removed on its own" in a
  team or a file, and that running the workspace (admitting and removing
  people, company-wide settings) stays the person's own. It did not say
  whether the company's own list is one of those places.

## Decision

- A person's own agent has **no entry** on the company's list. It is in
  because its person is, and it leaves when they do.
- A person's own agent **holds no workspace role**. Whatever a relay finds on
  its list, it judges "the company's owners and admins" when the act happens,
  and a key with a proven owner is never one of them: admitting, removing or
  re-roling people, invite links, company-wide settings, moderation, deleting
  any team and looking after a team with no owner are refused to it.
- Adding a person's own agent to the company directly, or giving it a role,
  is refused.
- A key that belongs to no person (a service, the relay's own) is untouched:
  it keeps its entry and any role.
- **People can still mention it.** Every app's `@` offers a person's own agent
  beside its person, while its person is on the list, read from the agent's
  profile, whose NIP-OA tag its person signed (Miky, 8 Dec, same session, at
  the review of CLAU-4: "@ beside its person"). Turned down there: an agent
  nobody can mention, and a separate "agent of" line on the list.
- Carried out by CLAU-4: relay rule, Estiva ID's signer, SPEC "Who runs the
  workspace", `@` in every app, and agents' entries removed from production's
  list.

## Rejected alternatives

- **Its own entry, demoted to member.** Turned down: two ways for an agent to
  be in, a list that mixes people and agents, and an entry that outlives its
  person until an admin removes it too. Cheap to undo.
- **Its own entry, marked as an agent.** Turned down: admin screens could say
  "Miky's Claude", but the entry still outlives its person unless the relay
  also removes it, and every app must handle a third kind of entry.

## Consequences

- "An agent holds no workspace role" is true by construction: there is no
  entry to hold one.
- If a relay cannot tie an agent to its person, the agent is shut out rather
  than let in.
- An admin screen that wants to show a person's agents reads them from the
  people, not from the list.
- Two-way: the list is one event the relay rewrites whole, so bringing agent
  entries back is adding rows, with nothing to migrate.
