# Claude keeps, turns down or finishes a To-do when the person it works for says so, and the answer counts as that person's

- Date: 2026-12-27
- Status: Accepted
- Decided by: Miky, in the Claude session that landed ANE-3, 27 December 2026: asked whether Claude should be able to do it when he says "keep that To-do", with the choice of pressing it in Ship himself recommended, he chose "Claude does it on your word". That it must name him, and that an answer naming nobody counts for nothing, was part of the option he chose, as for a Decision
- Area: Files

> Supersedes in part
> [a-to-do-stays-a-simple-to-do-kept-or-turned-down-on-a-highlights-statuses-and-later-is-ships-name](a-to-do-stays-a-simple-to-do-kept-or-turned-down-on-a-highlights-statuses-and-later-is-ships-name.md):
> its "Claude … never answers one" and "In our workspace only a person answers
> a To-do" now read: a person answers it, themselves or by telling the agent
> that works for them.

## Who it affects

Miky reads a project with Claude and says "keep that one, drop the other".
Today Claude has to send him to Ship to press Later and Not doing himself.
With this, Claude does it, Ship shows both answered, and their history says
Claude wrote it and Miky said so.

## Context

- Since ANE-3 Claude accepts or turns down a Decision or an Update on the word
  of the person it works for, and names them. A To-do was left out.
- Ship, and Claude's own reading of a project, count a To-do as kept, turned
  down or done only when a person's key set its status. One that Claude writes
  leaves the To-do under Scope to decide.
- Claude already turns a To-do into an issue on that person's word, and the
  note names them.

## Decision

- **Claude may keep, turn down or finish a To-do when the person it works for
  says so in their conversation**, and only then. It names them on the answer.
- **An answer that names them counts as theirs** in every app that lists
  To-dos. One an agent wrote that names nobody, or names someone it does not
  work for, still answers nothing.
- **Accepting where Claude suggested to put a To-do is not decided here.** It
  stays a person's own act.
- **How the answer names the person is not decided here.** The project that
  builds it settles the shape, so that any app can check it from what is stored.
- Until that project ships, a To-do is answered in Ship.

## Rejected alternatives

- **Only the person presses it, in Ship.** One plain rule, and nothing to
  build. Turned down: he has already said it to Claude, and doing it again by
  hand in another app is the step Claude is there to take.

## Consequences

- One habit for Decisions, Updates and To-dos: say it to Claude, and it is done
  and named.
- Every app that lists To-dos has to read who an agent's answer names, not only
  whose key signed it. Ship and Claude's reader change together, or the two
  disagree on what is waiting.
- Two-way: going back means reading only a person's own answers again. To-dos
  answered through Claude would then wait once more.
