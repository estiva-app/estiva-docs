# Changing an app's data

> **A proposal, not part of the specification.** The manifest below exists and
> is in use. Versions, steps and upgrades are not built and not decided. The
> page is here to be argued with: what we would most like feedback on is
> [at the end](#where-we-want-pushback).

Several apps from different makers work on the same company data. One of them
changes the shape of that data. What happens to the files already stored, and
to every other app that reads them?

With a normal public API this is the painful part: you version it, keep old
versions running, and chase customers to move. Internal APIs are easier because
one team deploys both sides. In Osnova every shared type is a public contract,
so the question can't be avoided. This page is our proposed answer.

## Osnova in one minute

- **A company has one server, called a relay.** It stores the company's data,
  and every app reads and writes there. Apps don't integrate with each other
  one by one.
- **Everything stored is a signed event** ([Nostr](https://github.com/nostr-protocol/nips)).
  It can't be edited afterwards, so you always know who did what.
- **A file is a set of fields.** An issue, a project or an invoice starts with
  one record. After that, each edit is a new event: "set `status` to `done`".
  The newest value of each field is the current one.
- **An app writes only the fields it changes.** An app that has never heard of
  a field can't wipe it by saving, as often happens when a client sends back a
  whole object.
- **The relay doesn't check schemas.** It checks signatures, access and order.
  If two people change the same field from the same starting point, the second
  write is refused as a conflict.

## The manifest today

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

A chat app can read this and show the issue as a card with a working status
menu, with no code about Ship. An AI agent reads the same document and knows
what it may do. That part is close to MCP: the reader looks at the current
description instead of being built against a fixed one.

**What works today: adding.** We added milestones to projects and issues in
December 2026. The other apps and the relay needed no change. Apps that don't
know milestones show the same issues without them, and can't damage them.

**What doesn't:**

- There is no version. A new manifest replaces the old one, and nothing says
  how the data used to look.
- There is no rule for changing or removing a property.
- A manifest describes what its app chooses to show, not every property. Ship's
  doesn't mention milestones, so another app can't discover them from it.

## Why the usual answers don't fit

| Usual answer | What it relies on | Why it doesn't work here |
| --- | --- | --- |
| Run API v1 and v2 side by side, translate on the server | A server you control | There is none between the data and the reader; apps read events directly |
| Migrate the database | Access to the database, and the right to rewrite rows | Each company has its own relay, and signed events can't be rewritten |
| Deploy both sides together | One team | The other side is somebody else's app |
| Let an AI read the new API (MCP) | The reader is a model | It works for agents. It doesn't help a hand-built screen, or data already stored in the old shape |

## The proposal

**The way to change data travels with the app.** A developer publishes a new
version: the new shape, and the *steps* that lead to it from the previous
version. Every reader applies the steps. Stored data stays as it is.

As an example, an issue has one `assignee`. Ship wants several.

```jsonc
// One permanent record per version. Never edited after it is published.
// The manifest points to the newest. Field names here are only a sketch.
{
  "version": 7,
  "supports": 5,              // older versions still kept working
  "properties": {
    "assignees": { "label": "Assignees", "type": "people" }
  },
  "steps": [
    { "step": "one-to-many", "from": "assignee", "to": "assignees" },
    { "step": "merge", "on": "status", "map": { "qa": "review" } }
  ]
}
```

### The rules

1. **The steps are a short, fixed list in the specification, with no code:**
   renamed, merged, converted (such as hours to minutes), one to many, many to
   one, default, retired. The specification defines each one and comes with
   test cases, so an app can apply them without using our library.
2. **A property that changes gets a new id**, and an id is never reused with
   another meaning. An app that missed an update may miss a value. It never
   reads hours as minutes.
3. **Each app numbers only its own properties.** One issue can hold properties
   from a tracker, an HR app and the company itself. A file therefore has no
   version of its own; the property's id already says which shape a value has.
4. **Most releases need no step.** A new optional property, option or label is
   only an addition.

### Reading

1. Read the newest manifest, and any version records you don't have yet. They
   never change, so each is fetched once.
2. Combine all the steps into one lookup: old id → current id and how to
   convert the value.
3. For each field of a file, use the lookup. If a property has values under
   both an old and a new id, the newest one wins.

The number of steps hardly matters after the first read. In a test, 200 steps
were 14 KB, and reading 1,540 files that were all in the oldest shape took
about 20 ms on one computer.

### Writing: keep the old property up to date

Our first idea was to translate only when reading. We tested an old app, which
knows nothing about the change, and a new app on the same issue. It went wrong
in five of eight cases:

| What happens | Translate only when reading | Also write the old property |
| --- | --- | --- |
| A new app opens an old issue | Right | Right |
| A new app adds a second person; an old app looks | Right | Right |
| A new app removes the first person; an old app looks | **Still shows them** | Right |
| An old app replaces the person it sees | **Everyone else is lost** | Right: only that person is swapped |
| A new app then adds a third person | **The lost person stays lost** | Right |
| An old app clears the assignee | **Everyone is removed** | Right: only that person |
| Both edit at the same moment | **One silently wins** | Right: the second is refused and tries again |
| An old app edits the title | Right | Right |

So while an older version is supported, a new app sets both properties in one
event:

```text
set  assignees:petra  true
set  assignee         karel      ← what an old app still sees
```

One event is accepted or refused as a whole. An old app that writes from
outdated data is therefore refused by the ordinary conflict check. We confirmed
this on a production relay, with no change to the relay. When the old app does
change `assignee`, a new app can tell whom it replaced and leaves the others
alone.

## When a step isn't enough

Some changes need data that nobody has yet. No rule can decide which old
"Done" issues were "Shipped" and which were "Released", and a milestone can't
become a page of its own unless somebody creates that page.

For these, an app update carries an **upgrade** that runs once in each company:

```text
 New version published
        │
        ├─ steps only ─────→ installs by itself, no file is written
        │
        └─ changes data ───→ an admin sees "38 files will be created",
                             answers the developer's question if there
                             is one ("What should Done become?"),
                             and approves once
                                   │
                                   ▼
                             the upgrade runs in every team
```

- **It runs inside the company's own workspace**, next to the relay, and can't
  send data out. The developer never receives a customer's data.
- **It covers private teams, and no person gets to read them.** The access is
  for that one version and ends with the upgrade. The admin sees only counts.
- **It can stop and run again.** In a test, two people ran the same upgrade at
  the same moment. One was refused, and the file was created once.
- **It is visible.** Each team's history names the app, the version and who
  approved it.
- **New apps must cope with a half-finished upgrade**, because people keep
  working while it runs.

## Common changes

| Change | Example | How it is handled |
| --- | --- | --- |
| Rename a label | "Todo" → "To do" | Nothing to do; the id stays |
| Add an optional property or option | Milestone; status "Blocked" | Nothing to do |
| Add a required property | Every invoice needs a VAT number | Step: a default, or shown as missing |
| Remove a property | Drop "Estimate" | Step: retired; hidden in forms, kept in history |
| Change a property's id | `lead` → `owner` | Step: renamed |
| Merge options | "QA" and "Review" → "Review" | Step: merged |
| Change a unit or format | Hours → minutes | Step: converted |
| One → many | Assignee → assignees | Step; an old app sees and swaps one person |
| Many → one, or combine | First and last name → name | Step, one way only: an old app can show the value but not edit it |
| Split an option or a property | "Done" → "Shipped" or "Released" | Upgrade |
| A property becomes its own file | A milestone gets a page | Upgrade |
| Change an action | "Add issue" gets a new input | New inputs are optional; the action keeps its id |

## What it costs a developer

| You are | You do |
| --- | --- |
| Changing your own app's data | Publish one version with its steps, and write both properties while you support the old version. Write an upgrade only when no step fits |
| Reading another app's data in a generic card, form or agent | Nothing |
| Reading it in a screen you built by hand | Nothing, until you want to use the new property or the old version stops being supported |

This doesn't make breaking changes free. It moves the work to the one developer
who makes the change, instead of everyone who reads the data.

## What we borrowed

- **[Stripe](https://stripe.com/blog/api-versioning)** writes each breaking
  change as a small translation, so old customers keep working. It does this on
  its own server; here every reader does it.
- **[Cambria](https://www.inkandswitch.com/cambria/)**, a research project by
  Ink & Switch, translates between schemas when reading. It is the closest to
  this proposal, and it also found that one to many can't be made perfect.
- **[AT Protocol](https://atproto.com/guides/lexicon)** allows only optional
  additions. Anything else gets a new name. That is simpler, but files under
  the new name are missing from every app that hasn't learned it.
- **Nostr** changes small things in place and gives big changes a new number.
  We found no migration rules, so apps often have to read both shapes for good.

## Known limits

- An old app can only swap the one person it shows. It can never set several.
- When an old version stops being supported, apps still on it show outdated
  values, so they need to say that they must be updated.
- A wrong step is wrong in every app at once. No stored data changes, so the
  fix is to publish another version.
- Published steps must stay readable for as long as files depend on them.
- Content encrypted so that even the relay can't read it can't be upgraded
  centrally. It waits until a member opens the app.

**Not tested yet:** two independently written apps applying the same steps, a
one-to-many step in the middle of a long chain, a large upgrade, and speed on a
phone.

## Where we want pushback

1. **Is the list of steps right?** Which change from your own experience does it
   not cover?
2. **Is writing both properties acceptable?** It is what keeps old apps correct,
   but every developer has to do it for as long as they support the old version.
3. **How does a developer know when to drop an old version?** They can't see who
   else reads their data. Should the company's workspace report which versions
   are still in use?
4. **Would you trust upgrades from an outside developer**, running in your
   workspace after an admin approves? What would you want to see first?
5. **Is this better than only ever adding?** That is the simplest rule, and
   other protocols live with it.
6. **What breaks first** when there are fifty apps instead of four?
