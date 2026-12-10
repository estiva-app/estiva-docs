# A file made from a signal lists that signal, as the project that added it does; and the app keeps its own answer about a signal beside its add, in the type's own statuses

- Date: 2026-12-10
- Status: Accepted
- Decided by: Miky, in the Claude session of 10 December 2026 at the kickoff of HIGH-7 ("An added signal lands on the tab of its word in Ship"), on the brief "A call's To-do, answered in Ship" ([page](briefs/a-calls-to-do-answered-in-ship.html)): "The issue lists it" and "Beside the Add, type's words"
- Area: Files

## Who it affects

Claude marked "Ask Katerina for the Explore empty state" as a To-do in the notes of a call. Miky added it to the Teams and Topics navigation project in Ship, so it waits under Scope to decide. He answers it there: he makes it an issue, or keeps it for Later, or says Not doing, or Done. Katerina, reading the call in Leaf, should not see her page change because of it, and Leaf should be able to say where it went.

An outside company building on the protocol, such as a CRM that turns a call's Concern into a task or resolves it for one account, follows the same two rules.

## Context

- A signal made in a document carries no status and nothing it is about, and a reader ignores either written on one (TYPES.md, the highlight type; record [a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md)). That record decided that a To-do from Leaf made into an issue gives a new issue that links back, and that Later is kept in the app that uses the To-do. How either goes on the wire was left to the build.
- Ship's Add is already an entry on the project's own list, signed by the person who pressed it (SPEC §6.14; record [an-app-that-uses-a-signal-lists-it-on-its-own-file-and-the-add-counts-for-that-files-readers](an-app-that-uses-a-signal-lists-it-on-its-own-file-and-the-add-counts-for-that-files-readers.md)).
- Scope to decide wrote Later, Not doing and Done on the To-do itself. On a To-do from a document that write would be ignored, and it would change the signal for every app.
- Nothing of either new shape was on the relay when this was decided.

## Decision

- **A file made from a signal lists it.** Making an issue from a To-do that a project added writes a new issue whose own list holds the To-do, by the same entry a project uses (§6.14). The To-do is not changed. "Where is this signal used" stays one read, and finds the issue as it finds the project. Scope to decide leaves out a To-do that a readable issue still lists; deleting the issue brings it back. An issue may list several To-dos, and several issues one To-do. The server checks the issue's entry as it checks a project's (§6.16 `source-readers`), and the writer makes the entry before it copies the To-do's title into the issue.
- **The using file keeps its answer beside its add.** A project's answer about a signal it added is a per-entry status on the project's own list, beside the add, in the signal type's own statuses with their stage (proposed, open, rejected, resolved). Ship names them Later, Not doing and Done; another app reads them as kept, turned down and done without learning Ship's words. A status older than the newest add is ignored, so a signal taken off and added again comes back undecided. A To-do re-worded on its page keeps its answer, by stage.
- Signals written with no source, such as Ship's own To-dos, keep their own status until Ship's own record of adding one is shaped.

SPEC §6.14 and §6.16, TYPES.md and KINDS.md carry it out (HIGH-7).

## Rejected alternatives

- **A "made from" field on the issue.** One To-do per issue, so a merge cannot be said, and a second word for "uses" that every reader must learn beside the list.
- **A link in the issue's text, and the To-do taken off the project.** Nothing on the wire says the work exists: Leaf cannot say where the To-do went, and a To-do Claude made, used by nobody, fades after 30 days.
- **Ship's own words beside the add** ("later", "not", "done"). Every other app would have to learn Ship's vocabulary to show it, which the add record already turned down for a Ship-only mark.
- **No Later or Not doing for a To-do from a document**, only Make it an issue and Take off. "We decided not to do it" would read the same as "never added", and Scope to decide would draw two kinds of line.

## Consequences

- One rule for every app: a file that uses a signal lists it, and keeps its own answer about it beside that entry.
- The server's readers check on a list entry covers issues as well as projects.
- Scope to decide holds two kinds of To-do until Ship's own move onto the same per-entry status, which is parked.
- Hard to undo once issues and answers are on the relay: changing it means reading two shapes in Ship, Leaf and the agent.
