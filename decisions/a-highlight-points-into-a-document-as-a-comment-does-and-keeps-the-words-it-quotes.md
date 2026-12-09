# A highlight made from a document points at a run of blocks and the words quoted in it, as a comment does; where it came from is fixed when it is made, it keeps the words it quotes, and one nobody accepted goes when its passage is cut

- Date: 2026-12-08
- Status: Accepted
- Decided by: Miky, in the shaping session of 8 December 2026 for the project "Highlights marked in a Leaf document", on the brief "A highlight's words" ([page](briefs/a-highlights-words.html)): "B, as a comment". The brief said B's risk was "the same as a comment today", which was only half true; the two differences below were put to him in the same session and he answered that B holds. In that session he also chose that a highlight's source is fixed when it is made, and, against Claude's recommendation, that a passage cut from the page counts as the source being gone: "Generally Highlights, represent signal. So it's better to cut more noise... Rather than keep it if we are not sure". Lines marked as Claude's are the pre-review's reading, not his words; his merge of this record accepts them
- Area: Files

> Superseded in part, 2026-12-08, by [a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md): a highlight made from a document is never accepted where it is made and names no project, so "one nobody accepted" now reads "one no person marked and no app added", and "an accepted highlight" reads "one a person marked or an app added".

> Superseded in part, 2026-12-09, by [a-highlight-can-have-several-sources-all-in-one-file](a-highlight-can-have-several-sources-all-in-one-file.md): a highlight may be made with several sources at once, all in the same file, and a further source comes from that file. Each source still points as a comment does, keeps its quote and is never re-pointed.

> Superseded in part, 2026-12-08, by [a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md), its "What each side does next": "a highlight converted into an issue is no longer drawn on the page" no longer holds. A To-do made in a Leaf document is never converted: turning it into an issue in Ship makes a new issue that links back, and the highlight stays on the page.

> Supersedes in part
> [an-item-shows-its-source-as-marked-and-the-relay-refuses-one-its-readers-cannot-read](an-item-shows-its-source-as-marked-and-the-relay-refuses-one-its-readers-cannot-read.md):
> its "keeps none of its words" and "an item points, never copies". A
> highlight keeps the words it quotes. Its pin to the version marked, "edited
> since marked" and the relay's readers check stand.
>
> Supersedes in part
> [an-item-goes-with-its-last-source-unless-a-person-accepted-it](an-item-goes-with-its-last-source-unless-a-person-accepted-it.md):
> its consequence "an accepted item stays, but it keeps none of the source's
> words", and it says what "deleted" means for a passage of a page. The rule
> itself stands.

## Who it affects

Miky keeps the transcript of each call with Katerina as a Leaf page. On
7 December Katerina said, inside a turn of 254 characters: "they're kind of
lost in the conversation as it moves on", about private notes in Peek. Claude,
going through the page, marks that sentence as a Concern about the project it
belongs to. Miky sees the sentence marked on the page, and opening the Concern
from the project in Ship shows her words, not the whole turn. Some turns in
that page run to 2,730 characters.

An outside company's app that already reads a comment's place in a document
reads a highlight's source with the same code.

## Context

- A highlight had no source on the wire: TYPES.md says its sources "are
  specified with marking" (origin/main, 8 Dec).
- The record of 16 November says a highlight points at its source as it read
  when it was marked and keeps none of its words; for a page, a run of blocks
  pinned to the page's text save. Its examples were short messages and
  paragraphs.
- A comment and a shared selection already point at a run of blocks, narrowed
  by the words quoted at its ends
  ([a-comment-points-at-blocks-and-the-words-quoted](a-comment-points-at-blocks-and-the-words-quoted.md));
  SPEC §13.6 says of a comment "the quote is a copy, on purpose".
- A comment is stored with its page, so its quote stays among the page's
  readers. A highlight is a file of its own in its team, and an accepted one
  outlives its source (27 November).
- What becomes of an open team's files when the team turns private is not
  decided.

## Decision

- **A highlight made from a document points as a comment does**: at a run of
  blocks of the page, narrowed by the words quoted, with a comment's matching
  rules and limits unchanged, and pinned to the page's text save it was marked
  on. A whole block marked carries no quote.
- **It keeps the words it quotes**, up to a comment's limits (1,000 characters
  inside one block; about 150 at each end across blocks), beside its title,
  and nothing else of the page. Unlike a comment's quote, these words stay in
  the highlight's team: an accepted highlight keeps them after its page is
  deleted, and after the page's team turns private.
- **Where a highlight came from is fixed when it is made.** The highlight and
  its source are written together and are accepted or refused together by the
  readers check; a source is never re-pointed. A further source may be added
  later.
- **A highlight no person accepted goes when its source is gone, and a cut
  passage counts**: when its page is deleted, when the save it is pinned to is
  deleted, or when none of its blocks is in the page any more. It is back when
  the cut or the delete is undone. A passage that was reworded is not gone.
  An accepted highlight stays and says its passage is no longer in the page.
- *Claude's, from the protocol pre-review:* the page draws a highlight against
  its current text, and a highlight opens against its pinned save; "edited
  since marked" means the marked passage differs between the two, not that a
  newer save exists. "Goes with its source" is a rule every reader applies,
  never a delete an app writes. The source names the page and its blocks the
  way a shown part of another file is named (SPEC §13.6.1), one source per
  event. A highlight converted into an issue is no longer drawn on the page.

## Rejected alternatives

- **The whole block** (the 16 November record's reading). Nothing is copied
  and words could be added later. Turned down: a long turn says little, and
  two highlights from one turn cannot be told apart on the page.
- **The exact words by their position in the pinned save.** Nothing is copied,
  so the 16 November rule would hold as written. Turned down: a second way to
  point into a document beside the comment's, and the page loses the exact
  words on any edit to their block.
- **A source attached afterwards, as a highlight's project is.** One place for
  every source. Turned down: a run that stops halfway leaves highlights with
  no passage, the readers check is no longer one decision, and a source could
  be re-pointed.
- **Only the page's delete counts as the source being gone** (Claude's
  recommendation). Tidying a transcript would never lose a waiting mark.
  Turned down by Miky: a highlight is signal, and one whose words a person cut
  is noise.

## Consequences

- One-way: quoted words stay on the relay, and every reader must keep
  resolving the shape.
- The quote joins the title in the open question of what an open team's files
  become when the team turns private.
- Cutting a passage and pasting it elsewhere gives its blocks new ids, so its
  waiting highlights go without notice; dragging a block keeps them. Not
  checked in Leaf yet; the build's first probe checks it.
- A list of highlights reads each source page's current text to know which
  waiting ones are gone; its cost on Miky's workspace is measured by the
  build's first probe.
- SPEC work, carried out by the project "Highlights marked in a Leaf
  document": §6.1 and TYPES.md (a highlight's source on its first record, and
  how a page reads the highlights pointing into it), §13.6 and §13.6.1 (a
  highlight anchors too, and keeps its quote), the readers refusal with a
  negative control, and the KINDS row.
