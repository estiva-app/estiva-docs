# A Journal entry is new to everyone who can read it, from the first time they open that Journal, until they open the entry; it is a mark in the list, never an Activity row

- Date: 2026-11-29
- Status: Accepted
- Area: Read state
- Decided by: Miky, in the THE-28 kickoff session, 2026-11-29

## Who it affects

Miky and Katerina opening a project's Journal tab in Ship (THE-28): which
Decisions and Updates carry the blue "new" dot. An outside company's app that
draws Journal entries reads the same rule, so an entry is new in the same
places in every app.

## Context

- Every app marks a file unread only for its members:
  [membership-replaces-following](membership-replaces-following.md), and Ship's
  shared unread check (`src/api/unreadFeed.ts`: "Membership is the gate").
- A Journal entry is a highlight whose word is `decision` or `update`
  ([a-highlight-is-one-type-and-its-word-is-a-field](a-highlight-is-one-type-and-its-word-is-a-field.md)).
  Claude's sessions write them with Claude's own key (THE-29), so its author,
  the only member at first, is the agent. A person named as the decider becomes
  a member
  ([a-journal-entrys-decider-becomes-a-member-of-it-as-an-assignee-does](a-journal-entrys-decider-becomes-a-member-of-it-as-an-assignee-does.md)),
  but an Update and a call Claude made on its own name nobody.
- Built on membership alone, Miky would see no "new" on any Update or on any
  call waiting for him, while the project's Done-when says each entry is
  "marked new until he has seen it".
- Ship has no "what is new" for non-members yet (Miky, 16 Nov: it "needs more
  thinking"). This is the first one, for the Journal only.

## Decision

- **Everyone who can read a Journal entry sees it as new** when it was written
  after they first opened that Journal (the project's, or the issue's own list),
  **until they open the entry**.
- **It is a mark in the Journal's list and on its tab, nothing more.** It makes
  no Activity row, no sidebar dot and no Screener row, and it makes nobody a
  member. Being told stays for members, as every app does today.
- An entry older than your first look is not new, so a first visit to a busy
  Journal shows no backlog of dots.
- *Claude's:* the first look and each opened entry are kept in the person's own
  read state, under the Journal's file and the entry's file
  ([a-files-unread-state-is-keyed-file-and-its-id](a-files-unread-state-is-keyed-file-and-its-id.md)),
  so every app and device agrees.
- Carried out by THE-28 (Ship). Peek and Leaf follow it when they draw entries.

## Rejected alternatives

- **Members only**, Ship's rule today: Updates and Claude's own calls would
  never show as new, so the Journal could not show what happened since you
  last looked.
- **Every entry is new to every reader until opened**, counted from when it was
  written: a first visit to a project's Journal shows every past entry dotted.

## Consequences

- Seeing what is new on a Journal no longer needs membership; being told still
  does. An app must keep those two apart.
- Insights and Risks (later words of the same type) are not covered; whether
  they follow this rule is asked when they are drawn.
- Two-way: the rule lives in each reader's read state and the apps, nothing on
  the relay depends on it.
