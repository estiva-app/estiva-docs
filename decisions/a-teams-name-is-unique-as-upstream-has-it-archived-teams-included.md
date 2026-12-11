# Two teams cannot share a name, archived and private teams included

- Date: 2026-12-11
- Status: Accepted
- Decided by: Miky, in the shaping session of "Our relay stays close to upstream Buzz" (2026-12-09: unique, archived teams included), and in the BUZ-1 session (2026-12-11: "All teams unique", private teams included)
- Area: Folders

## Who it affects

Anyone who creates or renames a team. A name another team already holds is
refused, an archived or a private team's included; to reuse it, rename the
archived team first. An open room that is not a team, such as a conversation
space, is compared too, as upstream compares every listed open room.

## Context

Upstream Buzz keeps the names of listed open channels unique (its migration
`0083`), and the relay we run does not. `0083` refuses to start while two such
names are the same. Checked in upstream `1d7cca83ec`.

A private team is two rooms on the relay (SPEC §3): its inside, which `0083`
does not compare, and its front, an open room everyone reads, which carries the
team's name.

## Decision

We take upstream's rule. Duplicates are cleared before the merge deploys. A
private team is compared through its front, so its name is unique too. It is
carried out by BUZ-2 and BUZ-3. SPEC §3 and KINDS `9007` and `9002` change in
the merge's companion pull request.

## Rejected alternatives

- **Keep names free.** One more difference from upstream to carry through every
  catch-up, and two teams with one name are hard to tell apart.
- **Leave archived teams out of the rule.** Differs from upstream.
- **Compare open teams only, as upstream does.** Everyone sees a private team's
  name on its front, so two teams of one name would sit side by side in
  everyone's list.

## Consequences

An app must say why a name was refused. A person outside a private team who
picks its name learns only what its front already shows: that the team exists.
Once names are unique, apps may come to rely on it.
