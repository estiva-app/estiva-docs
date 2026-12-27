# A handle in a profile is only a claim: an app uses it when the company's own address, answered live, names the same person

- Date: 2026-12-27
- Status: Accepted
- Decided by: Miky, in a Claude session shaping the project "Estiva ID cannot open anyone's key" (2026-12-27), on the brief "Whose handle": A, as recommended. The brief is published by the project's last issue.
- Area: People

## Who it affects

**Miky and Katerina.** When an agent or an app is told "katerina", it reaches
Katerina. Someone who leaves loses their handle at once, though they are not
there to sign anything. Someone who has to start again with a new key gets
their handle back the same day.

**An outside company.** It says whose handle is whose from its own domain, in
the way Nostr already defines for names, so existing Nostr tools understand it.

**Outside builders.** An app that shows or uses a handle asks the company's
address first. One that skips the check believes whatever a profile says.

## Context

- A person's key is made and kept on their own devices
  ([record](a-persons-key-lives-only-on-their-devices-and-a-lost-key-is-replaced-not-restored.md)),
  so each person signs their own profile. A handle written in it is then what
  that person says about themselves.
- A handle can move: a rename or a departure frees it for someone else. Links
  and mentions carry the person's key, never the handle
  ([record](person-links-carry-the-key.md)).
- The identity service keeps the list of who has which handle in a company.
- Nostr's NIP-05 defines how a domain answers which key a name belongs to.

## Decision

- **A handle in a profile is a claim.** An app or an agent shows or uses it
  only when the company's own address, asked for that handle, names the same
  key. That address is the workspace's own, never one read from the profile.
- **The company's identity service gives that answer, live**, from the list it
  keeps. It names nobody who has left.
- When the address can't be reached, a handle is not confirmed, and the app
  uses the person's name alone.
- **This is an exception to "what a company says about a person is the
  company's own signed statement"** in the key record: this answer comes from
  the company's address and is not signed.

## Rejected alternatives

- **A record the relay signs** (upstream's verified profile). It fits "signed
  statement" word for word. But it stays after someone leaves or gets a new
  key, so every app must also check the member list, and a company would have
  to run upstream's company sign-in as well.
- **The first to claim a handle has it.** Turned down: the company could not say
  who a handle belongs to, and a handle could not follow a person to a new key.
- **The relay refuses a profile with a false handle.** It needs one of the
  other two as its source first, and would be a rule only our relay has.

## Consequences

- Right the moment someone leaves or gets a new key: nothing has to be taken
  back.
- Every app that uses handles makes one more request, and depends on the
  company's address being up.
- A display name or picture does not say who someone is. Where two people look
  alike, an app has a confirmed handle to show.
- Two-way: nothing people write stores a handle, so the rule can change
  without touching old content.
- The company's address and its identity service may be run separately; the
  address passes this question on.
- The answer is public, one handle at a time. The address never lists everyone.
