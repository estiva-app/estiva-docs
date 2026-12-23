# A team's chat is named in text by its own link, and the team's address always means the team

- Date: 2026-12-23
- Status: Accepted
- Decided by: Miky, in the kickoff session of PEE-123 (2026-12-23), on the brief "Naming a team with @ and its chat with #", part 1
- Area: Links & widgets

## Who it affects

Katerina, 19 Dec 2026, in Peek's Bugs topic, wanted to point at #gtm, GTM's
own chat, and could not. With this, a message can name the chat with `#gtm`,
which opens it in Peek, and the team with `@GTM`, which opens the team's page.
No app mistakes one for the other.

An outside company's chat app says for itself what a link to its chats looks
like, and every app reads such a link as the chat.

## Context

- On 22 Dec Miky decided that a team and its chat are two different things to
  name (PEE-123).
- Both have one address today, `39000:<relay>:<id>` (SPEC §3.2), so a stored
  reference cannot say which of the two is meant.
- On 23 Dec two messages in production named a team, both the agent's tests, so
  nothing has to be migrated.
- A link shape can hold a file's id only at the end of its path (SPEC §7.7), and
  a chat's page is `/app/teams/<id>/chat`, so the shape has to be extended.

## Decision

- **`#gtm` is saved as the link to the chat**, with nothing beside it that names
  the team. The app that shows conversations declares what that link looks like.
- **`@GTM` is saved as the team's address**, as SPEC §3.2 and §13.1 say today.
- The chat is read as a thing of its own, never as a view of the team, so naming
  it tells no one.

The project "Name a team and its chat" carries it out, SPEC first.

## Rejected alternatives

- **The shared address means the chat, and the team is named by its list of
  files.** A general Nostr app would open the right chat for `#gtm`. But every
  existing use of a team's address would change meaning, and a private team's
  list is readable only by its members, so its name would break for everyone
  else.
- **One address for both, with a note on the message saying "the chat".** A
  message naming both could not say which one the note is about, and a page's
  text has nowhere to put the note.
- **Not offering the chat at all.** Katerina's report would stay open.

## Consequences

- An app that has not learnt the link draws a plain link. It still opens the
  chat, and never tells the team by mistake.
- Link shapes gain a place for a team's id in the middle of a path.
- One-way: a message already sent keeps the link it was written with, so that
  address has to go on opening the chat.
