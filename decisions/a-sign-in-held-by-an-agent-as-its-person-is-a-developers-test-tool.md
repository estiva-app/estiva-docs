# A sign-in an agent holds as its person is a developer's test tool: it does everything the person can, only developers' bots get it, and the protocol does not offer it

- Date: 2026-12-08
- Status: Accepted
- Decided by: Miky, Claude session at the kickoff of CLAU-5, 8 December 2026, on the brief "An agent signed in as you" ([page](briefs/an-agent-signed-in-as-you.html))
- Area: Apps & agents

## Who it affects

Miky: when a Claude session checks its work, it can open Peek or Ship signed
in as him, after his passkey tap, and test anything he could do there,
running the workspace included. Katerina and everyone else: nobody's agent
gets a sign-in as its person as a feature. An agent acts under its own name,
as its person's twin
([record](a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them.md)).
An outside company building on the protocol is not asked to support an agent
holding a person's sign-in.

It came up on 8 December, after CLAU-4 stopped such a sign-in from running
the workspace and left open whether it should exist at all.

## Context

- Since 25 September (PER-22) a person's own bot can ask Estiva ID for a
  sign-in as its person. Only that person approves it, with a fresh passkey
  tap. It lasts 24 hours, reaches the apps and not the account pages, and the
  person can revoke it.
- What it signs is signed with the person's key and reads as the person in
  every app. Estiva ID stamps each such event with a client tag naming the
  bot; no app shows it and the relay has no rule about it.
- Any person's own bot could ask for one. SPEC §4.3 described it as part of
  the protocol (`act`: "a bot holds the token on the person's behalf"), added
  with the sign-in rework of 16 October. No record had decided it.
- The twin record turned down "As you: the agent signs with its person's key"
  as the way an agent acts, and said "Estiva's own development tooling is
  outside this rule."
- Counted over 8 November to 8 December: 600 commands in 95 of 421 Claude
  sessions used it, 331 the speed kit timing Miky's workspace and 244 looking
  at one of his screens. All were Estiva's own test scripts.
- On 8 December CLAU-4 made Estiva ID refuse it the acts that run the
  workspace.

## Decision

- A sign-in an agent holds as its person is **a tool for developers testing
  the apps**, not a feature of the product or of the protocol. Miky: "this
  feature should be for developers only, it's for QA purposes, it shouldn't be
  wide feature."
- **Only a developer's bot may ask for one.** Other people's bots are refused.
- **Through it the bot does exactly what its person can**, reading and
  writing, running the workspace included. Miky: "it's qa only, so it should
  be able to do exactly as me so it can test everything." The refusal CLAU-4
  added for it is taken out.
- The person's passkey tap, the 24 hours and Revoke stay.
- **The bot never has the person's key: its browser asks the person's own open
  device to sign**, in Nostr's remote-signer words, and Revoke makes the device
  stop answering (*added 2026-12-27*, Miky, in a Claude session shaping "Estiva ID cannot open anyone's key", on the brief
  "Claude tests as you": A, as recommended. The brief is published by the
  project's last issue). It works only while one of the person's devices has
  Estiva open.
- **The protocol does not offer it.** SPEC stops describing a bot holding a
  person's token as something an identity service supports; it is a note
  about Estiva's own deployment at most.
- Nothing changes for the agent under its own name: it signs as itself, and
  it does not run the workspace
  ([record](a-persons-agent-is-in-the-company-through-its-person-and-holds-no-workspace-role.md)).

## Rejected alternatives

- **Look only: the sign-in reads everything as the person and writes nothing
  under their name** (recommended in the brief). A signature by a person would
  always mean that person, and the person's unread marks would stop moving
  when the agent looks. Turned down: as a test tool it has to be able to test
  everything the person can do.
- **Look only, for every person's own agent, written into the protocol.**
  Turned down: it should not be a wide feature.
- **Never: no agent is signed in as a person.** Turned down: the agent loses
  sight of the person's own screens, unread marks and speed, and checking them
  goes back to the person.
- **Write as the person, shown in every app** ("Miky, through Claude", the
  stamp made a protocol rule). Turned down: it is the twin record's rejected
  "As you" as a product feature, and the relay cannot check the stamp.
- **The bot's browser as one more device holding the key** (*added
  2026-12-27*). It would work while the person is away. Turned down: Revoke
  cannot take back a copied key.
- **Test people only, once the identity service has no copy of the key**
  (*added 2026-12-27*). Turned down for the same reason as "Never" above.
- **Everything but running the workspace**, as CLAU-4 left it. Turned down:
  those screens could then not be tested as him.

## Consequences

- What a developer's bot writes through this sign-in stays in history under
  the person's name, and no app tells it apart. That is accepted for testing;
  it is why the sign-in is kept to developers' bots, a passkey tap and a day.
- Looking as the person moves their real unread marks.
- The twin record's line "Estiva's own development tooling is outside this
  rule" now has its meaning written down: this sign-in, and the test people.
- A person's agent seeing exactly what its person sees (what is unread, what
  waits for them) is not a feature. If the intelligence work wants it, that is
  a new question.
- Two-way: the sign-in lasts a day, so narrowing it later takes effect within
  one. What was written under a person's name through it cannot be re-labelled.
- Carried out by the issue "Only a developer's bot is signed in as its person,
  and it does everything they can" in the project "Claude changes a team
  wherever you may".
