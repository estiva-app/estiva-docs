# A highlight is made by one app and used by others: where it is made, people steer it by editing, commenting or deleting, and each app that uses it answers only for itself

- Date: 2026-12-08
- Status: Accepted
- Decided by: Miky, in the session of 8 December 2026 judging the prototype of the project "Highlights marked in a Leaf document", on the brief "Accepting, per place" ([page](briefs/highlights-two-sides.html)): "There is basically two sides. The supply side that is creating the Highlight and demand side(s) that is consuming it… each app decide the way how it consumes and treat Highlights in their app and the workflow around it." The section "What each side does next" is Miky's answer, later the same day, to the questions the two sides raised: "Take all recommendations"
- Area: Files

## Who it affects

Miky reads the notes of a call in Leaf, which Claude marked: a Decision, a Concern, a To-do. On the Navigation project in Ship he sees the Concern suggested and says it is not for this project. It is about search, so the Search project, or a CRM another company builds, can still take it. Katerina, reading the same Leaf page, sees a mark she thinks is wrong and deletes it, edits its title or comments on it. She does not accept or turn it down there.

An outside company that builds an app on the protocol reads the same highlights and decides for itself what to do with them. Its answers never change ours, and ours never change its.

## Context

Until now a highlight carried one status, from Proposed to accepted or turned down. Whoever answered, in whichever app, answered for every app ([who-accepts-an-item-is-each-companys-own-rule-and-the-protocol-carries-its-status](who-accepts-an-item-is-each-companys-own-rule-and-the-protocol-carries-its-status.md)). The prototype drew that: Accept and ✕ in Leaf, and the same pair on a project's Journal in Ship. Judging it, Miky said earlier the same day that Leaf never names a project, because fifty apps that read a document each structure their data their own way. A single status runs into the same problem: the first app to say no would decide for all of them.

The goals are the same on both sides:

- less noise and a clearer signal;
- people see how what they do affects other things, such as an insight written in a document being used by a project later;
- people can steer the context, which is now the main way to steer AI.

## Decision

- **The making side** (Leaf, and Peek when a message is marked): a highlight a person marks counts as soon as it is made. A highlight an app or an AI marks, such as the skill marking a meeting page or Peek's loop marking a conversation, is steered by the people who read it. They edit it, comment on it or delete it ([anyone-can-delete-a-highlight-and-only-activity-keeps-a-trace](anyone-can-delete-a-highlight-and-only-activity-keeps-a-trace.md)). There is no Accept or turn-down on the making side, and it names no project.
- **The using side** (Ship, and any other app): each app decides how it takes in highlights and the workflow around them, and its answers are its own. Ship is the reference. On a project, a suggested highlight can be **Added** to the project's Insights or Risks, or dismissed with ✕ as not for this project. The highlight itself stays, for any other project or app.
- **In Ship, an added highlight goes to the tab of its word** (Miky, the same session: "It depends what it is. If it's todo it goes to Issue tab, if it's update or decision it goes to journal, if it's insight it goes to insights, if it's concern, blocker or open question it goes to risk and open"). A To-do goes to Issues, under Scope to decide; an Update or a Decision to the Journal; an Insight to Insights; a Concern, a Blocker or a Question to Risks & questions.

### What each side does next

Splitting a highlight into two sides left questions open: how Ship comes to suggest one, whether one nobody uses fades, how a To-do made in Leaf becomes an issue, where the person who marked one sees it was used, and who keeps one true. Miky took every recommendation (8 December). How Peek marks a message waits for Peek's marking to be shaped, on the same two sides.

- **Ship finds the highlights that bear on a project and suggests them.** The app where a highlight is made never names who uses it. Claude may do that finding for Ship, but the suggestion is Ship's own, and the run that marks a page writes no note for Ship.
- **A highlight Claude made fades for agents when nobody touches it for 30 days.** If nobody edits it, comments on it or adds it anywhere in that time, agents stop reading it as context. It stays on the page. A highlight a person marked never fades. In Ship, a suggestion nobody answers leaves that project's suggestions after 30 days.
- **A To-do from Leaf added in Ship goes to Scope to decide.** Turning it into an issue makes a new issue that links back to the To-do. The highlight stays in Leaf as it was; it is not converted in place.
- **Leaf shows where a highlight was added, by name** (such as "Added to Navigation in Ship"), and only to people who can read that project. Whoever marked the highlight gets an Activity row when it is added.
- **Whoever marked a highlight keeps it true.** For a highlight a Claude run made, that is the person who started the run. Thumbs up or down on Claude's highlights in Leaf are feedback to the run; only Delete removes a highlight.

## Rejected alternatives

- **One answer on the highlight, as before.** It is simple, but the first app or project to say no hides the highlight from every other one, and an outside company's answer would overrule ours.
- **Two answers: the highlight accepted where it is made, then each place's own.** The same sentence would be asked about twice, once in Leaf and once on the project. That is more noise for no better signal, because a wrong mark is already handled by deleting or editing it.
- **Claude names the project when it marks a page**, so Ship only shows what the run wrote. Turned down: the making side would name who uses a highlight, which is what it never does; finding the projects a highlight bears on is Ship's work, which Claude may do for Ship.
- **A To-do from Leaf converted into an issue in place.** Turned down: converting it would change it for every app that reads it, and Leaf would lose the highlight.

## Consequences

- Records it changes in part, each to be marked so when this one is merged:
  - [who-accepts-an-item-is-each-companys-own-rule-and-the-protocol-carries-its-status](who-accepts-an-item-is-each-companys-own-rule-and-the-protocol-carries-its-status.md): a highlight made in a document carries no status of its own. A status such as Proposed or accepted belongs to the app that uses it.
  - [a-to-do-stays-a-simple-to-do-kept-or-turned-down-on-a-highlights-statuses-and-later-is-ships-name](a-to-do-stays-a-simple-to-do-kept-or-turned-down-on-a-highlights-statuses-and-later-is-ships-name.md): a To-do is kept or turned down in the app that uses it, such as Ship's Later, not on the highlight.
  - [an-item-goes-with-its-last-source-unless-a-person-accepted-it](an-item-goes-with-its-last-source-unless-a-person-accepted-it.md): "a person accepted it" now reads "a person marked it, or an app added it".
- Records "What each side does next" changes in part, marked so in the same pull request: [an-item-shows-where-it-was-used-and-a-proposed-one-nobody-uses-fades](an-item-shows-where-it-was-used-and-a-proposed-one-nobody-uses-fades.md), [nothing-an-agent-does-to-memory-is-hidden](nothing-an-agent-does-to-memory-is-hidden.md), [a-to-do-is-a-word-of-a-highlight-and-becomes-an-issue-by-converting](a-to-do-is-a-word-of-a-highlight-and-becomes-an-issue-by-converting.md), [a-to-do-stays-a-simple-to-do-kept-or-turned-down-on-a-highlights-statuses-and-later-is-ships-name](a-to-do-stays-a-simple-to-do-kept-or-turned-down-on-a-highlights-statuses-and-later-is-ships-name.md), [where-claude-would-put-a-to-do-is-a-suggestion-any-app-shows-and-a-person-accepts](where-claude-would-put-a-to-do-is-a-suggestion-any-app-shows-and-a-person-accepts.md), [a-suggestion-is-a-signed-statement-beside-the-item-and-an-accept-is-one-change-that-names-it](a-suggestion-is-a-signed-statement-beside-the-item-and-an-accept-is-one-change-that-names-it.md) and [a-highlight-points-into-a-document-as-a-comment-does-and-keeps-the-words-it-quotes](a-highlight-points-into-a-document-as-a-comment-does-and-keeps-the-words-it-quotes.md).
- Ship's Add has to be visible beyond Ship, to the agents that read highlights and to Leaf: fading counts it as a touch, and Leaf names it to the project's readers and tells the person who marked it.
- Leaf's highlight panel shows the title (editable), who marked it, its words, where it is used, comments and Delete.
- Ship needs its own record of "added to this project" and "not for this project", signed by the person who answered. How it goes on the wire is for the build to shape, as a protocol question.
- Undo cost is low today: no highlight made in Leaf is on the relay yet. Ship's Insights, Journal entries and Risks already carry one status, so Ship's lists change how they read it.
