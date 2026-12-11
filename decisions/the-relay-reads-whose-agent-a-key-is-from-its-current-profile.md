# The relay reads whose agent a key is from the agent's current profile, the one answer every app reads

- Date: 2026-12-10
- Status: Accepted
- Decided by: Miky, in the 85a28cac session, at kickoff ("Profile decides")
- Supersedes: the-relay-knows-whose-agent-a-key-is-from-its-profile.md
- Area: Apps & agents

## Who it affects

Miky's Claude archives a team Miky owns. Peek, Ship and Leaf decide whether that
team is archived by asking whose Claude signed it, and the relay decides whether
a topic may still move into it by asking the same thing. If the two ask
different sources, Peek shows a team as live while the relay refuses moves into
it as archived, or the other way round. An outside company running its own
relay and apps needs one public answer it can check with any Nostr library.

## Context

- An agent's profile (`kind:0`) carries `"bot": true` and its owner's NIP-OA
  `auth` tag: [an agent's profile says whose it is](an-agents-profile-says-whose-it-is.md).
  The apps read the newest profile: on a `bot` profile, the first `auth` tag with
  no conditions whose owner signature over the agent's key verifies.
- Since 9 Dec the relay also recorded an owner from that line, but kept the
  first owner it ever heard, from a profile, the sign-in owner header
  (`x-auth-tag`, which accepts a time-conditioned tag) or token minting, and
  never changed or cleared it. It did not check `bot`.
- Until 85a28cac only the relay judged an agent by its person, so the two
  sources never had to agree. A team's archive is the first rule both the apps
  and the relay evaluate, so they must count the same authors: the newest
  counting change wins, and one author more or less flips the answer.
- Checked on production on 10 Dec 2026: the relay holds an owner for three
  agents (Miky's Claude, Katerina's Claude, PC), each equal to its profile's.
  QA-1's three offboarded test agents name an owner on their profiles that the
  relay never recorded.

## Decision

- Whose agent a key is comes from the agent's current profile, read as §6.5
  says: newest `kind:0`, marked `bot`, first unconditioned `auth` tag that
  verifies. That one answer decides every rule about a person's agent, in the
  apps and on the relay.
- A newer profile that names nobody, or a different owner, changes the answer
  from then on.
- The owner header at sign-in, and an owner given at token minting, are checks
  that the key's profile agrees, not a second source.
- Judged as of now: a person demoted or removed from a team stops counting
  for their agent too, as for themselves, and a person gone from the
  workspace stops counting for their agent.
- Carried out by 85a28cac (the archive count and the team-has-no-owner check,
  in the apps and the relay) and by "The relay reads whose agent a key is from
  its current profile, for every rule" (the relay's other agent rules).

## Rejected alternatives

- **The profile for the archive only.** The archive count would match the
  apps, but every other relay rule would keep the first answer, and SPEC would
  describe two sources an outside company must implement both of.
- **Keep two sources** (the superseded record). The smallest build, with rare
  mismatches no one outside can see or check, since the relay's table is
  private.

## Consequences

- An agent that drops the line from its profile is no longer anyone's agent.
  It has no place of its own on the roster (SPEC §2.1), so it locks itself out
  rather than escaping its person.
- A tag copied onto another key still proves nothing: the signature names the
  agent's key.
- No event changes. Undoing this is a relay change back to a stored first owner.
