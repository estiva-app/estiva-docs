# The relay knows whose agent a key is from the same signed line on its profile that every app reads

- Date: 2026-12-09
- Status: Superseded by the-relay-reads-whose-agent-a-key-is-from-its-current-profile.md
- Decided by: Miky, in the CLAU-7 session, at the relay's production check ("The profile proof")
- Area: Apps & agents

## Who it affects

Katerina's agent "PC" says on its profile, signed by her, that it is hers.
Peek, Ship and Leaf already treat it as her agent. The relay did not: PC could
be added to a file as a member of its own, and it was not with her wherever she
is. An outside company running its own relay gets one public answer to "whose
agent is this", the same one its apps read, with no private table to fill.

## Context

- An agent's profile (`kind:0`) carries `"bot": true` and its owner's NIP-OA
  `auth` tag: [an agent's profile says whose it is](an-agents-profile-says-whose-it-is.md).
- The relay's rules for a person's agent read the owner from its own users table
  (`agent_owner_pubkey`). Until now it wrote that column only when the agent
  signed in with its owner header (`x-auth-tag`). Those rules are: it is with its person
  ([CLAU-1](a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them.md)),
  it holds no workspace role ([CLAU-4](a-persons-agent-is-in-the-company-through-its-person-and-holds-no-workspace-role.md)),
  and it is never a member of a file ([CLAU-7](naming-a-persons-agent-places-its-person.md)).
- Checked on production on 9 Dec 2026: six agents carry the signed profile line,
  and only two had an owner in the relay's table. A hand-built Add of Katerina's
  Claude was refused `agent-not-member`. The same Add of QA-1's agent was accepted.

## Decision

- When the relay stores a profile whose `auth` tag has no conditions and carries
  the owner's verified signature over the agent's key, it records that owner as
  the agent's owner. It reads the tags exactly as the apps do (the first such tag
  wins). First owner wins, as at sign-in, and a different owner already stored is
  left as it is.
- Every rule about a person's agent then goes by the same answer as the apps.
- Agents already on the relay take effect when their profiles are republished
  (Estiva ID's `republish-role-profiles`).
- Carried out by CLAU-7: buzz `handle_kind0_profile`.

## Rejected alternatives

- **The relay's own record stays the only truth**, with the missing owners
  written in by hand. Apps and the relay keep two sources that can disagree
  again, and the next agent minted outside the sign-in header path has the same
  gap.
- **Leave it as it is.** PC stays addable to files and outside "with her
  wherever she is", and the agent rules cover only agents that signed in with
  their owner header.

## Consequences

- A tag copied onto another key proves nothing, since the signature names the
  agent's key. A profile without a valid tag records nobody.
- An owner, once recorded, stays: an agent dropping the tag from a later profile,
  or naming someone else, does not clear or change it. The sign-in path already
  works this way. This narrows the undo in
  [an agent's profile says whose it is](an-agents-profile-says-whose-it-is.md).
  Republishing a profile without the tag still changes what the apps show, but
  the relay keeps the first owner until an operator clears its record.
- No event changes. Undoing this rule is a relay change, plus clearing the
  owners it recorded.
