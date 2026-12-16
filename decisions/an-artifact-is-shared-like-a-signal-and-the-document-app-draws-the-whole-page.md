# An Artifact is a shared type like a signal: no app claims it, each app shows it where it is used, and the document app draws the whole page

- Date: 2026-12-16
- Status: Accepted
- Decided by: Miky, in the Claude session landing "An Artifact opens in Leaf, in its own look" (16 December 2026), on the brief "Who opens an Artifact" ([page](briefs/an-artifact-is-shared-like-a-signal-and-the-document-app-draws-the-whole-page.html)), choosing B over Leaf owning the type and over listing it nowhere yet: "I'm wondering if we should declare it. Leaf should definitely supports and be kind a last resort app that shows it, but we will add feature to add artificat to Ship project. And you should see it there not in Leaf." Lines marked as Claude's are not his words; his merge of this record accepts them
- Area: Files

## Who it affects

Claude saves a UX review into the Design team as an Artifact. Katerina finds it
in the team's files in Peek, with its own icon, and opens it: Leaf draws the
whole page. Later, when a Ship project can hold an Artifact, she sees it there,
on the project, not only in Leaf. An outside company's app that meets an
Artifact on the relay reads it the same built-in way every Estiva app does.

## Context

- Every named type shares one kind, `30852`, so a kind number cannot say which
  app opens one (SPEC §6.1).
- The record
  [an-app-names-the-types-it-opens-in-its-own-listing](an-app-names-the-types-it-opens-in-its-own-listing.md)
  (Accepted, 16 November) says an app names the types it opens in its own
  listing. A signal already reads differently: the record
  [every-app-shows-a-highlight-as-it-shows-a-conversation](every-app-shows-a-highlight-as-it-shows-a-conversation.md)
  makes it a type every app reads built in, opened by the app with the
  `highlight` aspect, else the `conversation` one.
- Leaf's listing already declares the `document` aspect: it draws the text of
  every file whose app shares it (SPEC §7.8).
- Claude's note: the first build had Leaf's listing claim `osnova.artifact`.
  Before it landed, Miky asked whether Leaf should declare it at all, since a
  Ship project will hold Artifacts.

## Decision

`osnova.artifact` is a shared type, read by every app without a claim, as a
signal is. Each app shows an Artifact where it is used (a team's files, a
project, a message) and answers only for itself there. When someone opens the
whole page, it opens in the app that declares the `document` aspect (Leaf), the
reader of last resort. A listing that claims `osnova.artifact` changes nothing.
SPEC §6.1, *Estiva's shared types are the protocol's, not an app's*, and TYPES.md
`osnova.artifact` carry it; interop 0.145.0 reads it.

This narrows the 16 November record for Estiva's shared types only: an outside
company's own type (`acme.invoice`) is still claimed by its name in its app's
listing.

## Rejected alternatives

- **Leaf owns the Artifact** (Leaf's listing claims `osnova.artifact`; every
  app hands it to Leaf). It makes Leaf the Artifact's home, the opposite of
  seeing it where it is used. A claim also needs only the apps a workspace
  added to count before it can be trusted, which is a deferred project. Build
  cost: already built, so none.
- **Do less: no team lists it yet.** Leaf opens it from Claude's link and
  search only, until the Ship project feature is shaped. Katerina could not
  find a saved review from the team, the gap this project exists to close.

## Consequences

- A new shared type is a protocol change: the protocol, not an app, defines
  how it is read and which aspect opens it.
- No app's listing decides how an Artifact is drawn, so a company's apps all
  agree on it without coordinating.
- Ship showing an Artifact on a project needs no change to the type: it is
  Ship answering for itself where it uses one.
- Two-way door: nothing on the relay depends on it; only how readers resolve
  the type.
