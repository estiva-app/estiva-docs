# Two open teams cannot share a name, archived teams included

- Date: 2026-12-11
- Status: Accepted
- Decided by: Miky, in the shaping session of "Our relay stays close to upstream Buzz" (2026-12-09)
- Area: Folders

## Who it affects

Anyone who creates or renames a team. A name another open team holds is refused,
an archived team's included; to reuse it, rename the archived team first.

## Context

Upstream Buzz keeps the names of listed open channels unique (its migration
`0083`), and the relay we run does not. `0083` refuses to start while two such
names are the same. Checked in upstream `1d7cca83ec`.

## Decision

We take upstream's rule as it is. Duplicates are cleared before the merge
deploys. The rule covers the names of open teams. A private team's name is not
compared, as upstream compares no private channel. A private team's front room
is stored under its team's id, so it never takes a name; no app draws a front's
own name (SPEC §3).

It is carried out by BUZ-2 and BUZ-3. SPEC §3 and §3.3 and KINDS `9007` and
`9002` change in the merge's companion pull request.

## Rejected alternatives

- **Keep names free.** One more difference from upstream to carry through every
  catch-up, and two teams with one name are hard to tell apart.
- **Leave archived teams out of the rule.** Differs from upstream.

## Consequences

An app must say why a name was refused. Once names are unique, apps may come to
rely on it.
