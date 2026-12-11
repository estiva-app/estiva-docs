# Named lists of people stay switched off until a project says what they are

- Date: 2026-12-11
- Status: Accepted
- Decided by: Miky, in the BUZ-1 kickoff session (2026-12-11), on the brief "Relay catch-up calls"
- Area: Folders

## Who it affects

Nobody sees a change. An outside company cannot yet make a list of people, such
as "@design", on our relay.

## Context

Upstream Buzz added "groups" and switched them on by default (#10277): a named
list of people that anyone creates, always visible to the company, that takes no
posts and holds no agents. Our Specification does not describe one, and none of
our apps draws one. Checked in upstream `1d7cca83ec`.

## Decision

The relay runs with `BUZZ_GROUPS_ENABLED=false` and does not advertise
`buzz-groups`. A list of people is designed as its own project. It is carried
out by BUZ-3.

Brief: [briefs/relay-catch-up-calls.html](briefs/relay-catch-up-calls.html).

## Rejected alternatives

- **On, as upstream has it.** A second meaning of "group" on the wire that no
  Specification line defines. Lists made while on would stay after switching it
  off.

## Consequences

Switching it on later leaves nothing to clean up.
