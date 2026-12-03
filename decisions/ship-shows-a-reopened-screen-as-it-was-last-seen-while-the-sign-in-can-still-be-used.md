# Until the shared copy exists, Ship keeps its own copy on the device and shows a reopened screen as it was last seen while the device holds a sign-in it can use or renew

- Date: 2026-12-03
- Status: Accepted
- Decided by: Miky, in a Claude session (3 December 2026, answer "While renewable"), and by merging estiva-app/estiva-docs#522, which added this record
- Area: Devices & sessions
- Supersedes: until-the-shared-copy-ship-keeps-its-own-for-as-long-as-its-sign-in.md
- Amends: [the-copy-on-the-device-is-the-persons-shared-by-every-estiva-app.md](the-copy-on-the-device-is-the-persons-shared-by-every-estiva-app.md), on when Ship adopts the shared copy and what a sign-out wipes until then; [a-reopen-asks-what-is-new-first-and-compares-in-full-after.md](a-reopen-asks-what-is-new-first-and-compares-in-full-after.md), on which apps its order covers

## Who it affects

Miky and Katerina: reopening Ship in a new tab or after a reload, the screen
they last saw is there at once, as it was, and then catches up. Without it,
Ship draws nothing until it has read the workspace again, 0.9–1.8 s later. An
outside company is not affected: this is how Estiva's own apps store what they
read. The moment it came up: Miky's call of 3 December 2026 at the land of
Ship's reopen change, when the old wording ("wipes it before it draws
anything") turned out to forbid what the screen needs.

## Context

- The call this one replaces says Ship's copy lasts exactly as long as the Ship
  sign-in, and that Ship "opened without a valid sign-in wipes it before it
  draws anything". Everything else it decides still holds and is carried over
  below unchanged.
- Ship now keeps the markup of each screen in localStorage, per screen, for the
  copy's owner, and an inline script shows it before the app loads.
- The device cannot know a renewal will be refused until Estiva ID answers: one
  request, about 0.3 s. The access token lasts 10 minutes; most real reopens
  come later, with only the refresh token left.
- If the sign-in is still valid, anyone at the device sees the whole live Ship
  anyway, so a saved screen adds nothing for them to see. Peek's saved Desk
  already behaves this way.
- The shared-copy record says the "Ship opens instantly" stage adopts the one
  hidden-page copy, and that a sign-out in any app wipes the copy for all
  three.
- On 2026-11-16 Miky reordered the work: Ship, then Leaf, each keep their own
  copy from the shared package first, and one copy for all three apps comes
  last, after measuring what two apps fetch twice. That order was written on
  the Initiative page and in no record.
- A copy per app is what the shared-copy record already keeps for Safari, so
  the copy Ship gets now is the one Safari keeps later. Separate copies sit on
  separate addresses, and one app cannot see another's sign-out.
- The reopen record names Peek. Its order now moves into the shared package,
  where Ship and Leaf use it too.
- Measured on production as Miky on 2026-11-30: opened cold, a Ship screen
  downloads 8.5–19.6 MB in 34–168 reads, and a reload costs the same.

## Decision

Until the shared copy is built, Ship keeps its own copy on the device, from the
same shared package as Peek's.

The saved screen is shown whenever the device holds a sign-in it can use or
renew: an unexpired access token (10 minutes) or a refresh token. Ship opened
with no sign-in it can use or renew wipes the copy before it draws anything.
One Estiva ID refuses on renewal is wiped as soon as it says so: the sign-in
page replaces whatever was shown, and the copy and the saved screens are wiped.

Signing out of Ship wipes the copy. Signing out of Peek alone leaves it: Ship
is still signed in and shows the same issues from the relay. A different person
signing in to Ship wipes it first, as in Peek.

A reopen of Ship catches up in the order the reopen record sets for Peek: who
is in which team is compared in full first, every other question asks only what
is new, and the full comparisons run afterwards in the background. So an issue
deleted while Ship was closed may stay on screen for a few minutes after a
reopen, as a deleted message may in Peek. A team the person has left drops at
once. The reopen record's order holds for every app that uses the shared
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
- **Show the saved screen only while the 10-minute access token is unexpired.**
  It never shows a screen on a sign-in that needs renewing, but most real
  reopens come later than ten minutes, so they would show the live screen at
  0.9–1.8 s.
- **Show the saved screen only after Estiva ID confirms the sign-in.** It never
  shows a screen to a refused sign-in, but it costs one request before anything
  draws (about 0.4–0.6 s) and needs the renewal shared between the page and the
  app.

## Consequences

- "Ship opens instantly" builds Ship's own copy. "One copy for all three apps"
  stays the last piece and then moves Ship's copy, like Peek's, behind the
  hidden page.
- What Ship and Peek both read is downloaded twice until then. That is what the
  shared copy's first step measures.
- For a few minutes after a reopen, Ship may list an issue that was deleted
  while it was closed. Lost access is not delayed.
- The one new exposure: when Estiva ID refuses a renewal, the last screen is
  visible for about 0.3 s before the sign-in page replaces it and the copy is
  wiped. While the sign-in is valid, the saved screen shows nothing the live
  Ship would not.
- Leaf's copy follows the same way in "Leaf opens instantly"; how long it lasts
  is to be said there.
- Undo is a client change: Ship drops its copy and reads as it does today.
  Nothing on the relay changes.

For the record: estiva-app/ship#483; Ship issue
30851:b38fd2687b17bbde2e8079577cba601936acfe1b731d2d2ba7cdef29a063db46:04da864b-b003-4ead-8a44-7a27e36d3cc3.
Miky's answer was said in a Claude session on 3 December 2026; the record
was Accepted by his merge of estiva-app/estiva-docs#522.
