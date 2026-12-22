# An app changes the shape of its data by publishing a new version with steps from the one before, which every app applies when reading, and an app update changes stored files only where no step can

- Date: 2026-12-22
- Status: Proposed
- Area: Files

## Who it affects

A developer at another company who wants an issue to have several assignees
instead of one publishes one new version of their app. Every existing issue
shows its person in the new shape at once, and an app that has not been updated
goes on showing one correct person. They contact no other developer and run
nothing in a customer's workspace.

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
  cases went wrong. When the new app also sets the old property in the same
  change, all eight were right. On production the relay refused the old app's
  outdated write as a conflict, with no relay change; without the old property
  it accepted the same write.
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
- **Steps are applied when reading.** They change no stored file.
- **A property that changes gets a new id**, and an id is never used again with
  another meaning.
- **A writer also sets the property's former id, in the same change, while the
  older version is supported.** An old app's later edit is read as a swap of
  the one person or value it could see.
- **Where no step can do it**, such as one option splitting in two or a
  property becoming files, the update carries an upgrade that runs in each
  company. It waits for an admin, who sees what will change and answers the
  developer's question if there is one. An update with steps only may install
  by itself. An upgrade can stop and run again, and new apps read files it has
  not reached.
- **One approval covers every team, private ones included, and lets no person
  read them.** The upgrade has access for that one version and only while it
  runs. It runs inside the company's own workspace, beside the relay, and can
  send nothing out: not in the admin's browser, nor on the developer's server.
  The admin sees counts, and each team's history names the app, the version and
  who approved it. It writes only to the team it read from.
- **Only the owner of a property publishes its steps**, and no step changes who
  can read a file.

If accepted, "a breaking change is a new type" is narrowed to changes of what
the type itself is, and "read and written by the team's members only"
([a-private-team-has-a-front-room-and-an-inside-room](a-private-team-has-a-front-room-and-an-inside-room.md))
gains this one exception, for an approved upgrade.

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
- **Each property lists its former ids in the manifest** (the agent's first
  suggestion). Miky: "not scalable. Apps can have hundreds of migrations." The
  list grows inside the one manifest a relay keeps, and an old entry is
  rewritten whenever a later change follows it.

## Consequences

- Published steps stay readable for good, once files depend on them. A wrong
  step is wrong in every app at once. Publishing another corrects how the
  original values are read, but not what people wrote while seeing wrong ones.
- Not solved: a company's own statuses are the company's, so an app's step
  cannot change them; after an upgrade splits an option, an old app can still write the
  old one; and an app older than the oldest supported version can still write,
  because the relay does not check schemas.
- Two people adding different assignees at the same moment both set the former
  property, so one is refused and tries again.
- A custom screen still needs code before it uses a new property.
- When an old version is no longer supported, apps still on it show outdated
  values, so an app needs to say it must be updated.
- A milestone's id is not a file's id, so if milestones become files the
  project also notes which file each became. The issues need no change.
- A company's workspace needs a place that runs an upgrade shut off from the
  outside. It does not exist yet.
- Not decided here: whether an admin may enter a private team and read it, which
  is a question of its own; how an app signs an upgrade, whose version counts in a team
  two companies share, how long a version is supported, and how an app is
  installed and updated, which is not built.
- Not checked: that a large upgrade marks nothing unread, two independently
  written apps applying the same steps, and a one-to-many step in the middle of
  a chain.
