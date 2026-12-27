# An app keeps its own page on the device, so it opens at once, and the first open after a deploy may show the version before it

- Date: 2026-12-27
- Status: Accepted
- Area: Devices & sessions
- Decided by: Miky, in a Claude session on LEAFO-6, 27 December 2026

## Who it affects

Miky and Katerina, each time they open a document in a new tab. In Miky's
workspace on 27 December, a Leaf document opened before took 0.48–0.65 s in a
new tab, and 3 of 12 opens were within the 0.5 s he asked for. Just after a new
version is released, they see the version before it once.

## Context

Leaf draws a document opened before from its copy on the device, with no answer
from the relay. The page itself still came from the server on each open. On a
new connection that took about 175 ms, and up to about 245 ms, before Leaf could
start. With the same files served from the local disk, the text was there in
0.35–0.39 s. A reload, on a connection already open, took 0.33–0.43 s.

No app kept its page on the device before this.

## Decision

An app keeps its own page and code on the device and opens from them. It asks
the server for a newer version in the background and uses it at the next open.
Leaf does it first. The code is in the shared package, so Peek and Ship can take
it under the same rule.

Before Leaf's is merged, its new-tab time is proven in Miky's workspace. If it is
not within 0.5 s, the choice goes back to Miky.

Nothing of a person's is kept with the page: it is the same page for everyone.
What the device keeps of a person's follows its own records, and a sign-out
clears it as before.

Built in "A document opens within 0.5 s in a new tab too, from a page kept on the
device" (Ship, Leaf opens instantly).

## Rejected alternatives

- **Shorten the fetch**, by keeping the page at the nearest Cloudflare site. A
  new version would arrive within about a minute, but a new tab would take an
  estimated 0.42–0.58 s, so some would still miss 0.5 s, and a slow network
  would still make it slower.
- **Accept 0.7 s for a new tab.** Nothing to build and new versions at once, but
  the most common way to open a document stays the slowest.

## Consequences

- A document opens in a new tab as fast on a slow network as on a fast one.
- A fix reaches a person one open later than it did. Leaf had 31 changes merged
  in the seven days before this, so the first open of a day is often one version
  behind.
- A broken version could stay on a device. A release must be able to take
  everyone off it at their next open.
- What the server says it serves is no longer what a tab runs. The checks after a
  deploy have to ask the tab.
- It can be undone: one more release removes the kept page.
