# A page an AI makes in HTML is its own type of document: saving keeps only safe HTML and gives its blocks ids, so people edit its text, comment and mark signals as on a Leaf page, and an AI's signal hints become signals

- Date: 2026-12-15
- Status: Accepted
- Decided by: Miky, in a Claude session on 2026-12-15, on the brief "An artifact is a document" ([briefs/artifact-as-a-document.html](briefs/artifact-as-a-document.html))
- Area: Documents

> Superseded in part, 2026-12-15, by
> [an-ai-made-page-is-an-artifact-and-every-signal-its-maker-marks-is-made-on-the-page](an-ai-made-page-is-an-artifact-and-every-signal-its-maker-marks-is-made-on-the-page.md):
> the type is called Artifact; a hint becomes a signal on the page with no
> status, as a mark in a Leaf document is, not a Proposed one; no cap on hints
> per save; Leaf offers turning one into a document and back. The rest stands.

## Who it affects

Katerina makes many Claude artifacts (UX reviews, catch-ups, research). They
live outside Estiva and she throws them away after use (meeting with Miky, 11
Dec 2026). With this, such a page lives in Leaf beside documents. She can attach
it to a project, comment on it, retype a sentence and mark a passage as a
signal, the same as on a Leaf page. An outside company's AI tool can write one
as it writes a Leaf document today. "Artifact" is a working name: upstream
Buzz uses the word for its own channel records, so the type's name is still to
be chosen.

## Context

- Everything Leaf does with a page stands on block ids. A comment points at a
  run of blocks and the words quoted in them (SPEC §13.6). A signal's sources
  are runs of block ids with the save they were read in (TYPES.md, SPEC
  "sources"). A shared part of a page is a run of blocks.
- A reader never interprets a body as markup. It builds its output from a
  parsed model (SPEC §13.5).
- A new type of file needs no new kind: an app's listing defines it
  ([an-apps-listing-or-a-persons-database-defines-a-type](an-apps-listing-or-a-persons-database-defines-a-type.md)).
- Claude artifacts are HTML and often carry scripts. A page with scripts cannot
  be drawn inside an app safely, and SPEC §7.5 already refuses pages that draw
  themselves.

## Decision

- An AI-made HTML page is **its own type of document**, opened in Leaf like a
  document. Its body is HTML.
- **No scripts.** On save, the page keeps only allowed HTML tags and CSS and
  loses every script. Readers rebuild it from that allowlist (SPEC §13.5),
  in the app's own page.
- **Saving gives each block a stable id** (`data-block`), which never changes
  once given. Comments, signals, sharing a part, and showing one block in a
  message then work as on a Leaf page.
- **A person can edit simple text in place, comment, and mark a passage as a
  signal by hand.** Editing keeps the block ids.
- **An AI's signal hint becomes a signal.** The page's maker may put
  `data-signal="<word>"` on a passage. On save, each one becomes a Proposed
  signal whose source is that passage's blocks, and the attribute is removed.
  The page then draws the mark from the signal, as Leaf does.
- Links to Estiva files draw as chips, rows and cards under the same rules as in
  Leaf. Pictures come only from the company's file store.

## Rejected alternatives

- **The mark is the attribute** (the signal lives in the HTML). A signal is one
  object that several places use
  ([a-signals-use-is-its-own-object-that-points-at-the-signal](a-signals-use-is-its-own-object-that-points-at-the-signal.md)),
  pointing into a document as a comment does
  ([a-highlight-points-into-a-document-as-a-comment-does-and-keeps-the-words-it-quotes](a-highlight-points-into-a-document-as-a-comment-does-and-keeps-the-words-it-quotes.md)). Kept inside one page's text,
  nobody else could hold on to it, and every status change would be a new save.
- **No hints; only the signals loop finds them.** It throws away what the AI
  that made the page knew about which passage is a decision.
- **The whole page in a sandboxed frame, scripts on** (as Buzz's repository
  viewer does). Selecting words to comment or mark, and drawing the marks, would
  all have to cross the frame wall.
- **Native page plus sandboxed script "islands".** Not needed for the reviews,
  catch-ups and research artifacts made today. It can be added later as one
  block type without changing this shape.
- **Read-only, changed only by an AI making a new save.** Miky wants a person to
  edit simple text and mark by hand.

## Consequences

- One more type of document, defined by Leaf's listing, and an HTML allowlist
  every reader implements.
- Imported artifacts lose their scripts. A chart or a toggle that needs
  JavaScript reads as static content.
- An AI that over-marks fills the Proposed signals with noise, so the number of
  hints taken per save needs a cap.
- Still open: the type's name, and whether such a page can be converted into a
  Leaf document.
