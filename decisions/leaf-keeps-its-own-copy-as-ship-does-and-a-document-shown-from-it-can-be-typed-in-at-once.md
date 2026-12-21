# Until the shared copy exists, Leaf keeps its own copy on the device by Ship's rules, and a document shown from it can be typed in at once

- Date: 2026-12-21
- Status: Accepted
- Decided by: Miky, in a Claude session shaping the project "Leaf opens instantly" (21 December 2026: "Yes, A makes sense, go with it" and "Yes, as Ship"), on the brief ["A document from the copy: may you type in it at once?"](briefs/a-document-from-the-copy.html), and by merging the pull request that added this record
- Area: Devices & sessions
- Amends: [the-copy-on-the-device-is-the-persons-shared-by-every-estiva-app.md](the-copy-on-the-device-is-the-persons-shared-by-every-estiva-app.md), on when Leaf adopts the shared copy and what a sign-out wipes until then; [a-reopen-asks-what-is-new-first-and-compares-in-full-after.md](a-reopen-asks-what-is-new-first-and-compares-in-full-after.md), on which apps its order covers

## Who it affects

Miky and Katerina, opening Leaf's Home or a document they have opened before:
it is on screen at once, as they left it, and then catches up. The open
question is whether they may write in the document in that first moment. An
outside company is not affected: this is how Estiva's own apps store and show
what they read, and nothing different goes to the relay. The moment it came
up: shaping the project "Leaf opens instantly" on 21 December 2026, after
Miky decided that Leaf moves onto the shared device copy before Peek and Ship
change the order of an open's reads.

## Context

- Leaf keeps nothing on the device. Miky's new-tab and reload opens of a
  document took 2.1–2.3 s typical over 14–21 December, and all 10 of his opens
  of Home took over 3 s (Sentry's page-open timings).
- [Ship's record](ship-shows-a-reopened-screen-as-it-was-last-seen-while-the-sign-in-can-still-be-used.md)
  sets the rules for a copy an app keeps for itself: its own copy from the
  shared package; shown only while the device holds a sign-in it can use or
  renew; wiped when the person signs out of that app or another person signs
  in; caught up in the order of
  [the reopen record](a-reopen-asks-what-is-new-first-and-compares-in-full-after.md).
  Its context says Leaf follows Ship, but it decides nothing for Leaf.
- A document's text is saved whole, and each save names the save it follows.
  When someone else saved first, the two texts merge block by block, and a
  block both changed asks
  ([the merge record](merging-two-changes-to-one-text-never-loses-words.md)).
  Leaf refuses to save a text when it does not hold the save that text came
  from.
- The copy holds the signed saves themselves, so the save a text came from is
  in it.
- [The shared-copy record](the-copy-on-the-device-is-the-persons-shared-by-every-estiva-app.md)
  says the "Leaf opens instantly" stage adopts the one shared copy rather than
  building its own, and that a sign-out in any app wipes the copy for all
  three. On 16 November 2026 Miky reordered the work: Ship, then Leaf, each
  keep their own copy first, and one copy for all three comes last. With
  separate copies, signing out of Peek or Ship alone leaves Leaf's copy until
  Leaf is signed out.
- In Ship, an issue's description shown from the copy is read only until the
  relay answers. Under part 2 below it would follow Leaf in a later project.
- In Ship, a pick (a status, an assignee) made before a reopened screen is
  current waits, and is sent once it is (Miky, 2 December 2026, on "Ship opens
  instantly").

## Decision

1. Until the shared copy is built, Leaf keeps its own copy on the device, by
   the rules Ship's record sets for Ship's.
2. A document shown from the copy is the editor, and can be typed in at once.
   What is typed is saved after the save the copy's text came from. If a newer
   text is on the relay, the two merge by the merge record, as they do when
   someone saves while you type.

## Rejected alternatives

- **Leaf waits for the one shared copy.** It keeps the shared-copy record as
  written, but Leaf would go on asking the relay for everything on every open
  until that copy is built.
- **Read only until current.** The document shows at once but cannot be typed
  in until Leaf has asked the relay what is new: usually 1–3 s, and as long as
  the relay takes when it is slow or restarting. One rule would then cover
  picks and texts alike. It was turned down because the page would look ready
  while it is not, and writing would wait on the relay's worst moments.
- **The copy keeps lists, not a document's words.** Home and the sidebar show
  at once; a document's text is asked from the relay on every open and shows
  about a second later. It was turned down because the wait Miky named on
  23 October 2026 ("any time I open Leaf") is mostly a document's, and it
  would stay.

## Consequences

- Easier: a reopened document is ready to write in; the three apps' own copies
  follow one set of rules until the shared copy.
- Harder: the ask about a block both people changed can come a little more
  often, when someone changed that block while Leaf was closed.
- Easy to undo: the copy is a cache, and no option changes what is saved on
  the relay.
