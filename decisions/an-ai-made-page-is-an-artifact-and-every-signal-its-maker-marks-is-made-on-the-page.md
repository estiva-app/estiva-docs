# An AI-made page is called an Artifact; every passage its maker marks becomes a signal on the page, with no limit, reviewed where it is made; and Leaf can turn an Artifact into a document and back

- Date: 2026-12-15
- Status: Accepted
- Decided by: Miky, in the Claude session shaping the first stage of AI-made pages on 2026-12-15: on the name, "We need to call it Artifact. That's the standard name in industry"; on marks, "we have two ways to look at signal: 1: supply-side - what apps generate as signal … 2: demand-side: how is the signal use on one or multiple places, but that's decided by the app where it's used. If katerina created artificat with signals in leaf, then she can review it there.. but it's independt if such signal will be and how used in Ship"; on a limit, "long document can have tens of signals vs short just one or none. hard limit makes no sense to me"; on converting, "Yes, in stage 2"; on a new version after a review, "Her review stays"; asked whether a comment should come in as a signal does, "Add comment hints too"
- Area: Documents
- Supersedes in part: [an-ai-made-page-is-a-document-with-blocks-a-person-can-mark](an-ai-made-page-is-a-document-with-blocks-a-person-can-mark.md): "each one becomes a Proposed signal", "the number of hints taken per save needs a cap", and the type's name and converting as still open

## Who it affects

Katerina asks Claude for a UX review and keeps it in Leaf as an **Artifact**,
the word Claude and other AI tools already use for such a page. The passages
Claude marked arrive as signals on the page, as Claude's marks in a Leaf
document do today. She reviews them there: she removes a mark, changes its
word or marks more. Whether Ship uses any of them, and how, is Ship's call on
its own side. If she later wants to keep writing in it, Leaf turns it into a
document, and back.

An outside company's AI writes an Artifact under the same name, and marks as
many passages as are real signals.

## Context

- The 15 Dec record left the type's name open, because upstream Buzz's NIP-AR
  calls its channel records "artifacts" (`kind:45010`, any type a client
  defines). Osnova uses no NIP-AR artifact: the part of
  [every-file-is-an-artifact-the-relay-keeps-in-order](every-file-is-an-artifact-the-relay-keeps-in-order.md)
  that made a file's state one was superseded on 30 Oct. No screen in Peek,
  Ship or Leaf says "artifact" (checked 15 Dec).
- It said an AI's hint becomes a **Proposed** signal. Since 8 Dec a signal
  made from a file has no status: it counts where it is made, and each app
  that uses it answers only for itself
  ([a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md);
  TYPES.md, `osnova.highlight`). The two records disagreed.
- Converting a file into another type in place, and back, is decided for every
  type ([a-file-converts-in-place-keeps-every-form-it-has-had-and-can-be-turned-back](a-file-converts-in-place-keeps-every-form-it-has-had-and-can-be-turned-back.md));
  which converts an app offers is the app's.

## Decision

- **The type is called Artifact**, on screen and as its name underneath. The
  protocol's description of the type says once that upstream Buzz uses the
  word for its channel records.
- **Signals have two sides.** The **supply side** is where a signal is made
  and reviewed: an Artifact's maker marks a passage with
  `data-signal="<word>"`, and on save that passage becomes a signal on the
  page with no status, as a mark made in a Leaf document is. A person reviews
  it on the page: removes it, changes its word, or marks more by hand. The
  **demand side** is each app that uses a signal: whether and how Ship (or any
  other app) takes it up is that app's own decision, made on its side.
- **No limit on how many passages one save marks.** A long page may hold tens
  of signals and a short one none. Keeping marks to real signals is the job of
  each app's marking skill, not of a number in the type's rule.
- **The maker can leave comments the same way.** It may put
  `data-comment="<text>"` on a passage; on save that becomes a comment from
  the maker on that passage's blocks, in the page's conversation, and the
  attribute is removed. A comment, like a signal, is never stored in the page:
  both are objects of their own that point at the page's block ids.
- **A new version never undoes a review.** A mark someone removed stays
  removed, a passage already marked with that word or already carrying that
  comment gets nothing new, and a comment whose passage is gone shows as on a
  passage no longer there, with its quote.
- **Leaf offers turning an Artifact into a document, and back**, with the
  convert every type already has: the same link, comments, signals and
  history. Built after the first stage.

## Rejected alternatives

- **Hints arrive Proposed and wait for a person's OK on the page.** A second
  status on the supply side, against the 8 Dec record, and different from
  marks in a Leaf document.
- **A cap per save (3 or 5).** Turned down: the right number depends on the
  page, and a hard limit drops real signals from a long one.
- **Another name (Page, Report), or Artifact on screen with another name
  underneath.** Artifact is the industry's word for this; two names for one
  thing was turned down in the signals rename.
- **No convert.** Against "transforming file types stays wanted".
- **Every version makes fresh signals, or the maker's version wins** (it may
  take marks back). Either would undo a person's review without anyone
  noticing.
- **Only signals have a way in through the HTML.** Turned down: Miky asked
  for comments to come in the same way.
- **Convert in the first stage.** Katerina's loop (keep, read, comment, mark)
  does not need it.

## Consequences

- Noise is held back where marks are made: Claude's and any app's marking
  instructions must mark only real signals, and Katerina's review on the page
  is the check.
- SPEC and TYPES describe the type as `artifact` beside a note on NIP-AR.
- What turning back does with edits made in the document form is shaped with
  the convert.
