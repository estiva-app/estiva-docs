# A file converts into another type in place, keeps every form it has had, and can be turned back; the relay checks only what holds for every type

- Date: 2026-12-01
- Status: Accepted
- Decided by: Miky, in the shaping session of 1 December 2026 for the project "A To-do becomes an issue", on the brief "How a file converts into another type" ([page](briefs/how-a-file-converts.html)): question 1, "Yes, keeps its forms"; and, after the analysis "Can any type convert into any other?" ([page](briefs/any-type-into-any-type.html)), "Yes, go on" to its three relay rules, with which converts are allowed between all types left to the shaping of "Transforming file types"
- Area: Files

> Carries out D6 of
> [every-file-is-an-artifact-the-relay-keeps-in-order](every-file-is-an-artifact-the-relay-keeps-in-order.md)
> ("one convert save changes the type and keeps the id, links, conversation
> and history"), and supersedes its line "allowed only for types whose
> directory entry names the target" as a rule the relay enforces: the relay
> checks no list of types.

## Who it affects

Miky asks Claude to turn a To-do into an issue. The same link opens the
issue, what Katerina said about the To-do is under it, and its history says
it was a To-do. If the wrong To-do was converted, it is turned back in one
step and nothing said in between is lost.

An outside company's relay keeps one current form per file and checks the
same few rules for every type, its own included. It needs no list of which
type may become which, so two companies sharing a team can never disagree
about what a file is.

## Context

- On 29 October Miky accepted convert in place (D6). No mechanism was ever
  written: a file's type is fixed by its first record, the relay refuses a
  second first record with an id any file holds, and a change that names the
  wrong type (SPEC §6.1, §6.2; buzz `crates/buzz-core/src/fields.rs`, 1 Dec).
- A base type is its kind, and the kind is part of the address. The
  conversation, the short link, unread state and what a highlight is about
  name a file by its id alone (SPEC, checked 1 Dec).
- Miky, 1 Dec, on why not a new file: "if you change that file, you keep the
  conversations and the content. If you create a new thing, then you will
  lose it."
- Miky, 1 Dec, on which converts are allowed: "any file can convert to any,
  but obviously it might create some consequences that can't be really
  turned back", and it "needs in-depth analysis" at the scale of "tens of
  different apps and maybe hundreds different files and its properties".
- [a-types-declaration-changes-how-files-are-found-never-what-is-accepted](a-types-declaration-changes-how-files-are-found-never-what-is-accepted.md)
  (Accepted) says the relay never refuses a save because of its type.
- None of this has been tried on a relay. The project's first issue probes it
  before anything is built on it.

## Decision

- **A file keeps every form it has had, and one is current.** A convert is
  one signed save that makes another form current. A convert that names an
  earlier form of the same file makes that one current again.
- **The relay checks only what holds for every type**: it is the same file,
  in the same team, the signer may edit it, it is not deleted, and it is not
  being converted twice at once. It never checks a list of types.
- **A convert never changes who reads a file or which team it is in.**
- **Nothing set on a file is removed by a convert.** The current form reads
  the properties it knows; the others stay on the file, show in its history,
  and are read again when a form that knows them is current.
- **Which converts an app offers** is the app's business, from the type
  directory. Whether any type may become any other freely, each type states
  its own conditions, or a file only grows, and whether "who it is on", "what
  it sits under" and a file's short handle become shared names, is **not
  decided**. It belongs to the shaping of "Transforming file types".

## Rejected alternatives

- **A convert is final.** The simplest rule for every relay. Turned down: a
  mistaken convert could never be fixed, and adding a way back later changes
  every relay.
- **Type is a setting on the file**, so the address never changes. Turned
  down: a list of "every issue" would miss converted files unless each reader
  opened every file, against
  [osnovas-base-types-keep-their-records-and-every-new-type-starts-named](osnovas-base-types-keep-their-records-and-every-new-type-starts-named.md).
- **A new file that names the one it replaces.** Turned down on 29 October
  (D6) and again on 1 December: every link and conversation takes an extra
  hop, and a comment can only be moved by its author signing it again.
- **The relay refuses a convert the type directory does not list.** Not
  taken: two companies sharing a team would need the same version of the
  directory, or one relay accepts a convert the other refuses and the file is
  two things.

## Consequences

- SPEC §6.1, §6.2, §6.4, §6.7, §6.11, §6.13, §3.3 and §7.7 change; "a file's
  type is part of its address" and "no conversion, in either direction" go.
- Every past change and comment stays signed with the type the file had then,
  so every reader finds a file's history by its id, across its forms.
- A convert between two types works only as far as they name the same thing
  the same way. Until shared names are decided, each offered convert writes
  its own mapping; the first is a To-do into an issue.
- Hard to undo once converted files are on a relay: readers must follow forms
  for as long as those files exist.
