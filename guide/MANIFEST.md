# Manifest

A manifest lets people see and use your app's files everywhere they work, not
only in your app.

![An issue from a project tracker shown as a card inside a chat message, with its status and assignee ready to change](images/manifest-card-in-chat.png)

People don't work in one app. They discuss an issue in a chat, plan it in a
document and finish it in a project tracker. With a manifest, the issue is a
real, working thing in all three.

## What it's for

A manifest is one public document that your app publishes. It answers four
questions about your app's files:

| Question | For an issue in Ship, a project tracker |
| --- | --- |
| **What is it?** | It's called an "Issue" |
| **What should people see?** | Its title, a one-line summary, its status and who works on it |
| **What can people do with it?** | Change the status, assign someone, comment, add a new one |
| **What do the choices mean?** | "In Progress" is blue, and it means the work has started |

Other apps read it and do the rest. The chat app above has no code about issues.
It read Ship's manifest and drew the card.

## How it works

```text
  Your app               Workspace              Other apps

  publishes its    ───→  keeps manifests  ───→  read the manifest,
  manifest               and files              show your files
                              ↑                 and actions
                              │                      │
                              └──────────────────────┘
                                a change is saved
                                to the same file
```

- **You describe, others draw.** The manifest says what matters about a file.
  Each app shows it in its own style, with shared widgets.
- **There is one file, not copies.** A status changed in a chat is changed in
  your app too, because both use the same file.
- **People act as themselves.** When Petra changes a status from the chat, it's
  Petra's change, with Petra's permissions.
- **AI agents read the same manifest.** An agent learns what it may do with an
  issue the same way a chat app does.

## Best practices

**Start from what people need elsewhere.** Someone who meets your file in a chat
wants to know what it is, how it's going and what they can do about it. Show
that, and leave the rest for your app.

**Give every file a title and a summary that stand alone.** "Fix the sign-up form
on phones" works anywhere. "Bug 2" works only next to Bug 1.

**Share every action that makes sense outside your app.** Changing a status fits
in a conversation, and renaming fits in a document. Other apps and agents can do
only what you share. Leave out what works only on your own screen.

**Name actions with the words people say.** "Assign" and "Change status" need no
explanation. The same label appears in every app, so choose it once and well.

**Ask only for what you need.** Your form opens in the middle of someone's work
in another app. Require the title, and let the rest wait.

**Say what each choice means, not only what it's called.** A company may rename
"Done" to "Delivered". Because the option also says that the work is finished,
every app still counts it correctly.

**Use a common type when one fits.** Projects, issues and documents already have
a shared meaning, so other apps know them from the first day. Define your own
type only for something new.

**Don't design for one app's look.** A card can be light or dark, wide or narrow,
or read aloud. Describe the content and let each app draw it.

## Examples

These are the real apps, with made-up content. The issue belongs to Ship.

### A card in a conversation

Karel pastes a link to the issue in Peek, a chat app, and it becomes a card.
Nobody has to open Ship to see that Petra is on it. This is the picture at the
top of this page.

**In the manifest:** which fields are the title, the status and the assignee. The
summary comes with every file, so there is nothing to declare.

### An action in a document

![A launch plan in a document app, with the issue's card in the text and its status menu open: Todo, In Progress, Done, Cancelled](images/manifest-status-menu-in-document.png)

The launch plan is a page in Leaf, a document app. The same issue sits between
its paragraphs. The menu shows Ship's own choices, with their names, order and
colours.

**In the manifest:** the list of statuses, and an action that changes the status.

### The change is everywhere

![The same issue in Ship, now Done](images/manifest-issue-in-ship.png)

Karel chooses Done in the document, and Ship shows Done. The card in the chat
does too. Nothing was synchronised, because it's the same issue.

**In the manifest:** nothing more. It comes with the action.

### A form that opens anywhere

![Ship's form for a new issue, open inside the chat app: Title, Description, Summary and Project](images/manifest-add-issue-form.png)

While chatting, Karel remembers something and types "Add issue". Ship's form
opens inside Peek, which has no code for it.

**In the manifest:** an action that creates an issue, with its fields and which
of them are required. It also says that a new issue belongs to a project, so the
form asks for one.

## Changing your data as your app develops

Your app will change. An issue has one assignee today, and next spring it needs
several. This section is about changing the data without breaking the files
people already have, or the apps that show them.

> **Partly planned.** Today you can add to the types your own app defines. Steps,
> versions, upgrades and adding to a type you don't own are
> [a proposal](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-app-changes-its-data-by-numbered-steps-every-reader-applies.md)
> and aren't built.
>
> **Until then,** when an addition isn't enough, add a new field beside the old one
> and keep reading both. If that isn't possible, make a new type.

### Before other people use it

While your app runs only on your computer, change its data as often as you like
and start again with an empty workspace. There is nothing to migrate. Use this
time well: it's the cheapest moment to rename things and to split what should be
separate.

### Once people use it

Most changes are one of three kinds. The first works today, and the other two are
planned:

| | Example | What you do | What people notice |
| --- | --- | --- | --- |
| **An addition** | A new optional field, a new option, a better label | Edit the manifest | The new thing appears |
| **A change with a rule** | One assignee becomes several, hours become minutes | Publish a new version with a *step* that says how to convert | Old files open in the new shape |
| **A change that needs an answer** | An invoice's Amount splits into Net and VAT | Publish a new version with an *upgrade* that runs once in each company | An admin is asked, for example, which VAT rate old invoices had |

A step would look like this, and contain no code:

```jsonc
{ "step": "one-to-many", "from": "assignee", "to": "assignees" }
```

Widgets would follow the change by themselves. Once an issue can have several
assignees, its card in the chat would offer a control for several people (not
built yet), and the chat app's developer would do nothing:

```text
  before    [ Petra ▾ ]
  after     [ Petra × ] [ Karel × ] [ + ]
```

### Best practices for changes

**Prefer adding to changing.** An addition can't break anything.

**Never reuse a name for something else.** If hours become minutes, give the
minutes a new name. An app that missed the change may then miss a value, but it
never shows 120 hours instead of 2.

**Change only what's yours.** Common types, such as issues and projects, belong
to Osnova. The plan is that you can add your own fields to them, but not change
what the common ones mean.

**Try it on real files first.** Run the change on a copy of your own workspace and
look for values that didn't convert.

**Ask an admin only when nobody else knows the answer.** Most updates should need
no question. When you must ask, suggest an answer.

**Tell people before you take something away.** An app that edited the old Amount
needs time to update, so announce an upgrade with a date.

## Build it

| To do this | Read |
| --- | --- |
| Show another app's files for the first time | [Quickstart](QUICKSTART.md) |
| Write a manifest: cards, actions, forms, choices and widgets | [Specification, section 7](../protocol/SPEC.md#7.-cross-app-interoperability%3A-the-projection-manifest) |
| See the common types and their fields | [File types](../protocol/TYPES.md) |
| Register your app, so that it may publish a manifest | [Quickstart, step 1](QUICKSTART.md#1.-ask-us-for-access) |
| Run everything on your computer | [Running locally](../local-dev/RUNNING.md) |

A shortened piece of Ship's manifest, with the status menu from the examples:

```jsonc
{
  "vocabularies": {
    "issueStatuses": [
      { "value": "todo", "label": "Todo",
        "colour": "neutral", "stage": "open" },
      { "value": "in_progress", "label": "In Progress",
        "colour": "blue", "stage": "started" },
      { "value": "done", "label": "Done",
        "colour": "green", "stage": "done" }
    ]
  },
  "actions": [
    {
      "id": "set-issue-status",
      "label": "Change status",
      "appliesTo": "30851",                          // an issue
      "emits": { "kind": 1851, "field": "status" },  // what is saved
      "input": { "type": "string", "enum": "issueStatuses" }
    }
  ]
}
```
