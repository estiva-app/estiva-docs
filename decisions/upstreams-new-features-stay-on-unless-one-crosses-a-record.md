# What upstream Buzz adds stays switched on, unless it breaks something we decided

- Date: 2026-12-11
- Status: Accepted
- Decided by: Miky, in the shaping session of "Our relay stays close to upstream Buzz" (2026-12-09)
- Area: Infrastructure

## Who it affects

An outside company using our relay gets what upstream Buzz offers, such as
pinned messages, send later and custom emoji, even where Peek, Ship and Leaf do
not draw it yet.

## Context

A monthly catch-up brings new upstream features each time. Switching each one
off would add a difference to carry for good.

## Decision

A new upstream feature stays on as upstream has it. It is refused only where it
crosses an Accepted record, and then only where it crosses: for example,
`admin_adds` is refused on a team, because any member adds to a team. The keep
list and each difference are in `migrations/FORK.md` of `estiva-app/buzz`.

## Rejected alternatives

- **Off until an app uses it.** A growing list of differences, and each switch
  to check at every catch-up.

## Consequences

The protocol can offer things our own apps do not show. An app that starts using
one is its own project.
