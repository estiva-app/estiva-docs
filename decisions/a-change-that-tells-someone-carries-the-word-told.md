# A delete or a mark that tells someone also carries the searchable word "told", so any app finds what was done to a person with one small read, apart from everything else that names them

- Date: 2026-12-11
- Status: Accepted
- Decided by: Miky, in the kickoff session of HIGH-9 ("Told in Activity when someone deletes your signal, with Restore"), 11 December 2026: "Mark them: one small read", option A of three
- Area: Read state

> Amends
> [a-delete-names-the-people-it-tells-and-places-them-on-nothing](a-delete-names-the-people-it-tells-and-places-them-on-nothing.md)
> and
> [an-agents-mark-on-a-page-someone-else-made-names-them-and-places-them-on-nothing](an-agents-mark-on-a-page-someone-else-made-names-them-and-places-them-on-nothing.md):
> both still name the person with `p`; their "one read" is now the read of
> changes and marks that name you **and** carry the word.

## Who it affects

Katerina deletes a Concern Miky marked on the 7 December meeting page. Miky's
Activity in Peek should show it at once. The same holds for any outside
company's app: it asks the relay "what was done to me" and gets exactly that.

## Context

- A delete names the people it tells with `p` (record of 9 December), and an
  agent's mark names the page's maker with `p` (10 December). Both said any app
  finds them "with one read of the changes that name them".
- On a change, `p` also means "placed on it": an assignee, a lead, a Journal
  entry's decider. The relay indexes `p` but not `field`, so the one read
  returns all of them. Measured on 11 December: Miky's read of signal changes
  naming him returned 313 events, 367 KB, 1.7 s, every one a Journal decision
  he accepted, about 30 more a day; 0 deletes. Without the signal filter it
  also returns every assignment and lead.
- A one-letter tag narrows the read on the relay: the same read with
  `#t: ["told"]` returned 0 events in 217 ms.
- Only QA deletes and a few of Claude's marks named anyone when this was
  decided, so nothing real had to be migrated.

## Decision

- **A change or a mark that tells someone carries `["t", "told"]`**, beside the
  `p` that names them: a `deleted` change on a signal (kind:1851), and a
  signal's first record that names a page's maker (kind:30852). The same holds
  for the lines the 9 December record says the same rule carries, such as Ship
  adding your signal, when those are built.
- **The read is `{"kinds": [1851, 30852], "#p": [me], "#t": ["told"]}`.** The
  word is an index only. What happened is still the event's `field` (or that it
  is a mark), and a reader still checks the name is right: a delete line is
  shown to `P` only when `P` marked the signal, `P`'s agent did, or `P` wrote
  the message or comment it marks; any other `p` on a delete is ignored.
- **A restore names nobody and carries no word.** A line's state (deleted, back)
  is read from the signal itself.
- `t` because the suite already uses it as its indexed word for what kind of
  statement an event is (`9101` `resolution`, `30078` `read-state`).

## Rejected alternatives

- **Read the last 14 days and keep the deletes.** No wire change, but about
  0.5 MB on each of Miky's opens, a delete older than the window never shows,
  and every outside app has to learn the same sifting.
- **Read everything that names you.** Nothing lost, but Miky's Activity gets
  slower every week: the "each reader works it out" growth the 9 December
  record turned down.
- **A different letter in place of `p`.** Upstream, `p` is the "for you" tag,
  and both records say "names".

## Consequences

- SPEC §6.1 (*An agent's mark tells whose file it is*) and §11.8 (*was placed
  on it*, the `deleted` line) gain the word, the reader's check and the line's
  state read from the signal; the KINDS rows for 1851 and 30852 and TYPES
  `osnova.highlight` say so. Written in HIGH-9's build.
- The relay must accept `t` on both; probed before the build.
- Leaf's delete and the agent's mark write the word. A Leaf tab on an old
  bundle writes a delete without it, and that delete is not found.
- Claude's marks already on the relay that name a page's maker lack the word:
  migrated or left unfound, as
  [early-shapes-are-migrated-or-deleted](early-shapes-are-migrated-or-deleted.md) says.
