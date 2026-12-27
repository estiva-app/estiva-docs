# Every file takes comments, whether or not its app offers them

- Date: 2026-12-27
- Status: Accepted
- Decided by: Miky, on 27 December 2026, at the kickoff of ANE-2 (Change a new type's file from its card in Peek, Leaf and Ship), where he chose "Every file takes comments". The lines marked as Claude's are not his words; his merge of this record accepts them
- Area: Messages

## Who it affects

A company adds an app with a type of its own, such as a customer. Whoever wrote
the app forgot to offer comments, or left them out. Katerina opens a customer
in Peek or in Leaf and can still write a comment there, and Miky reads it in
either. Ship does not open customers, so there is nothing to comment on there.

An outside company building an app writes nothing to get comments on its files,
and cannot turn them off.

## Context

- A comment is one object, the same in every app, and no app owns it
  ([a-comment-is-the-same-object-in-every-app](a-comment-is-the-same-object-in-every-app.md),
  SPEC §6.4).
- A file no added app opens takes comments
  ([a-file-no-app-opens-is-shown-plainly-and-still-takes-comments](a-file-no-app-opens-is-shown-plainly-and-still-takes-comments.md)).
- SPEC §7.3 said the opposite of a file an app does open: "A change, a comment
  and a Delete on a file come only from the manifest of the app that opens it".
  Peek followed it, so a customer whose app offered no comment had no comment
  box there, and got one the day its app was removed.

## Decision

- **Every file a person can read takes comments**, whatever its app declares.
  A file's own app does not have to offer them and cannot switch them off.
- **People comment wherever the file is shown**: in Peek, and on the file's page
  in Leaf. An app that does not open files of that type, as Ship does not open
  a customer, has no comment box for them. Asked where, Miky said: "everywhere,
  but Ship wouldn't show the CRM file at all since it's not supported by Ship".
- **An archived file stays read-only**, comments included
  ([an-archived-file-is-read-only-in-every-app](an-archived-file-is-read-only-in-every-app.md)).
- **An app may still declare its comment**, to give it a label or to name an
  older history to read with it. (Claude's)
- **An action an app names `comment` that is not a comment is not offered**, so
  the word always means the same thing. (Claude's)
- Changing a file and deleting it stay with the app that opens it.

SPEC §6.4 and §7.3 carry it, with conformance row C82.

## Rejected alternatives

- **Only when its app offers them**, as SPEC §7.3 said. An app that forgot to
  declare a comment would leave its files with no conversation, and removing the
  app would bring one back.
- **On by default, and an app can switch them off.** A company's conversation
  about its own file would depend on one app's choice, and every other app would
  need a rule for a file nobody may talk about. No one has asked for it.

## Consequences

- A new app's files have a conversation from the first day, in every app that
  opens them.
- An app that does not want talk under its files cannot say so. Adding such a
  switch later would be a new record.
- Comments people have written stay when an app stops declaring them.
