# An app changes the shape of its data by publishing a new version with steps from the one before, which every app applies when reading, and an app update changes stored files only where no step can

- Date: 2026-12-22
- Status: Proposed
- Area: Files

## Who it affects

A developer at another company who wants an issue to have several assignees
instead of one publishes one new version of their app. Every existing issue
shows its person in the new shape at once, and an app that has not been updated
goes on showing one correct person and can change them. They contact no other
developer and run nothing in a customer's workspace.

Miky and Katerina never see an issue missing because one app is newer than
another. An admin is asked only when an update has to change their files.

It came up on 22 December, thinking through how a schema change works when many
companies' apps share the data. Miky asked for
migration rules beside a version, in the protocol and not only in our library,
and for the changes a rule cannot make to happen during the app's update.

## Context

- Adding works today. Milestones were added on 7 and 8 December with no change
  in Peek, Leaf or the relay.
- Nothing covers changing or removing a property. A manifest has no version,
  and it is replaceable, so a relay keeps only the newest.
- A shared type "changes only compatibly; a breaking change is a new" type
  ([a-files-type-is-a-shared-meaning-any-app-extends](a-files-type-is-a-shared-meaning-any-app-extends.md)).
  Translating old data when it is read was "neither taken nor turned down"
  there.
- What a person signed cannot be rewritten by anyone else, and a developer
  cannot reach another company's relay.
- One file holds properties of several apps, so a file has no one version.
- Tested on 22 December, an old app that knows nothing of the change beside a
  new one. When the new app writes only the new property, the old app shows a
  person who was taken off, and its next edit loses the others: five of eight
  cases went wrong. When the old app reads the current manifest and the steps
  work in both directions, all were right with only the new property stored, as
  were 3,600 random edits by three generations of apps.
- 200 steps are 14 KB, and are combined once into one lookup per property.

## Decision

Proposed:

- **An app, and each shared type, numbers its versions.** Each version is a
  permanent record of its own, holding the steps from the version before, and
  the manifest names the newest. A version that only adds needs no step.
- **The steps are a short fixed list in the specification, with no code**:
  renamed, merged, converted, one to many, many to one, default, retired. The
  specification says what each does and carries test cases, so an app applies
  them with our library or without it.
- **Every app reads and writes another app's data through its current manifest.**
  This is a rule of the protocol, met by the shared library or an app's own
  code, and checked when an app is reviewed. Miky, 22 December: "That's the
  whole point. All apps on the protocol needs to read the manifest."
- **Most apps show another app's files as widgets, and a widget follows the
  newest shape.** The shared library picks each control from the manifest, so
  when a property goes from one person to several, a card in a calendar offers
  the control for several. The calendar changes nothing (Miky, 22 December).
- **Each step also works backwards, for an app whose own code uses the
  property.** An app built for the old shape goes on reading and saving it. Only the newest shape is stored, and steps change no
  stored file. Where a step has no way back, such as two names made into one,
  the old shape is read-only.
- **A property that changes gets a new id**, and an id is never used again with
  another meaning. A list keeps its people's places, so an old app that swaps
  the one person it shows goes on showing the new one.
- **The relay refuses a write to a replaced property.** It knows only the list
  of replaced ids, not schemas. An app with an outdated manifest reads the new
  one and tries again.
- **Where no step can do it**, such as an invoice's amount splitting into net and
  VAT, or a property becoming files, the version carries an upgrade that runs in
  each company and is announced with a date. An admin sees what will change,
  answers the developer's question if there is one, and runs it now or later, up
  to that date; a default answer is used if nobody gives one. Miky: "force
  companies to be on latest versions of the app". The old shape is refused from
  then on. An update with steps only installs by itself. An upgrade can stop and
  run again.
- **One approval covers every team, private ones included, and lets no person
  read them.** The upgrade has access for that one version and only while it
  runs. It runs inside the company's own workspace, beside the relay, and can
  send nothing out: not in the admin's browser, nor on the developer's server.
  The admin sees counts, and each team's history names the app, the version and
  who approved it. It writes only to the team it read from.
- **Every property has one owner, and only the owner publishes its steps**
  (Miky, 22 December). Osnova owns the core, such as people and teams, and the
  common types, such as projects and issues. An app owns what it adds to a
  common type, and its own types; it cannot change a common property. A company
  owns the options it replaced with its own. These are the layers of
  [a-files-type-is-a-shared-meaning-any-app-extends](a-files-type-is-a-shared-meaning-any-app-extends.md).
- **Another app relies only on the common part.** A company that replaces Ship,
  or uses a second tracker beside it, keeps its projects and issues; Ship's
  additions stay in the files untouched.
- **An app's addition becomes common** when several apps need it, by a step from
  the app's property to the common one.
- **Milestones are Ship's addition**, not common properties (Miky, 22 December).
- No step changes who can read a file.

If accepted, "a breaking change is a new type" is narrowed to changes of what
the type itself is, and "read and written by the team's members only"
([a-private-team-has-a-front-room-and-an-inside-room](a-private-team-has-a-front-room-and-an-inside-room.md))
gains this one exception, for an approved upgrade. The line that milestones are
"optional properties of the shared project and issue types", "not Ship's own"
([a-milestone-is-a-property-of-its-project-and-an-issue-names-the-one-it-is-in](a-milestone-is-a-property-of-its-project-and-an-issue-names-the-one-it-is-in.md))
is superseded; the rest of that record stands.

## Rejected alternatives

None yet; these are the other options on the brief.

- **Only add.** A breaking change is a new type, and each app reads both in its
  own code. Nothing to build. Files of the new type are missing in every app
  that has not learned it, and types multiply.
- **The update rewrites every file.** No rules for reading. Every ordinary
  change writes to every file in every company and needs an approval, and
  an old app shows outdated values.
- **An upgrade waits in a private team until a member opens the app** (the
  agent's first version). Miky, 22 December: an admin should always have a way
  to do it. A company's update would never be known to be finished.
- **A writer also sets the property's former id while the old version is
  supported** (the agent's second version, tested right in all eight cases).
  Every fact is saved once for each older shape, and somebody has to decide when
  that may stop. It served only apps that ignore the manifest.
- **Each property lists its former ids in the manifest** (the agent's first
  suggestion). Miky: "not scalable. Apps can have hundreds of migrations." The
  list grows inside the one manifest a relay keeps, and an old entry is
  rewritten whenever a later change follows it.

## Consequences

- Published steps stay readable for good, once files depend on them. A wrong
  step is wrong in every app at once. Publishing another corrects how the
  original values are read, but not what people wrote while seeing wrong ones.
- The relay needs one new rule, the list of replaced properties, and the shared
  library has to apply the steps.
- An app that only reads can show an outdated value until it reads the manifest
  again.
- Options a company replaced with its own, such as its statuses, are the
  company's, and an app's version does not change them.
- The widget library needs a control for several people; today an input names
  one. A card shows a value read-only when its library lacks the control.
- An app's own screen still needs code before it uses a new property.
- A milestone's id is not a file's id, so if milestones become files the
  project also notes which file each became. The issues need no change.
- A company's workspace needs a place that runs an upgrade shut off from the
  outside. It does not exist yet.
- Milestones move out of the common types in the type directory. How an app's
  own property is marked as its own, and whether milestones get a new id for it,
  is not settled.
- Not decided here: when an app's addition becomes common; how far ahead an
  upgrade is announced; whether an admin may enter a private team and read it;
  how an app signs an upgrade; and how an app is reviewed, installed and
  updated, which is not built.
- Not checked: that a large upgrade marks nothing unread, two independently
  written libraries applying the same steps, and the relay refusing replaced
  properties in production.
