# Project description template

Every Ship project description follows this shape. `/shape-project` fills it, the
product pre-reviewer in `/kickoff` checks each ticket against it before the build,
the product reviewer in `/land` checks the work against it, and `/sweep` flags
projects that do not have it.

**Order:** highest level first, widest audience first, and what is least likely to
change first. Context is stable ground truth; the milestones are the living
part, and they live on the project, not in this text: Ship's Issues tab is the
plan. Adapted from Linear's PRD guidelines (Context → Usage scenarios →
Milestones).

**Small, and it finishes.** About 1–2 weeks and at most ~8 issues. Bigger is cut
to the smallest version worth building, or split into stages, each its own
project. When the Done when holds, the project is marked Completed and archived
with a one-line resolution, and each of its issues is archived with it —
whatever is left in an older project's Later list stays there. ("Design projects so that they can be
completed in 1–3 weeks", Linear Method, *Scope projects down*.)

**The one rule that is not negotiable:** a usage scenario is a real person at a
real moment that actually happened. Right now that means Miky or Katerina. If
there is no real moment yet, leave the scenario blank and say what to go and
find. An invented scenario turns a guess into something that reads like a fact;
a blank shows what we still need to learn.

Copy everything below the line. Delete each italic prompt once its section is
filled; leave it only on a section that is still empty.

---

```markdown
# Context
*For everyone. Stable — if it changes, question the project.*

## Goal
*One line: the outcome this project exists for, measurable where it can be.*

## Done when
*The action on production that ends the project, and as whom it is checked.*

## When it ships we say
*The one-sentence changelog line, in Peek's words.*

## Problem
*Why now — how it actually showed up, linked to the Peek message or Ship issue.*

# Solution
*What we will do: the mechanism, not the spec.*

## Architecture
*A link to the project's architecture page (`architecture/<slug>.html`,
[ARCHITECTURE.md](ARCHITECTURE.md)) and one sentence on what it shows changing.*

## Risks and probes
*Per milestone, the riskiest first: what could make it fail, and the probe
that shows early whether it can work. The milestones themselves are on the
project (Notes, "The plan is the Issues tab").*

## Not in scope
*What this deliberately does not do.*

## Options rejected
*(optional) Only alternatives that were really on the table, and why each lost.*

## How others do it
*(optional) Slack, Linear, Notion — only where it matters.*

# Usage scenarios
*One per real moment: what happened, then what changes with this project.*

## [Miky / Katerina], [date], [what they were doing]
*What happened. With this project: what changes for them.*

## Blank — to find
*Use when there is no real moment yet: whom to watch doing what.*

# Technical notes
*Optional. Architecture, protocol, repos, links to SPEC sections and RFCs. Everything
engineering-only goes here, below the parts everyone reads.*
```

## Notes

- **Projects written before 2026-10-07** use bold labels and may have no Goal or
  Done when. They stay valid; add the headings when the project is next shaped or
  swept for its own sake, not in a bulk rewrite.
- **Projects shaped before 2026-10-23** have no architecture page. Draw one when
  the project is next reshaped, not for a project that is already building.
- **What was decided and what happened are on the project's Journal**, not in
  this description (since 2026-11-30, THE-24; [ISSUE.md](ISSUE.md)). The
  Solution says the design and its reasons, without a "Decided by" list: each
  call Miky made while shaping is also a Decision on the Journal. The project
  closes with an Update titled `Completed: <what a person can now do>`, and
  `/sweep` archives it two weeks after that entry. Projects written before then
  keep their `# Progress` section; nothing is migrated.
- **The issue list is fixed when the project is shaped.** An issue is added only
  for a blocker — it stops the Done when, or it is a production bug a person hits
  now — or on Miky's call. Everything else found on the way is parked as a
  To-do about the issue or the project, which a person answers (since
  2026-12-03). A project shaped before then keeps its `# Later` list as it is,
  with no new lines, until it is triaged when the project closes.
- **The plan is the Issues tab** (since 2026-12-08, ISSU-7;
  [record](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-milestone-is-a-property-of-its-project-and-an-issue-names-the-one-it-is-in.md)).
  A project carries its milestones as properties: each a name for what a
  person can do when it lands, a place in the order (riskiest first) and a
  one-line note on what the name does not say: what is shown when it lands,
  or who makes its prototype. Its risk and probe go under Solution's
  `## Risks and probes`. Each
  issue is filed into the milestone it is in; Ship lists the issues under
  their milestones, marks the one being built, and lists issues in none under
  No milestone, last. This description has no Milestones section and its
  issues no Milestone section. `/shape-project` writes the plan with
  `ship add-milestone` and `ship create-issue --milestone`; a person changes
  it in the project's Milestones section in Ship. **Projects shaped before
  then keep their Milestones text**, and the skills still read it there;
  nothing is migrated.
- **Usage scenarios cite their source**: a Peek conversation, a Ship issue, a
  session or a call. The test for every sentence in Context and Usage scenarios
  is that you can point to where someone said it or clearly meant it.
- An infrastructure project with no direct user still gets a Context. Its
  scenario is a real moment it would have changed, if there is one; otherwise
  it says `No direct user — enables <project>`.
- A **Feedback & Bugs** project is an inbox, not a plan: it has Context and no
  Usage scenarios, milestones or Done when. A
  blocker is fixed from there; other work is pulled into a small project. It is
  never the project a run of tickets is worked in.
