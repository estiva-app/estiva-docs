# Erasing a person's account removes what they said and keeps the work they did

- Date: 2026-12-11
- Status: Accepted
- Decided by: Miky, in the BUZ-1 kickoff session (2026-12-11), on the brief "Relay catch-up calls": "Let's follow the Buzz and let's erase only the basic, but keep the work that has been done"; and, asked the same day whether comments go too, "Comments go"
- Area: People

## Who it affects

A person who asks to be erased, and the colleagues who keep working. What they
said goes: their messages, their comments on issues, projects and pages, their
reactions and edits, their settings and their profile. The work stays: issues,
projects, pages, Journal entries, signals, and the history of changes to them.
A thread keeps the others' replies, with a gap where theirs was.

## Context

Upstream Buzz gained a command, run by whoever runs the server, that erases a
person and the agents they own (#10348 lists every kind as erased or kept). It
erases messages and its own comments, reactions and edits, and keeps shared
things such as repositories and canvases. It does not know our files or our
comments, and the merge does not build until each is listed. The relay we run
today has no step that deletes a person's content.

Removing someone from the workspace is a different act and erases nothing.

## Decision

We follow upstream: what a person said is erased, the work they did stays. Our
comments are erased with their messages, as upstream erases its own comments.
It is carried out by BUZ-3; SPEC §4.1 changes in the merge's
companion pull request.

Brief: [briefs/relay-catch-up-calls.html](briefs/relay-catch-up-calls.html).

## Rejected alternatives

- **Keep comments, erasing only what upstream names.** A comment often carries
  why a decision was made, but a person who asked to be erased would still find
  their words in work threads, while their chat was gone.
- **Erase everything they made.** Colleagues would lose issues and pages they
  work in. A shared text is saved whole, so one person's sentences cannot be
  taken out of it.

## Consequences

Erasing cannot be undone. Words a person typed inside a page or an issue
description stay. Whether any law asks for more has not been checked.
