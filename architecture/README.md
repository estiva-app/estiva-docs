# Architecture pages

One page per project: drawn diagrams of what the project touches and how it
changes it, today and after. The rules are in
[`process/ARCHITECTURE.md`](../process/ARCHITECTURE.md); a new page starts as a
copy of [`template.html`](template.html).

Each page is also listed in `DRAWINGS` in `site/nav.mjs` and is read at
`https://docs.estiva.app/architecture/<project-slug>.html`.

A page says under its title whether it is **Shaped** (the intent, before the
build) or **As built** (redrawn when the project closed).

**The base page:** [`estiva.html`](estiva.html) — the whole suite as it runs;
every project's "today" starts from it.

Project pages, newest first:

- [A new type of file works in every app](a-new-type-of-file-works-in-every-app.html)
  — Shaped, 2026-12-22. A type's manifest counts once an admin has added its
  app, the shared library picks the app and its actions by the type's name, and
  Peek, Leaf, Ship and Claude show, change and find such a file from it.
- [Each sweep catches what got slow, and why](each-sweep-catches-what-got-slow-and-why.html)
  — Shaped, 2026-12-21. The relay's access log, Sentry's page freezes and
  Postgres's statement stats feed one speed watch in the sweep, which files
  every row over its limit as a blocker.
- [Leaf opens instantly](leaf-opens-instantly.html)
  — Shaped, 2026-12-21. Leaf gets its own copy on the device, and the code
  around the copy moves into the shared package once, for Peek, Ship and Leaf.
- [Claude's pages live in Leaf as Artifacts](claude-s-pages-live-in-leaf-as-artifacts.html)
  — Shaped, 2026-12-15. A new type of file, the Artifact: one save rule cleans
  a Claude page, gives its blocks ids and turns Claude's marks and comments
  into signals and comments; Leaf draws it and Ship lists its signals.
- [What your Claude did shows your face](what-your-claude-did-shows-your-face.html)
  — Shaped, 2026-12-09. The shared look gains an agent mark on a face, and
  Peek, Ship and Leaf follow an agent's signed owner line to its person before
  drawing a row. Nothing on the relay or in what is stored changes.
- [Every open says where its time went](every-open-says-where-its-time-went.html)
  — As built, 2026-12-18 (shaped 2026-12-08). The shared page-open timer keeps
  a tally for the open in progress: each app tells it about its requests to
  Estiva ID and the relay at the one place they already pass, and the timing
  carries six steps that add up to the wait, two counts, and whether anything
  was kept, for a move inside the app too. A Peek open also says which relay
  request was its slowest. Nothing on the relay changed.
- [Signals marked in a Leaf document](highlights-marked-in-a-leaf-document.html)
  — Shaped, 2026-12-08. Leaf writes a signal whose source points into a
  page, the page reads the signals pointing into it, and Ship reads the
  ones about a project and opens the source.
- [No agent is listed in a team](no-agent-is-listed-in-a-team.html)
  — As built, 2026-12-14 (shaped 2026-12-10). The relay's team and
  conversation lists and the shared membership code hold people only: what a
  person's Claude does counts for its person, whose agent a key is comes from
  its current profile, and no list, count or picker shows an agent.
- [Claude changes a team wherever you may](claude-changes-a-team-wherever-you-may.html)
  — Shaped, 2026-12-08. When a person's own agent changes a team, the relay
  asks only whether its person may make that change there; no agent is newly
  listed in a team, and Claude's key gives up its own workspace role.
- [Ship, Peek and Leaf wait, round 2](ship-peek-and-leaf-wait-round-2.html)
  — Shaped, 2026-12-07. A save in Leaf or Peek past the per-minute limit waits
  and goes through, and a page that met a busy moment loads by itself; nothing
  changes on the relay.
- [Our relay stays close to upstream Buzz](our-relay-stays-close-to-upstream-buzz.html)
  — Shaped, 2026-12-09. Our relay runs current upstream Buzz, differs from it
  only where we chose to, and catches up every month.
- [Private teams](private-teams.html)
  — As built, 2026-12-11 (shaped 2026-12-07). A private team is one team with
  a front everyone in the company reads and an inside only its members read;
  the relay keeps the inside's list of files and its projects to members, and
  on the front someone outside adds and never changes. Leadership is the first.
- [Issues grouped by milestone in Ship](issues-grouped-by-milestone-in-ship.html)
  — As built, 2026-12-08. A project carries its milestones and an issue names
  the one it is in; Ship lists a project's issues by milestone with No
  milestone last, manages the milestones beside the page, and puts an accepted
  To-do into the milestone Claude suggested.
- [Ship opens instantly](ship-opens-instantly.html)
  — As built, 2026-12-06. Ship keeps its own copy on the device and a saved
  picture of each screen: a reopen shows the picture at once, then the live
  screen from the copy; the parts of Peek's reopen that were Peek's own code
  moved to the shared package, and Ship catches up through them. The relay
  answers the issue-list comparison faster, and a slow one is waited for.
- [Scope to decide in Ship](scope-to-decide-in-ship.html)
  — Shaped, 2026-12-03. Ship's Issues tab lists a project's To-dos and a
  person decides each: an issue, Later or Not doing; a To-do gains the kept
  and done statuses other signals have; Claude parks To-dos, not bullets.
- [A To-do becomes an issue](a-to-do-becomes-an-issue.html)
  — As built, 2026-12-03. A file changes its type in place and can be turned
  back, keeping its id, link, conversation and unread; Claude turns a To-do
  into an issue when a person says so.
- [The Journal in Ship, with Claude recording into it](the-journal-in-ship-with-claude-recording-into-it.html)
  — Shaped, 2026-11-28. A Claude session writes a Decision or an Update as a
  signal, a file of its own in the project's team, and Ship lists a
  project's on a new Journal tab.
- [Links](links.html)
  — Shaped, 2026-11-24. The relay refuses a file whose id is not a random
  lowercase uuid; one shared writer gives Peek, Ship, Leaf and the agent the
  same short link; old link shapes are rewritten in text and no longer read.

- [The relay says what a copy is missing](the-relay-says-what-a-copy-is-missing.html)
  — Shaped, 2026-11-23. The relay works out who can read in one place and
  learns to say what a copy on the device is missing (NIP-77); Peek asks for
  the Desk's own rows first and fetches only the difference.
- [Move Ship onto the shared read](move-ship-onto-the-shared-read.html)
  — Shaped, 2026-11-20. Nothing a person uses changes: three pieces of code
  that read a project or an issue (Ship's own, the shared read, the agent's
  rebuild of the history) become one, and the shared read gains each field's
  who and when and the file's history. Read at
  `https://docs.estiva.app/architecture/move-ship-onto-the-shared-read.html`.
- [⌘K in every app](k-in-every-app.html)
  — Shaped, 2026-11-20. Peek's ⌘K box moves into one shared piece that Peek,
  Leaf and Ship mount, each handing it what is open; where the browser has the
  local Decisions API, a guess orders the suggested actions. Nothing on the
  relay changes. Read at
  `https://docs.estiva.app/architecture/k-in-every-app.html`.
- [Tests that try thousands of inputs](tests-that-try-thousands-of-inputs.html)
  — Shaped, 2026-11-20. Nothing a person uses changes: each repo's checks gain
  tests that make up thousands of histories of changes, documents and links,
  and Ship's own read of a file is compared with the shared read that Peek,
  Leaf and the agent use. Read at
  `https://docs.estiva.app/architecture/tests-that-try-thousands-of-inputs.html`.
- [Documents and topics stop downloading every edit](documents-and-topics-stop-downloading-every-edit.html)
  — As built, 2026-11-25 (shaped 2026-11-19). Leaf pages and Peek topics are
  read as they are now and written in order since one announced moment (23
  Nov), every change says its file's type, a delete marks only the file and can
  be undone, and once Miky had looked the old way of reading and writing files
  was removed from the relay, the apps and the agent (24 Nov). Read at
  `https://docs.estiva.app/architecture/documents-and-topics-stop-downloading-every-edit.html`.

- [Real page-open timings](real-page-open-timings.html)
  — Shaped, 2026-11-19. Peek, Ship and Leaf time every page open until no
  placeholder is left and send a short timing, built from a fixed list and
  naming the person, through Estiva ID's server to Sentry; Claude prints what
  each of us waited per kind of screen. Read at
  `https://docs.estiva.app/architecture/real-page-open-timings.html`.
- [Smoke test after every deploy](smoke-test-after-every-deploy.html)
  — Shaped, 2026-11-19. After a deploy, one test signs in to Peek, Ship, Leaf
  and Estiva ID as test accounts and walks about ten core flows, half of them
  one app showing another app's file; each app says which version it serves.
- [Production errors reach us (Sentry)](production-errors-reach-us-sentry.html)
  — Shaped, 2026-11-17. Peek, Ship, Leaf, Estiva ID and the relay each send a
  short report to Sentry when something breaks, built from a fixed list of
  fields and never with what a person wrote; Claude reads Sentry after each
  deploy, at a sweep and when a project is wrapped. Read at
  `https://docs.estiva.app/architecture/production-errors-reach-us-sentry.html`.

- [Issues stop downloading every edit](issues-stop-downloading-every-edit.html)
  — Shaped, 2026-11-16. Ship, Leaf, Peek and the agent read each issue as it
  is now and write each change after the one it follows, as they do for
  projects; the relay starts refusing an unordered issue change and a
  permanent delete, and finds an issue by its words; a new file's text is its
  own change, never in its first record. Read at
  `https://docs.estiva.app/architecture/issues-stop-downloading-every-edit.html`.

- [Insights, Journal and Risks](insights-journal-and-risks.html)
  — Shaped, 2026-11-16. You mark a message in Peek, a block in Leaf or a
  comment in Ship as an Insight, a Journal entry or a Risk, and it appears on
  the project's tab of that name in Ship; each item is its own file in one
  team, about any file of any app, its sources pinned to the version marked,
  and the relay refuses one whose source some of its readers cannot read. Read at
  `https://docs.estiva.app/architecture/insights-journal-and-risks.html`.
- [Activity indicator on each topic and team](activity-indicator-on-each-topic-and-team.html)
  — As built, 2026-11-16 (shaped 2026-11-10). In Peek, the dot on a topic, a space, a team's chat
  and a DM says why it is lit when you hover it, turns orange when someone
  reacts to your message there, and each place keeps an Activity list; the
  rule lives in the shared package so any app can draw it, a reaction names
  the author of the message it reacts to, and your read state gains one
  "seen" mark per conversation. Read at
  `https://docs.estiva.app/architecture/activity-indicator-on-each-topic-and-team.html`.
- [Topics: level up the topic experience](topics-level-up-the-topic-experience.html)
  — Shaped, 2026-11-06. Peek, Ship and Leaf order your topics by one shared
  rule, where anything last moved in the topic or its files, and each file on a topic
  gets a place and a row or card look of its own, kept on the topic and the
  same for everyone. Read at
  `https://docs.estiva.app/architecture/topics-level-up-the-topic-experience.html`.
- [Topics: Main and All](topics-main-and-all.html) — Shaped, 2026-11-06.
  In Peek, a topic followed at All reads the conversations of every file it
  lists through one new read in the shared package, and the shared
  conversation draws each thread under its file's name; a reply goes on the
  file it is about, and nothing new is written to the relay. Read at
  `https://docs.estiva.app/architecture/topics-main-and-all.html`.
- [Leaf's Topics navigation](leaf-topics-navigation.html) — Shaped,
  2026-11-04. Leaf's sidebar gains a Topics section between Home and the
  Folders tree (your five topics you worked in last, each folding to the
  pages, projects and issues it lists), and a topic gets its own page in Leaf;
  both draw from the topics read Ship already shares, and nothing new is
  written to the relay. Read at
  `https://docs.estiva.app/architecture/leaf-topics-navigation.html`.
- [Ship's Topics navigation](ship-topics-navigation.html) — Shaped,
  2026-11-02. Ship gains a new sidebar (Home, Topics, Projects, Issues, then
  each Folder's own Topics, Projects and Issues), a Topics page with your topics first and a page per
  topic, all drawn from one read of every topic and what it lists in the
  shared package; nothing new is written to the relay. Read at
  `https://docs.estiva.app/architecture/ship-topics-navigation.html`.
- [Teams and following](teams-and-following.html) — As built, 2026-11-11 (shaped 2026-11-02). A
  Folder becomes a team with members and followers and three kinds of place
  (its chat, its spaces, the topics it leads); each person sets one level on a
  place (Not following, Important or All), only they set it, and one shared
  rule in every app works out what is in what you follow. Read at
  `https://docs.estiva.app/architecture/teams-and-following.html`.
- [Each company sets its own statuses](each-company-sets-its-own-statuses.html)
  — Shaped, 2026-10-30. Every status change carries its stage beside the
  value, read and written through the shared packages by every app, Ship
  included; the SPEC says where a company's own statuses will live and which
  fields search reads. Read at
  `https://docs.estiva.app/architecture/each-company-sets-its-own-statuses.html`.
- [Topics group files](topics-group-files.html) — Shaped, 2026-10-30. A topic
  keeps its own list of files from any Folder, Peek gets a Topics screen of your
  topics with their files and moves today's Topics to Folders, and Ship and Leaf
  show a file's topics. Read at
  `https://docs.estiva.app/architecture/topics-group-files.html`.
- [One conversation in every app](one-conversation-in-every-app.html) —
  Shaped, 2026-10-28. A conversation becomes one shared piece that Peek, Ship
  and Leaf each place and colour, and Ship joins the apps that resolve a
  thread. Read at
  `https://docs.estiva.app/architecture/one-conversation-in-every-app.html`.
- [Leaf works for everyday documents](leaf-works-for-everyday-documents.html) —
  Shaped, 2026-10-27. Leaf gets pictures, a fixed tree, and the move, archive,
  delete and members Peek already has. Read at
  `https://docs.estiva.app/architecture/leaf-works-for-everyday-documents.html`.
