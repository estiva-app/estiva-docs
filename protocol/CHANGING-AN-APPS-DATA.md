# Changing an app's data

> **Status: proposal.** Manifests exist and are in use. Versions, steps and
> upgrades are not built yet, and this page is not part of the
> [specification](SPEC.md).

An app's data changes shape over time: one assignee becomes several, hours
become minutes. In Osnova, apps from different makers work on the same files, so
such a change reaches further than the app that makes it.

This page describes how an app changes its data without breaking the other apps
or the files a company already has. It comes down to three rules:

1. **Whoever owns the data publishes the change**, with *steps* that say how to
   get from the old shape to the new one. An app does it in its manifest.
2. **Every app reads the current manifest** and applies the steps. Most apps show
   other apps' files as widgets, which follow the change by themselves.
3. **The relay refuses the old shape** once it is replaced, so there is only one
   current shape to write.

## Background

- **A company has one server, called a relay.** It stores the company's data,
  and every app reads and writes there.
- **People work in teams.** Most are open to the whole company. A private team
  can be read only by its members, and the relay enforces that.
- **A file is a set of fields.** An issue, a project or an invoice starts with
  one record. After that, each edit is a new signed event: "set `status` to
  `done`". Events can't be edited afterwards. The newest value of each field is
  the current one.
- **An app writes only the fields it changes.** Saving a title never touches the
  other fields, including those the app doesn't know.
- **The relay keeps changes in order.** If two people change the same field from
  the same starting point, the second write is refused as a conflict.

## The manifest

Each app publishes a **manifest**: one public document that says which types of
file it handles, how to show one, and what can be done to it. For example, this
is how Ship, a project tracker, declares "change the status of an issue"
(shortened):

```jsonc
{
  "vocabularies": {
    "issueStatuses": [
      { "value": "todo", "label": "Todo", "colour": "neutral", "stage": "open" },
      { "value": "done", "label": "Done", "colour": "green", "stage": "done" }
    ]
  },
  "actions": [
    {
      "id": "set-issue-status",
      "label": "Change status",
      "appliesTo": "30851",                          // an issue
      "emits": { "kind": 1851, "field": "status" },  // the event to write
      "input": { "type": "string", "enum": "issueStatuses" }
    }
  ]
}
```

A chat app reads this and shows the issue as a card with a working status menu,
with no code about Ship. An AI agent reads the same document and knows what it
may do.

Today a manifest has no version, and the rule is to only add. A breaking change
makes a new type of file, which every app has to learn before it shows those
files. The rest of this page is about lifting that limit.

## Who owns what

Every property has one owner, and only the owner can change it.

| Layer | Examples | Who can change it |
| --- | --- | --- |
| **Core** | People, teams, who is a member | Osnova. The relay itself relies on it |
| **Common types** | Project, issue, document: a title, a status, an assignee | Osnova, in its [directory of types](TYPES.md) |
| **An app's additions to a common type** | Ship adds milestones to projects, and could add an estimate to issues | The app that added them |
| **An app's own types** | An invoice, a salary review | The app that defined them |
| **A company's own options** | Its names for an issue's statuses | The company |

- **An app can add to a common type, but not change it.** Ship can give an issue
  a milestone. It can't change what an issue's assignee is.
- **Other apps rely on the common part.** They may show an app's additions under
  that app's name, or leave them out.
- **An addition can become common.** When several apps need the same one, Osnova
  adds it to the common type, with a step from the app's property to the new one.

### Replacing an app or using two

A company replaces Ship with another project tracker, or uses both side by side.
The other tracker opens the same projects and issues, with their titles,
statuses and assignees, because those are common. Nothing is exported or
imported.

It doesn't use Ship's milestones. They stay in the files, and the other tracker
doesn't touch them when it saves. If the company goes back to Ship, they are
still there. (Today the directory still lists milestones among the common
properties.)

## Publishing a change

An issue in Osnova's common type has one assignee, and it should have several.
Osnova publishes a new version of the type:

```jsonc
// One permanent record per version. The names in this example are a sketch.
{
  "type": "osnova.issue",
  "version": 7,
  "properties": {
    "assignees": { "label": "Assignees", "type": "people" }
  },
  "steps": [
    { "step": "one-to-many", "from": "assignee", "to": "assignees" }
  ]
}
```

An app does the same for what it owns. If Ship had estimates in hours and wanted
minutes, it would publish a version with one step that converts them, and its
manifest would point to it.

- **A version is never edited** after it is published. A mistake is corrected by
  the next version.
- **A property that changes gets a new id**, and an id is never used again with
  another meaning. The id alone says which shape a value has.
- **Steps contain no code.** They come from a short list in the specification,
  with test cases, so an app can apply them with the shared library or without.
- **Most releases need no step.** A new optional property, a new option or a new
  label is only an addition.

### The steps

Each step works in both directions. Widgets only need the way forward, from old
values to the new shape. The way back is for an app whose own code still uses
the old shape.

| Step | Example | What code written for the old shape gets |
| --- | --- | --- |
| Renamed | `lead` → `owner` | The same value |
| Merged | "Urgent" and "High" → "High" | "High"; if it saves "Urgent", "High" is stored |
| Converted | Hours → minutes | 100 minutes as 1.67 hours; if it saves 2 hours, 120 minutes are stored |
| One to many | Assignee → assignees | The first person; if it changes them, only they are replaced |
| Many to one | First and last name → name | Read-only: one name can't be divided reliably |
| Default | A VAT number becomes required | Nothing changes |
| Retired | "Estimate" is dropped | Read-only; the value stays in history |

## In a widget

Most apps focus on their own job and show other apps' files as **widgets**. A
calendar shows an issue as a card, with its status and assignee, and lets people
change both there. The calendar has no code about issues. The shared widget
library draws the card from the manifest and picks a control for each property:

```text
 The manifest says                     The card in the calendar shows

 "assignee"   one person        ───→   [ Karel ▾ ]

        version 7 is published

 "assignees"  several people    ───→   [ Karel × ] [ Petra × ] [ + ]
```

When an issue can have several assignees, the card in the calendar gets the control
for several people. It isn't limited to the old shape, and the calendar's
developer does nothing. Issues saved before the change open in the same control,
with their one person in it.

If a manifest asks for a control that an app's copy of the library doesn't have
yet, the card shows the value without letting people change it.

Cards already work this way for a status and for one person. A control for
several people doesn't exist yet.

## In an app's own code

Some apps do more than show a file: they use its data for their own work. A time
tracker from another maker needs to know whose hours to log. It was built when
an issue had one assignee, and its code still asks for `assignee`.

```text
 Time tracker              Shared library                     Relay

 "who is the    ───→  the manifest says that       ───→   assignees:
  assignee?"          assignee is now assignees            karel, petra
                                                               │
 shows Karel    ←───  gives it the first person    ←───────────┘

 "set it to     ───→  replaces Karel,              ───→   assignees:
  Quinn"              leaves Petra alone                   quinn, petra
```

Its developer changes nothing either. For widgets and for code, the library:

1. Reads the newest manifest and any versions it doesn't have yet.
2. Combines the steps from every version into one lookup.
3. Translates old values to the newest shape, and back again only for code that
   asks for an older one. Only the newest shape is ever stored.

Files saved before the change are not rewritten. Their old values are translated
each time they are read.

### When an app's copy of the manifest is old

An app keeps a copy of the manifest and refreshes it regularly. In between, it
may try to write a property that was just replaced. The relay refuses, the
library reads the new manifest and tries again, and the person doesn't notice.

The relay doesn't need to understand schemas for this. It checks the property's
id against the list of replaced ones.

An app that only reads may show an old value until its next refresh.

### What steps can't do

Steps say where data is and how to convert it. They don't redesign another app's
own screens. The time tracker logs hours for one person because it was designed
that way. It can say "Karel and 2 more", but logging hours for all three is a
feature its developer has to build.

## When a step isn't enough

Some changes need information that nobody has recorded. An invoice has one
**Amount** and now needs **Net** and **VAT**, but nothing says which VAT rate
applied to the old invoices. A project's milestones become pages of their own,
and somebody has to create those pages.

For these, the new version carries an **upgrade** that runs once in each
company:

```text
 New version published
        │
        ├─ steps only ─────→ installs by itself, no file is written
        │
        └─ needs an upgrade → the admin sees "212 invoices will change",
                              answers the developer's question
                              ("Which VAT rate for old invoices?"),
                              and runs it now or later,
                              up to the date the version sets
                                   │
                                   ▼
                              the upgrade runs in every team, and the
                              relay starts refusing the old shape
```

- **Companies are kept on the latest version.** An admin can postpone an upgrade
  but not decline it. The developer provides a default answer, used if nobody
  answers by the date.
- **It covers every team, private ones included, and no person gets to read them
  because of it.** Its access is for that one version and ends with the upgrade.
  The admin sees only counts, and it writes only to the team it read from.
- **It runs inside the company's own workspace**, next to the relay, closed off
  from the internet, so that the developer never receives a company's data.
- **It can stop and run again** without doing anything twice.
- **It is visible.** Each team's history names the app, the version and who
  approved it.

Afterwards, a widget shows Net and VAT as two fields. Code that still asks for
Amount gets the two added together, read-only, and its app needs an update to
change them. That is why an upgrade is announced with a date, while a step can
take effect at once.

## Common changes

| Change | Example | How it is handled |
| --- | --- | --- |
| Rename a label | "Todo" → "To do" | Edit the manifest |
| Add an optional property or option | Milestone; priority "Critical" | Edit the manifest |
| Add an input to an action | "Add issue" also asks for a due date | Edit the manifest; new inputs are optional |
| Change a property's id | `lead` → `owner` | Step |
| Merge options | "Urgent" and "High" → "High" | Step |
| Change a unit or format | Hours → minutes | Step |
| Allow several values | Assignee → assignees | Step |
| Combine properties | First and last name → name | Step |
| Make a property required | Every invoice needs a VAT number | Step, with a default |
| Remove a property | "Estimate" is dropped | Step |
| Split a property or option | Amount → Net and VAT | Upgrade |
| Turn a property into files | A milestone gets a page | Upgrade |

A new version never changes the options a company has replaced with its own.

## What each developer does

| | What they do |
| --- | --- |
| **The owner of the data that changes** | Publishes one version with its steps, and an upgrade only when no step fits |
| **An app that shows widgets** | Nothing. The shared library picks the new control |
| **An app whose own code uses the property** | Nothing after a step, until it wants to use the new shape. An update after an upgrade, if it edits the property |
| **An app that doesn't use the shared library** | Applies the steps itself, as the specification describes |

Always reading the current manifest is a requirement of the protocol, not a
recommendation. The relay enforces it for writing. For reading, it is one of the
things to check when an app is reviewed before companies can install it.

## Why it works this way

| Usual approach | Why it doesn't fit |
| --- | --- |
| Run API v1 and v2 side by side on the server | No app's server sits between the data and the reader; apps read events directly |
| Migrate the database | Each company has its own relay, and signed events can't be rewritten |
| Only ever add | It is simple, but every breaking change creates another type, and apps that haven't learned it show nothing |
| Write migrated values to every file | Even a rename would write to every file in every company, and people would see edits nobody made |
| Let an AI read the new API | It works for agents. It doesn't help a designed screen, or data stored in the old shape |

Similar ideas exist elsewhere. [Stripe](https://stripe.com/blog/api-versioning)
writes each breaking change as a small translation, on its own server.
[Cambria](https://www.inkandswitch.com/cambria/), a research project by Ink &
Switch, translates between schemas in both directions, and is the closest to
this design.

## Tested so far

A model of this design was run with an old and a new app editing the same issue,
including edits at the same moment, an outdated manifest, and three changes in a
row with one to many in the middle. 3,600 random edits by three generations of
apps all gave the right result. An earlier test read 1,540 files through 200
steps in about 20 ms on one computer.

Not tested yet: a widget changing its control, two independently written libraries, the relay refusing replaced
properties in production, a real upgrade, and speed on a phone.

## Open questions

- **When does an app's addition become common?** Too early, and the common types
  fill up with one app's ideas. Too late, and every tracker has its own
  milestones.
- **How far ahead must an upgrade be announced?** Too short breaks other apps.
  Too long holds everyone back.
- **What about a wrong step?** The original values survive, so the next version
  can correct how they are read. Values people saved while seeing wrong ones
  can't be repaired automatically. Trying the steps on a company's own files
  before installing would catch many mistakes.
