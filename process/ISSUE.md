# Issue description template

Every Ship issue opens with a short section about the person it is for, then the
engineering detail. The top lines are what the product reviewer checks a PR
against and what the production check proves before the issue is marked done.

Copy everything below the line.

---

```markdown
## Who, when
<A real person at a real moment: "Katerina, 24 Sep, replied to a comment in a Ship
issue from Peek and it stayed unread." Link where it happened.>

## What changes
<One sentence, in their words: what they can now do or no longer run into.>

## Done when
<The action that person can take on production, and as whom it is checked —
QA-1/QA-2 by probe, or Miky/Katerina by hand. Not the mechanism.>

---

## Engineering
<What is wrong or missing and where, the approach, repos, Prior, links to the PR,
SPEC sections and related issues.>
```

## Writing the top section

- **Headings, so it reads at a glance** (Miky, 2026-10-07). Issues written
  before then carry the same sections as bold `**Who, when:**` labels; they mean
  the same and are rewritten only when the description is edited anyway.
- **Who, when is real or it is blank.** Right now the real people are Miky and
  Katerina. With no real moment yet, write `Blank — to find: <what would show it>`
  rather than a hypothetical user. A bug report is its own moment: who saw what,
  and when.
- **Done when is a user-facing action.** "The relay accepts a kind:1111 with an
  `A` tag" is a mechanism; "QA-2 sees QA-1's comment turn up unread in the moved
  project's Folder" is the done-when. Code that is merged, deployed and tested can
  still leave the user action broken, so the action is what gets checked.
- **Engineering-only work** (a refactor, a migration, a CI change) names the
  person it protects or the issue it unblocks: "No direct user — unblocks <issue
  title>". Do not invent a story for it.
- **Its milestone is on the issue, not in its text** (since 2026-12-08,
  ISSU-7): it is filed into one of its project's milestones (`ship create-issue
  --milestone`, `ship edit-issue --milestone`, or the Milestone picker on its
  page in Ship), and the project's Issues tab is the plan
  ([PROJECT.md](PROJECT.md)). An issue in no milestone is an ordinary issue,
  listed under No milestone. In a project shaped before then, whose plan is
  still Milestones text in its description, an issue keeps naming its
  milestone in a `## Milestone` section, new ones included.
- If the work shows the done-when to be wrong, **change the done-when in the
  description and record why as a Decision on the Journal** (below). Do not
  quietly satisfy a different one.

## Decisions and updates: the project's Journal

What was decided and what happened are **entries on the project's Journal**,
never lines in the description (since 2026-11-30, THE-24). Each entry is a file
of its own, about the issue (or the project), and every app can read it: Ship
shows them on the project's Journal tab, and `ship show` lists them.

- **A Decision** records what Miky or Katerina settled, before the build
  (`/kickoff`) or during it. The PR is reviewed against them, and where one
  contradicts older text in the description, the Decision wins. A decision that
  lives only in a conversation or a handoff gets reopened, or reviewed against
  the wrong version. The agent records it **accepted** only when Miky gave it
  himself: in his session, or as his own signed answer in the conversation,
  which the entry links. Anything else (Katerina's answer, a call relayed by
  someone, the agent's own choice) waits **Proposed** until she or Miky
  accepts it on the Journal; it binds nobody until then.
- **An Update** records a stopping point a person cares about: merged and
  checked on production, cancelled (why, and what replaced it), or stuck on
  something other than a question to Miky. Its title is **one sentence anyone
  outside the project understands**: what a person can now do, or what the
  change means for them ("You can now move a project to another Folder from its
  menu, and its conversation comes with it"). Its why names, for work merged,
  the PR and what was checked on production as whom; for a cancellation, why
  and what replaced it; for stuck work, what it waits on. Kickoff done and a PR opened record nothing:
  the issue's status says it. Findings go in the PR description.
- **Issues written before then** keep their `## Decided` and `## Progress`
  sections, and they are read alongside the entries. Nothing is migrated.

## Comments

A comment lands in the project's conversation in Peek, where people who were not
involved read it. Since 2026-10-09 (Miky) **that conversation is for real
questions to Miky or Katerina**, and their answers. Decisions and updates go on
the Journal, and findings in the PR description; a status change is never
announced as a comment.

A question **mentions who should answer** — Miky for product, protocol and
business, Katerina for design, both when it is both — and carries the user
moment, the options with their consequence, and the recommendation first, in one
comment per issue under 600 characters. The answer is recorded as a Decision
that links their comment, never copied.
The agent mentions them with `ship comment --mention miky|katerina`, a plain
mention (never urgent) that lights the issue on their Desk in Peek, and still
says in its session which issues wait on whom.

## Assignee

Whoever acts next: **the agent** when the issue is ready to build (top section
complete, nothing open for a person to decide); **Miky or Katerina** when their
input comes first, with the question posted as a comment mentioning them;
unassigned only until it is triaged. An issue has one assignee: when both must
answer, assign the one whose answer unblocks the other and mention both. When
the answer is recorded, it goes back to the agent.

## Archiving

An issue closed (`done` or `cancelled`) more than 14 days ago is archived by
`/sweep`, with a one-line resolution. Archiving a project archives each of its
issues too. Archive, never delete: archiving is undone with Unarchive, a delete
is not. Until the agent can archive an issue, `/sweep` lists the ones still to
archive in its report.
