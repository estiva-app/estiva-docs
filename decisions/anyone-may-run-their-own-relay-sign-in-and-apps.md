# Anyone may run their own relay, sign-in service and apps, and Estiva's hosted ones are one choice

- Date: 2026-12-18
- Status: Accepted
- Decided by: Miky, in a Claude session on 18 December 2026
- Area: Protocol
- Supersedes: estiva-hosts-the-only-deployment.md

## Who it affects

A company that wants its data on its own servers may run the relay, the sign-in
service and the apps itself. A builder in a hurry still asks Estiva for access
and builds against the hosted ones, as the Quickstart shows. A reader of the
Quickstart no longer finds "Running your own is not supported" beside a
protocol whose point is that an organization owns its data.

## Context

- On 2 October the answer to "own stack or ours" was to build against Estiva's
  hosted relay and sign-in service, and the Quickstart said that running your
  own is not supported.
- Since then every repository a company needs is public under an open licence:
  the relay, Estiva ID, Peek, Ship and Leaf.
- The relay Estiva runs is built from the `nfb-demo-kinds` branch of
  [estiva-app/buzz](https://github.com/estiva-app/buzz/tree/nfb-demo-kinds).
  Neither that repository's `main` nor Block's own Buzz lists the object kinds
  the Specification defines, checked on 18 December in their lists of kinds.
- Asked whether anyone can run their own, Miky said: "Absolutely. Even now they
  can since everything is open sourced. It's a mistake in docs."

## Decision

- Anyone may run their own relay, sign-in service and apps. The documentation
  says so, and names the relay branch that accepts the Specification's kinds.
- Estiva's hosted relay and Estiva ID stay the quickest way to start, by
  invitation.
- The documentation also says what is missing: there is no install guide yet,
  and the notes for running it on one computer are partly out of date.
- What the replaced record says about the Specification stays: it states what
  any relay and identity service must do.

## Rejected alternatives

- **Keep "not supported" until there is an install guide.** It reads as a rule
  against running your own, which was never the intent.
- **Say that anyone can run it, with nothing about the missing guide.** A
  builder would start from the wrong branch and find out from a refused event.

## Consequences

- A company can be told truthfully that it may hold its own data and leave
  Estiva's hosting.
- Nobody outside has been shown to do it yet, so no page may say that it is
  easy or tested. A guide, tried on a clean server, is still to be written.
- Two records left open whether a company may run its own relay:
  [a file's type is a shared meaning any app extends](a-files-type-is-a-shared-meaning-any-app-extends.md)
  and
  [a shared Folder lives on both relays](a-shared-folder-lives-on-both-relays-and-its-host-runs-it.md).
  This record answers that it may. How two companies' relays connect stays as
  those records leave it.
- Some defaults still point at Estiva's addresses: a link to a project opens on
  `ship.estiva.app` unless the app says otherwise.
- Taking this back later would break a promise to anyone who moved their data.
