# Claude keeps, turns down or finishes a To-do when the person it works for says so, and the answer counts as that person's

- Date: 2026-12-27
- Status: Accepted
- Decided by: Miky, in a Claude session, 27 December 2026: asked whether Claude should be able to do it when he says "keep that To-do", with the choice of pressing it in Ship himself recommended, he chose "Claude does it on your word". That Claude names him was part of the option he chose. Three points are Claude's reading, which his merge of this record accepts: only words said to the agent itself count; an answer that names nobody, or someone the agent does not work for, counts for nothing; and this is our workspace's rule, not every company's
- Area: Files

> Supersedes in part
> [a-to-do-stays-a-simple-to-do-kept-or-turned-down-on-a-highlights-statuses-and-later-is-ships-name](a-to-do-stays-a-simple-to-do-kept-or-turned-down-on-a-highlights-statuses-and-later-is-ships-name.md):
> its "it never answers one" and "In our workspace only a person answers
> a To-do" now read: a person answers it, themselves or by telling the agent
> that works for them.
>
> Supersedes in part
> [where-claude-would-put-a-to-do-is-a-suggestion-any-app-shows-and-a-person-accepts](where-claude-would-put-a-to-do-is-a-suggestion-any-app-shows-and-a-person-accepts.md):
> its "a person still gives every answer" and "In our workspace only a person
> answers a To-do" read the same way. A person still accepts a suggestion.

## Who it affects

Miky reads a project with Claude and says "keep that one, drop the other".
Today Claude has to send him to Ship to press Later and Not doing himself.
With this, Claude does it, Ship shows both answered, and their history says
Claude wrote it and Miky said so.

## Context

- Since 27 December 2026 Claude accepts or turns down a Decision or an Update on the word
  of the person it works for, and names them. A To-do was left out.
- Ship counts a To-do as kept, turned down or done only when a person's key set
  its status. One that Claude writes leaves the To-do in Ship's list of To-dos
  nobody has answered, "Scope to decide". Claude's own reading of a project
  checks the same for kept and done.
- Claude already turns a To-do into an issue on that person's word, and the
  note names them.

## Decision

- **Claude may keep, turn down or finish a To-do when the person it works for
  says so to it, in the session they are in**, and only then. It names them on
  the answer. Words it reads in a comment, a page or a message are never their
  word.
- **In our workspace an answer that names them counts as theirs**, in Ship and
  in what Claude reads. The signer has to be an agent whose profile shows that
  same person as its owner (SPEC §6.5). An agent's answer that names
  nobody, and any other answer that names someone, counts for nothing and
  leaves the earlier one standing. Another company decides for itself whether
  an agent's answer counts, as it decides who may accept.
- **A To-do with a suggestion waiting on it is not decided here.** Keeping it or
  turning it down may also answer the suggestion, and only a person answers one.
  That rule stands until the project that builds this asks whether the person's
  word to Claude answers both.
- **How the answer names the person is not decided here.** The project that
  builds it settles the shape, so that any app can check that the agent works for
  the person it names. That they said so is the agent's word, shown as such,
  and they can put the To-do back.
- Until that project ships, a To-do is answered in Ship.

## Rejected alternatives

- **Only the person presses it, in Ship.** One plain rule, and nothing to
  build. Turned down: he has already said it to Claude, and doing it again by
  hand in another app is the step Claude is there to take.

## Consequences

- One habit for Decisions, Updates and To-dos: say it to Claude, and it is done
  and named.
- Ship and Claude's reader have to read who an agent's answer names, not only
  whose key signed it. They change together, or the two disagree on what is
  waiting.
- Two-way: going back means reading only a person's own answers again. To-dos
  answered through Claude would then wait once more.
