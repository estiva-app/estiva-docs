# Our code is Apache-2.0 and our documentation text is CC BY 4.0

- Date: 2026-12-10
- Status: Accepted
- Decided by: Miky, in the session on the Mozilla Fellowship application (2026-12-10), and by merging this record
- Area: Infrastructure

> Supersedes in part
> [0002-foundation-packages](0002-foundation-packages.md): its licence, MIT as
> the default for every `@estiva-app` package. Everything else in it stands.

## Who it affects

Anyone outside Estiva who wants to use, copy or build on our code or the
specification: a company building on the protocol, and the reviewers of the
Mozilla Fellowship application, which requires outputs that are openly
available without buying the product (Letter of Intent due 16 December 2026).

## Context

On 10 December 2026 most public repositories had no licence at the root, so
their code was all rights reserved. `estiva-ui` was MIT. The packages in
`estiva-foundation` were published to npm as MIT, as record 0002 says, with no
licence at the root of that repository. Estiva holds the copyright.

## Decision

- Code is Apache-2.0, including the packages in `estiva-foundation` from their
  next published versions.
- The documentation text in `estiva-docs` is CC BY 4.0; its code, scripts and
  code samples are Apache-2.0.
- `estiva-ui` stays MIT. The relay fork `buzz` keeps upstream's Apache-2.0.
- The copyright line is "Estiva".

## Rejected alternatives

- **Keep MIT for the foundation packages.** It has no patent grant, which a
  company adopting a protocol library looks for.
- **AGPL.** Protecting the code is worth little to us, and the people we want
  using it are builders.

## Consequences

- An adopter gets a patent grant with the code, and one licence to check for
  all of it except the interface kit.
- Versions already published to npm stay MIT; that grant cannot be withdrawn.
- A move of the protocol to a non-profit would not need the libraries
  relicensed.
