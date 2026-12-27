# Decisions

Why Estiva is the way it is: one record per decision that was hard to make, so
nobody — Miky, Katerina, a company building on the protocol, or an agent in a
fresh session — has to rediscover it, or rebuild an idea that was already
turned down.

Product calls, protocol calls and engineering calls all live here, in one
folder. Every record opens on the person it affects. This folder is in the
public repository and is not published on docs.estiva.app.

## Statuses

| Status | Means |
| --- | --- |
| Proposed | Written down, not decided. It binds nobody, and nothing is built on it. |
| Accepted | Decided by Miky (or Katerina, for how a screen looks). Build to it. |
| Rejected | Decided against. Kept, so the idea is not proposed again without new facts. |
| Superseded by `<name>.md` | Was Accepted; a newer Accepted record replaces it. |

## When to write one

Write a record only for a decision that is **hard to undo**, would be
**surprising without its context**, and was **a real trade-off** between options
that each had something going for them. Anything else stays a comment at the
code or a Decision on its project's Journal. When unsure, write it as Proposed: Miky's
accept or reject settles the bar too.

## The rules

- **Names, not numbers.** A record is `decisions/<kebab-case-name>.md`, named
  for what it decides (`relay-is-canonical.md`). 0001 and 0002 keep the names
  they had, because much links to them.
- **A Proposed record binds nobody and is never built.**
- **An agent never accepts its own record.** `Decided by` names the person who
  decided and where they said so: an issue, a session, a PR.
- **Only Miky merges a change to `decisions/`.** An agent writes the record and
  reviews the pull request, then gives him the link; it never merges one
  itself, whatever the record's status. His merge is what puts a record on
  `main` (Miky, 2026-10-15, DEC-7).
- **Rejected records are kept.**
- **A decided record is never rewritten, only superseded.** Write a new record
  with `- Supersedes: <old>.md`, and change only the old one's Status, to
  `Superseded by <new>.md`. A fix that changes no meaning may be made: a
  typo, a link moved to where the same document now lives, or the metadata
  lines brought to this folder's format.
- **Never describe a security gap that is not fixed yet.** A decision that
  closes one can be recorded now, linking the issue that carries it out and
  saying nothing about how things stand until then. Anything that would
  describe the gap, such as the earlier call the decision replaces, is written
  once the fix has shipped (Miky, 2026-10-15).
- **A brief is published once it is answered.** When a record is decided, the
  brief Miky decided on goes in `briefs/` beside it, as the HTML page it was,
  and the record links it, after the same check for unfixed gaps. A brief still
  waiting on Miky stays out of the repository (Miky, 2026-10-15).
- **A brief asked of Miky is a Proposed record.** The record is written under
  the name it will keep, and its pull request handed to Miky, when the brief
  page is asked; once he merges it, it is listed as waiting on him; it follows the rule on security gaps above. On his
  answer the record goes Accepted in a pull request, and his merge of it is the
  accept, with `Decided by` naming the brief and where he answered; the options he turned down become its
  Rejected alternatives; the brief goes in `briefs/` and the record links it.
  The issue's Decision on the Journal links the record. A brief that describes a gap not
  fixed yet is published by the issue that closes the gap, which reads it again
  first. A brief whose call is below the bar for a record is published on its
  own and listed here:
  - [`briefs/unit-tests.html`](briefs/unit-tests.html): keep the unit tests,
    and how new tests get in (Peek and Ship, 14 Oct).

## The template

Copy [`template.md`](template.md). The title is the decision as a sentence.
Then the lines `Date`, `Status`, `Decided by` and `Area`, and five sections in
this order:

1. **Who it affects** — what Miky, Katerina or an outside company see or can do
   because of it, and the real moment it came up in, if there was one.
2. **Context** — what was true and what forced the choice.
3. **Decision** — what we do.
4. **Rejected alternatives** — what was considered and why it was not taken.
5. **Consequences** — what gets easier, harder, or now hard to undo.

CI (`scripts/decisions.test.mjs`) refuses a record with a missing or misordered
section, an unknown Status, a bad Date, no person in `Decided by`, a numbered
name, a link that goes nowhere, or a record superseded by one that is not
Accepted. It also checks that every record is listed below, under its Area.

Code points to its record with a comment, `why:
https://github.com/estiva-app/estiva-docs/blob/main/decisions/<name>.md`. The
app repositories are separate, so this CI does not see them:
`node scripts/decision-pointers.mjs <repo>` checks that every pointer in a
repository names a record on `main` that is Accepted. Run it on the pull
request's repository before merging one that adds or moves a pointer.

# Records by area

An Area is what the call is about, not what kind of call it is: a product call
and a protocol call about Folders both go under Folders. A new area is a new
heading here.

## People

- [Someone you remove loses access the moment the removal lands](someone-you-remove-loses-access-at-once.md) — Accepted, 2026-10-14
- [A person's link carries their key: /person/katerina-npub1…](person-links-carry-the-key.md) — Accepted, 2026-10-14
- [A person's link names their handle: /person/katerina](person-links-name-the-handle.md) — Superseded by the one above, 2026-10-03
- [Erasing a person's account removes what they said and keeps the work they did](erasing-a-person-removes-what-they-said-and-keeps-the-work.md) — Accepted, 2026-12-11

## Folders

- [Folders belong to the protocol, not to any app: every app gets the same Folder operations from SPEC](folders-belong-to-the-protocol.md) — Accepted, 2026-09-25; its operation "unlist a deleted file" superseded in part by every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file, 2026-11-20
- [A Folder is a group the relay keeps a listing for; every other group is only a conversation space](a-folder-is-a-group-the-relay-lists.md) — Accepted, 2026-10-02
- [A Folder never holds another Folder: there is one level](folders-are-one-level-deep.md) — Accepted, 2026-10-02
- [Moving a file to another Folder never changes who can read it, and its sub-files move with it](moving-a-file-never-changes-who-can-read-it.md) — Accepted, 2026-10-02
- [A conversation belongs to the file it is about, not to the Folder it was filed in](a-thread-belongs-to-what-it-is-about.md) — Superseded by "A comment, or a file created under another file, is stored with it", 2026-10-19
- [Only a Folder's owners and admins can rename or archive it, and its name is the relay's channel name](only-owners-and-admins-rename-or-archive-a-folder.md) — Accepted, 2026-10-03
- [It is called a Folder; "team" is not a second name for it](a-folder-is-called-a-folder-never-a-team.md) — Accepted, 2026-09-25; Superseded by the team record below, 2026-11-02
- [Who can read a file is decided on the file, and Folders are labels](folders-are-labels.md) — Rejected, 2026-11-02 (Miky, 29 Oct: "the team decides who can see what")
- [A team is today's Folder, with members, followers and its own chat, and it is called a team](a-team-is-the-folder-and-is-called-a-team.md) — Accepted, 2026-11-02; its part "links keep folder" superseded by the one below, 2026-11-11
- [A team's link says teams, and an old folder link still opens the same team](a-teams-link-says-teams-and-an-old-folder-link-still-opens-it.md) — Accepted, 2026-11-11
- [A comment, or a file created under another file, is stored with it, so only that file's readers can read it](what-belongs-to-a-file-is-stored-with-it.md) — Accepted, 2026-10-19
- [A Folder two companies share is kept on both companies' relays, and the company that started it runs it; each company decides about its own people and their words](a-shared-folder-lives-on-both-relays-and-its-host-runs-it.md) — Accepted, 2026-10-26
- [Only a group's owners and admins make it a Folder; DMs and workflow channels never become one](only-a-groups-owners-and-admins-make-it-a-folder.md) — Accepted, 2026-10-27
- [Every workspace has exactly one Company Folder, which the relay marks and keeps for good](every-workspace-has-one-company-folder-the-relay-marks-and-keeps.md) — Accepted, 2026-10-30
- [Everyone in the company is on the Company team's member list, and the relay keeps them there](everyone-in-the-company-is-on-the-company-teams-list-and-the-relay-keeps-it.md) — Accepted, 2026-11-02; who counts as a person in the company said by the one below
- [A key let in only to do a job, such as an app's or the server's own, may write but is not one of the company's people, so it is on no team](a-service-key-is-let-in-but-is-not-in-the-company.md) — Accepted, 2026-11-09; its part "people and agents on the Company team's roster" superseded for a person's own agent by a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them, 2026-12-07; its part "a service may write" narrowed for an app's key by an-apps-own-key-may-only-publish-its-description, 2026-12-22
- [A topic lives in exactly one team, and only a move changes which](a-topic-lives-in-exactly-one-team.md) — Accepted, 2026-11-02
- [A topic always has a team: a move changes both teams' lists in one action, and a topic on no list can go back only to the team it was created in](a-topic-always-has-a-team-and-moves-in-one-action.md) — Accepted, 2026-11-02; its parts on an archived team's topics and on a topic not created in a team superseded by the one below, 2026-11-02; its "or deleted" superseded in part by every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file, 2026-11-20
- [The server keeps an archived team's list of topics as it is, for every app, and a topic made outside any team has the Company team as its home](an-archived-teams-list-is-kept-by-the-server-and-a-topic-made-outside-a-team-is-the-company-teams.md) — Accepted, 2026-11-02
- [A space is a team's own mark on a topic it lists, so a move hands the choice to the team it moves to](a-space-is-the-teams-own-mark-on-a-topic-it-lists.md) — Accepted, 2026-11-02
- [Anyone in the company may join an open team; only its members add someone to it or mark one of its spaces, and the relay checks it](anyone-may-join-an-open-team-and-only-its-members-add-or-mark.md) — Accepted, 2026-11-02
- [A team is archived one way, by its archived field like every file; the server refuses the groups archived flag on a team](a-team-is-archived-only-by-its-field.md) — Accepted, 2026-11-03
- [Every workspace must have a Company team; on a server without one anyway, a topic made outside any team goes to the first team its author lists it in](every-server-has-a-company-team-and-without-one-the-first-team-to-list-a-topic-keeps-it.md) — Accepted, 2026-11-03
- [A team's last owner may leave it, and a team with no owner is looked after by the Company team's owners](a-teams-last-owner-may-leave-and-the-company-teams-owners-look-after-it.md) — Accepted, 2026-11-04; its part on who looks after a team with no owner superseded by the one below, 2026-11-10
- [A team with no owner is looked after by the workspace's owners and admins, the same people who may delete a team](a-team-with-no-owner-is-looked-after-by-the-workspaces-admins.md) — Accepted, 2026-11-10
- [A private team has two rooms: a front the whole company reads and an inside only its members read](a-private-team-has-a-front-room-and-an-inside-room.md) — Accepted, 2026-12-07; "the team's members only" read as a member and their own agent, by a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them, 2026-12-07
- [A private team is its inside room: the team's link, chat and member list are the members-only room, and its front is added beside it](a-private-teams-id-is-its-inside-room.md) — Accepted, 2026-12-07
- [On a private team's front, anyone in the company adds and changes only their own words, and only the team's members change the rest](on-a-private-teams-front-anyone-adds-and-only-its-members-change.md) — Accepted, 2026-12-08
- [A team's list names only what the server holds and the person listing it could read themselves, whatever its type](a-teams-list-names-only-what-the-server-holds-and-you-could-read.md) — Accepted, 2026-12-09
- [A group whose file a team lists stays open, and so does a group a project names as its team](a-group-whose-file-a-team-lists-stays-open.md) — Accepted, 2026-12-09
- [Two teams cannot share a name, archived and private teams included](a-teams-name-is-unique-as-upstream-has-it-archived-teams-included.md) — Accepted, 2026-12-11
- [Whether a private team is archived is read by the whole company, from its one archive, as its name and members are](whether-a-private-team-is-archived-is-read-by-the-whole-company.md) — Accepted, 2026-12-17
- [Named lists of people stay switched off until a project says what they are](named-lists-of-people-stay-off-until-a-project-defines-them.md) — Accepted, 2026-12-11

## Read state

- [You are told about the files you are a member of, the same in every app, and following is retired](membership-replaces-following.md) — Accepted, 2026-09-30; its part "following is retired" superseded, for teams and places, by the record on following below, 2026-10-30; and its part "writing or being mentioned in its conversation makes you a member", for topics and spaces, by the record on writing below
- [A Folder has no read state of its own: its chat is unread for you only when a message names you](a-folders-own-chat-is-unread-only-for-a-mention.md) — Accepted, 2026-10-01; superseded in part, for a team's members, by "A team's chat is followed like a space" below, 2026-11-02
- [A reply is read only when you open its thread, not when you read the conversation it sits in](a-reply-is-read-only-when-its-thread-is-opened.md) — Accepted, 2026-10-03
- [Anyone may add a person to a file, including someone who left it](anyone-may-add-a-person-to-a-file.md) — Accepted, 2026-10-06
- [A mention in a file's text adds the person, as the Add button does, and being added shows no unread until a document has its own read state](a-mention-in-a-files-text-adds-the-person-with-no-unread.md) — Accepted, 2026-10-20; superseded in part, for a topic's summary, by "A team holds three kinds of place" below, 2026-11-02
- [A mention in a file's text adds the person, as the Add button does, and being added shows one unread](a-mention-in-a-files-text-adds-the-person.md) — Superseded by the one above, 2026-10-20
- [A person mentioned in a file's text is told once and becomes a member, and a later save that still names them changes nothing](a-person-mentioned-in-a-files-text-is-told-once.md) — Superseded by the one above, 2026-10-20
- [A file's unread state is kept under "file:" and its id, so reading a file can never mark a Folder's chat read](a-files-unread-state-is-keyed-file-and-its-id.md) — Accepted, 2026-10-29
- [A team has members and followers, and you follow a topic or space at All, at Important, or not at all; a team's members and a place's followers at each level are visible, and the rest of what you follow is yours](a-team-has-members-and-followers-and-a-place-is-followed-at-a-level.md) — Accepted, 2026-10-30
- [Writing in a topic or space puts you in that conversation, never in the place; you follow a place only by your choice or by a team's default, which is worked out and never written; and All never makes you a member of the files a topic lists](writing-in-a-place-never-follows-it.md) — Accepted, 2026-10-30; its part "only by your choice or by a team's default" superseded, by a third way in (someone adds you), by the one below, 2026-11-02
- [A team holds three kinds of place, its chat, its spaces and the topics it leads; joining one is following it, and someone adding you puts you in it](a-team-holds-three-kinds-of-place-and-add-puts-you-in-one.md) — Accepted, 2026-11-02
- [Your level on a topic or space is a fact kept on the place, and only you can set it: the relay refuses anyone else's, and every app ignores one you did not sign](a-persons-level-on-a-place-is-theirs-alone.md) — Accepted, 2026-11-02
- [A topic or space lists everyone who chose a level, everyone added to it, and its team's members at their default; someone who follows it only through a team they follow shows once they choose](a-place-lists-who-chose-a-level-and-its-teams-members.md) — Accepted, 2026-11-02
- [A team's chat is followed like a space: its members follow it at Important, so a new conversation lights for them and a reply only for those in that conversation, unless they set the chat to All](a-teams-chat-is-followed-like-a-space.md) — Accepted, 2026-11-02
- [A team's default starts when it reached you: the later of your joining or following the team and the place coming into it, so nothing older is unread](a-teams-default-starts-when-it-reached-you.md) — Accepted, 2026-11-02
- [Every add, join or leave on a file names the person it is about, so any app finds a file's members with one small read](a-membership-change-names-the-person-it-is-about.md) — Accepted, 2026-11-10
- [A reaction names the person whose message it reacts to, so any app finds the reactions to your messages by asking for the ones that name you](a-reaction-names-whose-message-it-reacts-to.md) — Accepted, 2026-11-10
- [A reaction to your message is seen once, in the conversation it is in, so hovering an orange dot clears it in every topic, on the Desk and in every app](a-reaction-is-seen-once-in-its-conversation.md) — Accepted, 2026-11-10; superseded in part, for the key's name and opening the conversation, by the one below, 2026-11-13
- [Seeing a reaction to your message is remembered under "reactions:", and opening the conversation that shows it counts as seeing it, as resting on its orange row does](reactions-seen-is-kept-under-reactions-and-opening-it-sees-it.md) — Accepted, 2026-11-13
- [Following a topic at Important, what names you on a file it lists lights the topic: a mention or a reply in your conversation blue, a reaction to your message orange; the file's other conversations never do](at-important-what-names-you-on-a-listed-file-lights-the-topic.md) — Accepted, 2026-11-10; the files under a listed file, one level down, added the same day
- [Intelligence works for you in the background and never takes your attention: what it finds lands in its home, and it reaches you only the way a person's message does, by naming you](intelligence-works-in-the-background-and-reaches-you-only-by-naming-you.md) — Accepted, 2026-11-13
- [When an agent or a loop marks your message or block, you are told in Activity, as when a person names you](a-loop-that-marks-your-message-tells-you-in-activity.md) — Accepted, 2026-11-19; a Journal entry's named decider told once, as being named, by a-journal-entry-shows-who-decided-and-who-wrote-it-and-the-decider-is-told-once, 2026-11-16; a mark your own agent makes on your own block superseded in part by the one below, 2026-12-08
- [When your own agent marks a page because you asked it to, you are told nothing in Activity; anyone else whose page it marks is told](a-run-you-started-tells-you-nothing-in-activity.md) — Accepted, 2026-12-08; how they are told answered by the one below, 2026-12-10
- [When an agent marks a page someone else made, each mark names that person, so any app tells them with one read; naming them this way puts them on nothing, and Activity shows a run as one row](an-agents-mark-on-a-page-someone-else-made-names-them-and-places-them-on-nothing.md) — Accepted, 2026-12-10
- [When a highlight is deleted, the delete itself names the people it tells, so any app finds what was done to them with one read; naming them this way puts them on nothing](a-delete-names-the-people-it-tells-and-places-them-on-nothing.md) — Accepted, 2026-12-09
- [A delete or a mark that tells someone also carries the searchable word "told", so any app finds what was done to a person with one small read, apart from everything else that names them](a-change-that-tells-someone-carries-the-word-told.md) — Accepted, 2026-12-11
- [A Journal entry is new to everyone who can read it, from the first time they open that Journal, until they open the entry; it is a mark in the list, never an Activity row](a-journal-entry-is-new-to-its-teams-readers-from-their-first-look.md) — Accepted, 2026-11-29
- [Who a mention of a team tells is worked out by each reader's app from the team's member list, and never written in the message](who-a-team-mention-tells-is-worked-out-by-each-readers-app.md) — Accepted, 2026-12-23; what happens to a member after they are told is open

## Messages

- [An urgent mention is a tag beside the person's mention, and the text stays an ordinary mention](an-urgent-mention-is-a-tag-beside-the-mention.md) — Accepted, 2026-10-02
- [@, !@, [ and / are one shared kit for every app's composer, not built inside an app](composer-triggers-are-one-shared-kit.md) — Accepted, 2026-10-02
- [Edit and Delete are offered only on your own message, in every app](edit-and-delete-are-offered-only-on-your-own-message.md) — Accepted, 2026-10-06
- [Peek and Ship may each choose when to offer Edit and Delete, and converge once they share one library](each-app-chooses-its-own-edit-and-delete-rule.md) — Superseded by the one above, 2026-09-21
- [What you do shows at once; if the relay refuses it, it is taken back with a note and what you typed comes back to you](a-refused-action-is-undone-and-your-text-comes-back.md) — Accepted, 2026-10-07
- [A file's Activity lists only the places that mention it, never the conversations of the files under it](activity-lists-only-mentions-from-elsewhere.md) — Accepted, 2026-09-20
- [A chat message belongs to the protocol, like a comment, and no app owns it](a-chat-message-belongs-to-the-protocol.md) — Accepted, 2026-10-15
- [A conversation is one shared thing that looks and works the same in Peek, Ship and Leaf, and only its colours are each app's own](a-conversation-is-one-shared-thing-and-only-its-colours-are-the-apps.md) — Accepted, 2026-10-20; its open question on Resolve and the Highlights answered by the one below, and who makes the prototype (decided 2026-10-20) noted, 2026-10-28
- [A thread is resolved the same way in Peek, Ship and Leaf: anyone who may comment on the file resolves or reopens it, the newest counts, and a resolved thread collapses in place](anyone-who-may-comment-resolves-or-reopens-a-thread-and-the-newest-counts.md) — Accepted, 2026-10-28; its "collapses in place" superseded in part by the one below, 2026-11-09; what reads its Highlights answered by what-a-project-learns-decides-and-worries-about-are-insights-journal-entries-and-risks, 2026-11-13
- [A resolved thread stays where it was said in Peek, and moves to a closed "Resolved" section at the end of the comments in Ship and Leaf](a-resolved-thread-stays-in-place-in-a-chat-and-moves-to-a-resolved-section-beside-a-page.md) — Accepted, 2026-11-09
- [Every app writes comments and chat with one shared comment box and reacts with one shared reaction row, and the cards stay each app's own](every-app-writes-and-reacts-with-one-shared-box.md) — Accepted, 2026-10-16; its part "the cards stay each app's own" superseded by the one above, 2026-10-20
- [An archived file is read-only in every app: no new comment, reply or reaction, and no edit or delete, until it is unarchived](an-archived-file-is-read-only-in-every-app.md) — Accepted, 2026-10-20; its part "or when every Folder listing it is" superseded by the one below, 2026-10-23; Leaf's own Unarchive (no more "in Peek") noted, 2026-10-28
- [A file is archived with the closest archived file above it, at any depth, and its line names that file by its kind; whether a Folder's archive freezes the files it lists waits for Folders as labels](a-file-is-archived-with-the-closest-archived-file-above-it.md) — Accepted, 2026-10-23
- [A comment is the same object in every app; suggestions, review verdicts and an agent's assertions are objects of their own beside it](a-comment-is-the-same-object-in-every-app.md) — Accepted, 2026-10-16
- [Every file takes comments, whether or not its app offers them](every-file-takes-comments-whether-or-not-its-app-offers-them.md) — Accepted, 2026-12-27
- [An edit is the whole new message, its words and its files, so an edit with no files takes every file off](an-edit-is-the-whole-new-message.md) — Accepted, 2026-10-26
- [An edit says what the message links now, so a file lists a comment while its latest words link it](an-edit-says-what-the-message-links-now.md) — Accepted, 2026-10-27
- [Nobody deletes a whole DM; each person deletes only their own messages](nobody-deletes-a-whole-dm.md) — Accepted, 2026-10-27
- [Anyone who can read a message or a block can mark it or unmark it, other people's included, and anyone can confirm a Proposed item; an agent never confirms its own suggestion](anyone-who-can-read-a-message-or-block-marks-it-and-anyone-confirms-a-proposed-item.md) — Accepted, 2026-11-13; who confirms, "an agent never confirms its own suggestion" and who unmarks superseded in part by the one below, 2026-11-16; its marking narrowed to a team whose readers can all read the source by an-item-shows-its-source-as-marked-and-the-relay-refuses-one-its-readers-cannot-read, 2026-11-16; superseded in part, for a highlight made in Leaf or Peek, by a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself, 2026-12-08
- [Who may accept an Insight, Journal entry or Risk, or unmark one, is each app's, company's or team's own rule; the protocol carries only the item's status, which starts at Proposed, and who signed each change](who-accepts-an-item-is-each-companys-own-rule-and-the-protocol-carries-its-status.md) — Accepted, 2026-11-16; its "unmarking is never a delete" superseded in part, for a highlight, by the one below, 2026-11-19; superseded in part, for a highlight made in Leaf or Peek, by a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself, 2026-12-08
- [Anyone who can read a highlight can delete it; it leaves no trace in the thread or the lists, and the person who marked it and the message's author are told in Activity, where they can still open it](anyone-can-delete-a-highlight-and-only-activity-keeps-a-trace.md) — Accepted, 2026-11-19; its "author of the marked message", for a page's text, superseded in part by a-delete-names-the-people-it-tells-and-places-them-on-nothing, 2026-12-09
- [A model's suggested mark never holds back sending: it shows before you send when it is ready in time, otherwise on the sent message, and on a document block when you pause or move on](a-suggested-mark-never-blocks-sending-and-shows-when-it-is-ready.md) — Accepted, 2026-11-19
- [A DM you hid comes back to your list when the other person writes](a-hidden-dm-comes-back-when-the-other-person-writes.md) — Accepted, 2026-12-11

## Links & widgets

- [A dynamic view is HTML that names widgets from the apps' listings and runs no script of its own; the app showing it draws the widgets, reads only queries a listing declares, and each app has its own Desk of views](a-view-is-markup-whose-live-parts-the-app-draws.md) — Accepted, 2026-12-15
- [A file's address is the same in every app with only the host changed, every app answers it, and a pasted one is that file on any Estiva app's host](a-files-path-is-the-same-on-every-apps-host.md) — Accepted, 2026-10-20; its "a click opens the address as written" superseded by the one below, 2026-11-03
- [A file's id is a random (version 4) lowercase uuid, the same rule as a team's id](a-files-id-is-a-random-uuid-the-same-rule-as-a-teams-id.md) — Accepted, 2026-11-24
- [Every server that speaks the protocol refuses a file whose id is not a random uuid, not only ours](every-server-refuses-a-file-whose-id-is-not-a-random-uuid.md) — Accepted, 2026-11-24
- [An old link shape is rewritten where it is stored and then no app reads it, and the Specification does not ask an app to keep reading links it once published](an-old-link-shape-is-rewritten-where-it-is-stored-and-then-no-app-reads-it.md) — Accepted, 2026-11-24
- [A file's id is always a lowercase uuid, so every file has one short link that opens it in every app; an id a person knows it by is a field](a-files-id-is-a-lowercase-uuid.md) — Accepted, 2026-11-20
- [A link opens in the app you are in when that app has a page made for that kind of file and can show what the link points at; otherwise it opens as written](a-link-opens-in-the-app-you-are-in-when-it-has-a-page-made-for-that-kind.md) — Accepted, 2026-11-03
- [A link to a file is stored as the URL a person wrote, in descriptions and in messages](a-link-is-stored-as-the-url-a-person-wrote.md) — Accepted, 2026-10-14; its part "a pick from the `[` menu or Cmd+K still inserts the `nostr:` reference" superseded by "A file is named by its id in a new pair of tags", 2026-10-29
- [A link pasted into a message is sent as Estiva's internal reference, not the link](a-pasted-link-in-a-message-is-sent-as-the-reference.md) — Superseded by the one above, 2026-10-13
- [Where a link sits decides how it draws, and one file's card is added under a message: a link on words counts as naming its file](a-link-on-words-counts-toward-the-card.md) — Accepted, 2026-10-17; its "a line that is only a reference draws its row" superseded in part, for the file a comment is on, by the one below, 2026-11-09
- [A comment draws nothing for a line that only links the file it is on, in every app](a-comment-draws-no-line-for-the-file-it-is-on.md) — Accepted, 2026-11-09
- [Where a link sits decides how it draws, and one file's card is added under a message: a part counts, a person or a Folder alone on its line stays a chip](where-a-link-sits-and-which-file-gets-the-card.md) — Superseded by the one above, 2026-10-16
- [Where a link sits decides how it draws: a chip in a sentence, a row alone on its line, and one file's card under the message by default](where-a-link-sits-decides-how-it-draws.md) — Superseded by the one above, 2026-10-15
- [Every link draws as a chip, and its author chooses a card with an `embed` tag they can change after sending](the-author-chooses-a-links-card.md) — Superseded by the one above, 2026-10-15
- [A file's summary is its own short field beside the title, not part of its description](a-files-summary-is-its-own-field.md) — Accepted, 2026-10-15
- [A shared part of a page is a selected run of whole blocks, and it stays live as the page changes](a-shared-part-of-a-page-is-a-selected-run-of-blocks.md) — Accepted, 2026-10-09
- [While editing a document, a link alone on its line opens a menu with Open and Show as Row or Card; a chip in a sentence offers Open only](a-lone-links-chip-menu-offers-row-or-card.md) — Accepted, 2026-10-19
- [While editing a description, clicking a chip opens a menu, Open and its card, and a fresh link opens it by itself](clicking-a-chip-while-editing-opens-a-menu.md) — Superseded by the one above, 2026-10-14
- [Another app's file is labelled by its type ("Topic", "Issue"), and the app's name only says where it opens](a-file-is-labelled-by-its-type-not-its-app.md) — Accepted, 2026-10-02
- [A team's chat is named in text by its own link, and the team's address always means the team](a-teams-chat-is-named-by-its-own-link.md) — Accepted, 2026-12-23

## Files

What a file is on the wire, for any app and any company: its type, its
properties and its history.

- [A field name with a colon is Osnova's, and an app names its own field with a dot, its company's name first](a-field-name-with-a-colon-is-osnovas-and-an-app-names-its-own-with-a-dot.md)
- [A file's type is a shared meaning with its own number, which any app extends with its own properties; what no other app shares yet is a record; and the relay keeps each file's current state, so its changes become its history](a-files-type-is-a-shared-meaning-any-app-extends.md) — Accepted, 2026-10-26; its statuses as fixed options superseded by each-company-defines-its-own-statuses, 2026-10-30
- [Estiva curates the shared types in public, in a directory of types any builder starts from, and the optional App Store's review helps builders agree but forces no one](estiva-curates-shared-types-in-a-public-directory.md) — Accepted, 2026-10-26
- [A type of file and its properties are defined by an app's listing or by a person's database, in one schema shape; app types come first, and people's databases come with the Notion-like app](an-apps-listing-or-a-persons-database-defines-a-type.md) — Accepted, 2026-10-26; extended to a third place, a company's own file, by a-companys-statuses-are-its-own-layer-of-a-types-properties, 2026-10-30
- [A file no app opens is still listed, opens on a plain page with its title and type, and still takes comments](a-file-no-app-opens-is-shown-plainly-and-still-takes-comments.md) — Accepted, 2026-12-23
- [An app names the types of file it opens and draws in its own listing, a named type as well as a kind, so an outside company's app declares its own types the same way](an-app-names-the-types-it-opens-in-its-own-listing.md) — Accepted, 2026-11-16; superseded in part, for highlights, by every-app-shows-a-highlight-as-it-shows-a-conversation, 2026-11-30, and for Artifacts by an-artifact-is-shared-like-a-signal-and-the-document-app-draws-the-whole-page, 2026-12-16
- [An Artifact is a shared type like a signal: no app claims it, each app shows it where it is used, and the document app draws the whole page](an-artifact-is-shared-like-a-signal-and-the-document-app-draws-the-whole-page.md) — Accepted, 2026-12-16
- [A file keeps every change and every text save for good, and has a History panel that shows them](a-file-keeps-every-change-for-good.md) — Accepted, 2026-10-26
- [A file's history lists only the changes that changed it, and only for a file whose record the reader holds](a-files-history-lists-only-the-changes-that-changed-it.md) — Accepted, 2026-11-21
- [A file is named by its id in a new pair of tags, a capital one for "about it" and a small one for "mentions it", and a chip picked from a menu is saved as the file's link](a-file-is-named-by-its-id-in-a-capital-and-small-tag.md) — Accepted, 2026-10-29; its part "who is on the file … targeted by `o`" superseded by a-change-is-about-its-file-as-a-comment-is, 2026-10-30
- [Each company defines its own statuses for a shared type, starting from the defaults its tracker provides; the shared part is what each status means](each-company-defines-its-own-statuses.md) — Accepted, 2026-10-30; its three open rules answered by the one below; its one set of four stages for every type changed, for Insights, Journal entries and Risks, by what-a-project-learns-decides-and-worries-about-are-insights-journal-entries-and-risks, 2026-11-13
- [A company's statuses are its own layer of a type's properties, kept in a file the workspace's admins edit, and every status change also carries its stage](a-companys-statuses-are-its-own-layer-of-a-types-properties.md) — Accepted, 2026-10-30
- [A file's own state is an upstream Buzz artifact the relay keeps in order; everything else names the file by one reference](every-file-is-an-artifact-the-relay-keeps-in-order.md) — Accepted, 2026-10-29; its part "in one single-letter tag that every … card and chip uses" superseded by the one above, 2026-10-29; its part "a file's own state is a NIP-AR artifact, whole in each save" superseded by the one below, 2026-10-30; its "the protocol's name is final before the first file is written" superseded in part by a-shared-types-name-can-change-and-the-type-directory-keeps-its-former-name, 2026-12-10
- [A file is its fields, and the relay keeps each field's changes in order; the text is one field, saved whole](a-file-is-its-fields-each-kept-in-order-by-the-relay.md) — Accepted, 2026-10-30; its "close to two-way" superseded in part by every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file, 2026-11-20
- [What the relay knows about a type changes how files are found and ranked, never whether a save is accepted](a-types-declaration-changes-how-files-are-found-never-what-is-accepted.md) — Accepted, 2026-10-30; its refusal of text with no label superseded by search-finds-a-file-by-the-words-of-its-current-fields, 2026-11-02
- [Today's four types are Osnova's base and keep their own records; every new type starts with one named record, and joining the base moves no file](osnovas-base-types-keep-their-records-and-every-new-type-starts-named.md) — Accepted, 2026-10-30
- [One change may set several fields of a file, and the relay takes it whole or refuses it whole](one-change-may-set-several-fields-taken-whole-or-refused-whole.md) — Accepted, 2026-10-30
- [A new file's text is its first change, never in its first record, and the relay refuses a first record that carries text](a-new-files-text-is-its-first-change.md) — Accepted, 2026-11-18
- [Opening a file reads its first record, each field's current change and its current text, never its older changes, so opening costs one text however long its history](opening-a-file-reads-its-current-text-not-its-history.md) — Accepted, 2026-11-02
- [A relay advertises its list of files' newest changes on its own key, and an app uses it as soon as it is there, before the relay keeps files in order](a-relay-advertises-the-list-read-apart-from-the-switch.md) — Accepted, 2026-11-02; its fallback and its "two-way" consequence superseded in part by the one below, 2026-11-20
- [Every server keeps every type of file in order, with no second way left; a delete only marks the file and can always be undone; and the old way goes once Miky and Katerina have looked](every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file.md) — Accepted, 2026-11-20; its wait for Katerina's look superseded in part by the one below, 2026-11-24
- [The old way of reading and writing files goes once Miky has looked, without waiting for Katerina's look](the-old-way-goes-once-miky-has-looked.md) — Accepted, 2026-11-24
- [A relay may answer when each part of a file last changed, as its own statement under the same read rules, without sending the signed changes](a-relay-may-answer-when-a-file-changed-without-the-change.md) — Accepted, 2026-11-16
- [Two people's changes to one text merge block by block, and anything that would lose someone's words asks instead](merging-two-changes-to-one-text-never-loses-words.md) — Accepted, 2026-11-02
- [A change names the file it changes the way a comment names the file it is on, and every other file it points at the way a mention does](a-change-is-about-its-file-as-a-comment-is.md) — Accepted, 2026-10-30
- [A change says the type of the file it changes, as a comment does, so an app can ask for a person's changes to one type of file](a-change-says-the-type-of-its-file.md) — Accepted, 2026-11-20; its "a reader ignores" line superseded in part by the one below
- [The relay refuses a change that says the wrong type for its file, and a change to a team itself says no type](the-relay-refuses-a-change-that-says-the-wrong-type.md) — Accepted, 2026-11-20
- [A topic keeps its own list of files, one entry per file by its id; a file stays in its Folder's tree and can be in many topics](a-topic-keeps-its-own-list-of-files.md) — Accepted, 2026-10-30
- [Each file on a topic keeps its own place and look, as notes of their own beside its list entry, so two people arranging at once both keep their change](each-file-on-a-topic-keeps-its-own-place-and-look.md) — Accepted, 2026-11-06
- [A file can say that only the workspace's owners and admins write it, and the relay keeps to that, for any type](a-file-can-say-only-admins-write-it-and-the-relay-keeps-to-it.md) — Accepted, 2026-10-30

**Signals have two sides** (Miky, 2026-12-15). The **supply side** is where a
signal is made and reviewed: a person or an AI marks a passage of a document,
an Artifact or a message, and people steer it there. The **demand side** is
each app that uses a signal, in one place or many: whether and how it takes one
up is that app's own decision. The records below, from "What a project learns"
on, read in that light; where an older one says a made signal is Proposed, the
2026-12-08 and 2026-12-15 records replace it.

- [What a project learns, decides and worries about is kept as Insights, Journal entries and Risks, each its own file of a type Estiva shares, and marking a message or a block makes one](what-a-project-learns-decides-and-worries-about-are-insights-journal-entries-and-risks.md) — Accepted, 2026-11-13; its open lines on a person's own mark and on a private conversation superseded in part by who-accepts-an-item-is-each-companys-own-rule-and-the-protocol-carries-its-status and by the readers record below, 2026-11-16; its statuses and fields confirmed for every app, and the stage each status carries, "each type its own stages" and its "one or more" sources superseded in part, by every-app-relies-on-an-items-stage-and-core-fields-and-each-company-adds-its-own-on-top, 2026-11-16; its three shared types and each type's kind superseded in part by a-highlight-is-one-type-and-its-word-is-a-field, 2026-11-28; superseded in part, for a highlight made in Leaf or Peek, by a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself, 2026-12-08
- [A Journal entry shows who decided it and who wrote it, and the person named as the decider is told once, as a mention tells them, so they can correct it](a-journal-entry-shows-who-decided-and-who-wrote-it-and-the-decider-is-told-once.md) — Accepted, 2026-11-16; its "told once" and its intelligence line superseded in part by a-journal-entrys-decider-becomes-a-member-of-it-as-an-assignee-does, 2026-11-16
- [An Insight, Journal entry or Risk lives on the most specific place it fits, a task, else a project, else an Initiative, and each level shows everything below it](an-insight-journal-entry-or-risk-lives-on-the-most-specific-place-it-fits.md) — Accepted, 2026-11-13; its "an item is read by its home's readers" superseded in part by the one below, 2026-11-16; its "one home, a task, else a project, else the Initiative", and its open line on an item that fits nothing, superseded in part by an-item-is-filed-in-a-team-and-is-about-an-issue-a-project-or-an-initiative, 2026-11-16; its levels and roll-up made Ship's own case by an-item-can-be-about-any-file-of-any-app-and-every-app-that-opens-that-file-shows-it, 2026-11-16
- [An Insight, Journal entry or Risk keeps the readers it was made with, as every file does: moving its home changes only where it is listed, and an item from a source other people read is not decided yet](an-items-readers-are-fixed-when-it-is-made-and-a-move-changes-only-where-it-is-listed.md) — Accepted, 2026-11-16; its "home" read as the team an item is filed in by the one below, 2026-11-16; its line left not decided (whether an item copies its source's words, and a source with other readers) superseded in part by an-item-shows-its-source-as-marked-and-the-relay-refuses-one-its-readers-cannot-read, 2026-11-16
- [An Insight, Journal entry or Risk is filed in one team, whose people read it, and is about an issue, a project or an Initiative when it can be, or else is just the team's](an-item-is-filed-in-a-team-and-is-about-an-issue-a-project-or-an-initiative.md) — Accepted, 2026-11-16; its "about an issue, else a project, else an Initiative" superseded in part by an-item-can-be-about-any-file-of-any-app-and-every-app-that-opens-that-file-shows-it, 2026-11-16; superseded in part, for a highlight made in Leaf or Peek, by a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself, 2026-12-08
- [An Insight, Journal entry or Risk shows its source as it read when it was marked, and never keeps a copy of it; the relay refuses an item whose source some of its readers cannot read](an-item-shows-its-source-as-marked-and-the-relay-refuses-one-its-readers-cannot-read.md) — Accepted, 2026-11-16; its "the item shows that it was deleted" line superseded in part by the one below, 2026-11-27; its "keeps none of its words" superseded in part by a-highlight-points-into-a-document-as-a-comment-does-and-keeps-the-words-it-quotes, 2026-12-08
- [A highlight holds its sources inside it, as a list that only grows: adding a passage writes the list again, longer, and the relay refuses one that drops or changes a source](a-highlight-holds-its-sources-as-a-list-that-only-grows.md) — Accepted, 2026-12-09
- [When the last source of an Insight, Journal entry or Risk is deleted, the item goes with it unless a person accepted it; an accepted item stays and says it has no source left](an-item-goes-with-its-last-source-unless-a-person-accepted-it.md) — Accepted, 2026-11-27; its "keeps none of the source's words" and what counts as a passage being gone superseded in part by the one below, 2026-12-08; superseded in part, for a highlight made in Leaf or Peek, by a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself, 2026-12-08
- [A highlight made from a document points at a run of blocks and the words quoted in it, as a comment does; where it came from is fixed when it is made, it keeps the words it quotes, and one nobody accepted goes when its passage is cut](a-highlight-points-into-a-document-as-a-comment-does-and-keeps-the-words-it-quotes.md) — Accepted, 2026-12-08; superseded in part, for a highlight made in Leaf or Peek, by a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself, 2026-12-08; its "a highlight converted into an issue is no longer drawn" superseded in part by that record's "What each side does next", 2026-12-08; its one source per highlight superseded in part by a-highlight-can-have-several-sources-all-in-one-file, 2026-12-09
- [The person named as a Journal entry's decider becomes a member of the entry, as an assignee becomes a member of an issue, and hears its conversation as any member does](a-journal-entrys-decider-becomes-a-member-of-it-as-an-assignee-does.md) — Accepted, 2026-11-16
- [An Insight, Journal entry or Risk can be about any file of any app, each app says how its own files roll up, and every app that opens that file shows its items](an-item-can-be-about-any-file-of-any-app-and-every-app-that-opens-that-file-shows-it.md) — Accepted, 2026-11-16; superseded in part, for a highlight made in Leaf or Peek, by a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself, 2026-12-08
- [Every app reads an Insight's category, a Risk's severity, a Blocker, who decides a Question with its options, and who a Blocker waits on; each company names the categories and the severity scale](every-app-reads-an-items-category-severity-blocker-decider-and-wait-and-each-company-names-their-values.md) — Accepted, 2026-11-17
- [Every app relies on an Insight's, Journal entry's or Risk's shared stage and its core fields, and each company adds its own statuses and fields on top](every-app-relies-on-an-items-stage-and-core-fields-and-each-company-adds-its-own-on-top.md) — Accepted, 2026-11-16; superseded in part, for a highlight made in Leaf or Peek, by a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself, 2026-12-08
- [An Insight, Journal entry or Risk shows where it was used, and a Proposed one nobody uses or adds to fades and is archived](an-item-shows-where-it-was-used-and-a-proposed-one-nobody-uses-fades.md) — Accepted, 2026-11-19; superseded in part, for a highlight made in Leaf or Peek, by a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself, 2026-12-08; its fading and where it was used, for a highlight made in Leaf, superseded in part by that record's "What each side does next", 2026-12-08
- [What an agent reads as memory is a brief written from the Insights, Journal entries and Risks; the items stay the sources a person opens and corrects](memory-is-a-brief-written-from-the-items-and-the-items-are-its-sources.md) — Accepted, 2026-11-19
- [A mark can be a Highlight, not sorted into a word yet, and a To-do is a fourth, light type anyone marks; both are a trial judged on the prototype](a-highlight-is-a-mark-not-sorted-yet-and-a-to-do-is-a-light-task.md) — Accepted, 2026-11-19 (accepted 2026-12-14: the unsorted mark, read as "Signal"); its To-do, "a fourth type", superseded in part by a-to-do-is-a-word-of-a-highlight-and-becomes-an-issue-by-converting, 2026-12-01
- [A To-do is a word of a highlight: what a project parks for later is a To-do, and one worth building becomes an issue by converting](a-to-do-is-a-word-of-a-highlight-and-becomes-an-issue-by-converting.md) — Accepted, 2026-12-01; its open line on a To-do's statuses, and when our skills switch to To-dos, superseded in part by the one below, 2026-12-03; superseded in part, for a highlight made in Leaf or Peek, by a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself, 2026-12-08; how a To-do made in Leaf becomes an issue answered by that record's "What each side does next", 2026-12-08
- [A To-do stays a simple To-do, kept or turned down on the statuses a highlight already has, and "Later" is Ship's name for keeping it](a-to-do-stays-a-simple-to-do-kept-or-turned-down-on-a-highlights-statuses-and-later-is-ships-name.md) — Accepted, 2026-12-03; its "where Claude would put a To-do is a sentence in its note" superseded in part by the one below, 2026-12-04; superseded in part, for a highlight made in Leaf or Peek, by a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself, 2026-12-08; a To-do made in Leaf made an issue, and its fading, superseded in part by that record's "What each side does next", 2026-12-08; its "only a person answers a To-do" superseded in part by claude-answers-a-to-do-on-the-word-of-the-person-it-works-for, 2026-12-27
- [Where Claude would put a To-do is a suggestion any app can show, and a person accepts it with one press](where-claude-would-put-a-to-do-is-a-suggestion-any-app-shows-and-a-person-accepts.md) — Accepted, 2026-12-04; superseded in part, for a highlight made in Leaf or Peek, by a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself, 2026-12-08; who suggests where a highlight made in Leaf is used superseded in part by that record's "What each side does next", 2026-12-08; "a person still gives every answer" superseded in part by claude-answers-a-to-do-on-the-word-of-the-person-it-works-for, 2026-12-27
- [A suggestion is a signed statement beside the item, an accept is one change that names it, a no is signed and kept, and anyone who can change the item may suggest](a-suggestion-is-a-signed-statement-beside-the-item-and-an-accept-is-one-change-that-names-it.md) — Accepted, 2026-12-04; who may suggest widened, on a private team's front, to anyone who may comment there, by on-a-private-teams-front-anyone-adds-and-only-its-members-change, 2026-12-08; superseded in part, for a highlight made in Leaf or Peek, by a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself, 2026-12-08; who suggests where a highlight made in Leaf is used superseded in part by that record's "What each side does next", 2026-12-08
- [Claude keeps, turns down or finishes a To-do when the person it works for says so, and the answer counts as that person's](claude-answers-a-to-do-on-the-word-of-the-person-it-works-for.md) — Accepted, 2026-12-27
- [A milestone is a property of its project, and an issue names the one it is in; it is not a file](a-milestone-is-a-property-of-its-project-and-an-issue-names-the-one-it-is-in.md) — Accepted, 2026-12-07
- [A file converts into another type in place, keeps every form it has had, and can be turned back; the relay checks only what holds for every type](a-file-converts-in-place-keeps-every-form-it-has-had-and-can-be-turned-back.md) — Accepted, 2026-12-01; which converts are allowed between all types is not decided
- [A highlight is one shared type, and whether it is a Decision, an Update, an Insight, a Concern, a Question or a Blocker is its word, a field that can change](a-highlight-is-one-type-and-its-word-is-a-field.md) — Accepted, 2026-11-28
- [What every app called a highlight is now called a signal, in every word a person reads; the type's name on the wire is decided on its own](what-every-app-called-a-highlight-is-called-a-signal.md) — Accepted, 2026-12-10; the wire name it left open answered by the one below, 2026-12-10
- [A shared type's name can change: new files carry the new name, files already stored are left as they are, and the type directory keeps the former name in one place](a-shared-types-name-can-change-and-the-type-directory-keeps-its-former-name.md) — Accepted, 2026-12-10
- [A highlight is made by one app and used by others: where it is made, people steer it by editing, commenting or deleting, and each app that uses it answers only for itself](a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md) — Accepted, 2026-12-08; amended with "What each side does next" (Ship suggests, Claude's highlights fade, a To-do from Leaf becomes a new issue, where a highlight was added, who keeps it true), 2026-12-08
- [An app that uses a signal lists it on its own file, as a topic lists files; the add counts for that file's readers only, and an undone no is deleted](an-app-that-uses-a-signal-lists-it-on-its-own-file-and-the-add-counts-for-that-files-readers.md) — Accepted, 2026-12-10
- [A signal and each of its uses keep their own conversations, and each shows one line pointing to the other's](a-signal-and-its-uses-keep-their-own-conversations-and-each-points-to-the-other.md) — Accepted, 2026-12-14
- [A signal and its use keep a small core that every app shares, and each app adds its own properties to its uses, as any app extends a shared type](a-signal-and-its-use-keep-a-small-core-and-each-app-adds-its-own-properties.md) — Accepted, 2026-12-14
- [Where a signal is taken up, its use is an object of its own that points at the signal: the signal keeps the claim, and each use keeps what it means in that one place](a-signals-use-is-its-own-object-that-points-at-the-signal.md) — Accepted, 2026-12-14; what a use holds narrowed by the record above
- [A file made from a signal lists that signal, as the project that added it does; and the app keeps its own answer about a signal beside its add, in the type's own statuses](a-file-made-from-a-signal-lists-it-and-the-using-file-keeps-its-answer-beside-its-add.md) — Accepted, 2026-12-10
- [A highlight can have several sources, all in one file: passages of one page and its comments, or messages of one topic; it is drawn at each, and a person or Claude adds them](a-highlight-can-have-several-sources-all-in-one-file.md) — Accepted, 2026-12-09
- [Every app shows a highlight itself, as it shows a conversation: no app claims the type, and an app made for highlights says so as Peek says it is made for conversations](every-app-shows-a-highlight-as-it-shows-a-conversation.md) — Accepted, 2026-11-30
- [A decision marked Superseded names the one that replaced it, in the same change, so the old one says "Replaced by" and the new one "Replaces"](a-replaced-decision-names-the-one-that-replaced-it.md) — Accepted, 2026-11-30
- [An app changes the shape of its data by publishing a new version with steps from the one before, which every app applies when reading, and an app update changes stored files only where no step can](an-app-changes-its-data-by-numbered-steps-every-reader-applies.md) — Proposed, 2026-12-22

## Documents

- [A document is its own type of file, which any app may own; Leaf owns it first](a-document-is-its-own-type-of-file.md) — Accepted, 2026-10-14
- [A file's text is stored as a readable snapshot, and the last save wins; live co-editing comes later, on top](a-files-text-is-a-readable-snapshot.md) — Accepted, 2026-10-13; its part "written as a change to the file's `description` field" superseded by "A file's type is a shared meaning", 2026-10-26
- [A comment on a selection remembers the words where it starts and where it ends, and a comment on whole blocks remembers no words](a-comment-remembers-where-its-selection-starts-and-ends.md) — Accepted, 2026-10-15
- [A comment points at a run of blocks, narrowed by the words quoted at its ends](a-comment-points-at-blocks-and-the-words-quoted.md) — Accepted, 2026-10-13
- [A reply to a comment on part of a page remembers that part too, so its thread keeps its place when the comment is deleted](a-reply-on-a-page-keeps-its-threads-place.md) — Accepted, 2026-10-19
- [Any app may change a file from its card through an action the file's own app shares; Leaf also writes the title, summary and text of any file whose app shares each; the owner keeps a field to itself by not sharing it](a-card-changes-what-a-files-app-shares.md) — Accepted, 2026-10-21
- [Leaf writes the title, summary and text of any file whose own app shares each, as Peek shows every file's conversation; the file's own app keeps its other fields, its name and where it opens, and a topic has no text](a-document-app-writes-what-a-files-app-shares.md) — Superseded by the one above, 2026-10-21
- [Leaf edits the text of any file whose own app shares it, as Peek shows every file's conversation; the file's own app keeps its name, its fields and where it opens](a-files-text-is-shared-by-every-app.md) — Superseded by the one above, 2026-10-19
- [Every app edits and reads a document with one shared editor, and its links draw with the kit's chip, row and card](every-app-edits-a-document-with-one-shared-editor.md) — Accepted, 2026-10-19
- [A page an AI makes in HTML is its own type of document: saving keeps only safe HTML and gives its blocks ids, so people edit its text, comment and mark signals as on a Leaf page, and an AI's signal hints become signals](an-ai-made-page-is-a-document-with-blocks-a-person-can-mark.md) — Accepted, 2026-12-15; its "Proposed signal", its cap on hints and its open name and convert superseded in part by the one below, 2026-12-15
- [An AI-made page is called an Artifact; every passage its maker marks becomes a signal on the page, with no limit, reviewed where it is made; and Leaf can turn an Artifact into a document and back](an-ai-made-page-is-an-artifact-and-every-signal-its-maker-marks-is-made-on-the-page.md) — Accepted, 2026-12-15

## Apps & agents

- [An app speaks for a file type only once the workspace has added it, and with no app added, nobody does](an-app-counts-only-once-the-workspace-adds-it.md) — Accepted, 2026-10-03; superseded in part, for a list the relay does not give, by a-file-no-app-opens-is-shown-plainly-and-still-takes-comments, 2026-12-23
- [An app's own key may only publish the app's description, the same for every app, ours included](an-apps-own-key-may-only-publish-its-description.md) — Accepted, 2026-12-22
- [A file's id is unique across every file type and author, deleted files included](a-files-id-is-unique-across-every-kind.md) — Accepted, 2026-10-03
- [Claude learns each app from the app's own manifest, and what it must know about the app goes in a guide there](claude-learns-each-app-from-its-manifest.md) — Accepted, 2026-10-13; extended with an app's skills by the one below, 2026-11-30
- [An app teaches any agent how its work is done with skills it declares beside its actions; its manifest lists each skill's name and when to use it, and each skill's text is its own public piece the app signs, read only when used](an-app-teaches-agents-its-skills-beside-its-actions.md) — Accepted, 2026-11-30
- [Which kinds an agent may sign is an admin's explicit grant per app, never derived from the apps](an-agent-signs-for-an-app-only-by-an-admin-grant.md) — Accepted, 2026-10-13
- [An app may offer another app's "New …", and the app that owns that kind makes the file](another-apps-new-file-is-made-by-that-app.md) — Accepted, 2026-10-16; its part "the app that owns that kind makes the file" superseded by "A file's type is a shared meaning", 2026-10-26
- [An app that owns a "New …" declares a create link in its manifest, and a launcher opens it](an-app-declares-a-create-link-for-its-new-action.md) — Accepted, 2026-10-19; its "Peek stops making Ship projects itself" and "No app's signing limits widen" superseded by the one below, 2026-11-24
- [An app makes another app's kind of file in place, by following the action that app's manifest declares, so the person never leaves what they are doing](an-app-makes-another-apps-file-in-place-from-its-declared-action.md) — Accepted, 2026-11-24
- [An agent says it is an agent in its own profile (NIP-24 `bot`), and Estiva ID publishes it](an-agent-says-it-is-a-bot-in-its-profile.md) — Accepted, 2026-09-24
- [An agent's profile says, signed by its owner, whose agent it is, and a message by your own agent counts as your own](an-agents-profile-says-whose-it-is.md) — Accepted, 2026-11-09; "counts as your own" superseded in part by the one below for a message that names you or is in your direct messages with the agent, 2026-12-01
- [Your own agent still reaches you when it names you or writes in your direct messages with it; only what it writes without naming you counts as your own](your-own-agent-still-reaches-you-when-it-names-you-or-in-your-dm.md) — Accepted, 2026-12-01
- [An issue is assigned to a person and handed to their agent: the person stays the one answerable, and the agent is shown under them](an-issue-is-assigned-to-a-person-and-handed-to-their-agent.md) — Accepted, 2026-12-07
- [A person's own agent is with them wherever they are and is never a member beside them: it may do there what they may, signs as itself, and is drawn as them with an agent mark](a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them.md) — Accepted, 2026-12-07
- [Naming a person's agent in a file's text adds its person, never the agent, and the relay refuses an Add that names a person's agent](naming-a-persons-agent-places-its-person.md) — Accepted, 2026-12-09
- [The relay knows whose agent a key is from the same signed line on its profile that every app reads](the-relay-knows-whose-agent-a-key-is-from-its-profile.md) — Superseded by the-relay-reads-whose-agent-a-key-is-from-its-current-profile.md
- [The relay reads whose agent a key is from the agent's current profile, the one answer every app reads](the-relay-reads-whose-agent-a-key-is-from-its-current-profile.md) — Accepted, 2026-12-10
- [A person's own agent is in the company because its person is: it has no entry on the company's list, holds no workspace role, and leaves with its person](a-persons-agent-is-in-the-company-through-its-person-and-holds-no-workspace-role.md) — Accepted, 2026-12-08
- [A sign-in an agent holds as its person is a developer's test tool: it does everything the person can, only developers' bots get it, and the protocol does not offer it](a-sign-in-held-by-an-agent-as-its-person-is-a-developers-test-tool.md) — Accepted, 2026-12-08
- [Removing an agent from a Folder keeps it out, even while the person it works for is in](removing-an-agent-from-a-folder-keeps-it-out.md) — Superseded by the one above, 2026-12-07
- [The person an agent works for can end that at once, and the relay cuts the agent off](an-agents-owner-ends-its-access-at-once.md) — Accepted, 2026-10-27; its part "keeps any Folder it was added to directly" superseded by a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them, 2026-12-07
- [Nothing an agent or a loop does to memory is hidden: each mark says why, each change says who, what and why, and a person can undo it](nothing-an-agent-does-to-memory-is-hidden.md) — Accepted, 2026-11-19; where the why goes answered by the one below, 2026-11-29; its "every item says where it was used", for a highlight made in Leaf, superseded in part by a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself, 2026-12-08
- [A change an agent or a loop makes says why in its note, and every app shows that note beside the change](an-agents-change-says-why-in-its-note.md) — Accepted, 2026-11-29
- [The person an agent works for is a member of every file their agent writes, so a comment on it reaches them](an-agents-owner-is-a-member-of-the-files-their-agent-writes.md) — Accepted, 2026-11-29
- [What a person's agent does on any file counts for its person, and a name of the agent is a name of the person](an-agents-acts-count-for-its-person-on-every-file.md) — Accepted, 2026-12-11
- [A loop may change an Accepted item, merging or updating it; the item says who, what and why, whoever added it is told in Activity, and they can undo it](a-loop-may-change-an-accepted-item-and-whoever-added-it-can-undo-it.md) — Accepted, 2026-11-19
- [Memory has two layers: a place's shared memory, which its loops read and the relay holds to that place's readers, and your personal memory, which only your own agent reads; what your agent writes from it is yours to answer for](a-loop-reads-only-shared-memory-and-your-own-agent-writes-as-you.md) — Accepted, 2026-11-27
- [A company picks the AI models its apps and agents use once, from any provider, and a team cannot narrow that choice](a-company-picks-its-ai-models-once-from-any-provider.md) — Accepted, 2026-11-19
- [An app defines the files it needs, and the workspace's owner or admin decides which apps are installed, so every Estiva app may start a file of a named type](an-app-defines-the-files-it-needs-and-the-owner-installs-it.md) — Accepted, 2026-11-02

## Devices & sessions

- [An app keeps its own page on the device, so it opens at once, and the first open after a deploy may show the version before it](an-app-keeps-its-own-page-on-the-device-so-it-opens-at-once.md) — Accepted, 2026-12-27
- [The copy on the device is the person's, shared by Peek, Ship and Leaf, so what one app fetched the others already have](the-copy-on-the-device-is-the-persons-shared-by-every-estiva-app.md) — Accepted, 2026-11-04; when Ship adopts it, and what a sign-out wipes until then, amended by the next one, 2026-11-30; when Leaf adopts it amended by "Until the shared copy exists, Leaf keeps its own copy…" below, 2026-12-21
- [Until the shared copy exists, Ship keeps its own copy on the device; it lasts as long as the Ship sign-in and catches up in the order Peek's does](until-the-shared-copy-ship-keeps-its-own-for-as-long-as-its-sign-in.md) — Superseded by the one below, 2026-12-03
- [Until the shared copy exists, Ship keeps its own copy on the device and shows a reopened screen as it was last seen while the device holds a sign-in it can use or renew](ship-shows-a-reopened-screen-as-it-was-last-seen-while-the-sign-in-can-still-be-used.md) — Accepted, 2026-12-03; what a sign-out clears amended by "Signing out clears what every app keeps in that browser…" below, 2026-12-23
- [Until the shared copy exists, Leaf keeps its own copy on the device by Ship's rules, and a document shown from it can be typed in at once](leaf-keeps-its-own-copy-as-ship-does-and-a-document-shown-from-it-can-be-typed-in-at-once.md) — Accepted, 2026-12-21; what a sign-out clears amended by "Signing out clears what every app keeps in that browser…" below, 2026-12-23
- [Signing out clears what every app keeps in that browser, what you read and what you typed, whoever makes the app](signing-out-clears-what-every-app-keeps-on-that-computer-what-you-read-and-what-you-typed.md) — Accepted, 2026-12-23
- [Signing out in one Estiva app clears what every Estiva app keeps on that computer, at that moment](a-sign-out-in-any-estiva-app-clears-what-each-app-keeps-on-that-computer.md) — Superseded by the one above, 2026-12-23
- [A copy on the device catches up with Nostr's own set reconciliation (NIP-77), so it downloads only what it is missing or no longer may hold](a-copy-on-the-device-catches-up-with-nip-77.md) — Accepted, 2026-11-04; the order of a reopen's catch-up amended by the one below, 2026-11-30
- [A reopen compares who is in which team in full, asks only what is new for the rest, and compares everything in full in the background after](a-reopen-asks-what-is-new-first-and-compares-in-full-after.md) — Accepted, 2026-11-30; amended by the next one for the times read, and widened from Peek to every app on the shared reopen by "Until the shared copy exists…" above
- [When each file last changed only grows, so a copy keeps it current by asking only what is new, never by comparing it in full](a-times-answer-only-grows-so-a-copy-asks-only-what-is-new.md) — Accepted, 2026-11-30
- [A copy catches up a file list with NIP-77 too: the relay compares it against each file's current changes, so a reopen downloads only the files that changed](a-file-list-catches-up-with-nip-77-too.md) — Accepted, 2026-11-25
- [Signing in to Estiva ID is plain OAuth 2.0 with PKCE, and Estiva's own request format is retired](sign-in-is-plain-oauth.md) — Accepted, 2026-10-16
- [Peek keeps a plain copy of what it read on the device, until you sign out](peek-keeps-a-plain-copy-on-the-device-until-sign-out.md) — Accepted, 2026-10-14; what a sign-out clears amended by "Signing out clears what every app keeps in that browser…" above, 2026-12-23
- [Peek keeps no copy of what it read once the page reloads](peek-keeps-nothing-after-a-reload.md) — Superseded by the one above, 2026-10-07

## Infrastructure

- [Relay-canonical by default; an app database is an exception](0001-relay-canonical-by-default.md) — Accepted, 2026-08-22; its part "share the wire format, never the interpretation", as far as it covers the fold, superseded by "A file's type is a shared meaning", 2026-10-26; its §6 "Documents use relay git" superseded by "A file is its fields", 2026-10-30
- [Foundation packages: one repo, public npm, built ESM, and a named owner for a break](0002-foundation-packages.md) — Accepted, 2026-08-26; its licence superseded by the one on Apache-2.0, 2026-12-10
- [Our code is Apache-2.0 and our documentation text is CC BY 4.0](our-code-is-apache-2-and-our-documentation-cc-by-4.md) — Accepted, 2026-12-10
- [The block editor is shared: its translation lives in @estiva-app/protocol and its editor nodes in @estiva-app/ui/editor](the-block-editor-kit-lives-in-protocol-and-ui.md) — Accepted, 2026-09-30
- [When an app or server breaks, it sends a report built only from a fixed list of fields, through our own server, to Sentry's hosted service; Claude reads it and may change only an error's state](error-reports-go-to-hosted-sentry-built-from-an-allowed-list.md) — Accepted, 2026-11-18; its "no tracing" superseded in part, for page-open timings, by the one below, 2026-11-19
- [When Peek, Ship or Leaf opens a page, it sends how long the person waited, built only from a fixed list of fields and naming the person, through our own server to Sentry; a company's own deployment sends timings only where it names a place for them](page-open-timings-go-to-sentry-named-by-the-person-built-from-an-allowed-list.md) — Accepted, 2026-11-19; what a timing holds amended by the next one, 2026-12-08
- [A page-open timing also carries when the app had read its copy on the device, when it first asked the relay and when the relay first answered, so a slow open says whether the device or the relay lost the time](a-page-open-timing-also-carries-when-the-copy-was-read-and-the-relay-asked-and-answered.md) — Accepted, 2026-12-08; one more step added by the next one, 2026-12-08
- [A page-open timing also carries when the relay last answered before the screen was current, so the time after its first answer splits into relay rounds and work on the device](a-page-open-timing-also-carries-the-relays-last-answer-before-the-screen-was-current.md) — Accepted, 2026-12-08; amended by the next one, which also reverses "a click inside the app sends none" in the one above, 2026-12-08
- [A page-open timing also carries where its wait went — sign-in, the app's code, the copy, Estiva ID and the relay with their counts, and the app's own work — and whether the browser had anything kept, and a move inside the app sends it too](a-page-open-timing-also-carries-where-its-wait-went-and-a-move-inside-the-app-sends-it-too.md) — Accepted, 2026-12-08; one more group of fields added by the next one, 2026-12-17
- [A page-open timing also carries its slowest relay request — how long it waited, what kind of request it was, and what kinds of thing it asked for — so a slow relay wait can be pinned to one request](a-page-open-timing-also-carries-its-slowest-relay-request.md) — Accepted, 2026-12-17; one more group of fields added by the next one, 2026-12-18
- [A page-open timing also carries its longest freeze — how long the page could not respond, when that began, and the total — so a slow wait can be told from a page that was too busy to read the answer](a-page-open-timing-also-carries-its-longest-freeze.md) — Accepted, 2026-12-18
- [A page load's timing also says how much of the page the saved copy had, and whether the copy has ever let data go to make room, so a page that lost its data is told apart from a first visit and from a slow relay](a-page-load-timing-also-says-how-much-of-the-page-the-saved-copy-had-and-whether-the-copy-ever-let-data-go.md) — Accepted, 2026-12-23
- [What upstream Buzz adds stays switched on, unless it breaks something we decided](upstreams-new-features-stay-on-unless-one-crosses-a-record.md) — Accepted, 2026-12-11

## Search

- [Search matches every typed word as the start of a word; quotes ask for an exact phrase and a minus leaves a word out](search-matches-every-word-as-a-word-start.md) — Accepted, 2026-10-19
- [A minus before a quoted phrase leaves out anything with those words next to each other](a-minus-before-a-phrase-leaves-the-phrase-out.md) — Accepted, 2026-10-19
- [Search looks in a base type's built-in word fields and in every field an added app marks as words in its listing](search-looks-in-the-base-and-every-field-an-added-app-marks-as-words.md) — Accepted, 2026-10-30
- [Search finds a file by the words of its current fields: title first, then its summary and key, then its text; only for readers of its home; and the relay says beside the signed records why each one matched](search-finds-a-file-by-the-words-of-its-current-fields.md) — Accepted, 2026-11-02

## Protocol

- [A shape left over from early experiments is migrated or deleted, never kept on the relay for compatibility](early-shapes-are-migrated-or-deleted.md) — Accepted, 2026-09-15; its "never kept on the relay for compatibility" superseded in part, for a type's former name, by a-shared-types-name-can-change-and-the-type-directory-keeps-its-former-name, 2026-12-10
- [Anyone may run their own relay, sign-in service and apps, and Estiva's hosted ones are one choice](anyone-may-run-their-own-relay-sign-in-and-apps.md) — Accepted, 2026-12-18
- [The Specification states what a relay and an identity service must do, and Estiva hosts the only deployment](estiva-hosts-the-only-deployment.md) — Superseded by the one above, 2026-12-18
- [RFCs are no longer a kind of document: what is still true moves into the Specification and a builder's guide](rfcs-are-retired.md) — Accepted, 2026-10-02
- [A copy of an app holds one workspace, which the sign-in picks and a company's own address picks for you; a sign-in is good for that one workspace, and a person has one name and picture in all of them](the-sign-in-picks-the-workspace.md) — Accepted, 2026-10-26
- [A relay too busy to answer says it is busy, at every door; a host it does not know still gets the same answer as before](a-busy-relay-says-it-is-busy.md) — Accepted, 2026-10-27
- [When the server refuses a change, it says why with a short code every app reads, before its sentence](a-refusal-starts-with-a-reason-code-every-app-reads.md) — Accepted, 2026-11-03
- [A request kept open hears every new event that asking again would return](a-request-kept-open-hears-what-asking-again-would-return.md) — Accepted, 2026-11-06
- [A person's key is made and kept on their own devices, only they hold spares, and a key lost for good is replaced by a signed statement, never restored by someone else](a-persons-key-lives-only-on-their-devices-and-a-lost-key-is-replaced-not-restored.md) — Accepted, 2026-12-09

# Research

Spikes and measurements a decision leaned on. They are not records and have no
status.

- [Do `screenerItems` and `deskOpenWork` need an index, or are they a fold?](research/SHR-7-screener-and-desk.md) — SHR-7, 2026-09-16
