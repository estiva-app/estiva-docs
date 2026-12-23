# Signing out in one Estiva app clears what every Estiva app keeps on that computer, at that moment

- Date: 2026-12-22
- Status: Superseded by signing-out-clears-what-every-app-keeps-on-that-computer-what-you-read-and-what-you-typed.md
- Decided by: Miky, in a Claude session at the kickoff of "Leaf keeps what it read on the device and wipes it at sign-out" (22 December 2026, answer "Clear all three at once"), and by merging the pull request that added this record
- Area: Devices & sessions
- Amends: [peek-keeps-a-plain-copy-on-the-device-until-sign-out.md](peek-keeps-a-plain-copy-on-the-device-until-sign-out.md), [ship-shows-a-reopened-screen-as-it-was-last-seen-while-the-sign-in-can-still-be-used.md](ship-shows-a-reopened-screen-as-it-was-last-seen-while-the-sign-in-can-still-be-used.md) and [leaf-keeps-its-own-copy-as-ship-does-and-a-document-shown-from-it-can-be-typed-in-at-once.md](leaf-keeps-its-own-copy-as-ship-does-and-a-document-shown-from-it-can-be-typed-in-at-once.md), on what a sign-out clears

## Who it affects

Anyone who signs out on a computer somebody else uses after them. They press
Sign out once, in whichever app they are in, and what Peek, Ship and Leaf each
saved there is gone. An outside company is not affected by this record: it is
how Estiva's own apps store what they read. It came up on 22 December 2026, at
the kickoff of Leaf's own copy.

## Context

- Until the one shared copy is built, Peek, Ship and Leaf each keep their own
  copy on the device, each on its own address.
- A person signs in once, with Estiva ID, and every Estiva app in that browser
  uses that sign-in. Signing out in any of them ends it for all of them
  (SPEC §4.4).
- [The shared-copy record](the-copy-on-the-device-is-the-persons-shared-by-every-estiva-app.md)
  says that a sign-out in any app wipes the shared copy for all three.

## Decision

A sign-out in any Estiva app clears, at that moment, what every Estiva app
keeps in that browser of what the person read: Peek's, Ship's and Leaf's
copies, and the saved screens that go with them. The rule does not wait for
the shared copy, and it covers apps that are open or closed.

How each app is told is settled in the issue that carries this out.

## Rejected alternatives

- **Make it a rule of the shared copy only.** It was turned down because the
  shared copy comes last in the plan, and signing out should mean the same in
  every app whichever way the copies are kept.

## Consequences

- Every app that keeps a copy on the device, now or later, follows this rule.
- After signing in again, the first open of each app starts with nothing
  saved, so it is a slow one.

For the record: the Ship issue that carries it out is
30851:b38fd2687b17bbde2e8079577cba601936acfe1b731d2d2ba7cdef29a063db46:72aa011b-b323-4c87-9e0c-03c8c96e37f0.
