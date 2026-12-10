# An app that uses a signal lists it on its own file, as a topic lists files; the add counts for that file's readers only, and an undone no is deleted

- Date: 2026-12-10
- Status: Accepted
- Decided by: Miky, in the Claude session of 10 December 2026 at the kickoff of HIGH-6 ("A Ship project suggests signals, and Add or ✕ answers for that project"), on the brief "Adding a signal to a project" ([page](briefs/what-adding-a-signal-stores.html)), taking each recommendation
- Area: Files

## Who it affects

Miky opens the Private teams project in Ship after the 7 December call and adds Katerina's concern about private notes, which Claude marked on the meeting page. Leaf can then say "Added to Private teams" to people who can read that project, and Miky's agents keep reading the concern past 30 days. An outside company's CRM that takes the same concern onto a customer account uses the same rule.

## Context

The made-on-one-side record ([a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md)) says each using app answers for itself and never changes the signal, and three of its consequences need to find an app's add later: Leaf names where a signal was added, an add counts as a touch for the 30-day fade (SPEC §6.1), and a signal an app added stays when its passage is cut. Nothing said what an add is on the wire. A topic already keeps a list of files (SPEC §6.14), found by one read of who lists a file. A no on a suggestion (SPEC §6.16) is kept for good, while the approved ✕ offers Undo.

## Decision

- **Adding is listing.** An app that uses a signal puts it on its own file's list, as a topic lists files (SPEC §6.14): in Ship, a project lists the signals it added, signed by the person who pressed Add. The signal itself is never written. Any app finds every use of a signal with one read of the lists that name it.
- **An add counts for the people who can read the listing file, and only for them.** For them, the signal stays after its passage is cut and does not fade; a person's add counts as a person's mark does. Readers who cannot read that file see the signal as if it had never been added, and learn nothing about the file.
- **Undo after ✕ deletes the no.** Whoever declined a suggestion may delete their own no, and the suggestion reads as waiting again. An undone no was never a no.

Carried out in SPEC §6.1, §6.14 and §6.16 by HIGH-6.

## Rejected alternatives

- **A Ship-only mark on the project** ("added signal X" in a field only Ship knows). The same on screen today, but every other app must learn Ship's word and read every project to find an add, and an outside company invents its own; one-way once written.
- **Add copies the signal into the project** as a new Insight or Risk that links back. Nothing new on the wire, but the copy drifts from the signal when it is edited in Leaf, and it is close to converting in place, which the made-on-one-side record turned down.
- **An add counts for everyone who reads the signal.** Ship would have to write onto the signal, which the made-on-one-side record rules out, and everyone would learn that some project used it.
- **An add never keeps a signal.** Reverses the made-on-one-side record's "an app added it stays".
- **Undo as a new "reopened" statement**, the newest counting: keeps the history, but every app must learn a new value.
- **Ship holds the no until the Undo toast closes**: no protocol change, but closing the tab loses the ✕ and a change of mind later has no way back.

## Consequences

- "Which topics hold this file" readers must keep only lists whose file is a topic, or a project shows up as a signal's topic.
- Two readers of one page can disagree on whether a cut signal is still there, by what they can read; each sees a consistent page.
- Adds on the relay fix this shape: changing it later is a migration and a dual read in Leaf, Ship and the agent.
