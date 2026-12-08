# What a project learns, decides and worries about is kept as Insights, Journal entries and Risks, each its own file of a type Estiva shares, and marking a message or a block makes one

- Date: 2026-11-13
- Status: Accepted
- Decided by: Miky, in the brainstorm session of 13 November 2026 and in his comments that day on the Leaf page "Highlights and the intelligence layer": "each item is its own file type"; shared types Estiva curates, like Issue, with companies adding properties and statuses on top; Peek's highlight types fold into the three (his comment "This is correct." on the block of that page that maps them); statuses "shared start, own end"; the name Journal, not Log; written up as the brief "What a project knows" ([page](briefs/highlights-and-what-a-project-knows.html)), and his merge of this record accepts the fields it lists
- Area: Files

> Superseded in part, 2026-12-08, by [a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md): its statuses (Proposed, Accepted, Rejected and each type's end) are no longer the highlight's own when it is made in a Leaf document or marked on a Peek message; each app that uses it keeps them for itself.

> Superseded in part, 2026-11-16: the last two lines of its Consequences.
> Whether a person's own mark starts at Proposed is each app's, company's or
> team's rule, in
> [who-accepts-an-item-is-each-companys-own-rule-and-the-protocol-carries-its-status](who-accepts-an-item-is-each-companys-own-rule-and-the-protocol-carries-its-status.md);
> what is left undecided is any source whose readers differ from the home's,
> not only a private conversation, in
> [an-items-readers-are-fixed-when-it-is-made-and-a-move-changes-only-where-it-is-listed](an-items-readers-are-fixed-when-it-is-made-and-a-move-changes-only-where-it-is-listed.md).
> How a Journal entry's "Decided by" shows, and who is told, is added by
> [a-journal-entry-shows-who-decided-and-who-wrote-it-and-the-decider-is-told-once](a-journal-entry-shows-who-decided-and-who-wrote-it-and-the-decider-is-told-once.md).
> Its statuses and fields are confirmed for every app; superseded in part are
> the stage each status carries (Rejected is at dropped, Resolved at done, a
> Risk's Open at accepted, all words in SPEC §7.4's one vocabulary, not each
> type's own stages) and its "one or more" sources (an item typed by hand may
> have none), in
> [every-app-relies-on-an-items-stage-and-core-fields-and-each-company-adds-its-own-on-top](every-app-relies-on-an-items-stage-and-core-fields-and-each-company-adds-its-own-on-top.md).
> Its scope is widened from a project to any file of any app, in
> [an-item-can-be-about-any-file-of-any-app-and-every-app-that-opens-that-file-shows-it](an-item-can-be-about-any-file-of-any-app-and-every-app-that-opens-that-file-shows-it.md).
> Its three shared types, and a Journal entry's and a Risk's kind, are
> superseded in part, 2026-11-28: a highlight is one shared type and Insight,
> Decision, Update, Concern, Question and Blocker are its word, a field that
> can change, in
> [a-highlight-is-one-type-and-its-word-is-a-field](a-highlight-is-one-type-and-its-word-is-a-field.md).
> Everything else stands as this record says.

## Who it affects

Miky and Katerina keep a project's knowledge by hand today, in four places that
no app reads as one:

- what Claude learned is a folder of notes on Miky's disk, one lesson each with
  its "Why" line, and Katerina's Claude sees none of it;
- decisions are these records and the Decided lines on issues;
- worries are Warning callouts and each project's Later list;
- the sweep gathers what people reported in Peek and checks the projects by
  hand.

With this call each of those is a file a person or an agent can open, comment
on and share: an **Insight** (what we learned), a **Journal entry** (what we
decided or what happened) and a **Risk** (what needs our oversight). Miky's own
example: "Katerina's message is really great insight, and she is shy to mark
it. I will do it for her." He marks her message in Peek, and an Insight appears
on the project, pointing back at what she wrote.

An outside company's app reads and writes the same three types, as it does an
Issue, and adds its own fields, such as a Severity on a Risk.

## Context

- Peek has five highlight types in its code, Insight, Concern, Conclusion,
  Question and Summary, and no screen offers them (Peek `src/data/topicData.ts`
  `HIGHLIGHT_META`, origin/main, checked 13 Nov).
- [anyone-who-may-comment-resolves-or-reopens-a-thread-and-the-newest-counts](anyone-who-may-comment-resolves-or-reopens-a-thread-and-the-newest-counts.md)
  (Accepted 28 Oct) offers no Highlights "in this stage" and decides their shape
  on the relay "together with what reads them". These three types are what
  reads them. That record stands: this one answers what it left for later.
- A type is a shared meaning any app extends
  ([a-files-type-is-a-shared-meaning-any-app-extends](a-files-type-is-a-shared-meaning-any-app-extends.md)),
  Estiva lists the shared ones in a public directory
  ([estiva-curates-shared-types-in-a-public-directory](estiva-curates-shared-types-in-a-public-directory.md)),
  and every new type starts with one named first record
  ([osnovas-base-types-keep-their-records-and-every-new-type-starts-named](osnovas-base-types-keep-their-records-and-every-new-type-starts-named.md)).
- A type's properties have one schema shape, in an app's listing or in a
  person's database, app types first
  ([an-apps-listing-or-a-persons-database-defines-a-type](an-apps-listing-or-a-persons-database-defines-a-type.md)).
- Each company names its own statuses, and what they mean, the stage, is shared
  ([each-company-defines-its-own-statuses](each-company-defines-its-own-statuses.md),
  [a-companys-statuses-are-its-own-layer-of-a-types-properties](a-companys-statuses-are-its-own-layer-of-a-types-properties.md)).
  The stages SPEC §7.4 has today are one set of four for every type.
- A file's summary is its own field
  ([a-files-summary-is-its-own-field](a-files-summary-is-its-own-field.md)),
  Leaf writes the title, summary and text of any file whose app shares them
  ([a-card-changes-what-a-files-app-shares](a-card-changes-what-a-files-app-shares.md)),
  and a conversation is the same in Peek, Ship and Leaf
  ([a-conversation-is-one-shared-thing-and-only-its-colours-are-the-apps](a-conversation-is-one-shared-thing-and-only-its-colours-are-the-apps.md)).
- RFC 0.5 already said a highlight is addressed at what it came from, the way a
  comment is, and that its kind was still open.

## Decision

- **Three shared types**, curated by Estiva in public like Issue: **Insight**,
  **Journal entry** and **Risk**. Each item is a file of its own.
- **Every item has**: a title, a summary, details (a document Leaf edits like
  any file's text), its **sources** (one or more messages or blocks it came
  from), its **home** (where it lives, the record below), a **status**, and a
  conversation, so questioning a decision means starting a conversation on its
  Journal entry and mentioning whoever made it.
- **A Journal entry** has a kind, **Decision** or **Update**, and a **Decided
  by** kept apart from who wrote the entry. **A Risk** has a kind, **Concern**
  or **Question**.
- **Statuses: a shared start, each type's own end.** These are stages, and each
  company names its own statuses under them, as for any type:

  | Type | Every type starts | Then | Finally |
  | --- | --- | --- | --- |
  | Insight | Proposed, or Rejected | Accepted | Outdated |
  | Journal entry | Proposed, or Rejected | Accepted | Superseded |
  | Risk | Proposed, or Rejected | Open | Resolved |

- **A Risk that is resolved usually leads to** a Journal entry ("we decided X")
  or an Insight ("it turned out Y"), which names it among its sources.
- **Marking makes an item.** Marking a message in Peek or a block in Leaf as a
  highlight creates an Insight, a Journal entry or a Risk whose source is that
  message or block. In Leaf any block can be marked, tables included, and a
  marked block draws with a border; it is not a new kind of block. Peek and
  Leaf may also suggest one while you write, and an agent may suggest one; a
  suggestion is an item at Proposed.
- **Peek's highlight types fold in**: Insight becomes an Insight; Conclusion
  a Journal entry; Concern and Question a Risk of that kind. Summary is
  dropped, because every file has its own summary.
- Companies add their own properties and statuses on top, in the one schema
  shape. The shape on the relay, the SPEC and the directory entries are written
  in the project that builds this.

## Rejected alternatives

- **A mark on the source only**: a highlight is a flag on the message or block,
  with no file of its own. The smallest build, and how upstream Nostr
  highlights work. Turned down: a mark has no title, summary, details, status
  or conversation, so nobody can question a decision, refine an insight or
  close a risk, and one insight drawn from three messages is three marks.
- **Text in the project's description**: the Overview keeps sections for what
  we learned, decided and worry about, as our Progress and Decided lines do
  today. Turned down: no app or agent can list, filter or confirm one entry,
  each edit rewrites the whole description, and what is in Leaf or Peek does
  not reach it.
- **Template databases each company reshapes**: Estiva ships Insight, Journal
  and Risk as starting databases a company copies and changes freely. Turned
  down: two companies' Risks would no longer mean the same thing, so an outside
  app or agent cannot rely on them; people's databases come later, with the
  Notion-like app.
- **One status set for all three types** (Proposed, Accepted, Rejected, Miky's
  first draft). Turned down: an Insight goes out of date, a decision is
  replaced and a risk is resolved, and one set cannot say those apart.
- **Two status fields**, one for triage and one for the item's life. Turned
  down: two fields drift apart, and every app must show and set both.

## Consequences

- A project's knowledge is files every app and agent shares, on the company's
  relay, not a private memory inside one app or one vendor's AI.
- Three new shared types are one-way once items are on the relay: what they
  mean can change only compatibly, and a breaking change is a new type.
- SPEC §7.4's stages stop being one set for every type: each type has its own,
  and these three share Proposed and Rejected. This changes the one set of four
  stages that
  [each-company-defines-its-own-statuses](each-company-defines-its-own-statuses.md)
  and
  [a-companys-statuses-are-its-own-layer-of-a-types-properties](a-companys-statuses-are-its-own-layer-of-a-types-properties.md)
  build on; a company still names its own statuses under each type's stages.
- Our own habits move: Claude's memory, decision records, Decided lines, Later
  lists and Warning callouts become candidates to be these items, when the
  build is shaped.
- A highlight from a private conversation into a project the whole team reads
  is not decided here; it is brainstormed with private teams and notes.
- Whether a person's own mark starts at Proposed or is already confirmed is
  shaped with the build.
