# A file no app opens is still listed, opens on a plain page with its title and type, and still takes comments

- Date: 2026-12-23
- Status: Accepted
- Decided by: Miky, on 23 December 2026: at the kickoff of PRO-25 ("File stays, shown plainly"), then at the kickoff of fb6e45f8 (A removed app's files stay, shown plainly), where he chose "Keep the chip" for old links, "Read and reply" for comments and "Invoice" for the words, and said of a file whose app is removed: "It should be same behavior as if on relay appear some file type that nobody claims". Lines marked as Claude's are not his words; his merge of this record accepts them
- Area: Files

## Who it affects

An admin takes an app off the workspace's list. The issues or invoices people
made with it are still the company's. Katerina opens a topic that lists one,
or clicks a link to it in an old message. She sees its title and what it is,
reads the conversation on it, and can answer there.

An outside company's file of a type the workspace has no app for reads the
same way.

## Context

- A manifest counts only while its signer is on the workspace's list
  ([an-app-counts-only-once-the-workspace-adds-it](an-app-counts-only-once-the-workspace-adds-it.md);
  SPEC §2.1). SPEC already said that with no app on the list a file is shown as
  a plain file, and did not say what that is.
- SPEC §6.1 said the opposite for a named type: one no manifest claims "is not
  listed in a team's files and has nowhere to open".
- Before this, taking Ship and Leaf off the list made their files vanish from
  topics in some apps, and their pages said "You can't open this file", the
  same words as for a file you have no access to.
- A comment is the same object in every app and needs no manifest
  ([a-comment-is-the-same-object-in-every-app](a-comment-is-the-same-object-in-every-app.md)).
- A file is labelled by its type, not its app
  ([a-file-is-labelled-by-its-type-not-its-app](a-file-is-labelled-by-its-type-not-its-app.md)).

## Decision

- **It stays listed**, by its title and its type.
- **It opens in the app you are in**, on a page with its title and type and one
  sentence: "No app here opens this file." The page has no way into the removed
  app and no action on the file's fields.
- **Its type is the last part of its name**: "Invoice" for `acme.invoice`.
  Project, Issue and Document read as today.
- **Its conversation is read and answered** as before, in an app that shows
  files' conversations, as Peek does.
- **A link to it in a message or a comment keeps its chip**, because the
  message records which file it names. It opens the page in the app you are in,
  never the removed app's site. A link in a file's text has no such record, and
  is an ordinary link.
- **Nothing is built for the removed app's own site.** Once it is removed, it is
  not one of the workspace's apps.
- **No list is not an empty list.** When the server gives no list of the
  workspace's apps, nothing is called plain: the app asks again. Miky chose
  this on 23 December, asked with the other option, "Show plainly". It replaces
  "or no roster" in
  [an-app-counts-only-once-the-workspace-adds-it](an-app-counts-only-once-the-workspace-adds-it.md),
  which otherwise stands.
- *Claude's:* an issue of an archived project, or a page under an archived page,
  stays hidden with it, as when its app was there.
- *Claude's:* a file that only describes another type, such as a company's
  settings for its issues, is on no list. A link to it opens it.

SPEC §7.11 has the rule, with §2.1, §6.1 and §7.7; the conformance case is C80.

## Rejected alternatives

- **Hide the files with the app.** The company's work would seem lost because
  an app was removed, and people would find out from a missing row.
- **Show only the title, with no conversation.** People could no longer answer
  a question already asked on the file, for no gain: a comment needs no app.
- **Turn old links into plain addresses.** The message still says which file it
  means, so the reader would lose the title for no reason.
- **Show files plainly when there is no list**, as the earlier record said. One
  bad answer would tell people that no app opens any of their files.
- **A different sentence for each type** ("No app here opens invoices."). It
  needs a plural that a type's name does not give.

## Consequences

- Removing an app is reversible: add it again and its files read as before.
- Every app needs this page. It is small.
- A company that removes an app keeps readable titles and conversations, not
  the file's other fields. Those need an app that claims the type.
- A workspace whose server never keeps a list of apps sees none of these files
  until it has one.
- Hard to undo: nothing. No event changes.
