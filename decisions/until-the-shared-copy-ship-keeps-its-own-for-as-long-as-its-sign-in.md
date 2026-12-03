# Until the shared copy exists, Ship keeps its own copy on the device; it lasts as long as the Ship sign-in and catches up in the order Peek's does

- Date: 2026-11-30
- Status: Superseded by ship-shows-a-reopened-screen-as-it-was-last-seen-while-the-sign-in-can-still-be-used.md
- Decided by: Miky, in the session that shaped the project "Ship opens instantly" (2026-11-30), and by merging this record's pull request; the order of the builds is his of 2026-11-16, on the page "On the device and live, redrawn" in the Initiative "Re-architecting Osnova protocol"
- Area: Devices & sessions
- Amends: [the-copy-on-the-device-is-the-persons-shared-by-every-estiva-app.md](the-copy-on-the-device-is-the-persons-shared-by-every-estiva-app.md), on when Ship adopts the shared copy and what a sign-out wipes until then; [a-reopen-asks-what-is-new-first-and-compares-in-full-after.md](a-reopen-asks-what-is-new-first-and-compares-in-full-after.md), on which apps its order covers

## Who it affects

Miky and Katerina: reopening Ship in a new tab or after a reload, a screen they
opened before is there at once and catches up, where today every open reads
the whole workspace again. An outside company is not affected: this is how
Estiva's own apps store what they read.

## Context

- The shared-copy record says the "Ship opens instantly" stage adopts the one
  hidden-page copy rather than building its own, and that a sign-out in any
  app wipes the copy for all three.
- On 2026-11-16 Miky reordered the work: Ship, then Leaf, each keep their own
  copy from the shared package first, and one copy for all three apps comes
  last, after measuring what two apps fetch twice. That order was written on
  the Initiative page and in no record.
- A copy per app is what the shared-copy record already keeps for Safari, so
  the copy Ship gets now is the one Safari keeps later.
- Separate copies sit on separate addresses, and one app cannot see another's
  sign-out.
- The reopen record names Peek. Its order now moves into the shared package,
  where Ship and Leaf use it too.
- Measured on production as Miky on 2026-11-30: opened cold, a Ship screen
  downloads 8.5–19.6 MB in 34–168 reads, and a reload costs the same.

## Decision

Until the shared copy is built, Ship keeps its own copy on the device, from
the same shared package as Peek's.

Ship's copy lasts exactly as long as the Ship sign-in. Signing out of Ship
wipes it, and Ship opened without a valid sign-in wipes it before it draws
anything. Signing out of Peek alone leaves it: Ship is still signed in and
shows the same issues from the relay. A different person signing in to Ship
wipes it first, as in Peek.

A reopen of Ship catches up in the order the reopen record sets for Peek: who
is in which team is compared in full first, every other question asks only
what is new, and the full comparisons run afterwards in the background. So an
issue deleted while Ship was closed may stay on screen for a few minutes after
a reopen, as a deleted message may in Peek. A team the person has left drops
at once. The reopen record's order holds for every app that uses the shared
reopen.

When the shared copy is built, the shared-copy record's rule returns in full:
one copy, and a sign-out in any app wipes it for all three.

## Rejected alternatives

- **Ship waits for the shared copy.** It keeps the shared-copy record as
  written, but Ship would go on reading 8.5–19.6 MB on every open until the
  last piece of the Initiative, and the shared copy would be built before
  anyone has measured what two apps fetch twice.
- **A sign-out in Peek also wipes Ship's copy.** It is the shared copy's rule,
  applied early. Separate copies cannot see each other's sign-out, so it needs
  a new signal between the apps, and it would wipe a copy while Ship stays
  signed in and goes on showing the same issues.
- **Ship compares the screen on show in full before calling it current.** A
  deleted issue would go at once. It was turned down because the reopen is
  slower and heavier, and Ship and Peek would catch up by different rules.

## Consequences

- "Ship opens instantly" builds Ship's own copy. "One copy for all three apps"
  stays the last piece and then moves Ship's copy, like Peek's, behind the
  hidden page.
- What Ship and Peek both read is downloaded twice until then. That is what
  the shared copy's first step measures.
- For a few minutes after a reopen, Ship may list an issue that was deleted
  while it was closed. Lost access is not delayed.
- Leaf's copy follows the same way in "Leaf opens instantly"; how long it
  lasts is to be said there.
- Undo is a client change: Ship drops its copy and reads as it does today.
  Nothing on the relay changes.
