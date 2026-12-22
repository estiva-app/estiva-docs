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
- **People work in teams.** Most teams are open to the whole company. A private
  team can be read only by its members, and the relay enforces that. Admins look
  after the company's workspace, which is all its teams and apps together.
- **Everything stored is a signed event** ([Nostr](https://github.com/nostr-protocol/nips)).
  It can't be edited afterwards, and it carries the key that signed it.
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
December 2026. The chat app, the documents app and the relay kept working
without a change. Apps that don't know milestones show the same issues without
them, and don't damage them.

**What doesn't:**

- There is no version. A new manifest replaces the old one, and apart from two
  narrow cases nothing says how the data used to look.
- Today's rule is to only add. Any breaking change to a shared type makes a new
  type, and every app has to learn it before it shows those files.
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
version. Apps that know the steps apply them when they read. Older apps keep
working because the old property is kept up to date for them. Nothing already
stored is rewritten.

Below, an *old app* is any app, from any maker, that doesn't know the change
yet. A *new app* does.

As an example, an issue has one `assignee`. Ship wants several.

```jsonc
// One permanent record per version. Never edited after it is published.
// The manifest points to the newest. Field names here are only a sketch.
{
  "version": 7,
  "supports": 5,              // the oldest version still kept working
  "appliesTo": "30851",       // an issue
  "properties": {
    "assignees": { "label": "Assignees", "type": "people" },
    "estimateMinutes": { "label": "Estimate", "type": "number" }
  },
  "steps": [
    { "step": "one-to-many", "from": "assignee", "to": "assignees" },
    { "step": "convert", "from": "estimateHours", "to": "estimateMinutes", "times": 60 }
  ]
}
```

### The rules

1. **The steps are a short, fixed list in the specification, with no code:**
   renamed, merged, converted (such as hours to minutes), one to many, many to
   one, default, retired. The specification would define each one and come with
   test cases, so an app can apply them without using our library.
2. **A property that changes gets a new id**, and an id is never reused with
   another meaning. The same goes for the options of a property: once `qa` is
   merged into `review`, `qa` never comes back as something else. An app that
   missed an update may then miss a value, but it doesn't read hours as minutes.
3. **Each property has one owner**, the app that defined it, and only the owner
   publishes steps for it. One issue can hold properties from a tracker, an HR
   app and the company itself, so a file has no version of its own. The
   property's id says which shape a value has.
4. **Most releases need no step.** A new optional property, option or label is
   only an addition.

### Reading

1. Read the newest manifest, and any version records you don't have yet. They
   never change, so each is fetched once.
2. Combine all the steps into one lookup: old id → current id, and how to
   convert the value.
3. For each field of a file, use the lookup. If a property has values under
   both an old and a new id, the newest one wins. Clearing a property is also a
   change, with an empty value, so it wins in the same way.
4. **One to many is the exception.** An old app that sets `assignee` later than
   the list was changed means "swap the person I can see", not "this is the
   whole list". The last change made by a new app says who that person was, so
   only they are replaced.

In one test, 200 steps were 14 KB, and reading 1,540 files that were all in the
oldest shape took about 20 ms on one computer. Those steps renamed, merged and
converted values.

### Writing keeps the old property up to date

Our first idea was to translate only when reading. We modelled an old app and a
new app working on the same issue, and it went wrong in five of eight cases:

| What happens | Only translate | Write both |
| --- | --- | --- |
| A new app opens an old issue | Right | Right |
| A new app adds a second person; an old app looks | Right | Right |
| A new app removes the first person; an old app looks | **Still shows them** | Right |
| An old app replaces the person it sees | **Everyone else is lost** | Right: only that person is swapped |
| A new app then adds a third person | **The lost person stays lost** | Right |
| An old app clears the assignee | **Everyone is removed** | Right: only that person |
| Both edit at the same moment | **One silently wins** | Right: the second is refused and tries again |
| An old app edits the title | Right | Right |

So while an older version is supported, whoever writes the new property also
sets the old one, in the same event. Here Karel was the only assignee and
somebody adds Petra:

```text
set  assignees:karel  true       ← copied from the old property, once
set  assignees:petra  true
set  assignee         karel      ← what an old app still sees
```

One event is accepted or refused as a whole. An old app that writes from
outdated data has its change to `assignee` refused as an ordinary conflict. We
ran the main cases, including that refusal, on a production relay, and the relay
needed no change.

## When a step isn't enough

Some changes need data that nobody has yet. No rule can decide which old
"Done" issues were "Shipped" and which were "Released", and a milestone can't
have a page of its own until somebody creates that page.

For these, an app update would carry an **upgrade** that runs once in each
company. It doesn't rewrite history either. It adds new changes and new files.

```text
 New version published
        │
        ├─ steps only ─────→ can install by itself, no file is written
        │
        └─ changes data ───→ an admin sees "38 files will be created",
                             answers the developer's question if there
                             is one ("What should Done become?"),
                             and approves once
                                   │
                                   ▼
                             the upgrade runs in every team
```

None of this is built. These are the requirements we would hold it to:

- **It runs inside the company's own workspace**, next to the relay, closed off
  from the internet, so that the developer never receives a customer's data.
- **It covers private teams, and no person gets to read them because of it.**
  Its access is for that one version and ends with the upgrade. The admin sees
  only counts. What it writes stays in the team it was read from.
- **It can stop and run again** without doing anything twice. We tested only the
  building blocks: when two people claim the same piece of work, one is refused,
  and a file with the same id can't be created twice.
- **It is visible.** Each team's history names the app, the version and who
  approved it.
- **New apps cope with a half-finished upgrade**, because people keep working
  while it runs.

**Why not do this for every change?** We could always add the migrated values to
every file and skip translating. Then every small change writes to every file in
every company and needs an approval, old and new values drift apart as soon as
an old app writes again, and people see edits nobody made. We would rather keep
that for changes where nothing else works.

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
| Many → one, or combine | First and last name → name | Step, one way only: a new app can't fill the two old properties from one name |
| Split an option or a property | "Done" → "Shipped" or "Released" | Upgrade |
| A property becomes its own file | A milestone gets a page | Upgrade |
| Change an action | "Add issue" gets a new input | New inputs are optional; the action keeps its id |

## What it costs a developer

| You are | You do |
| --- | --- |
| Changing your own app's data | Publish one version with its steps, and an upgrade only when no step fits |
| Reading or writing another app's data in a generic card, form or agent | Nothing for each change, once your app or library knows the steps |
| Reading it in a screen you built by hand | Nothing, until you want the new property or the old version stops being supported |
| Writing it from a screen you built by hand | Nothing while you write the old property. Once you write the new one, write both |

This doesn't make breaking changes free. It moves most of the work to the
developer who makes the change.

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

## Problems we haven't solved

- **An old app after an upgrade.** "Done" was split into "Shipped" and
  "Released". The next day an old app sets an issue to "Done". Somebody or
  something has to decide again.
- **An app older than the oldest supported version** can still write, because
  the relay doesn't check schemas. Should its writes be ignored, shown as a
  conflict, or refused by the relay?
- **A wrong step is wrong in every app at once.** The original values are still
  there, so a new version can correct how they are read. Values people wrote
  while seeing the wrong ones stay wrong.
- **Two changes to one property** within the supported versions mean writing
  three ids instead of two.
- **More conflicts.** Two people adding different assignees at the same moment
  also both set `assignee`, so one of them is refused and has to try again.
- **Conversions can lose precision.** 100 minutes is 1.67 hours. If an old app
  rounds that and saves it, the exact value is gone.
- **Options a company has changed itself.** A company can already define its own
  statuses, and then no app may change them. A step from the app can't apply
  there, so an admin has to decide.

**Not tested yet:** two independently written apps applying the same steps, a
one-to-many step in the middle of a long chain, a large upgrade, and speed on a
phone.

## Where we want pushback

1. **Is this better than only ever adding?** That is the rule today, it is the
   simplest one, and other protocols live with it.
2. **Is writing both properties acceptable?** It keeps old apps correct, but
   everyone who writes the new property has to do it for as long as the old
   version is supported.
3. **Would you trust every app to apply the steps in the same way?** Test cases
   help, but nothing enforces them.
4. **How does a developer know when to drop an old version?** They can't see who
   else reads their data. Should the company's workspace report which versions
   are still in use?
5. **Would you trust an upgrade from an outside developer**, running in your
   workspace after an admin approves it? What would you want to see first?
6. **Which change from your own experience** does this not cover?
