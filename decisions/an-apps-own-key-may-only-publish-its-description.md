# An app's own key may only publish the app's description, the same for every app, ours included

- Date: 2026-12-22
- Status: Accepted
- Decided by: Miky, at the kickoff of WOR-1 (An admin can add an app to the workspace, and Peek, Ship and Leaf are added), 2026-12-22, on the brief "What an added app may do" ([page](briefs/what-an-added-app-may-do.html))
- Area: Apps & agents

## Who it affects

An admin who adds another company's app says one thing by it: this app's
description of its files is trusted here. The app gets nothing else from that
yes, and the admin does not have to wonder what else they agreed to.

Miky and Katerina see no difference in Peek, Ship or Leaf. They use an app as
themselves: what they read and write there is read and signed as them, never
as the app.

An outside company that builds an app gets the same as Peek, Ship and Leaf do.

## Context

- Every app has a key of its own, which signs the app's description, its
  manifest (SPEC §7).
- [an-app-counts-only-once-the-workspace-adds-it](an-app-counts-only-once-the-workspace-adds-it.md)
  has an admin add that key before the description counts.
  [a-service-key-is-let-in-but-is-not-in-the-company](a-service-key-is-let-in-but-is-not-in-the-company.md)
  says a key let in to do a job may write and is on no team. Neither says what
  an added app's key is for beyond its description.
- No running app uses its key. It signs when the app's description is published.

## Decision

- **An app's own key may publish the app's description, or take it back, and
  nothing else.** It reads nothing of the company's either: no team, no file, no
  person, only app descriptions and what it published itself.
- **The description includes the skills the app lists in it**, which teach
  agents how its work is done and are pieces of their own, signed by the same
  key ([an-app-teaches-agents-its-skills-beside-its-actions](an-app-teaches-agents-its-skills-beside-its-actions.md)).
  Adding an app trusts what the app says about itself, and nothing more
  (Miky, the same day, when the two decisions were read side by side).
- It is a narrower kind of service: the 9 November record's "may write" holds
  for other services, not for an app.
- **The rule is the same for every app.** There is no privilege for the
  workspace's own apps or for Estiva's (Miky: "the app needs to be 1:1. There
  is no privilege").
- **An app that works on its own**, such as one that syncs a calendar, brings a
  second key, which an admin lets in as a separate step.
- SPEC §2.1 carries it. The relay's check is the Ship issue "An app's own key
  can only publish the app's description", in the project "A new type of file
  works in every app".

## Rejected alternatives

- **Skills need a second key and a second yes from the admin.** A clearer
  choice about what steers a company's agents. Turned down: it breaks "signed
  by the app" in the 30 November decision, and an app's skills are the app
  describing itself.

From the brief "What an added app may do" (22 Dec):

- **A · An app's key is like any key that is let in.** Turned down: one yes
  would mean two things, and allowing less later breaks every app that came to
  rely on it.
- **C · What an admin approves for each app**, as a list of named permissions.
  The most flexible. Turned down for now: the words would be chosen before any
  outside app exists to show which ones matter, and an outside company's relay
  has to keep them. The decision above can grow into it.

## Consequences

- Allowing an app more later breaks nobody.
- A maker of an app that also works on its own looks after two keys.
- A publishing script that uses the app's key for anything else, such as a
  check of its own, does that as a test person instead.
