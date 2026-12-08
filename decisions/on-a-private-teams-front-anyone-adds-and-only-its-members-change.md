# On a private team's front, anyone in the company adds and changes only their own words, and only the team's members change the rest

- Date: 2026-12-08
- Status: Accepted
- Decided by: Miky, in the session shaping "Private teams" (2026-12-07: "On a private team's public topic, page or project, people outside add and never change, except their own words"; "Someone outside a private team files an issue with a title and text only; its members sort it"), and in the PRI-3 kickoff session (2026-12-08: resolve, chat and suggestions, each as recommended)
- Area: Folders

## Who it affects

Everyone in a company with a private team. Katerina, outside Leadership, asks
in Ask Leadership, comments on the Company guidelines, or files an issue in
Leadership's public project, and edits or takes back what she wrote. She
cannot rename the topic, archive the project, rewrite the page, or set the
status or owner of the issue she filed: Leadership sorts it.

An outside company building on the protocol gets one rule for a team's public
side: a write that adds, or touches only the writer's own words, is anyone's,
and every other write is the team's.

## Context

- [a-private-team-has-a-front-room-and-an-inside-room](a-private-team-has-a-front-room-and-an-inside-room.md)
  (Accepted, 2026-12-07) left "who may write on the front" open.
  PRI-2 shipped the front with its team's members as its only writers
  (SPEC §3, estiva-app/buzz#79).
- Every change to a file is a `kind:1851` naming one or more fields, signed by
  whoever acts; the file's first record's author is in its `a`
  ([a-file-is-its-fields-each-kept-in-order-by-the-relay](a-file-is-its-fields-each-kept-in-order-by-the-relay.md)).
  So the relay can tell a change to your own issue's words from any other
  change without reading anything new.
- [anyone-who-may-comment-resolves-or-reopens-a-thread-and-the-newest-counts](anyone-who-may-comment-resolves-or-reopens-a-thread-and-the-newest-counts.md)
  (Accepted) already makes resolving a comment-level act.
- [a-suggestion-is-a-signed-statement-beside-the-item-and-an-accept-is-one-change-that-names-it](a-suggestion-is-a-signed-statement-beside-the-item-and-an-accept-is-one-change-that-names-it.md)
  (Accepted) lets only those who may change an item suggest.
- SPEC §3 gives a private team's chat to its inside; no app draws a chat on a
  front.

## Decision

On a private team's front, whoever may write in an open team of the company:

- **adds**: a comment or reply, a reaction, a resolve or reopen of a thread, a
  suggestion, and an issue with its title and text;
- **changes their own words**: an edit or delete of their own message or
  comment, and their own issue's title, text, summary, number, or taking it
  back. Naming someone in their own issue's text adds that person to it, as
  everywhere. Their own is what they, their agent, or (for an agent) its person
  signed ([a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them](a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them.md));
- sets their own place on a file (following it, leaving it).

Every other write on the front, starting a topic, page or project, listing on
it, and any change to somebody else's file or to their own issue's status,
owner, milestone, project or archived state, is the team's members', and the
relay refuses it from anyone else with `members-only`. A suggestion from
outside changes nothing until a member accepts it.

A front has **no chat**: the relay refuses a chat message there from everyone,
members included. A team's chat is its inside.

SPEC §3 and §3.3 carry it; §6.16 says who may suggest on a front.

## Rejected alternatives

- **Resolving is the members' on a front** (or the members' and the thread's
  starter's). Katerina could ask but not close her own question, and a front
  would have a second resolve rule beside every other room's. Turned down for
  one rule in every room.
- **Members chat on the front, or anyone does.** A members-only public chat is
  one the company reads and cannot answer; an open one is a second team chat
  every app must draw. Both leave chat messages on fronts that are hard to take
  back. Turned down: the front's conversations are its topics, pages and
  issues.
- **No suggestions from outside**, as the suggestion record says for anyone
  who may not change the item. Katerina could only comment a correction to the
  Company guidelines. Turned down: a suggestion is an addition, and the change
  stays a member's accept.

## Consequences

- Peek, Ship and Leaf offer someone outside only what this lists on a front
  (PRI-6, PRI-7, PRI-8); a refused write carries `members-only`, which an app
  can explain.
- Widens, for a front, who may suggest in
  [a-suggestion-is-a-signed-statement-beside-the-item-and-an-accept-is-one-change-that-names-it](a-suggestion-is-a-signed-statement-beside-the-item-and-an-accept-is-one-change-that-names-it.md).
- Two-way: a relay rule with no stored shape, except that no chat message will
  sit on a front.
