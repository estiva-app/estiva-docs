# An app teaches any agent how its work is done with skills it declares beside its actions; its manifest lists each skill's name and when to use it, and each skill's text is its own public piece the app signs, read only when used

- Date: 2026-11-30
- Status: Accepted
- Decided by: Miky, in the brainstorm session on app skills of 30 November 2026 ("Agree with starting with A", then "A1, its own piece"), on the brief "An app teaches every agent how its work is done" ([briefs/apps-teach-agents-their-skills.html](briefs/apps-teach-agents-their-skills.html))
- Area: Apps & agents

## Who it affects

Miky's Claude can record a project's decisions in Ship's Journal, and our own
process skills for Claude Code are to say when. Katerina's agent, a Buzz agent,
or an outside company's model working in Ship would not know when, because
that know-how would live in our skills and plugin, not in Ship.

With this decision, Ship carries its own opinion of how a software project is
run, such as "record a decision when a person decides" or "close a project
with its Later list triaged". It carries it as skills, beside the actions it
already declares, so any agent working in Ship works Ship's way. An outside
company building an HR or accounting app writes its domain's skills the same
way. Every company that adds the app gets them, with no agent code. The
company keeps its data, its chosen models, and its own team rules on top.

## Context

- Every app publishes a public manifest (SPEC §7) with how its files look in
  other apps and which actions others may take on them. On 13 Oct Miky decided
  it would also carry a short `guide` saying what the app's things mean
  ([claude-learns-each-app-from-its-manifest](claude-learns-each-app-from-its-manifest.md)).
  On 30 Nov the guide was still not built: it is not in Ship's manifest code
  or the agent's code on `main`.
- Miky, 24 Nov: each app brings its own structure **and its own AI**, so Ship is the software factory and an HR app the HR factory. The
  mechanism for an app's AI was open.
- **Every app reads every app's manifest to draw links to other apps' files.**
  Whatever the manifest carries, every app downloads for every person. Ship's
  manifest is about 10 KB. Our process skills are 122 KB in all, and
  kickoff, land and wrap alone are 54 KB.
- Agent Skills, the open format Anthropic published on 18 Dec 2025, loads a
  skill's name and description first and its body only when needed. Nothing
  in it has an app sign and publish skills, or a workspace install them.

## Decision

- **An app declares skills** (how a job in its domain is done well) beside
  its actions, and **any agent reads them**: Claude, a Buzz agent, or the
  company's model. The agent signs only within the admin's grant, and learns
  only from apps the workspace added, as already decided.
- **The manifest lists each skill's name and one line on when to use it.**
  Each skill's text is **its own public piece, signed by the app**, which an
  agent reads only when the job comes up. The short `guide` of what things
  mean stays inside the manifest.
- **A team's own rules sit on top** of an app's skills: in the team's
  CLAUDE.md now, and in a workspace rules document later, as the 13 Oct record
  says.
- **Loops are not part of this.** An app's skills running on their own, on a
  schedule or when something happens, are left for Intelligence layer project
  8, "Loops on their own".

Carried out by project 10 of the Initiative "Intelligence layer", "Apps teach
agents their skills", which is still to be shaped. The format of a skill
piece, including its kind, is assigned there.

## Rejected alternatives

- **Do less: the know-how stays in each agent's plugin.** An outside company
  would need our plugin and Claude Code to work Ship's way, and a builder
  would write one plugin per agent product. The app and its opinion would also
  drift apart, the same drift that made Claude report posts as sent that
  nobody could see (29 Sep–1 Oct, AGE-1).
- **The app runs its own AI, and the manifest points to it.** A vendor could
  keep its prompts private, but the company's files would go to the vendor's
  servers. It contradicts
  [a-company-picks-its-ai-models-once-from-any-provider](a-company-picks-its-ai-models-once-from-any-provider.md),
  and it makes
  [nothing-an-agent-does-to-memory-is-hidden](nothing-an-agent-does-to-memory-is-hidden.md)
  impossible to check.
- **A2: each skill's whole text inside the manifest.** It is simpler, but
  every app would download every skill of every app on every load, a manifest
  5–10× bigger for Ship alone, and each app would open slower as apps add
  skills.

## Consequences

- An app's AI opinion is **public**, like its manifest. Nothing private or
  team-specific goes in a skill.
- **Adding an app becomes a decision about trust.** A skill is instructions an
  agent follows, and it can steer what the agent reads **and** writes: across
  every kind the agent is granted, not only the app's own, and through the
  agent's tools outside the relay. The workspace adding the app is the gate,
  so adding one is like adding an app to Slack.
- **A skill counts only under the same gates as the manifest that lists it:**
  signed by that manifest's key, from an app the workspace added. Project 10
  holds a skill piece to this.
- **An app changes how agents behave by republishing a skill**, without anyone
  being asked. A change an agent makes already says why in its note
  ([an-agents-change-says-why-in-its-note](an-agents-change-says-why-in-its-note.md)).
  Whether that note also names the skill it followed and its version is open
  for project 10.
- **Two-way, mostly.** A skill is text the app republishes. What sticks is the
  format, once outside apps publish in it.
- The Journal's "when to record" text (the Journal in Ship project) can be
  written as a skill, so it can move into Ship once apps can publish skills;
  the Journal project's scope does not change.
- How Claude Code takes a skill that arrives from the relay, rather than from
  files on disk, is not yet known. It is probed when project 10 is shaped.
