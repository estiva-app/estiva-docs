# File types: the Osnova directory

This page is the public directory of the shared types, the ones every Osnova app
reads the same way. It names each type and its fields. A file is its fields
([SPEC §6](SPEC.md)): a first record written once, and for each field one line
of `kind:1851` changes the relay keeps in order.

- **Osnova's four base types keep their own first records**, and each kind is
  read as its type's name:

  | type | first record |
  | --- | --- |
  | `osnova.project` | `30850` |
  | `osnova.issue` | `30851` |
  | `osnova.document` | `30842` |
  | `osnova.topic` | `30840` |

- **Every other type starts with one named first record**, a `kind:30852`
  whose `k` tag names its type ([SPEC §6.1](SPEC.md)). A type joins the base
  when the relay builds it in and this page lists it; no file moves.
- **Shared types carry the protocol's name**: `osnova.<noun>`, singular. A
  name can change; this page then keeps the former one, once, under the type
  (record
  [a-shared-types-name-can-change-and-the-type-directory-keeps-its-former-name](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-shared-types-name-can-change-and-the-type-directory-keeps-its-former-name.md)).
- **An app names its own types** `<company>.<noun>` (`estiva.*`, `acme.*`) and
  launches with them, asking nobody. Its listing opens the type, and says what
  can be done to one, by that name ([SPEC §6.1, §7.3](SPEC.md)). A type several
  apps use can become a shared one.
- **A field is a name**, set by a change's `field` or `set` ([SPEC §6.2](SPEC.md)).
  A list reads each field's newest change but the text's
  ([SPEC §6.13](SPEC.md)), so every field a list shows is drawn without the
  text. The text is the `description` field, saved whole.
- The relay accepts any named type but the four base names. Estiva ID limits
  which types each of Estiva's apps and agents may make
  ([KINDS.md §5](KINDS.md)).

Records:
[a-file-is-its-fields-each-kept-in-order-by-the-relay](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-file-is-its-fields-each-kept-in-order-by-the-relay.md)
and
[osnovas-base-types-keep-their-records-and-every-new-type-starts-named](https://github.com/estiva-app/estiva-docs/blob/main/decisions/osnovas-base-types-keep-their-records-and-every-new-type-starts-named.md)
(Miky, 2026-10-30); the type names from
[every-file-is-an-artifact-the-relay-keeps-in-order](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-file-is-an-artifact-the-relay-keeps-in-order.md)
(Miky, 2026-10-29), which stand.

## `osnova.project`

A project: what a team is working toward, the issues under it, and who leads
it. Its first record is a `kind:30850` ([SPEC §6.1](SPEC.md)).

| field | first value, on the `30850` | value |
| --- | --- | --- |
| `title` | `name` (older records: `title`) | the project's name |
| `status` | — | the company's own status; Ship's defaults are `planned`, `in_progress`, `completed` and `cancelled`, below. A change carries its `stage` ([SPEC §6.2](SPEC.md)) |
| `lead` | `lead` | the lead's pubkey, 64 lowercase hex, with `["p", <pubkey>]` beside it; empty when there is none |
| `key` | `key` | 3–6 letters `A`–`Z`, the prefix of its issues' refs ([SPEC §6.1](SPEC.md)) |
| `summary` | `summary` | one or two sentences of plain text, about 240 characters ([SPEC §6.12](SPEC.md)) |
| `archived` | — | `true` while it is archived; empty otherwise ([SPEC §6.5](SPEC.md)) |
| `deleted` | — | `true` while it is deleted; empty otherwise ([SPEC §6.5](SPEC.md)). A deleted project keeps its `key` |
| `description` | — (`description`, else `content`, on projects written before the issues switch only) | the project's text, a new project's as its first change ([SPEC §6.1, §6.10](SPEC.md)): a block document labelled `estiva-blocks-1`, or unlabelled marker text ([SPEC §13.4](SPEC.md)) |
| `milestones:<id>` | — | OPTIONAL, one per milestone: `true` while the milestone is on the project's list, `false` once removed. Below |
| `milestone-name:<id>` | — | the milestone's name |
| `milestone-note:<id>` | — | a short note on the milestone, plain text by [SPEC §6.12](SPEC.md)'s rules for a summary; written only when there is one |
| `milestone-order:<id>` | — | the milestone's place, a [SPEC §6.14](SPEC.md) key; written only when it is moved |
| `lists:<d>` | — | `true` while the signal `<d>` is added to the project, `false` once taken off ([SPEC §6.14](SPEC.md), *added 2026-12-10*, HIGH-6). Ship draws it on the tab of the signal's word |
| `status:<d>` | — | the project's own answer about the signal `<d>` it added, a status of the signal type with its `stage`; Ship's Later (`open`), Not doing (`rejected`) and Done (`resolved`) for a To-do. Ignored when older than the newest `lists:<d>` = `true` ([SPEC §6.14](SPEC.md), *added 2026-12-11*, HIGH-7) |

**Its suggested signals.** A suggestion about the project (SPEC §6.16) may
propose `["set", "lists:<d>", "true", <based on>]` with `["o", <d>]`: that the
project add the signal `<d>`. Ship shows it under Newly suggested on the tab
of the signal's word for 30 days, with Add (the entry, with the `accepts`
marker) and ✕ (a `9101` turning it down; Undo deletes that `9101`). An accepted
one stays accepted after the signal is taken off again, so it is not offered
twice.

**Its milestones** are the plan its issues are grouped by (record
[a-milestone-is-a-property-of-its-project-and-an-issue-names-the-one-it-is-in](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-milestone-is-a-property-of-its-project-and-an-issue-names-the-one-it-is-in.md),
Miky, 2026-12-07). A milestone is not a file: it has no first record, page,
link, conversation or status of its own, and what is said about it is said on
the project or an issue. "Being built" and "finished" are worked out from its
issues; nobody sets them.

- **Each milestone is its own fields**, never one list, so two people adding,
  renaming or moving different milestones at once both keep their change, and
  each act is one signed change in History. `<id>` is everything after the
  field's first `:`, compared byte for byte; a reader takes any id that is not
  empty, and a writer makes one of 12 characters `0-9a-z`. It is not a file's
  id, so these changes carry no `o` ([SPEC §6.2](SPEC.md)).
- **Adding one is one change** of several fields ([SPEC §6.2](SPEC.md)): its
  `milestones:<id>` = `true`, its name, its note when it has one, and its place
  when it does not go last. Each field's first change follows the project's
  first record. A rename, a note, a move, a removal and a restore are one
  change each.
- **Its order is [SPEC §6.14](SPEC.md)'s**, as for a topic's files: milestones
  with a place first, by key byte for byte, equal keys by the lower `<id>`;
  then the rest, oldest listed first by their newest `milestones:<id>` =
  `true`, equal times by the lower `<id>`. A place older than that listing
  is ignored, so a milestone removed and listed again comes back last unless
  the same change places it again, as an Undo does. A move among milestones
  with no place places those above it in the same change (§6.14, "Writing a
  place"). A milestone's **number** is its position from 1, so a rename or a
  move rewrites no issue.
- **Removing one** is its `milestones:<id>` = `false`, and rewrites no issue:
  its issues read as having none. Restoring it brings back those not placed
  elsewhere since. A writer SHOULD write the removed milestone's place in the
  same change when it has none, with the places of the unplaced milestones
  above it, as a move does, so a restore that places it again puts it back
  where it was rather than last.
- Its changes carry the project's team as `h`, so only readers of that team
  see its milestones.

**Search** finds a project by the words of its current title, summary, key
and text, title first, through the list read
([SPEC §6.13](SPEC.md); record
[search-finds-a-file-by-the-words-of-its-current-fields](https://github.com/estiva-app/estiva-docs/blob/main/decisions/search-finds-a-file-by-the-words-of-its-current-fields.md)).
Its status, lead and archived state are not words. A type is found this way
only once the relay lists it in NIP-11 `file_search` (SPEC §6.13); until then
an app searches it by title (SPEC §5.2).

**Its statuses are each company's own**, starting from its tracker's defaults
([each-company-defines-its-own-statuses](https://github.com/estiva-app/estiva-docs/blob/main/decisions/each-company-defines-its-own-statuses.md),
Miky, 2026-10-30). What every app shares is what a status means: one of the
stages `open`, `started`, `done` and `dropped` of [SPEC §7.4](SPEC.md). A company's own are kept in its
`osnova.schema` file for projects (below); until it saves one, Ship's
defaults:

| status | label | stage |
| --- | --- | --- |
| `planned` | Planned | `open` |
| `in_progress` | In Progress | `started` |
| `completed` | Completed | `done` |
| `cancelled` | Cancelled | `dropped` |

A project is placed by `buzz-channel` and listed in a team by that team's
`kind:30890`; one in no other team names the workspace's Company team
([SPEC §3.4](SPEC.md)), as does a new one made with no team. Its changes carry
that team as their `h`.

## `osnova.issue`

A piece of work: what is to be done, who does it, and how far it has got.
Its first record is a `kind:30851` ([SPEC §6.1](SPEC.md)). An issue sits
under at most one project, and it can move.

| field | first value, on the `30851` | value |
| --- | --- | --- |
| `title` | `title` | the issue's name |
| `status` | — | the company's own status; Ship's defaults are `todo`, `in_progress`, `done` and `cancelled`, below. A change carries its `stage` ([SPEC §6.2](SPEC.md)) |
| `assignee` | — | the assignee's pubkey, 64 lowercase hex, with `["p", <pubkey>]` beside it; empty when there is none |
| `project` | `a` | the address of the project it sits under, `30850:<pubkey>:<d>`; empty when it sits under none. Changing it moves the issue (its `movedBy` field, [SPEC §7.3](SPEC.md)); the issue's team does not change |
| `ref` | `ref` | a display key such as `SHIP-12`, its project's `key` and a number; never an address ([SPEC §6.1](SPEC.md)) |
| `summary` | `summary` | one or two sentences of plain text, about 240 characters ([SPEC §6.12](SPEC.md)) |
| `archived` | — | `true` while it is archived; empty otherwise ([SPEC §6.5](SPEC.md)) |
| `deleted` | — | `true` while it is deleted; empty otherwise ([SPEC §6.5](SPEC.md)). A deleted issue keeps its `ref`. An issue deleted by a `kind:5` before issues were kept in order stays removed |
| `description` | — (`content`, on issues written before the issues switch only) | the issue's text ([SPEC §6.10](SPEC.md)), as a project's. A new issue's text is its first change, never in its first record ([SPEC §6.1](SPEC.md)) |
| `milestone` | — | OPTIONAL: the `<id>` of the milestone of its project it is in (above); empty when it is in none |
| `lists:<d>` | — | `true` while the issue lists the signal `<d>`: a To-do it was made from, written before its `title` ([SPEC §6.14](SPEC.md), *added 2026-12-11*, HIGH-7) |

**Its milestone counts only while its current project lists it**: an issue
whose `milestone` is not a `milestones:<id>` = `true` of the project its
`project` names reads as in no milestone. This is an exception to
[SPEC §6.3](SPEC.md)'s rule that a value a reader does not know is shown: an
app that does not know milestones may move an issue and leave the old id on
it, and a removed milestone rewrites no issue. An app that knows them empties
`milestone` in the same change as a move to another project. An issue in no
milestone is an ordinary issue; "No milestone" is Ship's name for the group it
lists such issues in, not a milestone or a status.

**Search** finds an issue by its title and its ref ([SPEC §5.2](SPEC.md))
until the relay lists `osnova.issue` in NIP-11 `file_search`
([SPEC §6.13](SPEC.md)); from then on by the words of its current title,
summary, ref and text, as a project. Its key word field is `ref`: ranked with
the summary and reported as `key` in a match. Its status, assignee and
archived state are not words.

**Its statuses are each company's own**, as a project's, and a status change
carries its stage. Ship's defaults:

| status | label | stage |
| --- | --- | --- |
| `todo` | Todo | `open` |
| `in_progress` | In Progress | `started` |
| `done` | Done | `done` |
| `cancelled` | Cancelled | `dropped` |

An issue is filed in a team by its `h`, which never changes.

## `osnova.schema`

A company's own layer of another type's properties: its statuses for
projects, or for issues, and later its labels, priorities and its own columns
([SPEC §7.4](SPEC.md); record
[a-companys-statuses-are-its-own-layer-of-a-types-properties](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-companys-statuses-are-its-own-layer-of-a-types-properties.md)).
Its first record is a `kind:30852` with `["k", "osnova.schema"]`, the type it
describes in `["of", <type>]`, the workspace's Company team as its `h`, and
`["writers", "workspace-admins"]`, so only the workspace's owners and admins
write it ([SPEC §6.1](SPEC.md)). There is one per type; if there are several,
the earliest whose mark the relay honours counts ([SPEC §7.4](SPEC.md)).

| field | value |
| --- | --- |
| `title` | its name, such as "Issue statuses" |
| `property:<id>` | one property of the described type, such as `property:status`: JSON `{"label", "type": "choice", "default", "options": [{"value", "label", "colour", "stage", "words"?}]}`; `words` only on a type with a `word` field, such as a signal. Each option's `colour` is a colour name (`neutral`, `blue`, `green`, `muted`), never a hex code, and its `stage` one of the described type's stages ([SPEC §7.4](SPEC.md)) |
| `archived`, `deleted` | as on any file; an archived or deleted one does not count |

Until a company saves its own, every app uses the defaults listed above.

## `osnova.highlight`

> A **signal**. This type is being renamed `osnova.signal`; until that lands, every writer writes `osnova.highlight` (record [a-shared-types-name-can-change-and-the-type-directory-keeps-its-former-name](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-shared-types-name-can-change-and-the-type-directory-keeps-its-former-name.md), *2026-12-10*).

Something worth keeping from the work: what was decided, what happened, what
was learned, what worries us. People read signals in their apps, and agents
read them as a team's memory. Whether it is a Decision, an Update, an Insight,
a Concern, a Question or a Blocker is its **word**, a field that can change,
so re-sorting a signal never makes a new file (record
[a-highlight-is-one-type-and-its-word-is-a-field](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-highlight-is-one-type-and-its-word-is-a-field.md),
Miky, 2026-11-28). **Every app shows a signal, and no app claims it**, as
with a conversation ([SPEC §6.1](SPEC.md); record
[every-app-shows-a-highlight-as-it-shows-a-conversation](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-app-shows-a-highlight-as-it-shows-a-conversation.md),
Miky, 2026-11-30). In Ship, for example, a project's signals whose word is
`decision` or `update` are its Journal tab.

Its first record is a `kind:30852` with `["k", "osnova.highlight"]`, the team
it is filed in as its `h` (its readers are that team's, fixed when it is
made), and its title and word as first values; a text given at creation is
its first change ([SPEC §6.1](SPEC.md)). **`about` and `decider` are always
changes, never first values** (*added 2026-11-29*): a first record carries no
`p` but the one an agent's mark writes to tell whose file it marked, which
places that person on nothing (*added 2026-12-10*, [SPEC §6.1](SPEC.md)) and
carries `["t", "told"]` beside it (*added 2026-12-11*), and
no `o` but its source's (below), so a signal set there would never
be found on its file, and its decider never placed on it.

**A signal made from a file holds its sources**, passages of that one file
(*added 2026-12-09*, [SPEC §6.1](SPEC.md)): its first record carries
`["o", <file d>]` and `["set", "sources", <JSON list>]`, each passage a run of
blocks with the save it was read in (`part`, `pin`) or a comment on the file
(`comment`), with a comment's `quote` when only words were marked. A passage
is added by a change writing the whole list again, longer; the list only
grows, and the file never changes. The relay stores it only when everyone who
reads it can read that file, and with it. **Such a signal has no
`status` and no `about`** (record
[a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md)):
a writer sets neither, a reader ignores either change on one, it is never
read as `proposed`, and the re-sort below sets no status when its word
changes. Signals written with no source, such as Ship's Journal entries,
keep their status and `about` until Ship's own record of adding one is
shaped. Its file finds it with `{"kinds": [30852], "#k":
["osnova.highlight"], "#o": [<file d>]}`. An app may write an Update as `accepted` when it
is posted, as Osnova's agent does, and labels it as it likes; who accepts
stays each company's rule (below). A change an agent signs carries its why as its note
([SPEC §6.2](SPEC.md)).

| field | tag | value |
| --- | --- | --- |
| `title` | — | its name, one line |
| `word` | — | `decision`, `update`, `insight`, `concern`, `question`, `blocker` or `todo` (*added 2026-12-01*, below). Optional: a signal with no word, or a word the reader does not know (a company's own), is read as a plain signal |
| `status` | — | the company's own status, below. A change carries its `stage` ([SPEC §6.2](SPEC.md)). A signal with no status change is `proposed`, at stage `proposed`; one with a source has none (above) |
| `about` | `o` | the id of the file it is about (an issue, a project, any file of any app), with `["o", <id>]` beside it; empty when it is just the team's. A reader that finds signals by `#o` keeps one only while its current `about` is a file it asked about ([SPEC §6.2](SPEC.md)) |
| `decider` | `p` | the pubkey of who will decide a Question and who decided a Decision, with `["p", <pubkey>]` beside it; one field, so it stays set when a Question becomes a Decision |
| `replacement` | `o` | the id of the signal that replaced this one, with `["o", <id>]` beside it; set in the same change that sets a status at stage `superseded`, and shown only while the status is at that stage (*added 2026-11-30*, below) |
| `summary` | — | its short line ([SPEC §6.12](SPEC.md)) |
| `description` | — | its details, a block document ([SPEC §6.10](SPEC.md)) |
| `archived`, `deleted` | — | as on any file ([SPEC §6.5](SPEC.md)). Anyone who can read a signal can delete it, whatever its word or status |

**Its statuses are one list for the type**, each with its stage
([SPEC §7.4](SPEC.md)) and the words an app offers it for; a status stays
readable when the word changes. **A re-sort keeps the meaning**: when the new
word is not offered the current status, the app that changes the word sets, in
the same change, the new word's status at the same stage (an `open` Question
that becomes a Decision is `accepted`); a status at a stage the new word does
not use goes to that word's standing one (`resolved` → `accepted`, `outdated`
or `superseded` → `open`, `accepted` → `open` for a Concern, Question,
Blocker or To-do, so a kept one stays kept; *changed 2026-12-05*, until then
a To-do went back to `proposed`). `proposed` and `rejected` stay as they
are. A company names its own on top in its `osnova.schema`
file. The defaults:

| status | label | stage | offered for |
| --- | --- | --- | --- |
| `proposed` | Proposed | `proposed` | every word, `todo` included |
| `rejected` | Rejected | `dropped` | every word, `todo` included |
| `accepted` | Accepted | `accepted` | `decision`, `update`, `insight` |
| `open` | Open | `accepted` | `concern`, `question`, `blocker`, `todo` |
| `superseded` | Superseded | `superseded` | `decision`, `update` |
| `outdated` | Outdated | `outdated` | `insight` |
| `resolved` | Resolved | `done` | `concern`, `question`, `blocker`, `todo` |

Who may accept, reject or close one is each app's, company's or team's own
rule; a reader weighs a status by who signed the change that set it (record
[who-accepts-an-item-is-each-companys-own-rule-and-the-protocol-carries-its-status](https://github.com/estiva-app/estiva-docs/blob/main/decisions/who-accepts-an-item-is-each-companys-own-rule-and-the-protocol-carries-its-status.md)).

**A replaced signal names what replaced it** (*added 2026-11-30*; record
[a-replaced-decision-names-the-one-that-replaced-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-replaced-decision-names-the-one-that-replaced-it.md),
Miky). Whoever marks a signal `superseded` sets its `replacement` in the
same change, so the link and the status are signed together and undone
together: setting the status back clears it in the same change. An app may let
a person make the link while writing the new one; it is still written on the
old one. A reader shows "Replaced by" on the old one only while its status is
at stage `superseded`, and may show "Replaces" on the new one by asking for the
changes whose `o` is its id. One signal names one replacement; a split is
said in the text. A replacement is not a source: sources, specified with
marking, say where a signal came from.

**A To-do is a word of a signal** (*added 2026-12-01*; record
[a-to-do-is-a-word-of-a-highlight-and-becomes-an-issue-by-converting](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-to-do-is-a-word-of-a-highlight-and-becomes-an-issue-by-converting.md),
Miky). A light task anyone marks or records, about a project, an issue or any
file: what a project parks for later is a To-do about that project, and it
moves to another project by changing its `about`, never by copying.

**A To-do is kept or turned down on the statuses a Concern has** (*changed
2026-12-05*; record
[a-to-do-stays-a-simple-to-do-kept-or-turned-down-on-a-highlights-statuses-and-later-is-ships-name](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-to-do-stays-a-simple-to-do-kept-or-turned-down-on-a-highlights-statuses-and-later-is-ships-name.md),
Miky; until then a To-do was only `proposed` or `rejected`). The item stays a
To-do whatever its status:

| status | a To-do that is |
| --- | --- |
| `proposed` | not answered yet: nobody has said whether to keep it |
| `open` | kept: in the backlog, with nobody assigned. Not "nobody has looked": that is `proposed` |
| `rejected` | turned down, and kept in view so the idea is not raised again without a new fact |
| `resolved` | kept, then simply done, with no issue made for it |

Becoming an issue is a convert (below), never a status. An app may give its
own name to its list of kept or turned-down To-dos (Ship calls them Later and
Not doing), but the status, and the label every other app shows, stay the
type's: elsewhere a kept To-do reads as a To-do that is Open.

**Whoever records a To-do may suggest where it goes** (*added 2026-12-04*;
records
[where-claude-would-put-a-to-do-is-a-suggestion-any-app-shows-and-a-person-accepts](https://github.com/estiva-app/estiva-docs/blob/main/decisions/where-claude-would-put-a-to-do-is-a-suggestion-any-app-shows-and-a-person-accepts.md)
and
[a-suggestion-is-a-signed-statement-beside-the-item-and-an-accept-is-one-change-that-names-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-suggestion-is-a-signed-statement-beside-the-item-and-an-accept-is-one-change-that-names-it.md),
Miky). It is a suggestion about the To-do ([SPEC §6.16](SPEC.md)), with the
reason as its `content`, and any app that shows the To-do may show it and
offer one accept. The answers a To-do's suggestion may propose:

| answer | the suggestion carries | accepting writes |
| --- | --- | --- |
| Make it an issue in a project | `["form", "osnova.issue", <based on>]`, `["A", <the project's address>]` | the convert below, into that project, whatever the To-do is about by then. The project is in the To-do's team: a convert never changes the team |
| Make it an issue in a project's milestone (*added 2026-12-07*) | as the row above, and `["set", "milestone", <the milestone's id>, <based on>]` | the same convert, with its `milestone` = that id |
| Make it the first issue of a new project | `["form", "osnova.issue", <based on>]`, `["new", "osnova.project", <title>]` | a project with that title in the To-do's team, then the convert into it |
| Keep it | `["set", "status", "open", <based on>]`, `["stage", "status", "accepted"]` | that status |
| Turn it down | `["set", "status", "rejected", <based on>]`, `["stage", "status", "dropped"]` | that status |

Each of these also carries a `based` for the field it does not set
(`["based", "status", <based on>]` beside a `form`, `["based", "form", <based
on>]` beside a `set`): a To-do's place rests on both, so a To-do answered
another way no longer offers the suggestion, whichever app wrote the answer. A
suggestion whose project is not in the To-do's team, or is deleted or
archived, is not offered for accept.

**A suggestion may name a milestone** (*added 2026-12-07*; record
[a-milestone-is-a-property-of-its-project-and-an-issue-names-the-one-it-is-in](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-milestone-is-a-property-of-its-project-and-an-issue-names-the-one-it-is-in.md),
Miky). Its `set` of `milestone` goes only beside a `form` and an `A`: never
with `new`, since a new project has no milestones yet, and never alone. Its
`based on` is the To-do's current `milestone` change, or `""` when it has never
held one (a To-do that was an issue once keeps the field). Its writer names a
milestone the project lists when it writes it; the id means something only in
that project. **It lapses while the project its `A` names has no
`milestones:<id>` = `true` for it** ([SPEC §6.16](SPEC.md)): a removed
milestone takes away its accept, and restoring the milestone brings it back.
Accepting it is the convert with that `milestone`, so a reader that knows only
the row above offers no accept for it.

A person who gives a different answer declines the suggestion in that same
change. Our own rule is that only a person answers one, by accepting it or by
saying no: Osnova's agent does neither, and takes back only a suggestion of
its own. A To-do put back among the ones to decide waits with no suggestion
until someone suggests again.

**A To-do becomes an issue by converting** ([SPEC §6.15](SPEC.md)): the same
file, with its id, conversation, short link and history, now an
`osnova.issue`. The convert is one change written by the app or agent that
converts it; an agent's note names who asked. It sets the issue's values from the To-do's, and readers never map:

| issue field | set by the convert to |
| --- | --- |
| `form` | the issue form's address, `30851:<signer>:<id>` |
| `title`, `summary` | the To-do's current values |
| `status` | `todo`, with `["stage", "status", "open"]`: a To-do that becomes an issue is To do, and whether it is in the plan is its milestone |
| `project` | the project its `about` names, when that is a project; when it is an issue, that issue's current project (Miky, 2026-12-01); with `["A", <its address>]` as on any move ([SPEC §7.3](SPEC.md)); empty otherwise |
| `assignee` | whoever the person asking names, with its `p`; empty when nobody is named |
| `ref` | its project's `key` and the next number ([SPEC §6.15](SPEC.md): a ref stays taken); empty when it has no project |
| `milestone` | the milestone the person asking names, when the new project lists it; otherwise empty, whenever the file has held one, so a milestone from an earlier time as an issue does not come back |

Its `description` is one line across both forms, so the issue shows the To-do's
text as it was. Its `word`, `about` and `decider` stay on the file, unseen
while it is an issue, and read again if it is turned back.

**Turned back into a To-do**, the change sets `form` to the To-do form's
address and `status` back to the value it had when the file was last a To-do,
with that status's stage (an issue's statuses are not a signal's); `title`, `summary` and the text
keep what was written in between, and the issue's `assignee`, `project` and
`ref` stay on the file, unseen, until it is an issue again.

**The rules of a signal hold only while the file is one.** A converted
file's changes written while it was a signal still carry `["K",
"osnova.highlight"]` and its `about`'s `o`, so a reader of a file's signals
(below) keeps one only while its current form is `osnova.highlight`
([SPEC §6.15](SPEC.md)). Likewise "anyone who can read it may delete it" and
"it goes with its last source unless a person accepted it" apply to a
signal, never to the issue it became.

**It is not a NIP-84 highlight.** A `kind:9802` is a fixed quote of a source,
with no status, team or word that can change; one can later be a signal's
source, never a signal. A signal's sources in a file are its `sources`
field (above); a message as a source waits for Peek's marking.

**Reading a file's signals**: a writer MUST put `["K",
"osnova.highlight"]` on every change to a signal (the type is new, so no
older change lacks it; a change without it is not found by this read), and a
reader asks for the changes
`{"kinds": [1851], "#K": ["osnova.highlight"], "#o": [<file ids>]}`, then
those signals by their ids; a team's: `{"kinds": [30852], "#k":
["osnova.highlight"], "#h": [<team>]}`.

## `osnova.artifact`

A page an AI made, kept with its own look: a review, a catch-up, research
(*added 2026-12-15*; records
[an-ai-made-page-is-a-document-with-blocks-a-person-can-mark](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-ai-made-page-is-a-document-with-blocks-a-person-can-mark.md)
and
[an-ai-made-page-is-an-artifact-and-every-signal-its-maker-marks-is-made-on-the-page](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-ai-made-page-is-an-artifact-and-every-signal-its-maker-marks-is-made-on-the-page.md)).
People read it, comment on its passages and mark them as signals, as in a
document. Upstream Buzz's NIP-AR uses "artifact" for its own channel records
(`kind:45010`, [KINDS.md](KINDS.md)); an `osnova.artifact` is not one of them.

Its first record is a `kind:30852` with `["k", "osnova.artifact"]`, its team
as its `h`, and its title (and summary) as first values ([SPEC §6.1](SPEC.md)).
Its text is an HTML body, `estiva-html-1`: safe HTML and CSS kept to a
published allowlist, every block with a `data-block` id
([SPEC §13.7](SPEC.md)). A reader that does not draw the format shows its title
and summary, never the source ([SPEC §13.4](SPEC.md)). No app shares a
`describe` action for it yet: its text is changed by the app or agent that
saves it, which turns the passages its maker marked into signals
(`osnova.highlight`, above) and comments, and never undoes a person's review
([SPEC §13.7](SPEC.md), "Saving").

| field | tag | value |
| --- | --- | --- |
| `title` | — | its name, one line |
| `summary` | — | its short line ([SPEC §6.12](SPEC.md)) |
| `description` | — | its page, `estiva-html-1` ([SPEC §13.7](SPEC.md)), with an `imeta` per picture from the file store |
| `archived`, `deleted` | — | as on any file ([SPEC §6.5](SPEC.md)) |

A team's Artifacts: `{"kinds": [30852], "#k": ["osnova.artifact"], "#h":
[<team>]}`. A list reads their titles and summaries, never their text
([SPEC §6.13](SPEC.md)).

It is shared, like a signal: no app claims it, every app reads it built in and
shows it where it is used, and the app declaring the `document` aspect (Leaf)
draws its whole page, the reader of last resort ([SPEC §6.1](SPEC.md),
*Estiva's shared types are the protocol's, not an app's*; *added
2026-12-16*). A search finds one by the words of its
current title, summary and text, its text as [SPEC §13.7](SPEC.md) reads a
block's text, asked with `"#k": ["osnova.artifact"]` ([SPEC §6.13](SPEC.md)).

## Why projects and issues are not git's

Nostr already has issues and projects for code: NIP-34's issue (`kind:1621`)
and the NIP-MP project (`kind:30621`). Buzz's own Projects screen uses NIP-34
issues. Osnova does not, for three reasons
([a-file-is-its-fields-each-kept-in-order-by-the-relay](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-file-is-its-fields-each-kept-in-order-by-the-relay.md),
rejected alternatives):

- **A NIP-34 issue cannot be edited.** A `kind:1621` is a regular event: its
  title and text are fixed when it is written. Osnova's issues are changed by
  everyone working on them, field by field, all their life.
- **A NIP-34 issue needs a repository.** It names the git repository it is
  about, and is read by whoever reads that repository. Osnova's issues live in
  a team, and the team's members are who reads them
  ([SPEC §3.1](SPEC.md)); most work a company tracks has no repository.
- **A NIP-MP project is replaced whole, by its author.** A `kind:30621` is
  addressable, so only the person who wrote it can change it, and every change
  carries the whole project. That is the shape [SPEC §6.1](SPEC.md) rules out
  for anything several people change, and the whole-file shape the record
  above turned down.

Git itself, as the store for a file, splits the file across a second store with
its own access, beside the relay's. A project or an issue is its fields on the
relay, like every other file.
