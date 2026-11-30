# Every app shows a highlight itself, as it shows a conversation: no app claims the type, and an app made for highlights says so as Peek says it is made for conversations

- Date: 2026-11-30
- Status: Accepted
- Decided by: Miky, in the kickoff session of 30 November 2026 for "A mention under a Journal entry reaches that person in Peek", on the brief "Who opens an entry" ([page](briefs/who-opens-a-journal-entry.html)). Asked how Peek, or an outside company's app, knows where to send you for a Journal entry, he answered: "Highlights is universal concept same as conversations. We might have in future specialized app on viewing and managing Highlight similarly as we have Peek specialized on conversations. But same as with conversations, Highlights will be in all apps. So any app should be able to view the Highlight." Asked next where Open on Peek's Desk takes you for a mention under an entry, he chose "Stay in Peek". Lines marked as Claude's are not his words; his merge of this record accepts them
- Area: Files

> Supersedes in part
> [an-app-names-the-types-it-opens-in-its-own-listing](an-app-names-the-types-it-opens-in-its-own-listing.md):
> for highlights (`osnova.highlight`), no app names the type in its listing,
> because every app shows it. The rule stands for every other named type, an
> outside company's own included.

## Who it affects

On 29 November QA-2 mentioned QA-1 in the conversation of a Journal entry in
Ship. The mention reached the relay with QA-1 tagged, and QA-1's Peek Desk
never showed it: Peek draws a file only through an app that claims its type,
and no app claimed Journal entries. Under this call Miky, mentioned under a
decision, sees it on his Desk as he sees a mention on an issue, and Open shows
the entry in Peek, at the comment that named him. An outside company's app
shows Estiva's highlights, and its own, without any app saying it owns them.

## Context

- A highlight is one shared type, `osnova.highlight`, and whether it is a
  Decision, an Update, an Insight, a Concern, a Question or a Blocker is its
  word, a field
  ([a-highlight-is-one-type-and-its-word-is-a-field](a-highlight-is-one-type-and-its-word-is-a-field.md)).
  It is a named type: its first record is a `kind:30852` whose `k` names it
  (SPEC §6.1).
- On 16 November apps were to name the types they open in their own listing,
  a named type as well as a kind
  ([an-app-names-the-types-it-opens-in-its-own-listing](an-app-names-the-types-it-opens-in-its-own-listing.md)),
  and the Journal project planned "Ship claims the type". On 29 November, asked
  whether Ship claims Journal entries, Miky said: "No. Highlights are generic
  concept. Nobody owns it."
- An item can be about any file of any app, and every app that opens that
  file shows its items
  ([an-item-can-be-about-any-file-of-any-app-and-every-app-that-opens-that-file-shows-it](an-item-can-be-about-any-file-of-any-app-and-every-app-that-opens-that-file-shows-it.md)).
- A conversation is nobody's: every file has one, the shared reader draws it
  in every app, and a generic app made for conversations, Peek, says so by
  declaring the `conversation` aspect (SPEC §7.8). A bare file, a comment, a
  message and a team open in that app.
- Peek's Desk opens a mentioned file in Peek, at the comment that brought it
  in (Katerina, 17 November), whichever app owns the file.
- The relay's team file lists name no highlight (read 30 November: two teams,
  12 highlights, none listed), so drawing them does not add them to any team's
  Files.

## Decision

- **A highlight is a concept every app shows, as a conversation is.** No app
  claims `osnova.highlight` in its listing, and no app owns it.
- **Any app can view one**: its title, its word, its status, what it is about,
  who decided, its details and its conversation, read from the type's fields
  in the public directory.
- **A mention under a highlight reaches the person as a mention on any file
  does**, and Peek's Desk opens it in Peek, at the comment that named them.
- **An app made for highlights may come**, as Peek is made for conversations.
  *Claude's:* it says so as Peek does, by declaring an aspect, `highlight`
  (SPEC §7.8). A highlight's "Open in" goes to the newest such app; until one
  exists, to the app that declares `conversation`, as a bare file's does.
- *Claude's:* **the file a highlight is about opens in its own app**: from
  Peek, an entry about a Ship project links to that project in Ship, where its
  Journal lists it.
- *Claude's:* **a company's own word or status still reads**, as TYPES.md
  says; drawing a highlight never needs the app that wrote it.

## Rejected alternatives

- **Apps that can open highlights say so in their listing, and the app that
  opens what the highlight is about wins a tie** (the brief's A, the 16 November
  rule). One mechanism for every named type and no dead links, but it makes
  showing a highlight an app's opt-in, while a highlight, like a conversation,
  belongs in every app.
- **No app says it; a highlight opens in the app that opens what it is about**
  (the brief's B). An entry about a Peek topic or a Leaf document would be sent
  to a page that app never built, and an outside company would need to open
  highlights in every app it ships.
- **Open goes to the project or issue the highlight is about** (the brief's C).
  You land one click from the entry, the comment that named you out of view.
- **Open on the Desk goes to Ship, to the entry beside its project's
  Journal.** Turned down for "Stay in Peek": a mention on an issue opens in
  Peek, and so does one on a highlight.

## Consequences

- SPEC §6.1's "Until §7 can name a type, a manifest cannot say which app opens
  or draws a named type" gets its first answer for a shared type: every reader
  draws it from the directory. TYPES.md's "Ship opens it" becomes "every app
  shows it; Ship lists a project's Decisions and Updates as its Journal tab".
- The shared reader (`@estiva-app/interop`) draws `osnova.highlight` built in,
  as it draws a bare file, a comment, a message and a team, and Peek shows an
  entry on its file page. Ship's listing does not change.
- Peek now shows single entries opened from a mention or a link. Listing a
  team's highlights in Peek or Leaf is still not built.
- Two-way: nothing on the relay changes. Undoing it means apps drop the
  built-in reading and a listing claim takes its place.
