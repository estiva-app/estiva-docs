# A highlight can have several sources, all in one file: passages of one page and its comments, or messages of one topic; it is drawn at each, and a person or Claude adds them

- Date: 2026-12-09
- Status: Accepted
- Decided by: Miky, in a Claude session on Highlights, 9 December 2026: "Often single Highlights is not just about one specific message in conversation, but about exchange... simply Highlight can have multiple sources and the Highlight would appear near each." Asked how far the sources may reach: "The source IMO should always be the same file or same conversation thread to keep it simple"; then, asked thread or topic, "One Topic"; asked whether a page's comments count as the page, "Yes, same file". Asked how a further source is added: "Both, A and C". Asked whether a meeting page's summary is a source: "The Summary is part of the document and should be considered as raw source, because it's just copy paste from Granola or Google Meet who generates those summaries themselves". Asked when: "This project". Lines marked as Claude's are not his words; his merge of this record accepts them
- Area: Files

> Supersedes in part
> [a-highlight-points-into-a-document-as-a-comment-does-and-keeps-the-words-it-quotes](a-highlight-points-into-a-document-as-a-comment-does-and-keeps-the-words-it-quotes.md):
> a highlight may be made with several sources at once, not only one; "a
> further source may be added later" now says where from (the same file).
> Each source still points as a comment does, keeps its own quote, and is
> never re-pointed.
>
> Narrows
> [an-item-goes-with-its-last-source-unless-a-person-accepted-it](an-item-goes-with-its-last-source-unless-a-person-accepted-it.md)'s
> "one or more sources, the messages and blocks it came from" to sources in
> one file. Its rule for the last source stands.

## Who it affects

Miky's meeting pages hold a summary pasted from Granola or Google Meet and,
below it, the raw transcript. A decision appears in both: one line in the
summary and, forty turns later, the exchange where Katerina and Miky agreed
it. Today that is two highlights saying the same thing, or one that shows only
half of where it was said.

In a topic, an exchange is a question at 10:00 and its answer at 10:15, often
with other messages between and not in a thread. One highlight should hold
both.

```
Meeting page (one Leaf file)             one highlight
┌─────────────────────────────────┐      "Ship Teams first"
│ ## Summary                      │      Decision
│ Teams ship before navigation ◆1/2│──┐
│ ...                             │  ├─ quotes both passages
│ ## Transcript                   │  │
│ Miky: let's do Teams first      │  │
│ Katerina: agreed, nav later  ◆2/2│──┘
└─────────────────────────────────┘
```

An outside company's app reads each source as it reads one today, the place
of a comment, and draws the highlight at each that falls in the file it shows.

## Context

- The 27 November record already speaks of "one or more sources", and the
  8 December record allows "a further source ... later", without saying where
  one may come from or how it is added.
- The shaped project "Highlights marked in a Leaf document" said a source is
  "the passage in the transcript, what was actually said, never the summary
  above it", taking the summary for a model's paraphrase. Miky's meeting pages
  paste the summary another tool wrote, as they paste the transcript.
- Since 9 December a highlight is accepted only in its source's own team, or
  from a source the whole workspace reads
  ([an-item-shows-its-source-as-marked-and-the-relay-refuses-one-its-readers-cannot-read](an-item-shows-its-source-as-marked-and-the-relay-refuses-one-its-readers-cannot-read.md)).
  One file has one team and one set of readers.
- A topic is a file of its own type ("Topic"); a thread is replies inside it
  and has no readers of its own. A topic also lists other files, each with its
  own conversation.
- On 9 December nothing stores a highlight's source yet: the project's
  milestone 2 ("A highlight remembers the passage it was marked from") is in
  progress, with no PR in estiva-foundation or buzz.

## Decision

- **A highlight can have several sources, and all of them are in one file**:
  passages of one page, its text and its comments alike; or messages of one
  topic, replies included. Never the files a topic lists, which have
  conversations of their own, and never two files.
- **Every source counts the same.** A summary pasted into a page is a source
  as the transcript is, and Claude may mark either or both.
- **A further source is added in two ways**: a person selects another passage
  of the same file and adds it to the highlight; or Claude, marking a page,
  pairs the passages that say the same thing into one highlight. Each source
  points as a comment does and keeps its own quote, within a comment's limits;
  a source is never re-pointed.
- **It is drawn at each source**, marked "1 of 2" and so on, and moving from
  one to the next is one press. A list shows it once, with each passage it
  quotes.
- **It is built in this project**: the stored shape allows several sources
  from its first release. Marking in Peek stays out of this project, as
  shaped.
- *Claude's:* a highlight opens on the source it was opened from; opened from
  anywhere else (a Ship project, Activity), on the first source in the file's
  order.
- *Claude's:* a highlight no person marked and no app added stays while any
  of its sources is left, each gone one shown as gone, and goes with its last,
  as the 27 November rule says. A cut passage counts as gone, as on 8
  December.
- *Claude's:* removing one source of several, short of deleting the
  highlight, is not decided; nobody has needed it yet.

## Rejected alternatives

- **Sources in any files.** One decision discussed in Peek and written in a
  Leaf page would be one highlight. Turned down by Miky, to keep it simple:
  the readers check and the drawing would span apps, and a highlight could be
  readable in one app and refused in another.
- **One thread, in a conversation.** Narrower, and the same readers. Turned
  down: a question and its answer posted straight to the topic, the usual
  case, could not be one highlight.
- **Only the transcript as a source.** The highlight always opens on what was
  said. Turned down by Miky: the summary is a pasted source too, not Claude's
  paraphrase.
- **Several sources in a later project.** This project ships one. Turned down:
  every reader would then look for sources in two places, on the highlight and
  in later changes to it, and highlights already stored would carry the older
  shape.

## Consequences

- One-way once highlights with several sources are on the relay: every reader
  must draw each source and read every quote.
- How several sources sit on the wire, written together on the first record
  and added later, is the project's milestone 2 protocol question. The To-do
  "A further source added later would live in a change, so readers would read
  sources from two places" is now part of it.
- Claude's run must tell a pair (the same point said twice) from two points
  in one passage; the project's milestone 4 probe checks it on the 7 December
  page.
- SPEC work, carried out by "Highlights marked in a Leaf document": §6.1 and
  TYPES.md (several sources, one file), §13.6.1 (a highlight names each part).
