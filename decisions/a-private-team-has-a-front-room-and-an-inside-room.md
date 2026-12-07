# A private team has two rooms: a front the whole company reads and an inside only its members read

- Date: 2026-12-07
- Status: Accepted
- Decided by: Miky, in the session shaping "Private teams" (2026-12-07), on the brief "How does a private team's front belong to it?" ([page](briefs/what-a-teams-front-is.html)): B, as recommended
- Area: Folders

## Who it affects

Everyone in a company. A private team is seen by all: its name, its lock and
its front. Its members also see its inside. Miky's example, in the meeting
with Katerina on 7 December 2026: "HR is a private team… there is private
space for the team. To work and have private documents, private conversation,
but also if there's something that as a team they want to publish to outside",
and "from outside you see Ask HR versus if you are a member of it, you see, for
example, the hiring committee and payroll."

An outside company building on the protocol gets one rule for who reads a
thing, in every app: the group it is stored in.

## Context

- Every team is open today. A team is one group with one audience: who reads a
  file is the membership of the team it is stored in, and a listing never
  grants, widens or narrows that (SPEC §3.1;
  [moving-a-file-never-changes-who-can-read-it](moving-a-file-never-changes-who-can-read-it.md)).
- [a-team-is-the-folder-and-is-called-a-team](a-team-is-the-folder-and-is-called-a-team.md)
  left "how a team's private part attaches to it" to this stage. It turned
  down a separate team object then, because members would be kept twice, and
  noted that one "could still be added later around an existing team as its
  public part, with no file moving".
- Miky and Katerina agreed on 7 December that a private team has a front and
  an inside, and that it is built first. Secret teams come later.
- Miky agreed on 2 December that Publish moves a file into a wider group and
  keeps its link. That needs its own record, since it widens a file's readers
  by a move.

## Decision

A private team is one team with one name, one lock and one member list, and
two rooms:

- **the inside**, read and written by the team's members only;
- **the front**, read by everyone in the company and owned by the team. The
  front has no member list of its own.

A file, topic or project is stored in one of the two rooms, and that room
decides who reads it. The relay keeps checking the group a thing is stored in,
as it does today. Every app shows the same front and the same inside.

Until Publish has its record, a thing is made on the front or inside and stays
there.

Not decided here: who may write on the front, and what becomes of an open
team's files when it turns private.

## Rejected alternatives

Miky described what a person gets ("you create a private team and in Peek you
get private team chat… You can create additional dedicated topic and you decide
if it's public facing or not. Same thing with files… it should be clear to
member what's private and what's public"). B and C give those same screens;
they differ in the rule a relay follows.

- **A · The front is stored in the Company team and the private team lists
  it.** Nothing new on the relay. The front is then a Company file: anyone in
  the company edits or archives it, the team does not own it, and publishing an
  inside page moves it to another team.
- **C · One room, and single files are marked "the whole company reads".**
  Closest to the words on Miky's page ("name spaces in Peek, Projects in Ship,
  and Documents in Leaf as public"), and publishing is a switch. Who reads then
  has two rules, the group and the file, and a relay must look up a file's mark
  for every message, comment and search result. It is close to
  [folders-are-labels](folders-are-labels.md), Rejected. One-way once files
  carry their own audience.

## Consequences

- One rule for who reads serves the later stages too: a shared group, Publish
  and secret teams.
- A team becomes an object around two groups. The relay must hold the pairing
  and take the front's owners from the team's members, so that members are not
  kept twice.
- A private team's listing must be hidden from non-members for its inside, and
  a Ship project stored inside must stop being readable by the whole company
  (SPEC §3.1). Both come before a private team is offered.
- Medium to undo: front files would move back into one room.
