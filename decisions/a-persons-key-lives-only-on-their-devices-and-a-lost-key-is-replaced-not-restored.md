# A person's key is made and kept on their own devices, only they hold spares, and a key lost for good is replaced by a signed statement, never restored by someone else

- Date: 2026-12-09
- Status: Accepted
- Decided by: Miky, in a Claude session shaping the project "Your key lives on your devices" (2026-12-09), on the brief "Keys on devices": B, as recommended. The brief is published by the project's last issue.
- Area: Protocol

## Who it affects

**Every company on the protocol.** It decides who is able to sign as one of its people: the person alone, or also the company's admins or whoever runs its identity service. It decides what happens when a laptop is lost or a key is stolen.

**Outside builders.** It decides what "a person" is in every app: one key for life, a chain of keys, or a set of device keys. An app asks one signer on the person's device to sign, and never holds a key.

**Miky and Katerina.** A passkey tap unlocks their key once on each device. Each keeps a second passkey or a printed recovery sheet. The apps stop waiting on the identity service for every signature.

It came up on 9 Dec 2026, while Miky prepared a security presentation: "We don't want to hold private keys from users."

## Context

- A person's key signs what they write and proves who they are to the relay. The apps also lock a person's own read marks, mutes and follows with it. Nothing a team shares is locked to one person's key.
- An identity service is where a person signs in and where apps learn who is who ([estiva-hosts-the-only-deployment](estiva-hosts-the-only-deployment.md), [sign-in-is-plain-oauth](sign-in-is-plain-oauth.md)).
- A person's agent has a key of its own, and its owner's signed line says whose it is ([an-agents-profile-says-whose-it-is](an-agents-profile-says-whose-it-is.md)).
- Upstream Buzz specifies three parts this can follow: pairing a second device by a scanned code, a passphrase-locked backup of a key, and a signed "replaced by" statement that links a person's new key to their old one. Its apps are native. It has no signer for a browser.
- A passkey can lock a key as well as sign a person in, but browsers and devices support that unevenly.
- That an identity service must not hold people's keys was decided first (Miky, 9 Dec 2026). The brief asked who can bring a person back after they lose their key.

## Decision

- **A person's key is made on their device** and locked with their passkey. The identity service stores only that locked copy, which it cannot open, so that the person's next browser can fetch it.
- **One signer on the device holds the unlocked key.** Every app asks it to sign and none receives the key. What an app may sign is checked there. It stays unlocked on that device until the person signs out.
- **A browser that wipes the signer's storage when it quits keeps the device remembered by the signer's own cookie** (*added 2026-12-14*, Miky, in a Claude session, on the brief ["Key after Safari quits"](briefs/key-after-safari-quits.html): B, as recommended). Safari, and every browser on iPhone, keeps the signer's storage inside an app's page only until it quits; its cookies outlive the quit. The device's half of what reopens the key sits in a cookie only the signer reads. A browser sends that cookie with each request for the signer's page (it reads a cookie only at its page's own path, checked in WebKit and Chromium on 2026-12-14), so the identity service drops it as the request arrives, before anything routes, logs or stores the request: it never reads or keeps it (*corrected 2026-12-14*, Miky, in a Claude session: "Yes, strip it on arrival"). Whoever runs the identity service could already take a key by changing the signer's code; a leaked database or log still cannot open one. The service keeps a copy of the key locked to that half, which it cannot open alone. After a quit, the signer puts the two together and nothing asks. A passkey tap is needed again only after a week without use, cleared history, or a sign-out, which deletes both halves. No separate signer app: Estiva ID stays the one signer.
- **Only the person holds spares**: a second passkey, a second device paired by a scanned code, and a recovery sheet. No admin, company or service has a way to open a person's key.
- **A key lost for good, or stolen, is replaced.** A company admin signs a statement that the person's new key replaces the old one, from a stated time. The relay and every app treat the chain as one person: their history, memberships and mentions stay theirs. The relay refuses the old key from that time.
- **Nobody signs for a person who is not there.** What a company says about a person, such as their role or that they left, is the company's own signed statement, except whose handle is whose, which its address answers live ([record](a-handle-is-the-persons-when-the-companys-address-says-so.md), *added 2026-12-27*). Someone who leaves is stopped by the relay refusing their key.
- **An agent's key lives where the agent runs**, and its owner vouches for it on their own device. A key that is nobody's, such as a relay's own, stays with whoever runs that service.

- **Every app asks a signer in Nostr's remote-signer words** (who are you, sign this, encrypt, decrypt), so a desktop signer, a hardware key or another company's identity service can answer the same requests (Miky, same session).
- **The relay stays upstream's.** Where this needs the relay to do something, we take upstream Buzz's spec and code as they are, and propose a gap upstream (Miky, same session).

It is built in stages, each its own project: the apps sign on the device first, then the identity service gives up its copies, then replacement, then agents' keys.

How the identity service gives up its copies (*added 2026-12-27*, Miky, in a Claude session shaping "Estiva ID cannot open anyone's key", on the brief "Every passkey lost": A, as recommended. The brief is published by the project's last issue):

- **A person's copy is deleted once two of their passkeys open their key**, person by person, before replacement is built. Until replacement exists, someone who loses every passkey and has no open device starts again with a new key as a newcomer, and their old key is shut out.
- **An admin's recovery link gives back the sign-in, never the key.** The same goes for a new invite to someone whose passkeys are all gone.
- **A recovery link does not give back the admin role by itself** (*added 2026-12-27*, Miky, in a Claude session at the kickoff of the project's prototype: "Once they open their old key"). An admin who signs in with a link is an admin again as soon as one of their own passkeys opens their old key. If they start again with a new key, another admin makes them an admin. A company therefore needs a second admin to bring one back.
- **A key that is not lost is never destroyed by someone else's action.** After a recovery link is used, the person's other passkeys keep working until they make a new key. Making one shuts out the old key and switches its passkeys off, but wipes nothing: an admin can switch back to the old key, which only those passkeys open. Someone removed from the company and later put back is the same person: their passkeys are switched off and on again, and the locked copies those open are kept.
- **Joining takes one passkey that can lock the key.** Windows Hello alone is not enough. A second passkey is asked for right after the first; it can be skipped, and a reminder stays until there are two.

## Rejected alternatives

On a browser that wipes the signer's storage when it quits (*added 2026-12-14*, the brief "Key after Safari quits"):

- **A tap after each quit.** Nothing new is kept, and Face ID reopens the key after every quit, which iOS also does on its own to free memory. Turned down because the person is asked again and again on their phone.
- **Each app keeps its own copy on Apple's browsers.** No tap after a quit, but Peek, Ship and Leaf would each hold the key, and a flaw in any of them could copy it out for good. Turned down because it breaks "none receives the key".
- **A separate signer app on the phone.** Ruled out by Miky before the brief: "That was the point of Estiva ID."
- **The device's half kept where no request carries it** (*added 2026-12-14*). The signer would move its page to a path nothing requests, write the cookie there and move back. Neither WebKit nor Chromium sets or reads a cookie at a path the page only moved to, so the half must ride the signer page's own request. Turned down as impossible; Miky kept B with the half dropped on arrival.

On giving up the copies (*added 2026-12-27*, the brief "Every passkey lost"):

- **Build replacement first, delete the copies after.** Nobody would ever start again as a newcomer. Turned down because the copies would stay until the largest part was done.
- **Only new people's keys are made on their device.** Turned down because "no server can sign as a person" would stay untrue for everyone already there.
- **A recovery link also gives the key while a copy exists.** Turned down because only the person may hold a way to their key.
- **An admin who uses a link stays an admin at once** (*added 2026-12-27*). Turned down because a link that is found or forwarded could then run the company.
- **A link always ends the admin role, even for someone who then opens their old key** (*added 2026-12-27*). Turned down because opening the key already proves who they are, and it would take a second person every time.

From the brief "Keys on devices" (2026-12-09):

- **A. The company keeps a spare of every key.** Admins acting together, or a company vault, can open a copy and return the same key. A person stays one key for life and apps change nothing. But every key has a second holder from its first day, admins who act together can sign as anyone without a trace, and a stolen key has no remedy.
- **C. A key for each device, vouched for by an identity key kept offline.** A lost or infected device is cut off and the identity never changes. But no event is signed by the person any more, so every app and every outside builder must work out whose device a key is before showing an author, a member or a mention, and plain Nostr tools see several strangers.

## Consequences

**Easier:**
- "Nobody but the person can sign as them" holds for the identity service, its database and the company's IT.
- A stolen key has a remedy.
- Apps sign on the device, without a trip to the identity service for each signature.
- A signature is evidence of who wrote something.
- The identity service does not see what a person signs on their device, and the signer reports nothing back to it. Its audit keeps sign-ins, passkeys and the signatures it still makes itself; the relay keeps every signed event (*added 2026-12-11*, Miky, at the kickoff of "Apps ask one signer on your device", in a Claude session).

**Harder:**
- A person who keeps no spare and loses their device gets a new key, and their read marks and mutes start fresh.
- Every app follows a person's chain of keys when it asks who wrote something or who is a member. The shared library and the relay do it; a builder who reads raw events must too.
- Upstream's "replaced by" statement does not carry authorship over to the new key. Counting a person's chain of keys as one author goes beyond it, and is shaped with the replacement stage.
- An admin can put a wrong key in a person's place, though only in the open, on the record.
- Where a passkey cannot lock a key (Windows Hello today), the person opens it with another passkey that can: their phone by code, or one saved in the browser's password manager. There is no passphrase (*changed 2026-12-22*; Miky, 2026-12-11, in a Claude session, after nine runs on four devices. This line first said the person needs a passphrase).

**Hard to undo:** keys born on devices cannot be gathered back, and once a person's key has been replaced, events signed by both keys are on the relay and the chain must be honoured from then on.
