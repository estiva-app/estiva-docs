# Signing out clears what every app keeps in that browser, what you read and what you typed, whoever makes the app

- Date: 2026-12-23
- Status: Accepted
- Decided by: Miky, in a Claude session at the kickoff of "Signing out in one app clears what Peek, Ship and Leaf saved on that computer" (23 December 2026), and by merging the pull request that added this record
- Area: Devices & sessions
- Supersedes: a-sign-out-in-any-estiva-app-clears-what-each-app-keeps-on-that-computer.md

## Who it affects

Anyone who signs out on a computer somebody else uses after them. They press
Sign out once, in whichever app they are in or on Estiva ID's own page, and
nothing of theirs is left in any app in that browser. A company building its
own app on the protocol follows the same rule as Peek, Ship and Leaf.

## Context

- A person signs in once, and every app in that browser uses that sign-in.
  Signing out in any of them ends it for all of them (SPEC §4.4).
- The record this one replaces, of 22 December, covered what the person had
  read, in Estiva's own apps. It said an outside company was not affected.
  It did not say what happens to words a person typed and never sent or saved.
- The rule has to reach an app that is closed as well as one that is open. In
  Safari's engine, a hidden frame of an app gets storage of its own, apart from
  what the app saved; in Chrome's engine the same is true for an app on another
  domain.

## Decision

1. **A sign-out clears, at that moment, everything each app keeps in that
   browser of the person: what they read, and what they typed and never sent
   or saved.** It covers apps that are open and apps that are closed, and it is
   the same wherever Sign out is pressed, Estiva ID's own page included.
2. **It is one rule for every app, whoever makes it.** Apps from different
   companies are equal: there is no rule for Estiva's apps and another for the
   rest.
3. **Each app is told by the tab passing through a page of its own.** The app
   registers the page with the identity service. The page clears what the app
   keeps and sends the tab back. The visit carries nothing about who signed out.
4. **An app the sign-out could not reach clears when it is next opened, before
   it shows anything.** It may not have answered, or Sign out was pressed with
   no network. A sign-out leaves a note in the browser that every app beside the
   identity service can read, with or without a network: that somebody signed
   out, never who. An app that is already open reads it too, and clears within
   seconds. An app on another company's address cannot read it, and
   clears once its sign-in is refused.
5. **A sign-out that did not start in an app asks the person first**, as OpenID
   Connect RP-Initiated Logout does when it cannot tell who asked.

A sign-in that only runs out is not a sign-out: unsent words are still kept for
that person, as before.

SPEC §4.4 carries the rule out.

## Rejected alternatives

- **Keep unsent words for the person who typed them.** They would come back at
  the next sign-in, but stay on a shared computer's disk as plain text until
  then. A sign-out could promise that the next person sees nothing, not that
  nothing is left.
- **Say nothing about typed words, and clear only what was read.** Signing out
  should mean that nothing of the person's is left.
- **A rule for Estiva's own apps only, or an optional one for everybody else.**
  It would make two classes of app in one ecosystem.
- **Every app asks the identity service before it shows what it saved.** It would
  treat every app the same, but each reopen would wait for the answer, and a
  sign-out made with no network would still be unknown to the identity service.
- **Accept that a missed app shows the last person's screen for a moment**, and
  say so when there is no network. It is a weaker promise on a shared computer.
- **Hidden frames** (OpenID Connect Front-Channel Logout). A frame does not
  reach what the app saved in Safari, nor in Chrome for an app on another
  domain.

## Consequences

- An unsent comment in one app is lost when the person signs out in another.
- The identity service cannot see what an app stores, so it cannot check that
  an outside app keeps the rule.
- Every registered app gets the tab for a moment at each sign-out, and learns
  that somebody signed out in that browser, never who. Each one makes the
  sign-out a little longer.
- Any app on the identity service's domain can leave the note, and so sign a
  person out in that browser.
- After signing in again, the first open of each app starts with nothing saved,
  so it is a slow one.
- Once outside companies have built their page, how an app is told is hard to
  change.

For the record: the Ship issue that carries it out is LEAFO-12,
30851:b38fd2687b17bbde2e8079577cba601936acfe1b731d2d2ba7cdef29a063db46:72aa011b-b323-4c87-9e0c-03c8c96e37f0.
