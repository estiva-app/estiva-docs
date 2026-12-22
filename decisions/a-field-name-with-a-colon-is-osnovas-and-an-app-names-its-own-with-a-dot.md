# A field name with a colon is Osnova's, and an app names its own field with a dot, its company's name first

- Date: 2026-12-22
- Status: Accepted
- Decided by: Miky, 22 December 2026, in the session "Osnova schema changes and versioning", asked whether the three rules proposed on issue PEE-124 stand, answering "Accept all three". The Journal entry he accepted: "An app names its own property with a dot, and names with a colon are Osnova's"
- Area: Files

## Who it affects

A developer at an outside company whose HR app keeps a salary band on a
person's file. They have to pick a name for that field, and the name is stored
on the relay with every change. Under this call it is `acme.salary-band`. It
never meets another company's field, and never one Osnova adds later.

It came up on 22 December 2026, when the shared library started to check which
changes a button on a card may make, and had to tell an app's fields from
Osnova's own.

## Context

- A file is its fields, and a field is only a name and its changes
  ([a-file-is-its-fields-each-kept-in-order-by-the-relay](a-file-is-its-fields-each-kept-in-order-by-the-relay.md)).
  Any app may set any field of a file in a team it can write to.
- Osnova already names its own repeated fields with a colon: `member:<person>`,
  `follow:<person>`, `lists:<file>`, `order:<file>`, `look:<file>` and
  `property:<field>` (SPEC §6.14, §7.4, §11.8).
- Types are named with a dot, `osnova.*` for shared ones and `<company>.*` for
  an app's own
  ([osnovas-base-types-keep-their-records-and-every-new-type-starts-named](osnovas-base-types-keep-their-records-and-every-new-type-starts-named.md)).
- No rule said how an app names a field of its own. No outside company has
  stored one yet.

## Decision

- **A name with a `:` is Osnova's.** An app does not name its own field with
  one, and a button on a card does not change one.
- **An app names its own field with a dot**, its company's name first:
  `acme.salary-band`. The dot is a recommendation; the colon is
  refused.
- SPEC §6.2 and §7.3 carry it out, and `@estiva-app/interop` checks it from
  0.147.0.

## Rejected alternatives

- **A list of reserved names.** It grows with every field Osnova adds, and a
  new entry can clash with a name companies already store. The colon settles
  it by the shape of the name, with nothing to look up.

## Consequences

- An app builder knows from the name alone whose a field is.
- Osnova can add fields with a colon at any time without breaking an app.
- **Hard to undo.** Once companies have stored fields, a changed rule means
  rewriting names inside their files.
- *Claude's:* a new Osnova field with neither a colon nor a dot can still meet
  an app's undotted name, because the dot is only recommended.
- *Claude's, and not part of this call:* when a button makes a new file, each
  value is written to the tag of its name. SPEC §7.3 and the library therefore
  also refuse the names of Osnova's own tags there, such as `prev`, and `form`
  as a field to change. A dotted name never meets them.
