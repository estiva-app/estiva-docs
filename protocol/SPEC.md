# Nostr for Business — Estiva Protocol, v1.0

**Status:** Descriptive of a running system, 2026-08-18.
**Relationship to prior drafts:** NfB RFC 0.2 and the "Buzz architecture vs
RFC 0.2" note both predate implementation. Neither is superseded wholesale —
RFC 0.2 is still the product thesis and the note is still the build strategy.
This document supersedes them **only on what is built and how it behaves**,
because this one was measured. The layer-by-layer diff, including the two places
the implementation diverged structurally, is in
[RFC-0.2-RECONCILIATION.md](RFC-0.2-RECONCILIATION.md).

The key words MUST, MUST NOT, SHOULD, SHOULD NOT and MAY are to be interpreted
as in RFC 2119.

> **Rationale is deliberately absent here.** Every "why" lives in
> [RATIONALE.md](RATIONALE.md). This document is what you must implement; that
> one is why it is shaped this way.

---

## 1. Scope

This specifies what an application MUST do to participate in an Estiva
workspace: to publish objects other Estiva apps can read, to read and act on
objects those apps publish, and to be identified as the same person across all
of them.

It does **not** specify a relay implementation. It specifies what an app may
assume about one. The reference relay is Estiva's version of
[Buzz](https://github.com/block/buzz), on the
[`nfb-demo-kinds` branch](https://github.com/estiva-app/buzz/tree/nfb-demo-kinds).
Block's own Buzz does not accept the object kinds in this document. Anyone may
run their own relay and identity service.

### 1.1 What this is built out of

| Layer | Component | Standard |
| --- | --- | --- |
| Transport & storage | Buzz relay | NIP-01, NIP-29, NIP-09, NIP-98 |
| Identity | Estiva ID | NIP-01 `kind:0`, NIP-05, NIP-43, Blossom BUD-11, WebAuthn PRF (§4.4), NIP-46's method set for the person's signer (§4.3) |
| Applications | Peek, Ship, yours | NIP-22, NIP-89 + §7 of this document |
| Per-person state | read state, app data | NIP-RS, NIP-78 + §11 and §12 of this document |

The only genuinely new protocol in this document is **§7, the projection
manifest**. Everything else is composition of existing NIPs — but three of those
compositions are load-bearing conventions that the NIPs deliberately leave open,
and an app that picks its own instead will interoperate on everything except the
thing the convention covers: **§7** (how another app folds your objects), **§11**
(what a read marker is called) and **§12** (where a person's own app state
lives).

**On the numbering:** §11 and §12 arrive after §10's closing argument rather than
beside the sections they relate to, because the section numbers in this document
are cited from three repositories and a renumbering would break every one of them
silently. Read §11 after §6 if you are reading in order.

---

## 2. The workspace is the relay

> A workspace is **not** an object. It is a relay URL.

A Buzz relay resolves a *community* from the request `Host` header, before a
connection is authenticated. Every client pointed at the same relay origin is in
the same workspace, in every app.

- An app MUST NOT publish a workspace, organisation, or index object.
- An app MUST treat its configured relay origin as the workspace boundary.
- An app MUST NOT allow a user to select the relay at runtime as though it were
  a preference. It is deployment configuration.

Objects are **discovered, not indexed**: an app asks the relay for a kind with
no `#h` filter and lets access control decide what comes back. An object in a
team you are not a member of is simply not in the response.

### When the relay cannot answer

A client MUST tell these answers apart by the status code and the exact tokens
below (a `CLOSED` reason, or a bridge body's `error` value), never by other
prose. None of them echoes the host or the internal error; the relay logs the
real reason
([a-busy-relay-says-it-is-busy](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-busy-relay-says-it-is-busy.md)).

- **A host the relay does not know**: `404`, and the relay MUST NOT use this
  text for any other failure. On the websocket upgrade the body is
  `relay: no community is configured for this host`, byte for byte; on the HTTP
  bridge (§5) it is that text as the `error` value of a JSON body. A door that
  hides what exists answers its own `404` instead (a git repository, a workflow
  hook).
- **Busy** — the relay cannot get to its storage in time (out of connections,
  or the connection lost):
  - while resolving the host, on the upgrade or the bridge: `503` with
    `Retry-After`;
  - on a bridge read: `503` with the `error` value
    `relay busy, retry shortly`;
  - on a websocket read: `CLOSED "error: relay busy"`, and no `EOSE` for that
    read.
- **A read that ran too long**: `CLOSED "error: query timed out"` on the
  websocket, `503` with the `error` value `query timed out` on the bridge.
- **Any other failure to resolve the host**: a generic `500`. The workflow
  hook door answers its `404` instead, so hook ids cannot be probed.

A client SHOULD keep what it shows and ask a busy answer again with backoff,
then show the error; it MAY treat a `502` from a proxy in front of the relay,
while the relay restarts, as busy. It MUST NOT repeat a timed-out read
unchanged: the same read would be cut off again, and asking adds to the load
that cut it off.

A read or a live subscription the relay closes with NIP-01's `rate-limited:`
prefix (too much asked too fast: by this person, for example two tabs opening at
once, or by everyone at once) MAY be asked again with backoff, as a busy one
is, waiting long enough for the relay's quota to start over (buzz counts over
5 s) rather than asking inside it. The client decides by the prefix alone; the
words after it are the relay's, not a token to read.

A catch-up (§5.3) is refused with the same prefixes in a `NEG-ERR` on its own
id, never a `CLOSED`; §5.3 lists them with what a client does on each.

### 2.1 Who runs the workspace

The relay keeps one list of who is in the company, `kind:13534`, which it signs:
one `["member", <pubkey>, <role>]` per key, the role `owner`, `admin`, `member`
or `app`, and a fourth element `"service"` on a key that only does a job
(§3.4), which an `app` always carries. The workspace's **owners and admins** are the keys listed `owner` or
`admin`, and they run it:

- admitting a person (`kind:9030`) and removing one (`kind:9031`), and the
  relay's invite links (`POST /api/invites`, each claim admitting its holder as
  a member);
- adding an app (`kind:9030` with `["role", "app"]`) and removing one
  (`kind:9031`), below;
- giving and taking the admin role (`kind:9032`, the owner only);
- company-wide settings, such as the workspace icon (`kind:9033`);
- moderation: the relay's ban, timeout and report commands and its moderation
  reads, and archiving another person's identity (`9035`/`9036`, §6.5);
- what §3.3 and §6 give them: looking after a team with no owner, deleting a
  team, the files only they write.

**A person's own agent runs no part of it**
([a-persons-agent-is-in-the-company-through-its-person-and-holds-no-workspace-role](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-persons-agent-is-in-the-company-through-its-person-and-holds-no-workspace-role.md)).
An agent is in the company because its person is, with no entry of its own on
the list, and leaves with its person. Whose agent a key is comes from one
place: the owner its newest profile names (§6.5, *The owner on the agent's
profile*), for the apps and for every relay rule (*changed 2026-12-14*;
[the-relay-reads-whose-agent-a-key-is-from-its-current-profile](https://github.com/estiva-app/estiva-docs/blob/main/decisions/the-relay-reads-whose-agent-a-key-is-from-its-current-profile.md)).
An agent signs in as its own key and shows its owner's NIP-OA tag in the
`x-auth-tag` header (or an agent token naming the owner). The header is a
check, never a source:

- A relay MUST admit an agent through its owner only when the owner it shows
  is the one its newest stored profile names. A profile that names another
  owner or nobody, or no profile at all, refuses it with `restricted: agent
  owner mismatch: …`. A time-conditioned header may still pass this check, but
  never makes a key anyone's agent.
- The one exception is how a profile gets there: a request that publishes the
  agent's own `kind:0`, newer than any the relay holds and naming the owner the
  header shows with its own unconditioned tag, is admitted, since that profile
  becomes the answer once stored. An older profile sent again admits nothing.
  An agent whose first profile is not yet on the relay can do nothing else.
- A newer profile naming another owner or nobody changes the answer from then
  on: the relay closes the agent's open connections, and every rule reads the
  new answer.

A relay:

- MUST judge "owner or admin" when the act happens, and MUST NOT count a key it
  knows to be a person's own agent among them, whatever row it holds: a row
  written before the relay learned the key is an agent grants nothing;
- MUST refuse `9030`–`9033` and an invite mint signed by a person's own agent,
  and a `9030` naming one, or a `9032` making one admin, with
  `restricted: agent-not-admin: …` (adding one: `invalid: agent-not-member: …`);
- MUST refuse an invite claim by a person's own agent (`agent-not-member`): it
  joins through its person, never by an invite. A claim that shows an owner
  header is refused the same way, whether or not the relay holds the agent's
  profile yet;
- MUST NOT let a person's admin role pass to their agent: every role check reads
  the signer's own place, never its owner's (§6.1).

An invite an agent minted before this rule still admits its holder; a relay
SHOULD revoke such invites when it adopts it.

**An app is added by its key** (*added 2026-12-22*; record
[an-app-counts-only-once-the-workspace-adds-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-app-counts-only-once-the-workspace-adds-it.md)).
An app describes itself with a manifest (§7), signed by a key of its own. An
owner or admin adds the app by letting that key in with the role `app`: a
`kind:9030` with `["p", <key>]` and `["role", "app"]`. Its entry on the list is
`["member", <key>, "app", "service"]`. The role gives the key no authority over
anyone or anything. An app, the workspace's own or another company's, is
added the same way and gets the same.

A relay:

- MUST accept a `9030` with `["role", "app"]` from an owner or admin for a key
  not on the list, and for one listed `member` with `"service"`, which becomes
  an app where it stands. For a key that is an app already it changes nothing
  and succeeds;
- MUST refuse it for any other listed key, a person, an admin or the owner,
  with `invalid: not-a-service: …`, and for a person's own agent with
  `invalid: agent-not-member: …`: an app is a key of its own;
- MUST list every app with `"service"`, whether or not the `9030` carried a
  `["service"]`, so what §3.4 says of a service holds for it, except that it
  may write;
- MUST let an admin remove an app with a `kind:9031`, as a member;
- MUST refuse a `kind:9032` that names an app, or that would make one. An app
  stops being one only by being removed;
- MUST refuse a `kind:31990` whose signer is not on the list as `app` when it is
  published, whoever it is, an owner or admin included, with `restricted:
  not-an-app: …`. A person's own agent is refused too, whatever role the list
  gives its key. With no app on the list the relay refuses every one. A
  person's `kind:31989` is their own recommendation and is not covered.

**An app's own key may only publish the app's description**, and take it back
with a `kind:5`; nothing else, the same for every app (record
[an-apps-own-key-may-only-publish-its-description](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-apps-own-key-may-only-publish-its-description.md)).
The description is its `kind:31990` and the skills that manifest lists, each a
public piece the same key signs (record
[an-app-teaches-agents-its-skills-beside-its-actions](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-app-teaches-agents-its-skills-beside-its-actions.md)).
A skill has no kind yet, so today it is the `kind:31990` alone.
A relay MUST refuse any other event the key signs or sends, and MUST serve it
nothing but apps' descriptions and its own events: no team, file or person of
the workspace.
Signing in (`kind:22242`, `kind:27235`) is not publishing, and is allowed.
On every way in, a refusal is `restricted: app-key: …`, sent before any other
code (*built 2026-12-23*). This holds in a workspace that lets keys in by its
list. Where a workspace is open to any key, the list lets nobody in, so it holds
nobody back. A relay:

- MUST take from the key only a `kind:31990` it signed, and a `kind:5` it
  signed whose every `a` and `e` names a `kind:31990` of its own, with at least
  one, and no `h`. An id the relay does not hold and one that is somebody
  else's are refused alike;
- MUST answer a read only when every filter in it has `kinds` of exactly
  `[31990]` or `authors` of exactly the key itself, narrowed by NIP-01's other
  fields if the reader likes. One filter that asks for more, a `search`, or a
  field NIP-01 does not have refuses the whole request, in a `CLOSED`, a
  `NEG-ERR` or an HTTP `403`;
- MUST refuse it everything else a member may ask for: an upload or a
  download, git, a call, the member list, an invite made or claimed;
- MUST close the key's open sessions, and its agents', when the key becomes an
  app's, so a session from before does not keep what it could do;
- MUST NOT let anyone in through it: a key whose owner is an app is not in the
  workspace. What the key had set up before, a workflow or a scheduled message,
  does not run.

What a person does in an app is signed by that person, never by the app. An app
that works on its own, such as one that syncs a calendar, does it with a second
key, let in as a step of its own. *Decided 2026-12-22.*

**Which manifests count.** A manifest counts only while the key that signed it
is on the list as `app`. With no app on the list, none counts, and a file is
shown as a plain file (§7.11). A list that could not be read, or that the relay
did not answer with, says nothing about any app: a consumer MUST NOT show a
plain file for it, asks again, and SHOULD say it could not read. A removed app's
manifest stops counting at once, wherever it is still stored. A relay checks the signer when the manifest
is published and need not remove one it already holds, so a stored manifest is
no proof that its signer is an app: a consumer MUST check the list itself. The
manifest of a key that is added, or added again, counts from then on.

**How old a held list may be.** A consumer that remembers which apps count MUST
follow a change of the keys the list holds as `app` within five minutes, for as
long as it is open and can reach the relay; what it already shows of a removed
app's file then turns to the plain file (§7.11). How it learns of the change is
its own choice: keep a request open (§7, "Following a manifest"), or read the
list again at most five minutes apart. While it cannot reach the relay, it keeps
what it shows. *Decided 2026-12-30.*

An app that takes its manifest back, with a `kind:5` naming it by `a` or `e`,
SHOULD tag that deletion `["k","31990"]`, as NIP-09 asks, so a consumer hears it.

*Moving to this rule:* a consumer built before 2026-12-22 resolves a manifest
only as §6.11, §7.4 and §7.8 say. Until it checks the list, it SHOULD prefer
one signed by an `app` key. That is a step on the way and does not meet the
MUST above: a consumer built since then checks the list from the start.

---

## 3. The team

*Rewritten 2026-10-02 (MAN-3). Teams belong to no app: every app gets them
from this section, and no app's `kind:31990` declares them. RFC 0.4 §4 is the
history; this section is the rule.*

*Teams added 2026-11-02* (TEA-2; records
[a-team-is-the-folder-and-is-called-a-team](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-team-is-the-folder-and-is-called-a-team.md),
[a-team-has-members-and-followers-and-a-place-is-followed-at-a-level](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-team-has-members-and-followers-and-a-place-is-followed-at-a-level.md),
[a-team-holds-three-kinds-of-place-and-add-puts-you-in-one](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-team-holds-three-kinds-of-place-and-add-puts-you-in-one.md)).
**A team is what was called a Folder**: the same group, id and listing, with
nothing moved. Every app, this specification and the `noun` a consumer shows
(§3.2) renamed it on the same day (TEA-8); code, flags, tool names and the
`folder:` read-state id (§11.1) keep the old word. A team has:

- **members**, the people on its roster (`kind:39002`), who join, leave and are
  added as §3.3 says;
- **followers**, people who are not members but chose to see its spaces; which
  teams a person follows is theirs alone (§11.8, `estiva:teams:v1`);
- **three kinds of place**: its **chat**, the conversation about no file
  (§3.2 `conversation`); its **spaces**, the topics it marks on its own list
  (§3.3); and the **topics it leads**, every other topic it lists. How each is
  followed, and by whom by default, is §11.8's.

The team is the single container. It is a NIP-29 group (a `kind:9007`
channel) **whose relay keeps a listing for it**: a relay-signed `kind:30890`
state naming what the team holds.

- A team id MUST be a **lowercase UUID v4**. The relay advertises
  `"h_grammar": "uuid-v4-lowercase"` in its NIP-11 document and parses the tag
  with a strict UUID parser. **A malformed id yields no channel rather than an
  error**, surfacing much later as a membership failure — so an app MUST
  validate the id before publishing.
- Every object event MUST carry the team it was filed in, in an `h` tag. An
  event cannot change its own `h`.
- **A group without a `kind:30890` is not a team.** DMs, a Ship project's
  record channel and a legacy Peek topic channel are NIP-29 groups too; they
  are conversation spaces. A consumer MUST NOT draw one in team navigation,
  and MUST NOT run §3.3's operations on one — a command against a group with no
  state emits state listing only what that command named, and everything filed
  there by `h` stops being listed on every surface (peek#192). §7.3's `listed`
  rule still applies to objects filed in such a group.
- **There is exactly one level.** A team MUST NOT be listed in another
  team: a `kind:30890` names files, never a `39000:` address. A writer MUST
  NOT send a `kind:1852` naming one, and a reader that finds one ignores that
  row and draws the named team at the top, as every team is.
- **A team is open or private** (*added 2026-12-07*, PRI-2; record
  [a-private-teams-id-is-its-inside-room](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-private-teams-id-is-its-inside-room.md)).
  An open team is one room: anyone in the workspace reads it and may join it.
  A **private team is two rooms**:
  - **the team itself**, its *inside*: the group created with
    `["visibility", "private"]`. It keeps the team's id, address, link, chat,
    members and list, and only its members read anything filed in it. Its
    `kind:39000` (its name, its `private` lock, its `about`, and every other
    setting a `kind:9002` writes there, so an app writes nothing inside-only
    in it), its `kind:39001` and its `kind:39002` stay readable by everyone
    in the workspace, so
    somebody outside sees that the team exists, who is in it, and that it is
    closed to them; the relay stores them globally, not under the team's `h`.
    **Whether it is archived is read by everyone too** (*added 2026-12-17*;
    record
    [whether-a-private-team-is-archived-is-read-by-the-whole-company](https://github.com/estiva-app/estiva-docs/blob/main/decisions/whether-a-private-team-is-archived-is-read-by-the-whole-company.md)):
    a `kind:1851` that changes `archived` and no other field (as `field` or
    `set`), whose only `a` is the team's own `kind:39000` address, and whose
    signer is one §3.2 counts for this team, is stored globally too, once the
    relay has accepted it under the team's `h`, so a reader outside the team
    reads it with the same `#a` read and the same §3.2 count as a member. Its
    `content`, the note left with the archive, is read company-wide with it,
    and an app's archive dialog on a private team says so. No other change
    filed in the team is stored globally.
    Its `kind:39000` carries `["front", <front id>]` and never NIP-29's
    `hidden`.
  - **its front**: an open group the relay creates beside it, the first time
    the team is listed (§3.3 create), whose `kind:39000` carries
    `["front-of", <team id>]` and NIP-29's `closed`. It is what the rest of the
    company reads of the team: it has its own `kind:30890`, read by everyone. It
    has no members of its own: its owners are the team's members, who write
    anything on it and mark what it lists. **Anyone else adds and changes only
    their own words** (*added 2026-12-08*, PRI-3; record
    [on-a-private-teams-front-anyone-adds-and-only-its-members-change](https://github.com/estiva-app/estiva-docs/blob/main/decisions/on-a-private-teams-front-anyone-adds-and-only-its-members-change.md)):
    whoever may write in an open team writes on the front a comment or reply
    (`kind:1111`), a reaction (`kind:7`), a resolve or reopen (`kind:9101`
    whose only `t` is `resolution`), a suggestion (`kind:1853`, §6.16), an
    edit or delete of their own (`kind:40003`, `kind:5`), an issue
    (`kind:30851` with a `title`, carrying only `d`, `h`, `title`, `a`,
    `ref`, `summary`, `alt`, `client`; a new form of someone else's file
    carries no title, §6.15, so this never claims one), a `kind:1851`
    naming one file (one `a`, at most one `O`) on their own issue setting
    only `title`, `description`, `summary`, `ref`, `deleted` or a
    `member:<P>`, and their own `follow:<self>` or `member:<self>` on any
    file there. "Their own" is the
    file whose first record they signed, their agent signed, or, for an
    agent, its person signed. Every other write of theirs is refused with
    `members-only` (§3.3), a `kind:1851` setting several fields whole. A
    front has **no chat**: a `kind:9` or `40002` there is refused for
    everyone (`front-of-team`), since the team's chat is its inside. It takes the
    team's name, and is archived and deleted with the team; nothing renames,
    archives or deletes it on its own: a `kind:1851` changing `archived` on
    the front is refused for everyone (`front-of-team`, *added 2026-12-17*),
    and a reader never counts one stored before. **A front is never a team**: a consumer MUST NOT
    draw a `39000` carrying `front-of` as a team of its own, in any list,
    picker or move target, and draws its list on the team it names. To
    somebody outside, who reads no listing of the team itself, the front's
    `kind:30890` is the one that makes it a team.

  The pairing is set once, by the relay, both ways, and never changes: a team
  is private exactly when its `kind:39000` carries `front`. A private group that
  is not a team (a conversation space, a huddle) has no front, and its
  `kind:39000` carries `hidden`: nobody outside it reads its name or members.
  A team does not change between open and private (§3.3, `visibility-kept`).

### 3.1 A listing is not access

What a team **lists** is its `kind:30890`; who may **read** a file is the
membership of the channel its `h` names (RFC 0.4 §4.2, §4.4). The two are
independent, and a listing never grants, widens or narrows access. A file
listed in team B while its `h` names team A is readable by whoever reads
A, and by nobody else, wherever it is drawn: A's members when A is private,
and everyone in the workspace when A is open, since anyone may join it (§3.3;
*corrected 2026-11-29*, it said "A's members" for an open team too). A root placed with `buzz-channel` instead
of `h` (§7.3, a Ship project record) is stored globally and readable by every
member of the workspace, whichever team lists it; only an open team may be
named so (below).

**An open team's listing is public.** The relay publishes an open team's
`kind:30890`, and a front's, globally, not under the team's `h`, so any member
of the workspace can read what they list — the kind, author and `d` of each
file, though not the file. That is why a team command never carries a name
(§3.3). **A private team's own listing is inside** (*since 2026-12-07*,
PRI-2): the relay stores it under the team's `h`, so only its members read it,
by `#d` as any listing or by `#h`. A private team lists only files whose
home is the team itself, and its front only files whose home is the front;
an open team lists no file whose home is a private team (§3.3, `other-room`),
so nothing inside is ever named outside. And a group whose file any team lists
stays open (`visibility-kept`, *since 2026-12-09*, PRI-11), so this stays true
after the list is written: a `kind:9002` making private a group that is not a
team is refused while any team's `kind:30890` names a file whose home is that
group, by `a` or by `o`, a file deleted by its own field included. Once one of
its topics is listed, a group stays open for good, since a topic leaves a team
only by moving; a listed project or page can be taken off first. An app that
wants a private place for such files makes a new private group.

A root placed with `buzz-channel` is stored globally, so the relay refuses one
any of whose `buzz-channel` tags names a group that is not open, other than
the one its `h` names (`other-room`): a private team's project carries `h`
(§7.3). For the same reason a group such a root names stays open
(`visibility-kept`, *since 2026-12-09*); a git repository's `buzz-channel`,
which says who reads the repository, does not hold its group open.

So **filing is not an operation, and neither is pairing.** An app that wants its
object to live beside another app's object creates it in that team and lists
it there (§3.3). Which team a thread belongs to is never a question: a thread
is about what it is anchored at (§6.4), and the team it was filed in is only
where it is stored.

### 3.2 What a team is, to a consumer

A team is a built-in object, like the bare file (§6.7): owned by no app,
described here, and answered by `@estiva-app/interop` before NIP-89 is
consulted. **A consumer MUST NOT let a `kind:31990` claim `39000`.**

| | |
| --- | --- |
| address | `39000:<relay pubkey>:<id>` — the channel record |
| `title` | the `name` of its `kind:39000`, and only that. The relay lets only the channel's owners and admins change it (`kind:9002`; on a team with no owner, the workspace's owners and admins too, §3.3), while any member may send a `kind:1852`; so a `name` in the state is never shown (Miky, 2026-10-03) |
| `subtitle` | the `about` of its `kind:39000` (NIP-29), changed as the name is, by owners and admins (and on a team with no owner, the workspace's, §3.3) with `kind:9002`. It is the team's one-liner, a file's summary (§6.12) is not: a reader ignores a `summary` change aimed at a `39000`. A consumer cuts it at 120 characters, as `@estiva-app/interop` does. *Added 2026-10-15* |
| `noun` | `team` (§7.9), the protocol's own word as a comment's is (§7.8), so a consumer labels one "team" and never by the app that opens it. *Added 2026-10-16*, as `folder`; `team` since the rename (§3), made on the same day in every app and in `@estiva-app/interop` 0.82.0 |
| members | the people its `kind:39002` roster names, with the roles its `kind:39001` gives the owners and admins among them. Anyone in the workspace can read who is in a team, a private one included (§3). A person's own agent is never a member beside its person: it stands where its person stands, and no team's list names one (§3.3). *Added 2026-11-02; agents 2026-12-08, off every list 2026-12-11* |
| followers | not on the relay as a list: each person keeps the teams they follow in their own private list (§11.8), so a consumer never shows who follows a team. *Added 2026-11-02* |
| spaces | the list's entries carrying the `space` role (§3.3), in the list's order. Every other topic the list names is one the team leads. A private team's spaces are inside it, read by its members only. *Added 2026-11-02* |
| list | the addresses its `kind:30890` names, and the files it names by id in `o` tags (§3.3), in the order it names them, folded with each file's own projection; an address the reader cannot resolve is not drawn, because the count is the disclosure. Never `kind:9` messages: they are the conversation, below. With no `kind:30890` the group has no list, not an empty one. A team referenced in a sentence draws its name only, with no list, and its consumer does not read the list for it: reading it costs a team page's read (Miky, 2026-10-16). A private team has two lists, its own (inside, read by its members) and its front's (the `kind:30890` whose `d` is the front's id, read by everyone); a consumer draws both on the team for a member, and the front's alone for anyone else (§3) |
| conversation | `kind:9` messages carrying the team's `h` — the team's own conversation, its **chat**, §6.4's chat, §11.1's general stream. An `a` on one is a mention (§6.4) and does not take it out of the team's conversation. Threads and replies follow §6.4. A team's members follow its chat at Important by default; everyone else is told only of a message that names them (§11.8). Anyone in the company may read and write an open team's conversation; only members are told about it. A private team's conversation is inside: only its members read and write it, and its front has none of its own |
| `archived` | the `archived` field of `kind:1851` changes on its address (§6.2), counting only a change carrying the team's own `h` whose author is a person the relay lists as the team's owner or admin (`kind:39001`), a person's own agent whose person is one of them and is on the relay's roster (`kind:13534`, relay-signed; the agent's owner read from its newest profile, §6.5; *2026-12-10*), or, on a team with no owner (§3.3), an owner or admin of the workspace on that roster, judged on the signer alone — the same people who may rename it (Miky, 2026-10-03). An agent's own row on the list counts for nothing. Archive and restore are counted alike, and by who stands where now. A private team's are stored globally and read by everyone in the workspace (§3, *2026-12-17*); a front has none of its own and is archived with its team. While a team is archived, nobody is in any of its places by any way, a level someone chose included (§11.8; Miky, 2026-11-02) |
| open in | the `naddr` `web` template of the generic app declaring the `conversation` aspect (§7.8), as for a bare file; with no such app the team still draws, with nowhere to open |
| actions | built in, declared by this section and by no manifest: `create-file` — §3.3's **place** for a bare file: a `kind:30840` with a `title`, an optional `summary` (§6.12) and this team's `h` (§6.7, never `buzz-channel`), then the `kind:1852` `add` (`emits.listed`, §7.3). Its `declaredBy` is `spec:3.2`; another app's manifest declaring a `30840` creation on a team is not offered beside it (and no manifest may claim `39000` to offer one as its owner). A consumer offers it only on a `39000` whose relay-signed `kind:30890` it has read — one without state is a conversation space, not a team (§7.3) — and only if it may sign `30840` and `1852`, and calls it by the opener's `fileNoun` (§7.8) — Peek's "Create topic" (INT-12, 2026-10-12). It makes a bare file and never a document: an app owning documents (§6.11) leaves it out of its own interface and offers its own creation instead (Miky, 2026-10-14). `start-a-conversation` — §3.3's **start a conversation**: a `kind:9` whose `content` is the message, carrying this team's `h` and no `a` naming the `39000` (an `a` is a mention, §6.4). Same `declaredBy`, same gate — a relay-signed `kind:30890` read, and only if the consumer may sign `kind:9` — and a manifest's own creation of a `kind:9` on a team is not offered beside it. A team holds a conversation; a DM or another conversation space is written to by its app's own composer, not through this action. *Added 2026-10-16; until then Peek's manifest declared it* |

Both the `kind:30890` and the `kind:39000` are signed by the relay. A consumer
MUST keep either only when its signer is the relay's own key — the
`<relay pubkey>` in the address, which the relay advertises in NIP-11 — and not
merely when the two signers match each other; anybody can publish an event of
that shape.

### 3.3 The operations

Every app gets exactly these, and each is the ordered list of events below.
**Publish in order, and stop at the first refusal**: each later event assumes
the earlier ones were accepted, and the index of the refused one is what tells
a person what state they are in. `@estiva-app/interop`'s `plan*` functions are
the reference implementation; an implementer that does not use them MUST
produce the same events in the same order.

**A person's own agent stands where its person stands.** *Added 2026-12-08.*
In a team, and in any other group but a direct message (a stream or forum; a
direct message is a group whose relay-signed `kind:39000` carries
`["t", "dm"]`, set when it is made and never changed), a key whose newest profile names its
owner (§6.5, "The owner on the agent's profile"; the one answer every reader
and every relay rule goes by, *2026-12-10*, relay rules *2026-12-14*; §2.1) is judged by its person's place in the team
alone, for reading, writing and every operation below: "the team's members",
"its owners and admins" and "a member" read the person's row. The agent's own
row counts for nothing: a listed agent is not let in by it, and a removed one
is not kept out. The agent still signs with its own key, so the team's history
says which twin acted. Three consequences:

- An agent's `kind:9021`, `kind:9022`, and `kind:9000` or `kind:9001` naming
  its person, are its person's own join, leave or role change.
- A `kind:9000`, or a `kind:9007` `p`, that puts a person's own agent on a team
  is refused (`agent-not-member`), and so is a `kind:1851` adding one as a
  member (`member:<A>`) of a file or a place (§11.8, *added 2026-12-09*). A team an agent creates lists its person as
  its owner, and the create is refused while its person is not on the relay's
  roster. A relay that learns a key is an agent only after it was listed takes
  that row off, as below.
- What only a workspace owner or admin may do — looking after a team with no
  owner, deleting any team — is judged on the signer alone: an owner's
  workspace role does not pass to their agent (§2.1, §6.1).

**No list names a person's own agent.** *Added 2026-12-11.* The relay-signed
`kind:39001` and `kind:39002` of every group but a direct message never name a
person's own agent, so a member list is a list of people. A relay holding such
a row from before 2026-12-08, or for a key it learns is an agent later, takes
it off and republishes the lists. It writes no `kind:9001` and tells nobody:
the row never granted anything, and nothing left. A direct message's lists
name its parties, an agent included. A reader folding a team's `kind:9000`
history ignores an add naming a person's own agent, and does not read an
agent's own `kind:9021` or `kind:9022` signed before 2026-12-08 as its person's
join or leave; a person's join time comes from their own join or add. An agent
finds its teams through its person: they are the groups whose `kind:39002`
names the person its own profile names. The groups whose lists name the agent
itself are direct messages, and its person's direct messages are not its own
to answer in.

The archive (`kind:1851` `archived`, §3.2) follows the same rule in every
reader and in the relay (*2026-12-10*): an archive or restore by a person's own
agent counts when its person is one of the people among the team's listed
owners and admins and is on the relay-signed roster (`kind:13534`); its own row
counts for nothing. It is judged as of now: a person demoted or taken off the
list stops counting for their agent as for themselves, a person gone from the
company stops counting for their agent, and the team reads as the newest
`archived` change by somebody who still counts. An agent whose person has left the company stands nowhere: its changes are
refused with `not-in-company`. A team whose only listed owners are people's own
agents has no owner, and the workspace's owners and admins look after it.
Records
[a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them.md),
[the-relay-reads-whose-agent-a-key-is-from-its-current-profile](https://github.com/estiva-app/estiva-docs/blob/main/decisions/the-relay-reads-whose-agent-a-key-is-from-its-current-profile.md).

| operation | events, in order | refused when |
| --- | --- | --- |
| **create** | `kind:9007` with a new id and its `name`, and `["visibility", "private"]` for a private team; then `kind:1852` `add` with no addresses and no `name`, so the team has state from birth. On a private team that first command is also when the relay creates its front (§3), so a consumer reads the team's `kind:39000` again for its `front` after it | — |
| **rename** | `kind:9002` with the new `name`. Nothing else: a `kind:1852` never carries a name | by the relay, to anybody but the channel's owners and admins and, on a team with no owner, the workspace's owners and admins (below) |
| **archive** / **restore** | `kind:1851` on the team's address, `field` `archived`, `value` `true` (or empty to restore), `h` the team itself; `content` MAY carry what the person said about it | by the consumer, to anybody but the team's owners and admins, their own agents (above) and, on a team with no owner, the workspace's owners and admins (below); a reader ignores one from anybody else (§3.2). By the relay, an archive of the Company team, for good (§3.4) |
| **delete** | `kind:9008` with the team's `h` | by the relay, once the team ever held a file — a first record (`30840`, `30842`, `30850`, `30851` or `30852`) under its `h`, deleted ones included (§6.5), or anything its listing names; such a team is archived instead (below) — and for good on the Company team (§3.4), and to anybody but the channel's owner or an owner or admin of the workspace on the relay's roster |
| **place** a new file | the file's root, with this team's `h` (or the tag its owner's `placement` names, §7.3) — under a parent, the parent's own team instead (§6.7); then `kind:1852` `add` naming its address | — |
| **move** a file to another team | one `kind:1852` `move` for each team that lists the file: `h` the target, `["from", <source>]`, and an entry for the file and for each file nested beneath it (§6.7 Nesting), deleted ones included (found by the times read, §6.5), so a subtree moves whole and a restore lands where the rest went; never the files a topic lists (§6.14). The file's `h` does not change. A topic's `space` role does not travel: the target's entry carries it only when the person ticks "Keep it a space in <team>", which a consumer offers ticked when the topic was a space and the person may mark the target's spaces. Moving a space out of a team takes its mark off, so a consumer offers it only to a member of the source team | by the consumer, when the target is private and the file's `h` names any other channel (§3.1: the move would look private and not be), and a space's move by somebody who is not a member of its team. By the relay, the whole command, changing neither list: when either team holds no listing, the source is the target, the source does not list a topic the command names or lists none of its entries, the mover may not write in the source, the mover takes a space out of the source or marks one in the target without being a member of that team, or the command moves a topic into or out of an archived team (§6.5), and a move into or out of a private team or a front (`other-room`: a file stays in the room it was filed in) |
| **start a conversation** | `kind:9` with the team's `h` (§6.4) | — |
| **join** a team | `kind:9021` with the team's `h`, signed by the person joining | by the relay, on a team that is not open, and on a front (`front-of-team`: its people are its team's members); by a service key (`service-key`), and on the Company team by a key not in the company (`not-in-company`), as for an add (§3.4) |
| **leave** a team | `kind:9022` with the team's `h`, signed by the person leaving | by the relay, on the Company team (§3.4), and from the last owner of a group that is not a team; each keeps its last owner; and on a front (`front-of-team`). A team's last owner may leave it (below) |
| **add** someone to a team | `kind:9000` with the team's `h` and `["p", <pubkey>]` | by the relay, on a front (`front-of-team`: add them to its team); adding someone else, to anybody who is not a member of the team, except on a team with no owner the workspace's owners and admins (below) (a person naming only themselves joins, as with `kind:9021`); a `kind:9000` granting or changing a role (owner, admin) to anybody but the team's owners and admins and, on a team with no owner, the workspace's owners and admins (below); and any `kind:9000` into a DM or any other group that is not a team — one holding no relay-signed `kind:30890` (Miky, 2026-11-02). Several people in one `kind:9000` are decided one by one, in tag order: a person refused does not refuse the others, the event is answered accepted while anyone in it is added (refused only when nobody is), and the sender learns who was added from the team's `kind:39002` (Miky, 2026-11-03) |
| **remove** someone from a team | `kind:9001` with the team's `h` and `["p", <pubkey>]` | by the relay, on a front (`front-of-team`); to anybody but the team's owners and admins (`kind:39001`), on a team with no owner the workspace's owners and admins (below), and, for an agent, the person who owns it when they are a member of the team; to anybody but themselves, when it would remove the team's last owner; and on the Company team, for anyone still in the company (§3.4) |
| **mark** a space, or **unmark** it | `kind:1852` `add` naming the topic with the `space` role (below), or naming it without the role | by the relay, to anybody who is not a member of the team: any `kind:1852` — `add`, `remove` or `set`, a move's included — that gives an entry a role, or changes or removes an entry carrying one |
| **follow** a team, or stop | no public event: the person's own `estiva:teams:v1` list (§11.8) | — |

**A team with no owner.** *Added 2026-11-10.* A team's last owner may leave it,
with a `kind:9022` or a `kind:9001` naming themselves: the relay does not apply
NIP-29's sole-owner rule to a team. A `kind:9001` by someone else that would
remove a team's last owner is still refused, and so is a `kind:9000` that takes
the owner role from a team's last owner, theirs included. A team's last owner is
a person: an owner row of a person's own agent, listed before 2026-12-08, is
never counted as one, and removing that row is never refused as removing the
last owner (*added 2026-12-10*, §3.3 twins). The Company team is the exception:
it refuses a leave by anyone in the company and keeps its last owner (§3.4). A
team has no owner when its relay-signed `kind:39001` lists no person with the
role `owner` (an owner `p` of a person's own agent is none); admins on it do not
change that. On such a team the workspace's owners and admins on the relay's roster
(`kind:13534`) act as its owners, without being added to it: they rename it and
change its subtitle (`kind:9002`), archive and restore it (`kind:1851`
`archived`), give and change roles (`kind:9000`, themselves included, which is
how a team gets an owner again) and remove members (`kind:9001`), a private
team's too. They could already delete it (the delete row). Only a team — a
group holding a relay-signed `kind:30890` — is looked after this way: a DM or
another conversation space never is, and a group that is not a team keeps its
last owner. No new refusal code. Record
[a-team-with-no-owner-is-looked-after-by-the-workspaces-admins](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-team-with-no-owner-is-looked-after-by-the-workspaces-admins.md).

- **Delete is for an empty team.** The relay refuses a `kind:9008` while the
  team holds a file by containment or by placement, with a reason naming the
  count ("team holds N file(s) … remove them first"), and a consumer shows
  that reason. An accepted delete still hides **every** event under the `h` —
  the team's conversation, and any comment, change or other app's kind filed
  there — because only the file kinds are counted. **A deleted file counts**
  (*added 2026-10-30*, §6.5): one deleted as a field can be restored, and a
  team delete would hide it for good. Since no file's first record is ever
  removed (§6.5), a team that ever held a file is archived, never deleted;
  only a team that never held one can be deleted (*decided 2026-11-20*, record
  [every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file.md)).
  A project counts where its listing or its `buzz-channel` puts it. The reason
  then says "a team that held a file is archived, not deleted", and what to
  do instead (the Estiva relay: "archive it instead"). A team whose only files
  were removed for good before their type was kept in order held a file too. A relay that does not refuse a team with files hides
  those too — what happened to the `Folders` Folder on 2026-09-14 — so the
  refusal is a conformance requirement of the relay, not a courtesy. **Archive** is the
  reversible way to put a team away: its state, contents and channel are
  untouched.
- **A file can be listed by its id** (*added 2026-10-30*, §6.4). Place and
  move may name it as `["o", <d>]` in the `kind:1852` where an
  address would be, and the relay-signed `kind:30890` lists it as
  `["o", <d>]`. A move changes only where it is listed, as above; its changes
  stay in the team its first record names (§6.2). Checked on production
  2026-10-30: a `1852` `add` by `o` listed a project in the QA team and in a
  second team, the listing was found by `#o`, and a `remove` by `o` took it
  off.
- **One entry per file, in either form** (*added 2026-11-02*, ALO-4). A file's
  address and its id are one entry: an `add` naming a file already listed in
  the other form keeps the entry in the form and place it was listed in, and a
  `remove` or a `set` by either form acts on it. An `a` and an `o` are one
  entry only when the `a` is the **full address of the file holding the id**:
  that file's kind, the author of its first record, and the id (*added
  2026-11-03*). An `a` with the same `d` and another kind or author is a
  different entry, and the relay keeps it apart. An `a` in a command is spelled
  the one way NIP-01 spells an address, `<kind>:<pubkey>:<d>` with the kind in
  plain decimal and the pubkey in 64 lowercase hex characters; the relay
  refuses any other spelling (an uppercase key, a padded kind, a `nostr:`
  prefix), so one file never has two entries. A command names each file once, in one form. A reader reads `a` and `o`
  entries alike, and draws a file named twice once, at its first entry, only
  when the `a` is that full address; when it cannot tell, it draws both. While an app reading only `a` entries
  remains, an app lists a file by its address; it lists by `o` once every app
  reading the team reads both (for projects, once every app reading
  projects reads `o`: §6.4, "Every type writes the pair").
- **A move is one command** (*changed 2026-11-03*; record
  [a-topic-always-has-a-team-and-moves-in-one-action](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-topic-always-has-a-team-and-moves-in-one-action.md)).
  The relay changes the source's and the target's `kind:30890` in one write,
  under both teams' locks, together with the stored `kind:1852`, or stores
  nothing and answers with a coded reason (below); a failure never leaves a file
  on neither list or on both. An entry the source does not list and that is
  not a topic (an issue, listed by being inside its project) is only added to
  the target, when the relay holds it and the mover could read it; otherwise
  the move is refused `not-member` and neither list changes (*since
  2026-12-09*, below). An entry the source lists moves off it and onto the
  target even when the relay no longer holds it, so a page moves with
  everything listed under it. A move sent again is a `duplicate:`. Only `move` takes a
  `from`, exactly one, and the relay refuses a `from` on any other op. A file
  listed by several teams leaves each with its own move, published in order
  and stopped at the first refusal; the consumer then names the teams that
  still list it. The reference planners are interop's `planMoveFile` and
  `planMoveFromFolders`.
- **A refusal starts with a reason code** (*added 2026-11-10*; record
  [a-refusal-starts-with-a-reason-code-every-app-reads](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-refusal-starts-with-a-reason-code-every-app-reads.md)),
  so a consumer says it in its own words instead of matching the relay's
  sentence. The `OK` false message is `<prefix>: <code>: <sentence>`; a
  refused read (`CLOSED`) carries no code yet, except `app-key`. The prefix is NIP-01's,
  `restricted:` when the signer may not do this and `invalid:` when a rule
  refuses it; the code
  is lowercase letters, digits and hyphens, starting with a letter
  (`[a-z][a-z0-9-]*`); the sentence is the relay's own words, which a client
  that knows only NIP-01 still shows. Each code means the relay's condition,
  never its sentence:
  - `archived` (`invalid:`): a `kind:1852` on a team archived by its field
    names a topic that is not deleted, in an `add`, `set` or `remove`, even
    one it would leave as it is, or moves a topic into or out of it (§6.5); or
    the change is written into a group carrying NIP-29's `archived` flag, a
    team as well as a conversation space or a DM: a message, an admin event, a
    `kind:9000` or a `kind:9002` rename. Leaving the group oneself, and a
    `kind:9002` clearing the flag, still land.
  - `not-member` (`restricted:`): the signer may not write here. They are not
    a member of a team or channel that is not open; they post as a guest, or
    as a non-member where joining would make them one; they give, change or
    remove an entry's role without a role on the team that may post (below);
    or the command names a file it may not list (below; any kind since
    2026-12-09). Each gets the same
    answer. Membership is checked before every other code but `app-key`, and a
    team or channel the relay does not hold fails it.
  - `app-key` (`restricted:`): an app's own key asks for anything but to
    publish the app's description, take it back, or read descriptions and its
    own events (§2.1). Sent before every other code, and on a refused read too.
    *Added 2026-12-23.*
  - `changed` (`invalid:`): the lists changed since the sender read them. The
    source no longer lists a topic the move names, or lists none of its
    entries; or another team now lists a topic an `add` or `set` lists.
  - `not-home` (`invalid:`): an `add` or `set` lists a topic no team lists
    anywhere but its home (below).
  - `leaves-by-moving` (`invalid:`): a `remove`, or a `set` leaving it out,
    takes off a topic its author has not archived (a deleted one included) and that no other
    team lists (below).
  - `author-lists-first` (`invalid:`): on a workspace with no Company team, a
    topic whose `h` is not a team and that no team lists is listed first by
    a key other than its author's, the key in its address (below).
  - `archive-by-field` (`invalid:`): a `kind:9002` sets NIP-29's `archived`
    flag on a team (§6.5).
  - `company-team-kept` (`invalid:`): the change would delete the Company
    team, archive it, make it private, give it a `ttl`, or take somebody still
    in the company off it, by a removal or a leave (§3.4).
  - `not-in-company` (`invalid:`): a `kind:9000` puts on the Company team a key
    not in the company, or such a key joins it by `kind:9021` (§3.4).
  - `service-key` (`invalid:`): a `kind:9000` puts a service key on any team,
    a service key joins one by `kind:9021`, or a `kind:9007`, which seats its
    signer and everyone it names, is signed by one or names one in a `p` (§3.4;
    the last *since 2026-12-23*, for every type of channel it can create).
    Where `not-in-company` applies too, `service-key` is the one sent.
  - `not-a-service` (`invalid:`): a `kind:9030` with `["role", "app"]` names a
    key let in as a person, or one that runs the workspace (§2.1). *Added
    2026-12-22.*
  - `not-an-app` (`restricted:`): a `kind:31990` is signed by a key that is not
    on the workspace's list as `app`, or by a person's own agent (§2.1). An
    app says an admin has to add it first. *Added 2026-12-22.*
  - `agent-not-member` (`invalid:`): a `kind:9000`, or a `kind:9007` `p`, puts
    a person's own agent on a team (§3.3). *Added 2026-12-08.* A `kind:1851`
    setting `member:<A>` to `true` on a file or a place, where `A` is a person's own agent;
    `A`'s own `false` stays accepted (§11.8, *A mention in a file's text*).
    *Added 2026-12-09.*
  - `person-not-named` (`invalid:`): a `kind:1851` sets `member:<P>` or
    `follow:<P>` where `P` is not a lowercase hex key, or without `["p", P]`
    (§11.8, *added 2026-11-10*).
  - `workspace-admins` (`restricted:`): a key that is not an owner or admin on
    the workspace's roster writes a file only they write (§6.1, *added
    2026-11-16*). An app says only the workspace's admins can change it.
  - `writers-mark` (`invalid:`): a `writers` tag on an event that is not a
    written-once first record, or with a value the relay does not list in
    NIP-11 (§6.1).
  - `writers-order` (`invalid:`): a marked first record whose `created_at` is
    not later than every marked first record in its team; the app writes it
    again with a later one and tells nobody (§6.1).
  - `requires-prev` (`invalid:`): a change with no `prev` to a file, of any
    type (§6.13, *added 2026-11-18*; every type since 2026-11-24). The app opens
    the file and writes the change again in order; a relay from before this
    code says it in words alone (§6.13, "A writer that did not name the change
    it follows").
  - `text-is-a-change` (`invalid:`): a new first record carries its text: a
    `30850`, `30851`, `30840` or `30842` with a `description` tag or with
    `content`, or a `30852` with `content` or a `set` of `description` (§6.1,
    *added 2026-11-18*; every type since 2026-11-24, §6.13). The app writes the
    first record without it and the text as its first change.
  - `delete-by-field` (`invalid:`): a `kind:5` names the first record or a
    change of a file, of any type; the app writes the file's `deleted` field
    instead (§6.5, *added 2026-11-18*; every type since 2026-11-24). Only a signer
    who may read the file's team is told so; anyone else is refused as a
    `kind:5` naming no stored event is (`invalid: deletion target not found or
    not deletable by you`), never accepted, so the refusal never says that a
    file exists. A `kind:5` whose `a` names a file kind is refused by its kind
    alone, whether or not the file is stored (*clarified 2026-11-18*, ISS-2;
    every file kind since 2026-11-24).
  - `type-mismatch` (`invalid:`): a change's `K` is not the type of the file
    its `a` names (§6.2, *added 2026-11-20*).
  - `bad-file-id` (`invalid:`): a file's event whose `d` is not exactly one
    random (version 4) lowercase uuid, or a change or move that names a file
    by such an id (§6.1, §6.2, §9.2 R10, *added 2026-11-24*). It is read from
    the event alone, after membership and before anything is looked up, so it
    is the same whether or not such a file is stored. The app made the id
    wrong: it writes the file again under a random uuid, and keeps the id it
    knows the file by as a field.
  - `form-mismatch` (`invalid:`): a new form's first record on an id a file
    holds, with another `h` or `writers` than the file's, any tag beyond
    `d`, `h`, `k` and `writers`, a `created_at` not later than the file's
    first form's, a type the file already has, or a project (`30850`) on
    either side, being read more widely than the file's team;
    or a `form` change whose value is not the address of a first record of
    the same id (§6.15, *added 2026-12-01*). It is said only to a member of
    the file's team; anyone else is refused as "One id, one file" says, so
    the code tells nothing about a file they cannot read. The app writes the
    form as §6.15 says; a convert to another team is never possible.
  - `other-room` (`invalid:`): the change would name a file outside the room
    it lives in (§3, *added 2026-12-07*): a `kind:1852` on a private team or a
    front putting on its list a file whose home is another group (taking one
    off is never refused), one on an open team
    listing a file whose home is a private team, a `move` into or out of a
    private team or a front, or a root whose `buzz-channel` names a team that
    is not open (§7.3). The app places the file in the room it lists it in.
    When an `add`, `set` or `move` puts a file on the list, the code is said
    only to someone who may read that file; anyone else is first refused
    `not-member` (*since 2026-12-08*; a `move` since 2026-12-09). That is the
    answer a file the relay does not hold gets, by address or by id, so it
    never tells them one exists inside a private team.
  - `front-of-team` (`invalid:`): a join, leave, add or remove
    (`kind:9021`, `9022`, `9000`, `9001`) on a private team's front, which has
    no members of its own, or a `kind:9002` or `9008` sent to the front, which
    follows its team (§3). The app adds the person to, or changes, the team.
    Also a chat message (`kind:9`, `40002`) on a front, from anyone: the
    team's chat is its inside (*added 2026-12-08*, PRI-3). And a
    `kind:1851` changing `archived` on a front, from anyone: a front is
    archived with its team (*added 2026-12-17*).
  - `members-only` (`restricted:`): a write on a private team's front, by
    somebody who is not one of its team's members, that does not add or
    touch only their own words (§3, *added 2026-12-08*, PRI-3): starting a
    topic, page or project there, listing on it, a change to somebody
    else's file, or a change to their own issue's status, owner, milestone,
    project or archived. Unlike `not-member`, they may write there; the app
    offers them only what §3 lists.
  - `visibility-kept` (`invalid:`): a `kind:9002` changing the `visibility` of
    a team, or of a private team's front: an open team stays open and a
    private team private (§3). Also a `kind:9002` setting `visibility`
    `private` on a group that is not a team, while any team's `kind:30890`
    names a file whose home (`h`) is that group, by `a` or by `o`, deleted
    ones included, or a file stored for the whole workspace names it by
    `buzz-channel` (a git repository's does not count): a
    group whose file a team lists stays open (§3.1, *added 2026-12-09*,
    PRI-11). A list change checked before its group turned private and
    applied after is not applied.
  - `source-readers` (`restricted:`): a signal's first record carrying a
    source (§6.1, TYPES `osnova.highlight`) that not everyone who reads the
    signal can read (*added 2026-12-09*; record
    [an-item-shows-its-source-as-marked-and-the-relay-refuses-one-its-readers-cannot-read](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-item-shows-its-source-as-marked-and-the-relay-refuses-one-its-readers-cannot-read.md),
    amended 2026-12-09). The relay accepts it only when it is filed in its
    source's own team, or its source is read by the whole company (an open
    team, a private team's front, the Company team) and the signal's team
    has no readers outside it. A private team marking another private team's
    file is refused even when everyone in it reads both today: anyone in it
    may add someone later, and this is checked once. A source the relay does
    not hold is refused with the same words, so the code never tells anyone a
    private file exists. The app files the signal in its source's team.
    A `1853` whose answer lists a file (§6.16, *added 2026-12-10*, HIGH-6)
    passes the same test with each file its `lists:<d>` answers name as the source and the
    `1853`'s `h` as the signal's team: a signal is suggested to a project in
    its own team, or in another when the signal's team is read by the whole
    company and the project's team has no outside readers.
    A comment passage (§6.1) passes the same test for the comment's own
    team.
  - `bad-source` (`invalid:`): a signal's sources (§6.1) that are not one
    `o` naming a file by id beside a `sources` value, or an `o` without one;
    a value that is not a list of 1 to 50 passages, each a `part` of valid
    block ids with a `pin`, or a `comment` id, with at most a comment's
    `quote`; once its readers pass, a pin that is not the file's first record
    or a `description` change whose `a` is the file, or a comment that is not
    on the file; or a `sources` change with no value, or that drops,
    changes or reorders a passage, or is made to a signal made without
    sources (*added 2026-12-09*). A file whose team was deleted is refused as one the relay
    does not hold.

  A `kind:9000` naming several people is refused with a code only when
  everyone in it is refused for that same code; otherwise it is refused
  without a code, or accepted while anyone in it is added (the add row
  above).

  After the prefix, a refusal whose first word ends in `: ` carries a code; a
  relay that sends codes never starts an uncoded sentence that way. So a
  consumer reads the sentence of a relay that sends no codes, and says only
  that nothing changed for a code it does not know. The refusals listed here
  carry codes, and so does each new one; others are still only a sentence
  (§6.2). `conflict:` (§6.2) is the suite's own prefix and carries no code.
- **A list entry may carry a role** (*added 2026-11-02*; record
  [a-space-is-the-teams-own-mark-on-a-topic-it-lists](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-space-is-the-teams-own-mark-on-a-topic-it-lists.md)).
  It is the entry tag's **fourth** element, after an empty third:
  `["a", <address>, "", "space"]` or `["o", <d>, "", "space"]`. The third stays
  empty because NIP-01 reads an `a` tag's third element as a relay hint; the
  fourth is the marker slot NIP-10 gives an `e` and §6.4 uses for `reply`. The
  same tag goes in the `kind:1852` and, copied by the relay, in the
  `kind:30890`. An `add` naming an entry already listed replaces its role, so an
  `add` without `space` unmarks it, and so does an entry without it in a `set`.
  `space` is the only role. A reader ignores a role it does not know and still
  lists the entry, but the relay refuses a command naming one, or a role after
  a non-empty third element, rather than drop it. A file is one entry in
  either form, as above, so a command naming it by its id or by its full
  address re-marks, unmarks or removes it. The topic itself
  carries no mark: a space is the team's choice about its own list, so a move
  drops it (above). Who may change a mark is any member of the team, as for
  adding someone: the relay refuses a `kind:1852` that names an entry with a
  role, or that gives an entry a role or changes or removes one carrying one,
  from anybody who is not on the team's roster with a role that may post.
- **A topic is listed by exactly one team** (*added 2026-11-02*; record
  [a-topic-lives-in-exactly-one-team](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-topic-lives-in-exactly-one-team.md)).
  A consumer never offers to list a topic in a second team; a move is the only
  way it changes team. The relay refuses a `kind:1852` `add` or `set` that puts
  a topic (`kind:30840`, by address or by id) on a team's list while another
  team's `kind:30890` lists it; a `move` is never refused for this, since it
  takes the topic off the list it leaves in the same write. An entry the
  team already lists is not refused, so it re-marks and unmarks its own topics
  as before. **A topic leaves a team only by moving, or by being archived**:
  the relay refuses a `remove` (or a `set` leaving it out) of a topic that is
  not archived (its author's newest `archived` change, §6.5) while no other team lists
  it (`leaves-by-moving`). A deleted topic is no exception: it stays on its
  team's list, which a reader draws without it, so a restore puts it back in
  its place (*changed 2026-11-20*, record
  [every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file.md)). **A list
  holds only topics its lister can open** (*added 2026-11-10*; Miky): a topic
  is readable by whoever reads the group its `h` names, and by everyone in the
  workspace when it has no `h`. The relay refuses with
  `restricted: not-member:` a topic (by address, or by an id it holds as a
  topic) the signer cannot read, when an `add` or `set` newly puts it on the
  list, or when the list holds it and a `remove`, a `set` leaving it out or a
  `move` takes it off; a `move` answers `changed` from the source's list
  first, for a topic the signer could open, while one named by an id the
  signer could not open answers `not-member` like a made-up id. An `add` or `set` naming a topic address, or an id, the relay holds
  nothing at gets the same answer, so it never tells a private topic from a
  missing one; a `remove` or `move` touches only topics the list already
  shows. **The same rule holds for everything else a list names, whatever
  its kind** (*since 2026-12-09*; record
  [a-teams-list-names-only-what-the-server-holds-and-you-could-read](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-teams-list-names-only-what-the-server-holds-and-you-could-read.md)):
  a project, an issue, a page, a named file, or an event of a kind an app
  defines. The relay refuses with `restricted: not-member:` one the signer
  could not read when an `add`, `set` or `move` newly puts it on a list, or a
  `remove`, a `set` leaving it out or a `move` takes it off; and, the same
  answer, an address or an id it holds nothing at that an `add` or `set`
  newly lists, or that a `move` names while the source does not list it.
  *Holds* is a first record the relay still serves: a file deleted by its own
  field (§6.5) is still held, and an id is held only when the address it
  stands for is. *Could read* is the relay's own read rule for that event,
  as a `REQ` from the signer would get it: a reader of the group it is
  stored in, or anyone for one stored in no group, and only its author for a
  kind the relay serves to its author alone, which therefore answers anyone
  else as missing. A team shared by two companies has its list changes
  judged by the host's relay alone, against what it holds; a partner's relay
  passes a file on before any list change naming it, and applies the host's
  signed list as it is.
  A `remove` of a topic the list does not hold changes nothing and is
  accepted, private or missing, and one the list holds at an address that now
  holds nothing is taken off, so a list can still be cleaned up. A deleted
  topic is still held. **A topic no team lists has a
  home** (record
  [an-archived-teams-list-is-kept-by-the-server-and-a-topic-made-outside-a-team-is-the-company-teams](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-archived-teams-list-is-kept-by-the-server-and-a-topic-made-outside-a-team-is-the-company-teams.md)):
  the team its `h` names, or the Company team (§3.4) when its `h` is not a
  team (a topic made inside a Ship project, say). The relay refuses an `add`
  or `set` listing it anywhere else (`not-home`); once listed at home it moves like any
  other. A workspace without a Company team does not conform (§3.4); a relay
  serving one anyway lets only such a topic's author list it first, in any
  team they may list it in, so none is left with nowhere to go, and refuses
  anyone else's first listing with `author-lists-first` (*added
  2026-11-03*; record
  [every-server-has-a-company-team-and-without-one-the-first-team-to-list-a-topic-keeps-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-server-has-a-company-team-and-without-one-the-first-team-to-list-a-topic-keeps-it.md)). A reader that finds a
  topic on two teams' lists, as one listed before the relay refused it can
  be, draws it in the one whose `kind:1852` `add` or `move` naming it (read by
  `#a` and `#o`) is the newest that a current `kind:30890` still reflects. Other files are unaffected:
  a project or an issue may still be listed in more than one team.
- **Membership** — adding people (`kind:9000`, `9001`), joining and leaving
  (`9021`, `9022`) — is NIP-29's events with this suite's rules, which differ
  from upstream NIP-29 on purpose (*changed 2026-11-02*; record
  [anyone-may-join-an-open-team-and-only-its-members-add-or-mark](https://github.com/estiva-app/estiva-docs/blob/main/decisions/anyone-may-join-an-open-team-and-only-its-members-add-or-mark.md)):
  anyone in the company may join an open team, and **any member** of a team
  may add someone to it, where upstream lets only admins; removing someone else
  stays with the team's owners and admins, as upstream. A person's own agent
  does all of these as its person, and is never itself added (§3.3, *changed
  2026-12-08*). A member is a person on the roster, and
  nothing else makes one (§11.8). A membership change on a file (§11.8) is
  never a team's membership. Which apps offer which is each app's call.
- **Where the relay stands (2026-11-03).** The member-only checks on `add` and
  on the `space` role, the copying of the role onto the `kind:30890`, the
  refusal of a `follow:<P>` change not signed by `P` (§11.8), the one-command
  `move`, and a topic's one team, its home and an archived team's kept list are
  built in the relay issue of the project *Teams and following*, and the
  Company team's roster (§3.4) in its Company team issue; a relay that
  predates them does not keep the role and refuses a `move`.
- **Where the apps stand (2026-10-03).** Shipped code predates parts of this
  section, and each gap has an issue in *Manifests: every app declares its
  actions*: interop has no delete planner and moves a single address, not a
  subtree, and does not refuse a private move; Peek, Ship and interop still
  read a team listed in a team (one on production, under Estiva HQ) and
  still show groups with no listing. Until those land, a difference
  from this section is a known gap, not a regression.
- **The kinds an app signs** to offer all of the above: `9007`, `9002`, `9008`,
  `1852`, `1851`, `9`, and for a team's people `9021`, `9022`, `9000` and
  `9001`. (Deleting a file is its own `deleted` change and writes nothing
  to a team, §6.5.) Never `30890` or `39000`; those
  are the relay's. A signing service MAY grant an app fewer, and that app then
  offers fewer operations — it MUST NOT offer one it cannot sign.

### 3.4 The Company team

*Added 2026-10-30.* Record
[every-workspace-has-one-company-folder-the-relay-marks-and-keeps](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-workspace-has-one-company-folder-the-relay-marks-and-keeps.md).

- **Every workspace has exactly one Company team.** The relay marks it as the
  company's in the `kind:39000` metadata it signs, with a bare `["company"]`
  tag beside NIP-29's `["private"]` and `["closed"]`, and makes it when the
  workspace is set up: an open team owned by the workspace's owner, born
  with its state (`kind:30890`) like any team (§3.3). Its name is the
  relay's to choose and its owners' to change (the reference relay names it
  Company). Estiva's is Estiva HQ.
- **A workspace set up before its relay had the mark** gets one when the relay
  is upgraded: its operator names an existing open team with its state,
  once, and the mark never moves after that. A relay serving such a workspace
  unmarked does not conform to this section, and an app is never asked to
  handle a workspace without one. (On the reference relay,
  `BUZZ_COMPANY_FOLDER`, read at startup; it logs a warning while the
  workspace has none.)
- **It is kept for good.** Its owners and admins can rename it. The relay
  refuses to delete it (`kind:9008`), archive it (§3.3: a `kind:1851` setting
  `archived` to anything but empty on its address, as `field`/`value` or as a
  `set`; or a `kind:9002` `archived`), make it private (`kind:9002`
  `visibility` `private`), give it a `ttl`, which would archive it when it ran
  out, or take the mark off it, with a reason naming the Company team. Each is
  coded `company-team-kept` (§3.3), except two: a `kind:9002` `archived` is
  refused `archive-by-field`, as on any team (§6.5), and a client event
  carrying the mark (below) is refused with no code, as no person meets it.
  Restoring it (an empty `archived`) lands. Every member of the workspace reads
  it (Miky, 2026-10-29).
- **It keeps its last owner** (*added 2026-11-10*). The relay refuses the last owner's leave there as it refuses every leave, and other teams with no owner are looked after as §3.3 says.
- **Only the relay sets the mark.** A client event carrying a `company` tag
  (a `kind:9007` or `kind:9002`) is refused, so no second team can be marked.
- **An app finds it by the mark**, never by its name or id, and trusts only the
  mark its own workspace's relay signed (§3.2: the signer is the relay's key
  from NIP-11). A team shared from a partner company's relay never counts as
  this workspace's.
- **What lives there**: a project filed in no other team (its `buzz-channel`
  names the Company team, and its changes carry that `h`, §6.2), and the
  company's file for each type, which holds its own statuses (`osnova.schema`,
  only its owners and admins write it, §7.4).
- **It is the Company team, and everyone in the company is a member**
  (*added 2026-11-02*; record
  [everyone-in-the-company-is-on-the-company-teams-list-and-the-relay-keeps-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/everyone-in-the-company-is-on-the-company-teams-list-and-the-relay-keeps-it.md)).
  The relay puts each person it lets into the workspace on the Company team's
  roster with a `kind:9000` it signs and stores, and the people already in the
  workspace when it is upgraded, and takes them off with a `kind:9001` it
  signs when they leave the company. It refuses a `kind:9022` leave and a
  `kind:9001` removal there for anyone still in the company
  (`company-team-kept`), and a `kind:9000` that names a key not in the company,
  or a `kind:9021` join by one (`not-in-company`), each with a reason naming
  the Company team. A member is still only a person on the roster (§11.8): no
  app counts someone as a member of the Company team any other way. Its chat
  is the company's general conversation; someone who wants
  it quieter sets it to Not following, as any place (§11.8).
- **A service is let in, and is not in the company** (*added 2026-11-09*;
  record
  [a-service-key-is-let-in-but-is-not-in-the-company](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-service-key-is-let-in-but-is-not-in-the-company.md)).
  Whoever lets a key into the workspace says whether it is someone (a person,
  or a person's agent) or a service: a key that only does a job, such as an
  operator's or one that syncs a calendar. A `kind:9030` admitting a service
  carries a bare `["service"]`, and the relay's roster (`kind:13534`) carries
  `"service"` as a fourth element of that key's `member` tag. A service may
  write like any admitted key, except an app's own key (§2.1), and is on no
  team: the relay refuses a `kind:9000` that names one on any team, a
  `kind:9021` join by one, and a `kind:9007` that one signs or that names one
  (`service-key`, sent when `not-in-company` would apply too), and apps do not
  offer one as a person. "Everyone in the company" is every admitted key that is not a
  service; an agent admitted through its owner (§4) counts while its owner
  does, and, like every person's own agent, is on no team's list, the Company
  team's included (§3.3; *2026-12-11*). A person's own agent has no entry on the list of its own and
  cannot be given one (§2.1). Admitting an existing member again with `["service"]`
  marks it a service (an admin may mark a member; the owner, anyone), and
  the relay takes it off the Company team. An app the workspace added is always
  a service (§2.1); marking it again changes nothing. A relay upgraded to this marks its
  existing services once, as it names its Company team.

*Built 2026-11-02* (estiva-app/buzz, ticket 84e39a13): the mark, its
refusals, and a new workspace's Company team. A relay that predates it has no
mark to read, and an app on it cannot find one.

---

## 4. Identity

### 4.1 One human, one pubkey

A person is one secp256k1 public key across every app in the workspace. Three
concerns are kept separate and MUST NOT be collapsed:

| Concern | Owner | Revocable? |
| --- | --- | --- |
| **Key** — who can sign | The person's devices, where their signer signs with it for every app (§4.3); the identity service keeps a copy locked by each of their passkeys, which it cannot open (§4.4), and, until the second stage of the record below, its own copy | No. A leaver keeps their keypair |
| **Admission** — who is in the workspace | The relay's member roster | Yes, instantly |
| **Attestation** — the `nip05` handle | Estiva ID | Yes |

Offboarding is therefore two revocations, neither of which requires cooperation
from the person leaving.

Admission also says whether the key is someone or a service (§3.4). A service,
such as an operator's key, is admitted so it can write; it is not one of the
company's people and is on no team. The key of an app the workspace added is a
service with the role `app` (§2.1).

### 4.2 Profiles

- An application MUST NOT publish `kind:0`. The identity service is the sole
  publisher, and it refuses kind:0 for every app *before* consulting any
  per-app allowlist.
- An application MUST read `kind:0` for display names and avatars, and MUST NOT
  maintain its own user table as the source of truth for them.
- Profiles do not inherit across community domains. A pubkey that joins a second
  workspace reposts its profile there.

An app therefore renders people it has never met: the names and avatars in Ship
were mostly written by Peek, about people who have never opened Ship.

### 4.3 Signing

An app MUST NOT hold a user's secret key. It builds an unsigned event and asks
**the person's signer** to sign it (*changed 2026-12-11*; record
[a-persons-key-lives-only-on-their-devices-and-a-lost-key-is-replaced-not-restored](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-persons-key-lives-only-on-their-devices-and-a-lost-key-is-replaced-not-restored.md)).

#### The person's signer

**The contract is NIP-46's method set, whatever carries it.** A request is
`{ id, method, params }` with string params; an answer is `{ id, result }` or
`{ id, error }`, with an optional human `message`. A signer answers:

| Method | Params | Result |
| --- | --- | --- |
| `connect` | — | `"ack"`: the app is known by its address (below), not a secret |
| `ping` | — | `"pong"` |
| `get_public_key` | — | the signed-in person's pubkey, whether or not the key is open |
| `sign_event` | the unsigned event as JSON (`kind`, `created_at`, `tags`, `content`) | the signed event as JSON, always by the signed-in person, whatever `pubkey` the app put |
| `nip44_encrypt` | the person's own pubkey, plaintext | NIP-44 v2 ciphertext |
| `nip44_decrypt` | the person's own pubkey, ciphertext | plaintext |

- **The `error` is a reason code**, and says what the app does next:
  - the per-app rules below, with the same codes the reference deployment's
    `/sign` returns: `app_disabled`, `kind_profile_forbidden`,
    `kind_not_allowed`, `nip98_missing_url`, `nip98_url_not_allowed`,
    `relay_auth_missing_relay`, `relay_auth_relay_not_allowed`. The app does
    not retry.
  - `peer_not_allowed`: encryption is **the person to themselves only** (read
    state, mutes, follows). A signer that decrypted for any peer would read the
    person's direct messages for any app that asked.
  - `invalid_plaintext`: NIP-44's own bound, 1 to 65,535 bytes of UTF-8
    (§12.5), not a policy. `undecryptable`: the ciphertext does not open.
  - `not_signed_in`: the person is no longer signed in to the identity
    service, or another person is signed in in their place. The app treats its
    own sign-in as ended (§4.4).
  - *Unasked* (*added 2026-12-17*, 8f51dd07): a signer in a frame SHOULD tell
    the app that framed it when a sign-in it answered that app for ends, or
    another person is signed in in its place (*added 2026-12-21*, PEEKS-20), with
    `{ error: "not_signed_in" }` and **no `id`**, since it answers no request.
    The app treats it as that answer (§4.4). It may hear it more than once, or
    beside requests refused the same way, and treats every `not_signed_in`
    alike. An app with nothing to ask (a page back in view with nothing to
    read) otherwise learns only at its next request. The relay transport
    (`kind:24133`) sends nothing unasked: NIP-46 has no such message.
  - *Unasked, the other way* (*added 2026-12-23*, PEEKS-32): once somebody is
    signed in where the signer last found nobody, or another person, a signer in
    a frame MAY tell the app that framed it, with `{ result: "signed_in" }` and
    **no `id`**. Only a registered app that has sent it a request hears it
    (`connect` is enough, and a refused one counts), and only once the person's
    key is open or never opens on devices. A signer already answered as one
    person says it of that person only. It names nobody and proves nothing: the
    app asks `get_public_key` (§4.4). An app MUST ignore a message without an
    `id` that it does not know.
  - `not_on_device`: this person's key does not open on devices yet. The app
    keeps signing through the identity service (below).
- **No open key** is NIP-46's challenge: `{ id, result: "auth_url", error: <url> }`.
  The app shows the person that address (the identity service's **Continue to
  {app}** card, §4.4), and the signer answers **the same request, with the same
  id,** once the key opens. The app does not send it again.
- **An app compares `get_public_key` with its own sign-in's pubkey** (the
  token response's `pubkey`, §4.4) once, before its first signature,
  encryption or decryption, and treats a difference as signed out.
  `sign_event` carries no pubkey, so the app SHOULD also compare each signed
  event's `pubkey` with its own.
- **A signer answers a page as one person for its whole life** (*added
  2026-12-21*, PEEKS-20, Miky), as a NIP-46 connection is one person's: the
  person it first answers it as, for a `get_public_key`, a signature, an
  encryption or a decryption. While another person is signed in, it answers
  that page's `get_public_key`, `sign_event`, `nip44_encrypt` and
  `nip44_decrypt` with `not_signed_in`, so a page it has answered for one
  person never signs or reads as the next one on a shared browser. Asking
  `get_public_key` does not undo it: an app may ask that freely. The app
  starts over: it signs in again and opens a new signer (in a frame, a new
  frame). `connect` and `ping` are answered as before. The signer is the one
  party that knows both people; the app's own comparison above stays, and is
  the only check before the page's first answer.
- **Silence means unreachable, never absent** (*added 2026-12-18*, PEEKS-26).
  An app that asks its signer and hears nothing (a laptop waking before its
  network, a signer still checking the sign-in on a slow connection) asks again,
  reloading the frame if it has one, tells the person when it still cannot, and
  never signs or decrypts anywhere else in its place. A request answered
  `auth_url` is waiting, not silent: the app does not reload a signer holding
  one. An app that sends a request again uses a new `id` and ignores a late
  answer to the old one, so one request is never answered twice.
- **The app is known by its address**: the origin the browser reports for the
  page that asks, matched against the origins of the app's registered redirect
  URIs. An origin belongs to at most one app; one two apps registered is
  answered for neither. A credential with no web origin (a command-line
  sign-in, an agent) is never answered. An address that is no registered app
  (a preview, a local build) gets no answer at all. An app knows from its own
  registration whether the page's address is a registered one (*changed
  2026-12-18*, PEEKS-26): on any other it does not ask the signer and signs
  through the identity service (interim); on a registered one it never reads
  silence as "not registered" (above).
- **The per-app rules are the identity service's**, applied by the signer:
  `kind:0` is refused for every app; any kind outside the app's ceiling
  (KINDS §5) is refused; `kind:27235` (NIP-98) only for URL prefixes both the
  app and the deployment allow; `kind:22242` (NIP-42) only for relays both name.
  They bind apps, not the person: the relay stays the only check of what a
  person may write (§3).
- **Signing on the device reports nothing to the identity service** (Miky,
  2026-12-11). The relay keeps every signed event; an identity service that
  does not see what a person signs is the point of the move. Its own audit keeps
  sign-ins, passkeys and the signatures it still makes itself.

**One transport today: the identity service's signer page in a frame.** The
identity service serves a page (`/signer` in the reference deployment) that the
registered apps on its own site show in a hidden frame and ask with
`postMessage`. It answers only the app that framed it, and the identity
service lets only those apps frame it (`frame-ancestors`). It reads the per-app
rules from the identity service with the person's sign-in, on its own origin:
they are not a public list of a company's apps. It works only for apps on the
identity service's own site, since a frame inside another site gets neither the
sign-in nor the stored key. A desktop signer, a hardware key or another
company's identity service answers the same methods and errors over NIP-46's
relay transport (`kind:24133`), with no change in an app.

*Informative.* In Safari each app's frame keeps its own copy of the key, so
"no open key" is one passkey tap inside the app's frame there, and the
Continue card elsewhere.

#### Signing through the identity service (interim)

*Informative.* Until every app signs on the device, and for agents, the
reference deployment also signs at the server: an app posts the unsigned event
to `/sign` with the user's bearer token. This is not something an implementer
builds. After the record's second stage the identity service holds no person's
key and cannot sign for one.

Tokens are JWTs where:

- `sub` is the user's **pubkey**;
- `aud` is the app's `client_id`, which selects the signing policy;
- `iss` is the identity service origin, from which
  `/.well-known/jwks.json` is discoverable in the standard way.

A token is the person's, whoever presents it (*changed 2026-12-08*; record
[a-sign-in-held-by-an-agent-as-its-person-is-a-developers-test-tool](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-sign-in-held-by-an-agent-as-its-person-is-a-developers-test-tool.md)).
The protocol does not offer a bot holding a person's token; the `act` and `sid`
claims this section described from 2026-10-16 are no longer part of it, and an
app ignores any claim it does not know. A person's agent acts under its own key
(§2.1).

Who reads a token, and how:

- **An app's own code MUST NOT depend on the token's format or algorithm.** Who
  signed in comes from the token response's `pubkey`, the token's lifetime from
  its `expires_in`, and any `401` from `/sign` or another resource server means
  "renew once" (§4.4), not "parse the token to find out why".
- **A service that verifies the token** (a resource server) takes the algorithm
  from the JWKS key matched by the token's `kid`, never from the token's own
  header (RFC 8725 §3.1). It checks `iss`, `exp`, and that `aud` is its own
  `client_id`. The reference deployment
  signs with RS256 today; a verifier that follows the JWKS needs no change when
  that does.

`/sign` applies the same per-app rules as the person's signer (above) and
returns `422 policy_violation` with the same reason, `kind_not_allowed` for a
kind outside the ceiling.

**An app's kind ceiling MUST be the union of the kinds it writes for itself and
the kinds declared by every app it offers actions on** (§7.3). Acting on another
app's object means writing that app's kind.

### 4.4 Signing in and staying signed in

*Added 2026-10-16.* Signing in to the identity service is **plain OAuth 2.0**
(RFC 6749) with PKCE (RFC 7636), following the OAuth 2.0 Security Best Current
Practice (RFC 9700). An app signs people in with a standard OAuth library
configured from `/.well-known/openid-configuration`, and needs no code specific
to Estiva.

- **Authorization code with PKCE, `S256` only.** `plain` is refused. `state` is
  optional: PKCE carries the defence against cross-site request forgery
  (RFC 9700 §2.1.1).
- **The token endpoint takes the standard form request**
  (`application/x-www-form-urlencoded`: `grant_type`, `code`, `redirect_uri`,
  `code_verifier`, `refresh_token`, `client_id`) and refuses with RFC 6749
  §5.2's errors: `invalid_request`, `invalid_client`, `invalid_grant`,
  `unsupported_grant_type`. An app is a public client and sends only its
  `client_id`.
- **`prompt` accepts only `none`, as a top-level navigation.** An app MUST NOT
  rely on a hidden iframe or a cross-origin `fetch` to `/authorize`: the
  identity service's sign-in cookie is `SameSite=Lax` and `/authorize` serves
  no CORS, so for an app on another site neither carries the sign-in. Any error from a
  `prompt=none` request means "ask interactively" (`login_required` is the
  usual one); `access_denied` means the app MUST NOT offer sign-in again in
  that visit.
- **Redirects match exactly.** `redirect_uri` and `post_logout_redirect_uri`
  MUST equal a value registered for the app, never a prefix of one, and the
  token endpoint answers a cross-origin request only from a registered origin.
- **There is no ID token.** Who signed in is the access token's `sub` and the
  token response's `pubkey` (§4.3).
- **Renew with the `refresh_token` grant.** Refresh tokens rotate: each
  renewal returns a new one and spends the old. Parts of an app that share one
  chain (tabs, workers) SHOULD NOT present the same token twice. A spent token
  presented again shortly after, while the new token it bought is unused, gets
  that same new token, so a renewal whose answer was lost can be retried; any
  other reuse of a spent token ends the sign-in (rotation and reuse detection
  as in RFC 9700 §4.14.2; the short retry is the identity service's policy).
- **Any 4xx from the refresh grant ends renewal.** The app stops renewing and
  asks the person to sign in on the page they are on, without losing it.
- **One tap brings the other open apps back** (*added 2026-12-23*, PEEKS-32). An
  app on its sign-in screen because the sign-in ran out MAY return by itself, to
  the page it was on, with a `prompt=none` navigation, once its signer's
  `get_public_key` is the person it was open for. It asks when the screen
  appears and when its tab is looked at again, and at the signer's `signed_in`
  (§4.3) even in a tab nobody is looking at.
  - It MUST NOT return as anyone else: it compares the token response's `pubkey`
    with that person before it keeps the token, and otherwise keeps nothing and
    shows its sign-in screen.
  - After a return that failed it MUST NOT try again until the person clicks, or
    its signer has found a new sign-in.
  - **After a sign-out a page left open waits for a click**, whoever signs in
    next. Whom it was open for is one of the things a sign-out clears (below).
    A page that the app itself loads again because of the sign-out, to clear what
    it shows, is still that open page: it MUST NOT ask with `prompt=none`. An app
    the person opens fresh, or reloads, still asks and enters as whoever is
    signed in.
- **The lifetime is the identity service's policy.** An app MUST NOT assume one:
  it reads `expires_in` and renews when told to.
- **Signing out** goes through the discovery document's `end_session_endpoint`,
  with `client_id` and `post_logout_redirect_uri` (an app sends both; there is no
  `id_token_hint`). It ends the sign-in in that browser for every app and stops
  renewal. So a browser holds one sign-in at a time (*added 2026-12-23*,
  PEEKS-31): the same person signing in there again carries theirs on, and their
  open apps go on renewing; any other sign-in ends the one before it.
  Another person signing in on that browser ends an app's sign-in
  too: the app learns it from its signer's `not_signed_in` (§4.3), whatever
  its token says. The identity service MAY end a token before its `exp`, so an app
  MUST handle a `401` at any time.

**Signing out clears what every app keeps in that browser** (*added 2026-12-23*;
record
[signing-out-clears-what-every-app-keeps-on-that-computer-what-you-read-and-what-you-typed](https://github.com/estiva-app/estiva-docs/blob/main/decisions/signing-out-clears-what-every-app-keeps-on-that-computer-what-you-read-and-what-you-typed.md)).
One rule for every app, whoever makes it: after a person signs out, in any app
or at the identity service, nothing an app kept of them stays in that browser,
neither what they read nor what they typed and never sent. Settings of the
device that say nothing about the person MAY stay.

- **The app the person signs out in** MUST clear its own before it goes to
  `end_session_endpoint`.
- **Every other app is cleared by a page of its own.** An app that keeps
  anything of the person in the browser MUST register one signed-out page with
  the identity service: an `https` address on the origin of one of its
  registered redirect addresses, matched exactly. At a sign-out the identity
  service sends the tab to each registered app's page in turn, as a top-level
  navigation, and then to `post_logout_redirect_uri`. Only a page on the app's
  own address reaches the app's own storage in every browser: a hidden frame, as
  in OpenID Connect Front-Channel Logout, gets a storage of its own, and
  `Clear-Site-Data` is not honoured everywhere.
- **The page** holds `<meta name="signed-out-page" content="1">` in the HTML it
  is served with, and is served with `Access-Control-Allow-Origin` naming the
  identity service, which reads it first and passes over an address without the
  marker. It clears only when `document.referrer` is on the identity service's
  origin, so a link to it costs nobody anything. It MUST send the tab back,
  without a history entry, to `/logout/next` on the identity service within
  500 ms, cleared or not, and SHOULD show nothing.
- **The visit says nothing about the person.** No name, key, token or `state`
  goes to an app's page: it learns only that somebody signed out in this browser.
- **Nothing holds the person.** The identity service passes over an app whose
  page is missing, fails or stops answering, and limits the whole sign-out; 3
  seconds is RECOMMENDED.
- **An app the sign-out could not reach** (it was passed over, or there was no
  network) MUST clear when it is next opened, before it draws anything it kept.
  It is told by a note: the cookie `estiva_signed_out`, on the domain the
  identity service shares with its apps (`example.com` for `id.example.com`),
  `Path=/`, `SameSite=Lax`, `Secure`, and readable by a page's script. It holds
  one decimal number, new at every sign-out, and nothing about the person. An app
  keeps the number it last cleared for, and clears when the cookie holds another.
  A page that is already open, or that the browser brings back, MUST look too,
  and clears and takes what it drew off the screen within a few seconds.
  The app a person signs out in writes the cookie before it clears, with
  `.unheard` after the number. The identity service ends the browser's session at
  any request that brings that ending. It sets the number without it at the first
  page the browser opens there, once it has cleared what it keeps itself.
  An app on another domain cannot read the note: it MUST clear as soon as it finds
  no usable sign-in, and what the person typed no later than when somebody else
  signs in.
- **A sign-in that only runs out is not a sign-out**: the app MAY keep what the
  person typed, for the same person.
- **A link never signs a person out.** The identity service MUST ask first
  unless the tab came from the app the sign-out names, which it reads from the
  `Referer` header, or the person pressed its own Sign out. So an app MUST let
  its sign-out send at least its origin. Refusing leaves everything in place.

**The key opens on the device at sign-in** (*added 2026-12-11*; record
[a-persons-key-lives-only-on-their-devices-and-a-lost-key-is-replaced-not-restored](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-persons-key-lives-only-on-their-devices-and-a-lost-key-is-replaced-not-restored.md)).
This is the identity service's own page and changes nothing above: OAuth, and
`prompt=none`, stay as they are, and an app learns that a browser holds no open
key from the person's signer (§4.3), never from sign-in.

- **The passkey tap that signs a person in also opens their key** on that
  browser, with the passkey's WebAuthn PRF output. The PRF output never leaves
  the browser.
- **The identity service keeps one locked copy per passkey**, made in the
  browser and bound to the key's pubkey and the passkey, and gives it only in
  the answer to that passkey's verified tap. A browser that finds the opened
  key is not the signed-in person's keeps nothing.
- **Signing out wipes the open key** on that browser, and so does any page of
  the identity service that finds the sign-in ended or another person's.
  Only a definite answer counts: a network error, a server error or an offline
  open keeps the key, so a bad connection never costs a passkey tap.
- **The signer checks the sign-in** when it loads, when an app's tab comes back
  into view, every few minutes whether the tab is in view or not, and before
  answering a request when its last check is that old (*added 2026-12-11*,
  Miky): after "Sign out other devices", a device that holds the key stops
  signing within minutes once online, an open app tab included. It SHOULD also
  check at once when the identity service signs a person in or out on that browser
  and it can hear that (its pages on the same site, for example) (*added 2026-12-21*, PEEKS-20), so an app open in
  another tab shows its sign-in screen within seconds of a sign-out or an
  account switch there, and comes back within seconds of a sign-in (§4.4,
  PEEKS-32). A "signed out" asked before the open key was kept says nothing about
  that key: it stays. *Informative:* the reference deployment's own pages
  post on a `BroadcastChannel` that its signer frames on the same site listen
  to; its `end_session` endpoint does so when the person's key opens on that
  browser.
- **An admin's recovery restores the sign-in, never the key.** A passkey made
  through a recovery link, or added from that sign-in, never opens the key.

*Informative.* Until the record's second stage, the reference deployment still
holds each key, and gives it once to a browser to lock for a passkey that has no
locked copy yet: lock = AES-256-GCM under HKDF-SHA-256 of the PRF output, with
the pubkey and passkey as associated data. It does so for test accounts only
until the apps sign on the device.

*Informative.* The reference deployment's numbers: a sign-in ends after 7 days
unused or 14 days after the passkey tap that last signed the person in,
whichever comes first; a spent refresh
token can be retried for 30 seconds; and an access token is not ended before
its `exp` today. It also lets a developer's own test bot, named in the
deployment's settings, hold a sign-in as its person for a fixed 24 hours,
approved with that person's passkey tap. That is a test tool and not part of
this protocol, and what the bot signs through it is the person's in every
respect.

---

## 5. Transport

Apps send events to the relay over its **HTTP bridge**. A read may use the
bridge's `/query` or a NIP-01 `REQ` on the relay's websocket, authenticated with
NIP-42; a relay MUST answer the same filters with the same events on both, for
the same reader, `search` included (§5.2).

| Endpoint | Body | Returns |
| --- | --- | --- |
| `POST /events` | one signed event | `{"accepted": bool, "message": string}` |
| `POST /query` | a bare **array** of NIP-01 filters | an array of events |

Three requirements that are not guessable:

- Every request MUST be authenticated with a NIP-98 `kind:27235` event in an
  `Authorization: Nostr <base64(event)>` header, carrying a fresh nonce.
- **`HTTP 200` does not mean accepted.** A duplicate create returns
  `200 {"accepted":false,"message":"duplicate: channel already exists"}`. An app
  MUST read the `accepted` field and MUST NOT treat the status code as the
  answer.
- `/query` takes an **array** of filters. A single filter object is not valid.

NIP-98 rather than NIP-42 on the bridge is deliberate: there is no
challenge/response, so the bridge is usable from a request-scoped server runtime
that cannot hold a socket. A client that holds a socket reads there to spare a
signature per read.

**A request kept open hears what asking again would return.** A `REQ` that
stays open after `EOSE` MUST receive every new event that a stored read of the
same filters, by the same reader, would return — whether or not a filter names
a team. A request by kind alone (`{"kinds":[7]}`), by file (`#A`, `#a`, `#O`),
by comment (`#e`) or by person (`#p`) hears new events from inside every team
its reader may read, as soon as they are written. The relay checks each event
against the reader's stored-read scope when it sends it: the teams the reader
can read, narrowed by a team-scoped sign-in, plus any team a stored read includes
only when the filter names it by `#h` (an open team the relay leaves out of its
lists). A reader who loses read access to a team (removed from the company, or
from a private team, or outside a team that turns private) stops hearing it,
as a stored read would stop returning it. A new event reaches such requests on
every server of a relay that runs several.

A relay that keeps this rule lists `buzz-live-as-stored` in its NIP-11
`supported_extensions`. An app MAY stop naming teams (`#h`) in its live requests
only on a relay that lists it; on any other relay a live request that names no
team may hear nothing from inside a team (record
[a-request-kept-open-hears-what-asking-again-would-return](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-request-kept-open-hears-what-asking-again-would-return.md)).

### 5.1 Timestamps

- `created_at` is in **seconds**, per NIP-01.
- The relay rejects events whose `created_at` is outside roughly ±15 minutes of
  its own clock. An app backfilling historical records MUST NOT expect them to
  be accepted.
- Because `created_at` is seconds, **several events from one client routinely
  land in the same second.** Any ordering that matters MUST carry it explicitly;
  see §6.2.

### 5.2 Search

A filter's NIP-50 `search` finds objects by the name a person types, so that a
picker can reach a file in a team the client has not loaded (*decided
2026-10-03, CON-33*). A relay SHOULD index:

| Event | What the search matches |
| --- | --- |
| A message: `kind:9`, `kind:1111` (and profiles, `kind:0`) | its `content` |
| An object: any kind `30000`–`39999` except the relay-signed `39000`–`39009` and the private kinds below | its root `title` tag; for a base type, the root tag(s) its `title` field's first value is read from ([TYPES.md](TYPES.md): a `30850`'s `name`, else `title`); on a `30851` also its root `ref` (§6.1). Never `content`, so a description is not searchable. |
| A `kind:1851` change (§6.2) with `field` `title`, aimed at such an object | its `value` |
| A `kind:1851` with `field` `ref`, aimed at a `30851:` address | its `value` |
| Any other `kind:1851`; app data (`kind:30078`); a kind only its author may read or that carries ciphertext (on the reference relay `30179`, `30300`, `30350`, `30622`), and a `kind:1851` aimed at one | nothing |

The object row is a rule rather than a list, so a new object kind is searchable
by title on the day it is registered (§8), with no change to the relay. A kind
that is private to its author is the exception, and a relay names it.

*Corrected 2026-11-02.* The row used to say only "its root `title` tag", while a
project root has always carried its name in `name` (§6.1). A relay built from
that wording found no project by its name: the Estiva relay found one only
after a rename, through its `kind:1851`. A project's title field starts from
its root `name`, else `title`, as TYPES.md says, and the relay reads both. This
follows the records
[search-looks-in-the-base-and-every-field-an-added-app-marks-as-words](https://github.com/estiva-app/estiva-docs/blob/main/decisions/search-looks-in-the-base-and-every-field-an-added-app-marks-as-words.md)
(a base type's word fields are built into the relay, from the directory) and
[osnovas-base-types-keep-their-records-and-every-new-type-starts-named](https://github.com/estiva-app/estiva-docs/blob/main/decisions/osnovas-base-types-keep-their-records-and-every-new-type-starts-named.md)
(the four base types keep their roots, so no root gains a `title` tag).

**Which fields are words** (*added 2026-10-30*, record
[search-looks-in-the-base-and-every-field-an-added-app-marks-as-words](https://github.com/estiva-app/estiva-docs/blob/main/decisions/search-looks-in-the-base-and-every-field-an-added-app-marks-as-words.md)).
The object and `kind:1851` rows of this table are the base types' word
fields, built into the relay. Search reads them together with every field an app the workspace added
marks as words in its listing (§7.10). A mark steers search and ranking only,
and a listing from an app the workspace has not added counts for nothing.
Until the relay knows which apps a workspace added, it reads the base's fields
alone.

**A hit is a candidate, not the current state.** The index holds every title an
object ever had: a renamed object is found by its old title through the old
`kind:1851`, and a deleted root's changes still match. A reader therefore
resolves each hit to its object (the root itself, or the `kind:1851`'s `a`),
folds it (§6.3), and shows it only if the object resolves and its *current*
title or ref holds the words, by the rule below. A relay answers at most 500
events per filter.

**A file's current fields are searched through the list read** (*decided
2026-10-30 and 2026-11-02*, record
[search-finds-a-file-by-the-words-of-its-current-fields](https://github.com/estiva-app/estiva-docs/blob/main/decisions/search-finds-a-file-by-the-words-of-its-current-fields.md)).
The search above stays as it is: it finds a file by its title (an issue also by
its ref), and never by its summary, key or text. A `search` on §6.13's list read finds a file by the words
of its current title, summary, key and text. Its hits are current values, not
candidates, so a reader shows them as they are.

**What a search matches** (*decided 2026-10-19*, record
[search-matches-every-word-as-a-word-start](https://github.com/estiva-app/estiva-docs/blob/main/decisions/search-matches-every-word-as-a-word-start.md)).
The `search` string is a person's typing, read by one rule:

- **Every word matches the start of a word**, in any order, ignoring case:
  `remov short` finds *Remove Short summary*. A word starts at the beginning of
  the text or after any character that is not a letter or a digit, and
  punctuation typed at either end of a word is ignored.
- **`"…"`** matches those whole words, next to each other, in that order.
  A quote with no closing partner is dropped and the words after it are read
  as words, so `"short summ` finds by word starts while it is typed.
- **`-word`** leaves out anything with a word that starts that way.
- **`-"…"`** leaves out anything with those whole words next to each other, in
  that order (*decided 2026-10-19*, record
  [a-minus-before-a-phrase-leaves-the-phrase-out](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-minus-before-a-phrase-leaves-the-phrase-out.md)).
  While its closing quote is missing, it and everything after it are
  ignored, so `remov -"short summ` finds what `remov` finds.
- **A search that only leaves things out matches nothing**, phrases included.
- **`or` is an ordinary word**, and so is a `key:value` pair.
- **It is read left to right.** A space or a `"` ends a word, and each `"`
  pairs with the next one. A minus leaves out only when it opens a term, after
  a space, a quote or the start of the text: `x-"short summary"` is the word
  `x-` and the phrase `"short summary"` to find.

A relay MUST return every event that meets the rule and MAY return more (by
stemming, or folding accents). It SHOULD rank a hit where every typed word is a
whole word above one where a typed word is only a word's start, since a
two-letter search starts hundreds of words; among those it MAY rank by how
many typed words are whole. It SHOULD answer in rank order, best first, so a
`limit` or the relay's cap keeps the best-ranked hits. The rule is the same for a
`REQ` and for `/query`, and no client has to ask for it. A reader's check of a
hit's current title (above) uses the same rule, so it never drops a hit the
rule finds; it drops one that a relay returned beyond the rule.

Access does not change. A hit is returned only if a plain read would return the
event, so a title in a team the reader cannot read is not found. An object
with no `h` is channel-less, readable and therefore findable by every member of
the workspace.

**Search is a SHOULD.** A workspace is one relay (§2), so a client does not
probe for title search: on a Nostr-for-Business relay, `50` in NIP-11
`supported_nips` means the indexing above (*decided 2026-10-05, CON-33*). A
relay that does not index these advertises no `50`. A client that does not see
`50` falls back to matching titles in the listings it has loaded, and MAY say
the result is partial (Peek and Ship do not: *decided 2026-10-05, PEE-21*). It
MUST NOT tell the person that no such file exists. A
search over a kind a relay does not index answers `[]` with `200`, exactly as if
nobody had written the word, so a relay that lists `50` without this indexing
is not conforming.

**Typeahead needs no flag.** Every word is already a word's start, so `zebraf`
finds `zebrafile`. A relay ignores `search_mode`: the reference relay used to
read `"search_mode": "prefix"` on `/query` only, so the same search answered
differently over the websocket, and clients from then may still send it.

### 5.3 Catching up: what a copy is missing

*Added 2026-11-24*, record
[a-copy-on-the-device-catches-up-with-nip-77](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-copy-on-the-device-catches-up-with-nip-77.md).
A copy on the device that asked a question before asks the relay what changed
since with [NIP-77](https://github.com/nostr-protocol/nips/blob/master/77.md)
(negentropy, protocol version `0x61`), and then fetches only the ids it is
missing with a `REQ` by `ids`. A relay that does this lists `77` in its NIP-11
`supported_nips`; on any other relay a copy asks the question again, which
stays the fallback.

**The set is the answer to asking again.** The relay reconciles against exactly
the events a `REQ` with the same filter, by the same reader on the same sign-in,
would return (§5, a team-scoped sign-in included), and the whole of them: no
page limit, no history window. Nothing outside that answer is counted or named,
so a reconciliation tells a reader nothing a `REQ` would not.

- **Websocket only, signed in first.** `NEG-OPEN` before NIP-42 `AUTH` is
  refused `auth-required:`; there is no bridge endpoint.
- **One filter**, with only `ids`, `authors`, `kinds`, single-letter tags
  (`#h`, `#d`, …), `since` and `until`, and `"fields": "newest"` for a list of
  files (§6.13, "A list catches up too"). Any other key, `limit`, `search` and
  `text` included, is refused `invalid:` rather than ignored: a set cut short
  would make "past the limit" look like "deleted".
- **Who can read is checked once, at `NEG-OPEN`**, and the set is built then;
  later rounds answer from it. A filter naming only teams the reader may not
  read is refused in a `REQ`'s words (`restricted: not a channel member`),
  never answered with an empty set. A team lost during a reconciliation is
  caught by the fetch, which is an ordinary `REQ`, and by the next catch-up.
- **What the relay lacks is gone for this reader**: an id the copy holds and
  the set does not is no longer in this question's answer, whether deleted,
  replaced by a newer version, or out of the reader's reach. The copy drops it.
  It never uploads it: `EVENT` stays the only way to write, with its own rules.
- **A reconciliation counts once** against the websocket allowance, at
  `NEG-OPEN`, like the `REQ` it replaces; its `NEG-MSG` rounds and `NEG-CLOSE`
  are free.

**Every refusal is a `NEG-ERR` on the reconciliation's id**, never a `CLOSED` or
a `NOTICE`, and ends that reconciliation. A client reads the prefix only:

| `NEG-ERR` reason | When | The client |
| --- | --- | --- |
| `blocked: …`, with the limit as a fourth element | the set is larger than the relay builds (buzz: 100,000 events) | splits the question by `since` and `until` and reconciles each part |
| `invalid: …` | a filter key or message the relay does not take | fixes the question; asking it unchanged gets the same answer |
| `rate-limited: …` | the allowance is spent, too many reconciliations open on one socket (buzz: 8), or the relay is busy | asks again with backoff, as for a read (§2) |
| `closed: …` | no message for a while (buzz: 30 s), too many rounds (buzz: 100), or an id the relay does not know | opens it again from the start |
| `auth-required:`, `restricted:` | as for a `REQ` | as for a `REQ` |
| `error: relay busy`, `error: query timed out` | as for a read (§2) | as for a read (§2) |

---

## 6. Objects

An object is a **root event** plus a stream of **change events**.

*Rewritten 2026-10-30.* **A file is its fields** (record
[a-file-is-its-fields-each-kept-in-order-by-the-relay](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-file-is-its-fields-each-kept-in-order-by-the-relay.md)).
Its root is its **first record**: its type, its id, its team and the first
value of each field it is created with but the text, written once. Every later
change sets one or more fields, each naming the change it follows for that
field, and the relay keeps each field's changes in one line (§6.2). Different
fields never clash. The text is one field, `description`, saved whole (§6.10),
and **a new file's text is its first change**, never in its first record
(§6.1, *added 2026-11-18*). A list reads each file's first record and the
newest change of each field but the text (§6.13).

### 6.1 Root events

A root event carries **immutable facts only**. It MUST NOT carry any field that
somebody other than its author may need to set. It is the file's **first
record**, and it is written once (§6.13).

NIP-33 addresses are `(pubkey, kind, d)`, so only an author can replace their own
event. Putting a mutable field on the root makes it editable by its creator
alone — the wrong shape for anything collaborative.

Reference root events:

| Kind | Object | Tags, in the order the reference writers emit them |
| --- | --- | --- |
| `30850` | Project | `d`, `name`, `[description]`, `buzz-channel`, `[lead, p]`, `[key]`, `[summary]` — records written before §7.3's `placement` carry `h` where `buzz-channel` is, and a reader takes `title` where `name` is missing (Ship's projection declares `tag: ["name", "title"]`, §7.2) |
| `30851` | Issue | `d`, `title`, `h`, `[a]`, `[ref]`, `[summary]` |
| `30840` | Bare file | `d`, `title`, `h`, `[a]`, `[summary]` — §6.7 |
| `30842` | Document | `d`, `title`, `h`, `[a]`, `[summary]` — §6.11 |

**A file's id is a random lowercase uuid** (*changed 2026-11-24*; records
[a-files-id-is-a-random-uuid-the-same-rule-as-a-teams-id](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-files-id-is-a-random-uuid-the-same-rule-as-a-teams-id.md)
and
[every-server-refuses-a-file-whose-id-is-not-a-random-uuid](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-server-refuses-a-file-whose-id-is-not-a-random-uuid.md)).
Every file kind (the four above and `30852`) carries exactly one `d`, and it
matches `^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`:
version 4 with the RFC variant, hyphenated, in lower case. So the all-zero
uuid, any other version, upper case and the braced, `urn:uuid:` and unhyphenated
forms are not ids. A file's link ends in its id (§7.7), and only this form
reads back as the same file in every app. An id a person knows the file by,
such as `PROJ-1` or a database key, is a field, never the `d`. A team's id
follows the same rule (§3). Every relay refuses a file's event with any other
`d`, every save and not only the first, and a change or move aimed at one
(`bad-file-id`, §3.3, §6.13, §9.2 R10).

**These four are Osnova's base types** (*added 2026-10-30*; record
[osnovas-base-types-keep-their-records-and-every-new-type-starts-named](https://github.com/estiva-app/estiva-docs/blob/main/decisions/osnovas-base-types-keep-their-records-and-every-new-type-starts-named.md)),
and they keep their own first records (all but a form a convert adds, which
carries `d`, `h` and `writers` only, §6.15). Each kind is read as its type's name: a
`30850` is `osnova.project`, a `30851` `osnova.issue`, a `30842`
`osnova.document` and a `30840` `osnova.topic` ([TYPES.md](TYPES.md)). A new
project, issue, document or topic is still written on its own kind.

**Every other type starts with one named first record**, `kind:30852`, whether
it is a type that will join the base or an app's own:

| tag | value |
| --- | --- |
| `d` | the file's id, a random (version 4) lowercase uuid; exactly one (below) |
| `k` | the file's type, such as `acme.invoice` ([TYPES.md](TYPES.md)); exactly one |
| `h` | the team it is filed in, always; never `buzz-channel` |
| `set` | `["set", <field>, <value>]`, one per field the creation gives a value, as that field's first value (§6.2); never `description`, nor a field the protocol keeps for itself: `archived`, `deleted`, `form` or a name with a `:`. A reader ignores any of those here, so nobody makes a file already deleted |
| `of` | OPTIONAL: the type another file describes, by its name (`osnova.issue`), never a kind number; only on a type that describes another, such as `osnova.schema` (§7.4) |
| `writers` | OPTIONAL: `["writers", "workspace-admins"]`, only the workspace's owners and admins write the file (below) |

`content` is empty, and no `set` names `description`: a text given at creation
is the file's first change, as for every type (below). The relay refuses a
`30852` with `content` or with a `set` of `description` (`text-is-a-change`,
§3.3), and one with no `k`, with two, or with a `k` naming one of the four
base types that keep their own kinds (`osnova.project`, `osnova.issue`,
`osnova.document`, `osnova.topic`), so the
four are only ever written on their own kinds. Its address is
`30852:<pubkey>:<d>`, and every later change names it by that address and its
id, as for the four (§6.2). **A request for files of a named type names the
kind too**: `{"kinds": [30852], "#k": ["acme.invoice"], "#h": [<folder>]}`;
a `#k` alone also matches unrelated kinds that carry a `k` (a comment's, §6.4).
Every change to a `30852` but a `member:<P>` names the change it follows from
the start (§6.2): the kind has no older events.

A type joins the base when the relay builds it in and the public directory
lists it; no file moves and nothing is re-signed.

**An app claims a named type by its name** (*added 2026-12-16*, record
[an-app-names-the-types-it-opens-in-its-own-listing](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-app-names-the-types-it-opens-in-its-own-listing.md)).
Every named type shares `30852`, so a kind number cannot say which app opens
one. An app that opens a named type says so in its own listing (§7) with the
type's name where a kind takes its number: a `["k", "<type>"]` on its
`kind:31990` beside its `["k", "<kind>"]` tags, and `projections` (and
`records`, `urls`, `noun`) keyed by `"<type>"`. Its actions name the type the
same way, `"appliesTo": "<type>"` (§7.3). An outside company's app
declares `acme.invoice` so, with no entry in the directory needed. A consumer resolves a `30852` by its `k`, read from its
first record: the manifest claiming that type is its owner, chosen as for a
kind (§7, a recommendation first, then the newest claim). A type's name is
never a kind number. A `30852` whose type no counted manifest claims is a
plain file (§7.11, *changed 2026-12-23*). Claiming a type never redefines it:
the type's core fields stay
the directory's (TYPES.md), its changes fold by this section's rule, and an
app's `records` adds only its own fields. Which of two apps that both claim a
type a company uses is not decided here.

**Estiva's shared types are the protocol's, not an app's** (*added
2026-12-16*, record
[an-artifact-is-shared-like-a-signal-and-the-document-app-draws-the-whole-page](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-artifact-is-shared-like-a-signal-and-the-document-app-draws-the-whole-page.md)).
Two named types are read by every app without a claim, and a manifest claiming
either changes nothing: a signal (`osnova.highlight`), opened by the app that
declares the `highlight` aspect, else the `conversation` one (§7.8); and an
Artifact (`osnova.artifact`), opened by the app that declares the `document`
aspect (§7.8), which draws its whole page. Each app shows one where it is used
(a project, a message, a team's files) and answers only for itself there; the
document app is the reader of last resort. A team's files list an Artifact; a
signal is listed only where a reader asks for `30852`.

*Signals renamed 2026-12-10* (record
[what-every-app-called-a-highlight-is-called-a-signal](https://github.com/estiva-app/estiva-docs/blob/main/decisions/what-every-app-called-a-highlight-is-called-a-signal.md)).
**A signal is what was called a highlight**: the same files, ids and fields,
with nothing moved. Every app and this specification say signal; the type's
name `osnova.highlight`, the `highlight` aspect (§7.8), the `highlights:`
read-state key (§11.1), code and the records named `a-highlight-…` keep the old
word. The type's own name changes on its own (TYPES.md).

**A signal is shown by every app, and no app claims it** (*decided
2026-11-30*, record
[every-app-shows-a-highlight-as-it-shows-a-conversation](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-app-shows-a-highlight-as-it-shows-a-conversation.md)).
A reader draws a `30852` whose `k` is `osnova.highlight` from its fields in
[TYPES.md](TYPES.md), as it draws a bare file (§6.7), without reading any
manifest for it; a manifest claiming the type is not read for it. Its "Open
in" link is the `naddr` `web` template of the newest manifest declaring the
`highlight` aspect (§7.8), else of the one declaring `conversation`, as for a
bare file. The file in its `about` opens in its own app.

**A signal made from a file holds its sources: passages of that one file**
(*added 2026-12-09*; records
[a-highlight-points-into-a-document-as-a-comment-does-and-keeps-the-words-it-quotes](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-highlight-points-into-a-document-as-a-comment-does-and-keeps-the-words-it-quotes.md),
[a-highlight-can-have-several-sources-all-in-one-file](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-highlight-can-have-several-sources-all-in-one-file.md),
[a-highlight-holds-its-sources-as-a-list-that-only-grows](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-highlight-holds-its-sources-as-a-list-that-only-grows.md)
and
[an-item-shows-its-source-as-marked-and-the-relay-refuses-one-its-readers-cannot-read](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-item-shows-its-source-as-marked-and-the-relay-refuses-one-its-readers-cannot-read.md)).
Its first record names the file once and sets the `sources` field, a JSON
list of passages, beside its `d`, `k`, `h` and other first values:

```jsonc
["o", "<file d>"],                          // the file it was marked from, by id
["set", "sources", "[
  {\"part\": [\"b1\", \"b2\"], \"pin\": \"<save id>\",
   \"quote\": {\"start\": \"kind of lost\", \"end\": \"the conversation\"}},
  {\"comment\": \"<comment id>\", \"quote\": {\"start\": \"agreed\"}}
]"]
```

- **A passage points as a comment does** (§13.6, §13.6.1): either a run of
  the file's blocks (`part`: 1 to 64 distinct block ids as §13.6.1 writes
  them) with `pin`, the save the person selected in, or a `comment` on the
  file (a `kind:1111` whose root `A` is the file), by its id. `quote` is
  §13.6's quote as an object (`start`, and `end`, `prefix`, `suffix` when
  needed, each within a comment's length, counted in UTF-16 units); none
  when whole blocks or a whole comment are marked. No other key. One to 50
  passages, set once on the first record with `set`, never `field`.
- A comment is filed in a team of its own: a comment passage is accepted
  only when everyone who reads the signal reads that comment too, as for
  the file (`source-readers`). A save or comment deleted since stays the
  passage it was.
- The pin is the `description` change (§6.10) whose text the person was
  reading, or the first record of a file whose text is still there. Not the
  newest save: one written since they opened the page may not hold their
  words.
- The file is named by its id, as `about` names one, so the read
  `{"kinds": [30852], "#k": ["osnova.highlight"], "#o": [<file d>]}` finds
  every signal marked from it, in any team, and the name survives a
  convert (§6.15): a pin or comment naming any form of the file is in it.
  A signal's first record carries no other `o`, so `#o`
  on a `30852` means "marked from"; on a `1851` it stays "about" (TYPES.md).
- **A passage is added by writing the whole list again, longer.** A change
  setting `sources` (with its `prev`, §6.2) is the current list with one or
  more passages added at its end, all in the same file. The relay refuses a
  value that drops, changes or reorders a passage, or names another file,
  and a `sources` change to a signal made without one (`bad-source`): a
  passage is never re-pointed, and the file never changes, through any form
  the signal is converted to. Two people adding
  at once: the later one is refused as stale and its app writes again on top.
- **Stored together or refused together.** The relay refuses the first
  record when its readers cannot all read the file (`source-readers`), or
  the shape or a passage is wrong (`bad-source`, §3.3), so a signal on
  the relay always has the sources it was made with. A reader reads the
  `sources` field's current value, folded as any field is.
- **A signal goes with its last passage** (*added 2026-12-09*). A reader
  places each passage of blocks against the file's text as it is now, as a
  comment's anchor (§13.6.1): a detached one is gone (cut from the file), a
  reworded one is not; a passage on a comment is gone when the comment is
  deleted. While any passage is left, the signal is drawn at each one left.
  With every one gone, a signal a person marked stays and says its passage
  is no longer in the file; any other goes: no reader draws or lists it, and it
  is back once a passage is (an undo). A person marked it when its first record,
  or a change setting `sources`, is signed by a key whose profile does not say
  `bot` (NIP-24) and that the roster does not mark `service` (§3.4). No app
  writes a delete for one that goes. One an app uses stays as well, once this
  section says how the using side adds a signal. Not for a signal
  without sources, which keeps its own status.
- **An agent's mark tells whose file it is** (*added 2026-12-10*, record
  [an-agents-mark-on-a-page-someone-else-made-names-them-and-places-them-on-nothing](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-agents-mark-on-a-page-someone-else-made-names-them-and-places-them-on-nothing.md)).
  When an agent (a `bot` profile with an owner, §6.5) marks a file someone
  else made, its first record carries one `["p", P]`: `P` is whoever made
  the file, the author of its first form's root (§6.15), or the owner its
  profile names when an agent made it. It carries none when `P` is the
  agent's own owner (a run you started tells you nothing), and a person's
  own mark carries none. A change adding a passage names nobody. Naming `P`
  this way tells `P` and **places `P` on nothing** (§11.8). Such a mark also
  carries the searchable word `["t", "told"]`, as a `deleted` change naming
  someone does (*added 2026-12-11*, HIGH-9; record
  [a-change-that-tells-someone-carries-the-word-told](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-change-that-tells-someone-carries-the-word-told.md)).
  `P` finds every line that tells them with one read,
  `{"kinds": [30852, 1851], "#p": [P], "#t": ["told"]}`: without the word the
  same read also returns every assignment, lead, add and Journal decider
  naming `P`. The word is an index only: a reader still keeps the `30852`s
  whose `k` is `osnova.highlight`, the `1851`s whose field is `deleted`
  and value `true` (§11.8, *was placed on it*, its `deleted` exception), and
  the `1851`s listing a signal with value `true`, by `field` or by `set`
  (§6.14, *An entry that lists someone else's signal tells them*; *added
  2026-12-11*, HIGH-8), and a mark, delete or entry
  written before the word is not found by this read. An app shows a run as one line: marks by the same agent from the
  same file, written close together, are grouped; no mark carries a run.
  The relay does not check this `p`, so a reader counts it only when the
  mark is signed by an agent with an owner, carries exactly one `p`, and
  that `p` is not the owner and is whoever made the file its `o` names;
  any other `p` on a signal's first record is ignored.
- **A signal no person marked fades for agents** (*added 2026-12-10*,
  record
  [a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md),
  "What each side does next"). An agent reading signals as context
  leaves out one with sources that no person marked (above) and no person
  touched in 30 days: a touch is a `1851` or a `1111` on it signed by a
  person; no agent's edit counts. It stays drawn where
  it was made, and an app finding which passages are already marked still
  reads it. A signal a person marked never fades. **An app's add** is a
  person's entry listing the signal on a file of that app (§6.14, *added
  2026-12-10*, HIGH-6): while it stands, the signal never fades and stays
  after its passages are cut, as one a person marked, for a reader who can
  read the listing file, and for no one else.
- A signal with sources carries no `status` and no `about`: its status
  and where it is used belong to the app that uses it (record
  [a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-highlight-is-made-on-one-side-and-used-on-the-other-and-only-the-using-app-answers-for-itself.md)).
  A writer sets neither; a reader ignores either change on one and never
  shows it as `proposed`. Where it is made, people steer it by editing
  its title, word or decider, commenting on it, or deleting it (*added
  2026-12-09*, HIGH-4); its `decider` is a fact about the words marked, read by
  every app like any other field.
- **On a relay that does not run the check** (upstream Buzz), a reader
  draws a signal's passages only when it can read the file itself, and
  otherwise "not available to you", as for a shown part (§13.6.1); it does
  not show the quote of a passage it cannot read.

**One id, one file** (record
[a-files-id-is-unique-across-every-kind](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-files-id-is-unique-across-every-kind.md)).
The relay refuses a first record whose `d` another file already holds, by any
author and under any of the five kinds, deleted ones included, and one whose
`d` a channel holds (a team, a DM or a conversation space); and it refuses a
new channel whose id a file already holds, deleted ones included. An app that
is refused makes a new id and tries again without telling the person. The one
exception is a new form of the same file, written by a convert (§6.15, *added
2026-12-01*): the forms of one file share its id.

**Written once.** On every file kind (§6.13), the relay refuses a second, different event at a first record's
address: the first record of a `30840`, `30842`,
`30850`, `30851` or `30852` is never replaced, which changes NIP-01's
replaceable rule for these kinds. Sending the same event again is a
`duplicate:`, not a refusal. Everything that changes after creation is a field
(§6.2), the file's type included: a convert adds a form at another address
and changes the `form` field, and never replaces a first record (§6.15). Checked on production 2026-10-30: of 1,583 first records of the four
base kinds, only five issues were ever stored in more than one version, all
written by one probe and all deleted; Ship, Peek, Leaf and the agent never
replace a root.

**Only the workspace's admins write here** (*added 2026-11-16*; record
[a-file-can-say-only-admins-write-it-and-the-relay-keeps-to-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-file-can-say-only-admins-write-it-and-the-relay-keeps-to-it.md)).
A file of any type may be **marked**: its first record carries
`["writers", "workspace-admins"]`, and then only a key that is itself an owner
or admin on the relay's roster (`kind:13534`) writes it. The role is the
signing key's own: an agent signing for its owner (§4) does not borrow the
owner's role, and an app's key is no exception (§2.1).

- **Where it may stand.** Only on a first record, and only where that record is
  written once (§6.13): on every file kind, `30852` included. The
  relay refuses a `writers` tag on any other event, so the mark can be neither
  added nor taken off later.
- **Which values a relay keeps to, and since when.** The relay lists in its
  NIP-11 each value it enforces with the time, in seconds, from which it has
  kept to it: `"writers": {"workspace-admins": 1763251200}`. It refuses a
  first record whose `writers` value it does not list. A reader honours a
  marked first record only when the relay lists its value and its
  `created_at` is not earlier than that value's time; any other marked file
  counts for nothing wherever the mark is what makes it count (§7.4), as on a
  relay that lists none. §5.1's window means no first record dated from that
  time on was stored without the rule. Later values (one team's admins, for
  instance) are new values, never a new meaning for this one.
- **What is a write.** The relay takes a marked file's first record only from
  an owner or admin, and from then on refuses, from anyone else, checking the
  role when each event arrives:
  - every `kind:1851` whose `a` or `O` names the file, archiving and deleting it
    included (§6.5);
  - a `kind:1852` `move` or `remove` of it from its home team (§3.3);
  - a `kind:9005` removing one of its older changes for good (§6.5): a
    team's own owners and admins do not, only the workspace's. Its first
    record is removed by nobody (§6.5).

  These are not writes, and anyone who may otherwise send them does: a person
  leaving it (their own `member:<P>` set to `false`) or setting their own
  `follow:<P>` (§11.8), so someone an admin added can still give it up; a
  comment, a reaction or a mention of it; and an `add` or `remove` of it on
  another team's list, which changes that list and not the file. Joining it
  (`member:<P>` set to `true`, one's own included) is a write.
- **Finding marked files.** `writers` is not indexed: a reader asks by kind,
  `#k` and `#h`, and keeps the events that carry the mark.
- **Stored first is first by time.** The relay refuses a marked first record
  whose `created_at` is not later than that of every marked first record it
  already stores in that team, whatever their types, so in each team the order
  of `created_at` is the order the relay stored them in. A writer that is
  refused writes again with a later `created_at`, without telling the person,
  as for "One id, one file" above. Each refusal here carries its code (§3.3:
  `workspace-admins`, `writers-mark`, `writers-order`). §5.1's window on `created_at` bounds how
  long a file stamped ahead of the relay's clock holds the next one back.

*Clarified 2026-10-15.* The order is part of each event's id preimage, so a
writer adding a tag puts it last and moves no other. It is not a rule a reader
may lean on: **a reader finds every tag by name, never by position.** Production
roots already vary — a project's `name` or `title`, `h` or `buzz-channel` — and
interop's generic creation (§7.3) writes a creation's properties in the order
its manifest declares them.

`summary` is the seed of the file's one-line summary (§6.12). Like `title`, the
root tag is only its seed.

`a` on an Issue is the parent project's address, `30850:<pubkey>:<d>`. `a` on
a bare file or a document is the address of the file it sits under, **of any
kind**.

A file's text is not a root fact either. A project's or an issue's
description and a document's are the same field, `description`, changed by
`kind:1851` (§6.10). A bare file has no text (§6.7).

**A new file's text is its first change** (*added 2026-11-18*, record
[a-new-files-text-is-its-first-change](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-new-files-text-is-its-first-change.md)).
A new first record of any type says what the file is (its id, type, team,
title, parent, ref, key, summary) and carries no text: a `30850` no
`description` tag, a `30840`, `30842`, `30850` or `30851` an empty `content`, a `30852`
no `set` of `description`. The text given at creation is written straight
after, as its own one-field change: a `kind:1851` with `field` `description`,
`prev` the first record's id, and its `content-format` and `imeta` beside it
(§6.2). It is never one field of a several-field change, since the list read
returns such a change whole (§6.13) and the text would ride every list until
its other fields changed. So a list of new files carries no text at all.

- **The relay refuses a first record that carries text** (`text-is-a-change`,
  §3.3), on every file kind (§6.13).
- **Creating is two writes.** Until the text lands, readers show a file with
  no text. A writer keeps the person's words and says the file is created only
  once the text change is accepted; if it was not, it sends the change again,
  never the first record, which is written once. If someone else's text landed
  first, the creator's change is refused as out of date and merged onto it
  with an empty base (§13.3), so no words are lost.
- **Older first records stay as they are.** Nothing is re-signed. A first
  record written before the rule may carry text (a project's `description`
  tag, an issue's or a document's `content`), and a reader takes it as the
  text's starting value while no `description` change exists, as it takes a
  `title` tag as the title's (§6.3, §6.10). That is the one starting-value
  fold every field has, not a second reader path.

`ref` is a display key such as `SHIP-12` that people type and search for
(§5.2), and it MUST NOT be used for addressing. Like `title`, the root tag is
only its seed: a `kind:1851` with `field` `ref` aimed at a `30851:` address
overrides it, and the fold (§6.3) gives the current one. That is also how an
issue created without a ref gets one. A ref is `<key>-<n>`: the issue's
project's key (below), and one past the highest `n` under that key on any issue
the assigning client can see, in any project, so an issue that moved keeps a
number nobody reuses. **Deleted issues count** (*added 2026-11-18*): a deleted
issue keeps its ref, so restoring it brings back the same name, and a new issue
never takes it. The list read leaves deleted files out; a client numbering
issues finds them as §6.5 says ("Finding a team's deleted files") and reads
their `ref`. The issues deleted by `kind:5` before their type was kept in order
are gone from every read, and their numbers may be given again.

An automatic ref claim refused as out of date (§6.2: someone set the `ref`
since it read) takes the current value and never claims again; only a person
renaming the ref writes over it.

`key` on a Project is that prefix: 3–6 letters `A`–`Z` (`^[A-Z]{3,6}$`). Like
`ref`, the root tag is only its seed and a `kind:1851` with `field` `key` aimed
at a `30850:` address overrides it; the root tag comes after every tag written
before it existed, so adding it moved no other tag in the id preimage (only
`summary`, §6.12, comes after it). A writer MUST NOT give a project a key that any
project it can see holds, or that any ref it can see already starts with,
deleted projects and issues included (§6.5, "Finding a team's deleted files"):
a deleted project keeps its issues' refs, so a restore would collide. A
project with no key gets one from the first client that numbers an issue in
it, as a `kind:1851`, before that issue's ref. A reader shows a value that does
not match the pattern rather than dropping it, and does not number from it.
The relay does not check keys (*decided 2026-10-13, SHI-4*).

**Two claims on one key or one ref.** A writer can still collide, with a
project or issue in a team it cannot read, or with another client at the same
moment. The earlier claim keeps the value: a claim's time is the `created_at`
of the event that set it (the root's, or the winning `kind:1851`'s), and on a
tie the lower address keeps it. Only the client that made the later claim moves
it, by a `kind:1851` to the next free value, after it has published and read
back. Every other reader shows both and repairs nothing, so a duplicate written
before keys stays. **So a ref is unique only among what its writer could see**:
a reader that shows an issue by ref MUST show its project beside it, and a
lookup by ref returns every issue that carries it (*decided 2026-10-03,
CON-33*).

### 6.2 Change events

| Kind | Tag order |
| --- | --- |
| `1851`, one field | `a`, [`O`], `K`, `field`, `value`, `h`, [`content-format`], `ts`, [`prev`], then any `A`, `o`, `imeta` and `p`, then [`stage`] |
| `1851`, several fields | `a`, `O`, `K`, `h`, `ts`, one `set` per field, then any `content-format`, `A`, `o`, `imeta` and `p`, then one [`stage`] per staged field it sets |

The bracketed tags and those after `ts` appear only where a rule asks for them:

- **`O`, the file the change is about, by its id** (*added 2026-10-30*; record
  [a-change-is-about-its-file-as-a-comment-is](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-change-is-about-its-file-as-a-comment-is.md)).
  A change SHOULD carry `["O", <d>]` naming by its id the file its `a` names,
  as a comment names its file (§6.4); a list entry (`lists:<d>`, §6.14) and a
  change setting several fields MUST. It is the same target, not a second one.
  A new change keeps its `a`. The
  relay refuses a change whose `a` is not the address of the file its `O`
  names, and a reader ignores one, whether it asked by `#a` or by `#O`.
- **`K`, the type of the file the change is about** (*added 2026-11-20*;
  record
  [a-change-says-the-type-of-its-file](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-change-says-the-type-of-its-file.md)).
  A change to a file MUST carry `["K", <type>]` after its `O` (after `a` when
  it has no `O`), naming by name
  (§6.1, such as `osnova.document`) the type of the file its `a` names, as a
  comment carries its file's type (§6.4): the kind's name for the four base
  kinds, and for a `30852` the `k` of its first record, which a writer reads
  with the file's `h`. An app asks for a person's changes to
  some types with `{kinds:[1851], authors:[…], "#K":[…]}`. **The relay refuses
  a change whose `K` is not the type of the file its `a` names**, `invalid:
  type-mismatch:` (§3.3), as it refuses an `a` and `O` that disagree; a reader
  drops no change for its `K` (*decided 2026-11-20*; record
  [the-relay-refuses-a-change-that-says-the-wrong-type](https://github.com/estiva-app/estiva-docs/blob/main/decisions/the-relay-refuses-a-change-that-says-the-wrong-type.md)).
  For a converted file, `K` is the type of the form its `a` names, which was
  current when the change was written; an `a` naming any form of the file
  holding the `O`'s id agrees with that `O` (§6.15, *added 2026-12-01*).
  A change with no `K` is accepted: changes written
  before this carry none, and so does a tab or an agent loaded before it, so a
  reader that needs every change asks by `#a` or `#O`, never by `#K` alone.
  **A change on a team's own address** (`39000:`: `archived`, §3.3; a
  `member:<P>` or a level on its chat, §11.8) is not a file's change and
  carries no `K`, nor does a change to any kind that is not a file's (§6.1).
- **`prev`, the change it follows for its field**, below.
- **`A`**, on a move — a change to a `movedBy` field (§7.2) — naming the new
  parent. It is an index, not a second target: `a` (with `O`, the same file) is
  the only file a change targets.
- **`o`**, any other file the change points at, by its id (§6.4): the file a
  list entry lists or arranges (§6.14), or the file a field whose value is a
  file's id names, such as a signal's `about` (TYPES.md; *added
  2026-11-28*). An `o` stays on its change when the field later names another
  file, so a reader that finds files by `#o` keeps one only while its
  field's current value is a file it asked about.
- **`content-format`** `estiva-blocks-1`, on a change whose value is a §13.3
  block document, with one `imeta` per attachment (§13.4).
- **`p`**, the person a change names, where the relay indexes them (§11.8).
- **`stage`**, on a change to a staged choice field such as a status: what the
  chosen option means (below).
- **`e` with the marker `accepts` or `declines`**, last, on a change that
  answers a suggestion about its file (§6.16, *added 2026-12-04*):
  `["e", <the suggestion's id>, "", "accepts"]`. The relay does not read it.

That is the order Ship's `buildChange` and `@estiva-app/interop` write.

- A change event is authored by **whoever acts**, not by the object's author,
  so who changed which field is a signed fact. An app writes only the fields
  it changes, and never one it does not know.
- **A field's name says whose it is** (*added 2026-12-22*, record
  [a-field-name-with-a-colon-is-osnovas-and-an-app-names-its-own-with-a-dot](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-field-name-with-a-colon-is-osnovas-and-an-app-names-its-own-with-a-dot.md)).
  A name with a `:`
  is the protocol's, such as `member:<P>`, `lists:<d>` and `property:<id>`:
  this document and TYPES.md define each, and an app writes one only as its
  section says. An app MUST NOT name a field of its own with a `:`. It SHOULD
  name one with a dot, its company's name first, as a type is named (§6.1):
  `acme.salary-band`. Named so, two companies' fields do not meet on one file,
  and neither meets a field the protocol adds later.
- `content` MAY carry a human-readable note. This is what makes an activity feed
  readable. **The note is the change's why** (*added 2026-11-29*, record
  [an-agents-change-says-why-in-its-note](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-agents-change-says-why-in-its-note.md)):
  in words a person can check, such as "Miky answered in the session, 29 Nov".
  A change an agent or a loop signs MUST carry one, and a reader shows it
  beside that change in the file's history. A first record's `content` is
  empty (§6.1), so a creation's why goes on its first change. An archive's
  resolution (§6.5) is the same note. The note is plain text, drawn as the
  characters it is, never as markup, and it is the signer's own words: a
  reader attributes it to whoever signed the change and never shows it as
  another person's approval.
- The kind MUST be in the regular range (1000–9999), so every change is stored
  and append-only. A replaceable kind would destroy the history.

**Each field is one line of changes, and a change names the one it follows**
(*rewritten 2026-10-30*; records
[a-file-is-its-fields-each-kept-in-order-by-the-relay](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-file-is-its-fields-each-kept-in-order-by-the-relay.md)
and
[one-change-may-set-several-fields-taken-whole-or-refused-whole](https://github.com/estiva-app/estiva-docs/blob/main/decisions/one-change-may-set-several-fields-taken-whole-or-refused-whole.md)).

- **One field**: `["field", <name>]`, `["value", <value>]` and
  `["prev", <event id>]`, the id of the change it follows for that field.
- **Several fields of one file**: one `["set", <name>, <value>, <prev>]` per
  field, and no `field` or `value`. A `set` leaves out its `<prev>` only
  where a one-field change may leave out its `prev` (below). A change carries
  one form, never both, and names no field twice. On a change that sets `description`, its
  `content-format` and `imeta` belong to that field (§6.10, §13.4).
- **A field's first change follows the first record**: its `prev` is the first
  record's event id (§6.1), not its `d`. A creation writes, in order, the first
  record, then the text as its own one-field change (§6.1, "A new file's text is
  its first change"), then any other first value that is not on the first
  record, such as an issue's `ref` claim, in a change with no text.
- **A creation's text is never part of a several-field change**: a
  `description` given at creation is always its own change. Later saves may set
  it beside other fields, as before.
- **Every writer MUST write `prev` on every change, on every type.** The relay
  refuses a change with no `prev` on every file kind, a `member:<P>` or
  `follow:<P>` change excepted (below), and checks a change whose `prev` is
  present (§6.13).
- **`member:<P>` and `follow:<P>` are never in a `set` and need no `prev`**
  (§11.8): who is on a file, and at what level, is kept beside it, and two
  people joining never clash. An Add after a leave carries one all the same
  (§11.8).

**What the relay refuses.** It keeps, per file and per field, the change that
is current: the newest by §6.3's order of the changes it accepts (a reader's
own rules for a field, such as §6.14's `o` check, are not the relay's: a change
a reader skips for them still counts, and is the next change's `prev`), so never
one filed in another team than its file's, one whose `a` and `O` disagree, or
a `member:<P>`=`false` not signed by `P` (§11.8). It refuses, with an `OK`
false whose message starts `conflict:`:

- a change whose `prev` for a field is not that field's current change;
- a change that does not sort after its `prev` (§6.3: by `ts` where trusted,
  then `created_at`). A client whose clock is behind stamps the change 1 ms
  after its `prev`, `ts` and `created_at` agreeing as below;
- a change setting several fields when any one of them fails either check:
  **it is taken whole or refused whole**, and none of its fields changes.

For a stale `prev` the message names the field and its current change,
`conflict: <field> follows <event id>`, so an app can read that change by its
id rather than the whole file again. The relay names the id only to a signer
who can read the file's home (§6.13); anyone else gets `conflict: <field>`.
`conflict: form follows <event id>` says the file was converted (§6.15) since
the app read it: the app reads the file again by its id, draws its current
form, and writes the change again on that form's address only if the person
still means it there. Any other `conflict:` message, such as a
change that does not sort after its `prev`, names no current change: the app
reads the field again.

So readers fold by time (§6.3), and on a type the relay keeps in order that is
also the order each change named.

A malformed change is refused `invalid:`: a missing `prev` where one is
required, both forms or a field named twice, a wrong `h`, an `a` and `O` that
disagree, a `K` that is not the file's type (`type-mismatch`), and, on a type kept in order, a change to a file whose first record
the relay does not hold. An app does not send it again as it is. A refusal
under a condition §3.3 lists, such as an archive of the Company team (§3.4),
carries its reason code after the prefix, `invalid: <code>: <sentence>`, or
`restricted: <code>: <sentence>` when the signer may not make the change; so
does each refusal added from now on. Other refusals are still only a sentence
after the prefix. `conflict:` stays the suite's own prefix and carries no code
(*added 2026-11-10*).

**What an app does when refused with `conflict:`.** It reads the current change
of every field it was setting, and then:

- **a field other than the text**: it sends its value again, naming the
  current change as `prev`. Two people setting the same field is not a
  conflict to show: the later stands, and no one is asked (Miky, 2026-10-30);
- **the text** (`description`): it merges its words onto the current text and
  sends the result. Different blocks merge without asking; only a block both
  people changed asks the person (record
  [every-file-is-an-artifact-the-relay-keeps-in-order](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-file-is-an-artifact-the-relay-keeps-in-order.md),
  D4), by §13.3's rule *Merging two changes to one text*. An app MUST NOT answer the refusal by overwriting the current text;
- **several fields**: it does both, field by field, and sends them again as one
  change.

The id the relay accepted is the next `prev`; an app keeps it rather than
reading a list back for it, which may still answer the change before it for a
moment.

**The `h` names the target's team.** *Added 2026-10-14 (Leaf 1; Miky,
2026-10-13).* A change's `h` MUST name the team its target is filed in: the
target root's `h`, or its §7.3 placement tag (`buzz-channel`) where the root
carries that instead, or the team itself when the target is a `kind:39000`
(§3.3). **A reader MUST ignore any other change**, including one with no `h` —
for every field and every kind. A change's team is its first `h` tag with a
value, which is the one the relay checks the signer's membership against; a
`buzz-channel` on a change, or an empty `["h"]`, names nothing.

The relay checks a change only against its own `h`: the signer must be a member
of *that* team (§3.1). Nothing on the relay ties it to the target's team, so
a member of any team can sign a change aimed at a file in a team they cannot
read, and the relay accepts it (probed on production 2026-10-13: a
`description` change to a page, signed with another team's `h`, was
accepted). Without this rule every reader who is in both teams would fold it
in — a rename, a move, an archive or a rewritten text from outside. Measured
before it was written: of 2,790 changes on production whose roots were
readable, none was in another team but two duplicated project changes and
four team archives §3.3 already ignored. One case cannot apply it and folds
as before: a root that names no team at all (a bare file published before
its `h` was required, §6.7). A parent's archive is read with its root too
(§6.5): an ancestor read by address alone is no longer an exception. A reader
that holds several versions of a root checks against the newest.

**The relay refuses a change filed in another team than its file's** (§6.13):
its `h` must be the team the first record names (its `h`, or
for a project its `buzz-channel`, which names the Company team when the
project is in no other, §3.4, and the `h` of a project written before §7.3's
`placement`, §6.1). A reader ignores one either way.

**The `ts` tag.** Epoch **milliseconds**. A reader MUST honour `ts` only when it
agrees with `created_at` to the second, and MUST ignore it otherwise. That
constraint is what keeps `ts` from being a new thing to trust: the relay already
bounds `created_at`, and a `ts` pinned inside an already-validated second can
only refine ordering *within* it.

An app that does not implement `ts` still folds correctly, at one-second
resolution.

*Clarified 2026-09-29 (CON-5).* "Agrees to the second" means
**`floor(ts / 1000) == created_at`, exactly**. A reader MUST NOT widen it to a
tolerance. Two implementations accepted ±1 s (Peek's edit fold and
`@estiva-app/interop`'s change and edit folds), and one required equality
(Ship). The loose reading lets a `ts` claim the neighbouring second, which is
the one thing this rule exists to prevent. Every writer floors (`buildEdit`,
`buildChange`, Ship's `buildConversationMessage`). Production holds **3,470**
events carrying `ts` (`kind:9` 192, `1111` 1,680, `1851` 1,485, `40003` 113),
and all of them agree exactly (2026-09-29), so the strict reading changes no
fold that exists.

**The `stage` tag: a status change says what it means.** *Added 2026-10-30*
(records
[a-companys-statuses-are-its-own-layer-of-a-types-properties](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-companys-statuses-are-its-own-layer-of-a-types-properties.md)
and
[each-company-defines-its-own-statuses](https://github.com/estiva-app/estiva-docs/blob/main/decisions/each-company-defines-its-own-statuses.md)).
A choice field is **staged** when its options carry a stage (§7.4), as every
status does. A change that sets a staged field keeps the option's fixed id as
its `value` and carries the option's stage beside it, last:

```json
["field", "status"], ["value", "in_progress"], …, ["stage", "status", "started"]
```

- **The tag names its field**: `["stage", <field>, <stage>]`, where `<stage>` is
  one of the eight stages of §7.4. The tag's name is the protocol's,
  not declared in `records` (§7.1), so an app with its own change kind writes
  the same tag. Naming the field keeps one form when a change may set several
  fields (record
  [one-change-may-set-several-fields-taken-whole-or-refused-whole](https://github.com/estiva-app/estiva-docs/blob/main/decisions/one-change-may-set-several-fields-taken-whole-or-refused-whole.md),
  above): it carries one `stage` per staged field it sets, after its `set`
  tags, and the `set` keeps the option's id as its value.
- **A root that sets a staged property** — a creation, §7.3 — carries the same
  tag, last, beside the property's tag.
- **A writer MUST write the stage of the option it offered**, from the layer
  it offered it from (§7.4), on every change or root that sets a staged field,
  the owner's own included. A field cleared to `''` carries no stage.
- **The change's stage is what counts.** A reader counting progress uses the
  stage on the change that set the field's current value, even where the
  company's statuses give that option another stage today, so every app counts
  a file the same way whether or not it can read the company's statuses.
  Changing what an option means changes only the changes written after it.
- **A reader honours a `stage` only when its field is a field the change (or
  root) sets and that field is staged**, and ignores it otherwise: on a title
  change, on a choice field whose options carry no stage, or naming another
  field.
- **A change with no stage**, written before this rule or by an app that does
  not write it, or one whose stage is outside the eight (which counts as absent,
  not as a ninth stage), is counted by the stage the tracker's listing gives
  that option (§7.4), and failing that by the reader's own reading of the
  label, as before this rule. A reader never takes it from the company's
  statuses, for the reason above. §7.4 says which app is the tracker and
  what its listing is.
- **A reader shows an option it cannot look up by its id**, because it cannot
  read the company's statuses or the option was removed. It counts it by the
  change's stage. The label and colour come only from the company's statuses,
  and from the tracker's listing until a company has saved its own, so a
  reader that cannot read the company's statuses shows the id: after "In
  Progress" is renamed "Doing", it still shows `in_progress`. This is §6.3's rule that a value outside the vocabulary is shown,
  not swallowed, applied to a staged field.

Apps that read only `field` and `value` read a status change with a stage as
they did before. Like every change, a status change names its `prev` (§6.13).

### 6.3 The fold

Current state is the change stream replayed in order, **last write wins per
field**.

Ordering, most significant first: `ts` (when trusted), then `created_at`, then
event `id` as a stable tiebreak — ascending, so when two changes to one field
tie on everything else **the higher `id` is the later write and wins**. Ship,
`@estiva-app/interop` and `@estiva-app/conversation` all replay this way
(PER-21, 2026-10-02). This is the rule for changes only: two versions of one
addressable *record* are NIP-01's, where the later `created_at` and then the
**lower** `id` is the one that stands. Since its type was kept in order
(§6.13) a first record has one version (§6.1); a reader that holds two written
before then takes NIP-01's.
An event with no trusted `ts` sorts at its `created_at` × 1000, so it compares
with a `ts` in milliseconds (*added 2026-11-04*, ONE-2).

- **A field's first value is the first record's**: a base type's root tag
  (§6.1's table, such as `title`; for `description`, a project's
  `description` tag, then the root's `content`, §7.2), or a
  `30852`'s `set` for that field. A new first record carries no text (§6.1), so
  a `description` starting value is found only on records written before that
  rule; readers keep reading it there, one fold for every field.
- **A change that sets several fields** applies each `set` at the change's
  time, as if it were that many one-field changes at one moment. A reader that
  does not know `set` sees a change with no `field` and folds nothing from it,
  so it shows the older value rather than a wrong one.
- **`prev` is not read by the fold.** Readers fold by time: the relay refuses a
  change that does not sort after its `prev` (§6.2), so the two orders agree
  wherever the relay keeps them.

- An object with no change events has its **default** state. Defaults are
  declared in the manifest (§7), not assumed. For a staged field (§6.2) the
  default is the tracker's listing's and is read, never the company's: a
  company's own default status reaches a file only as a value the app that
  creates it sets, with its stage (§7.3). A reader that took the
  company's default at read time would count the same file differently for a
  member and for a guest who cannot read the company's statuses.
- A value outside the declared vocabulary MUST be displayed rather than
  swallowed. Another app may have written it, and the manifest's schema is an
  honour system, not an enforcement point. Two exceptions say so where they
  are defined: a look that is not `row` or `card` (§6.14), and an issue's
  `milestone` that its current project does not list, which reads as none
  ([TYPES.md](TYPES.md), *added 2026-12-07*).

### 6.4 Conversations

**Corrected 2026-08-28.** This section said a conversation is a `kind:9` NIP-29
stream message and that *"there is no separate comment kind for this."* That was
true when written and stopped being true with REW-10, which moved comments to
NIP-22 — while §7.3 below documented the move at length. A builder reading this
section therefore built the wrong thing, and was told so three sections later.
The correction:

**A comment anchored to an object is a NIP-22 `kind:1111`. A message in a channel
is a `kind:9`. A reader MUST read both, permanently.**

`kind:1111` is the right kind for anything scoped to an object because it scopes
to an **addressable** event, which is what lets two apps comment on the same
object without either owning the comment kind. `kind:9` remains what it always
was: a message in a channel, not about anything in particular.

**Every file takes comments** (*added 2026-12-27*, record
[every-file-takes-comments-whether-or-not-its-app-offers-them](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-file-takes-comments-whether-or-not-its-app-offers-them.md)).
No app has to declare them, and no manifest can switch them off. An archived
file takes none until it is unarchived (§6.5).

The pair does not shrink to one, because chat stays `kind:9` (§6.7). What did
shrink is a comment's kinds. This section used to say every comment written as a
`kind:9` before an app switched stays one for good, since a `kind:9` is not
replaceable. **Corrected 2026-09-30 (CON-20):** they were republished, author-signed
with their original `created_at`, as `kind:1111`, and the originals deleted —
107 comment roots, 24 replies and what pointed at them. A comment on an object is
a `kind:1111`. §7.3's `alsoRead` is how an app declares a history it has *not*
migrated, so a consumer reads the union rather than a thread that begins in the
middle.

| Shape | Meaning |
| --- | --- |
| no `e` tag | a root message — starts a conversation |
| `['e', <root>, '', 'reply']` | a reply in that conversation |
| `a` tag | on a `kind:9`, the object the thread is about — or, since RIC-11, an address the body names; the rule below tells them apart |
| uppercase `A`/`E`/`K`/`P` (on a `1111`) | the thread **root** — the object being commented on |
| lowercase `a`/`e`/`k`/`p` (on a `1111`) | the immediate **parent** — the comment being replied to |
| `h` tag | the team the thread lives in, which is what gates who reads it |
| `nostr:naddr…` in the body | the object, as a person types it |
| `O` / `o` | any file, by its id: `O` the file an event is about, `o` another file it points at — below, with `K` / `k` its type |

**A file is named by its id, in `O` and `o`** (*added 2026-10-30*, ALO-2;
*reworded 2026-10-30* when files stopped moving to artifacts; record
[a-file-is-named-by-its-id-in-a-capital-and-small-tag](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-file-is-named-by-its-id-in-a-capital-and-small-tag.md)).
One reference names a file everywhere: its id, unique across every kind
(§6.1). A file keeps its address beside it, `A`/`a`, while readers that need it
remain:

- A comment about the file carries `["O", <d>]` with `["K", <type>]`, such as
  `osnova.project`, as its root. A top-level comment also carries `["o", <d>]`
  with `["k", <type>]`, as NIP-22's parent equals its root; a reply's lowercase
  tags name the comment it answers, as above.
- Anything that mentions or lists the file carries `["o", <d>]`: a message
  beside the link in its text, a team's listing (§3.3), a list entry
  (§6.14), and block links and cards (§13.6.1–§13.6.2). Who is on the file is
  a change about it, by `O` (§11.8).
- A reader asks by `#O` for the comments about a file and by `#o` for
  everything that names it, as for any single-letter tag (checked on
  production over `/query` 2026-10-30: a comment found by `#O`, the comment and
  a message by `#o`, the team's listing by `#o`).

**Changes too** (*added 2026-10-30*; record
[a-change-is-about-its-file-as-a-comment-is](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-change-is-about-its-file-as-a-comment-is.md)):
`O` is the file an event is about (a comment's file, a change's file, §6.2)
and `o` any other file it points at (a mention, a listing, a move's new
parent). The first change to carry the pair is a list entry (§6.14): `O` names
the topic it changes and `o` the file it lists, so `#O` asks for what changed
on a file and `#o` for what points at it.

**Every type writes the pair.** A comment on any file carries it; apps moved
to it type by type, projects first, and every type writes it since it was
kept in order (§6.13). A comment written before that, on a `30850`, `30851`, `30840` or
`30842`, roots at its `A` alone, so a reader reads both forms.

**A comment in both forms** (*added 2026-11-02*, ALO-4). A top-level comment carries `A`, `K` (the address's kind),
`P`, `O`, `K` (the type), then `a`, `k` (the kind), `o`, `k` (the type), in
that order, so a reader that takes the first `K` or `k` reads the kind its `A`
names. A reader takes the kind from `A` and the type from the `K` whose value
is not a number, never from position alone. A reply copies `A`, `K`, `P`, `O`
and the type's `K` from its comment, and its lowercase tags stay `e`,
`["k", "1111"]` and `p` (the Replies table below). **A comment whose `A` and
`O` name different files is ignored**, as a change is (§6.2): otherwise it
would show under one file for a reader asking `#A` and under another for one
asking `#O`. They name one file only when the `A` is the full address of the
file holding the `O`'s id — that file's kind, the author of its first record,
and the id (*added 2026-11-03*); a matching `d` alone is not enough. A file
converted into another type has one such address per form, and the `A` of any
of them names it (§6.15, *added 2026-12-01*): a comment made on a To-do stays
under the issue it became. A comment
carries at most one `O` and at most one `A`, and one with two different values of either is ignored. The
comment is about its `A`'s file; with no `A` it is read by its `a`, so one
whose `a` and `O` disagree is ignored too; the `O` alone decides only when
there is neither. An ignored comment is no mention of either file, and is in
no stream (§11.1). A mention or a listing that names a file by its id carries its `o`
with no `k` beside it: a `k` accompanies an `o` only on a top-level
comment, as NIP-22's parent kind.

The pair is offered to Block as a client convention, a fourth thing a comment
can be about. What Block or NIP-22 refuses, Estiva carries as its own rule.

A thread belongs to whatever anyone in it referenced, at any point. A thread
that mentions an object halfway through is from then on about that object, and
the **whole** thread attaches, not only the message carrying the reference.

**Which team a new comment goes into** (*added 2026-10-19*, LTX; *corrected
the same day*; record
[what-belongs-to-a-file-is-stored-with-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/what-belongs-to-a-file-is-stored-with-it.md)).
The same rule for every kind, and for every app writing it, the file's owner
or not: a new `kind:1111` on a file takes as `h` the file's own team, read
from its root's `h`, or `buzz-channel` on a record that names its team that
way (§7.3) — never the team whose listing it was opened from. A comment
written this way therefore has the file's readers, wherever the file is drawn
(§3.1). A
reply copies its comment's `h` (C16). A reader reads a file's conversation by
its address, whatever team each comment was filed in: comments written
before the correction may sit in a team that lists the file.

**That rule is only defensible because attachment has two strengths, and an app
MUST present them separately** (added 2026-08-31):

| | in the data | presented as |
| --- | --- | --- |
| **a comment** | uppercase `A` at the thread root — the thread *is* about this object | the object's own discussion |
| **a mention** | an `a` tag on the root that is not its `A`, or an address in a body | *Mentioned in*, secondary and collapsed |

A twenty-message thread that names an issue on message twenty-one is a mention,
not a comment. Merged into one list it would put an unrelated discussion inside
the issue's conversation, which is why the rule above reads as surprising until
the two are split.

**Which tag carries which strength** (added 2026-09-21, CON-13). The table
above left the mention's *data* as "referenced inside a message", and two apps
read the same tag two ways: since RIC-11 and peek#272 a message carries every
`nostr:naddr…` its body names as an `a` tag too — and since OPT-19 every app
URL its body holds that names an address by §7.7 (§13.1) — the body is what the person
wrote, the tag is the index that lets one `#a` filter answer *who named this
file* without reading every conversation — and Ship read a root's `a` as a
comment, which put a Peek comment written on a file inside a Ship issue's own
discussion. The rule, which is what both apps already publish:

| on the thread's root | strength |
| --- | --- |
| a `kind:1111`'s `A` | **comment** — NIP-22's root object is the one thing a comment is about |
| a `kind:1111`'s `a` that is not its `A` | **mention** — the index of an address the body names; NIP-22 makes a root's own `a` equal its `A`, so any other one is a reference |
| a `kind:9`'s `a` that its body also names | **mention** — the same index on a message that has no `A` |
| a `nostr:naddr…` in the body with no tag | **mention** — written before the index existed; a reader that wants it reads the body |
| a `q` (§13.1) | nothing — it says which *message* this one points at, and a message is not an object a thread attaches to |
| a `part` (§13.6.1) | nothing — it says which block to show; the `a` beside it is the mention |
| an `embed` (§13.6.2) | nothing — it says how to draw a reference the body names |
| any tag on a reply | nothing — a reply's lowercase tags name its parent, or repeat the root's; only the root decides how the thread attaches |

A `kind:1111` with no `A` at all is malformed. A reader that meets one reads
its `a` as the `A` rather than dropping the thread; none exists on production.
*Clarified 2026-09-29 (CON-5):* **every** `a` it carries is read as an `A`, so
the thread is a comment on each address it names. Ship's `anchorIndex` and
interop's `isCommentOn` already say so; Peek's `isCommentOn` reads "no `A`" as
a comment on whatever address it was asked about, which is the same answer
for any event that arrived by `#a`. None has ever existed on production — 0 of
2,297 `kind:1111`, deleted ones included (2026-09-29).

**Only the root decides, and a reply is never a root** (added 2026-09-29,
CON-5). A reader listing an object's comments MUST NOT list an event that
carries a reply `e` — a `kind:9` with any `e`, a `kind:1111` with a lowercase
`e` that differs from its `E` — as a comment of its own, whatever `a` it
carries, except that a `kind:1111` with an `a` equal to its `A` is a top-level
comment (*Replies* below; *amended 2026-11-06*). (A top-level comment on an
*event* root carries `E` and `e` naming the same event, and is a comment. On an
address root it carries no `e`, or, in NIP-22's own shape, `a` equal to its `A`
and `e` with the file's version id.) The last row of the
table above says a reply's tags decide nothing, and a per-event test for `a`
contradicts it the day a reply carries one: interop's `isCommentOn` is applied
per event, so a `kind:9` reply carrying `a` would be listed as a second
top-level comment beside the thread it answers. None does today (0 on
production, 2026-09-29), because Ship's builder adds `a` to a reply only when a
caller passes both `replyTo` and `about`, and none does.

A writer MUST NOT put an address in a `kind:1111`'s `a` that the body does not
name, unless it is the `A`. That is the only way the second row stays
readable without decoding the body, and it is what `referenceTagsFor` in
`@estiva-app/conversation` writes. Peek appends it to every comment. *Corrected
2026-10-02 (CON-25):* Ship appended none until CON-25, so a Ship comment from
before it that names a file by `naddr` carries no `a` — the fourth row, read
from the body.

**A file lists a message as a mention while the message's latest words link
it** (amended 2026-10-27, PEEKM-7; record
[an-edit-says-what-the-message-links-now](../decisions/an-edit-says-what-the-message-links-now.md)).
An edit (§6.8) carries the `a` and `q` its new words earn, so a reader finds
the candidates by `#a` on `kind:1111`, `kind:9` **and `kind:40003`**, reads an
edit as standing for the message it edits (`editTargetOf`), and lists a message
only while its folded body names the file, by a `nostr:` reference or an app
link that resolves to it (§7.7). A link added by an edit lists the message; one
an edit removed unlists it. A message the reader cannot read lists nothing,
whatever its edits point at. A reader that does not read edits lists what was
first sent, as before. `readMentionedIn` in `@estiva-app/interop` is this rule.
*Until 2026-10-27* an edit carried no index and a mention, once sent, attached
permanently.

The first version of a message still cannot be withdrawn, so **an accidental
mention attaches until somebody edits it out**. That is acceptable for the
secondary section and would not be for the primary one — a second reason the
two must not merge.

An app MAY offer a mention as a *suggestion* to associate two files. It MUST NOT
create the association automatically: mentions arrive retroactively and by
accident, and a shared record must not reorganise itself because somebody typed
a reference. See [RFC 0.5](RFC-0.5-ASSOCIATION.md).

`kind:9` messages MUST carry `ts` for the same reason change events do — two
messages in one second read back in the wrong order, which in a conversation is
not a subtle bug.

#### Replies — decided 2026-09-29 (CON-5)

**A reply to a comment is a `kind:1111`, one level deep.** It carries:

| tag | value |
| --- | --- |
| `A`, `K`, `P` | the object the thread is about: the top-level comment's `A`; `K` and `P` from that address |
| `O`, `K` | the top-level comment's `O` and its type's `K`, when it carries them (§6.4, "A comment in both forms") |
| `e` | the id of the thread's **top-level comment**, never of another reply |
| `k` | that comment's kind, `1111` |
| `p` | that comment's author |
| `h` | the same team as the comment |
| `a` | only an address the body names (the rule above), never the object's own |
| `ts` | as §6.2 |

A reply's lowercase `a` is left out because NIP-22 would read it as the
parent, so a copy of the object's address there would claim the reply is a
top-level comment. It follows that a reply is absent from an object's `#a`
read, and is found by `#e` on the comments that read returned.

**Which comment is a reply, and the relay keeps it in its comment's team**
(*added 2026-11-06*). A `kind:1111`'s root is its first `E`. Its parent is its
first lowercase `e` that is non-empty, not marked `mention` in its fourth
position, and differs from that root compared as a string. A comment with such
an `e` is a reply to that parent; one without is top-level (a top-level
comment on an event carries `E` and `e` naming the same event). A comment with
an `a` equal to its first `A` names its file as its parent and is top-level
whatever its `e` says: NIP-22's own example adds `e` with the file's version id
(*decided 2026-11-06*, Miky). A reply never carries the object's `a` (the
table above), so this tells the two apart on every comment on production
(2026-11-06: 0 of 713 replies carry it). Every reader
and the relay use this one test (`parentOf` in `@estiva-app/conversation`).
The relay accepts a reply only when its parent is a `kind:1111` the relay holds
and has not deleted, that its writer can read, and whose first non-empty `h`
equals the reply's, compared as written (two with none are the same). A reply
whose parent is missing, deleted, unreadable to its writer, of another kind,
in another team, or not 64 hex is refused with one text,
`invalid: reply parent not found in this team`, so a refusal never says
whether, or where, a comment exists. A top-level comment is not checked.
A thread whose comment is gone therefore still has one team, the one each of
its replies was filed in (§6.5). Replies already on the relay were not
re-checked: on 2026-11-06 all 713 passed this test at the time they were
written.

A file the reply's *body* names (a `[` pick or a pasted `naddr`) still earns
`["a", addr]`, not `q`: `q` points at a message, and the strengths table reads
a reply's `a` that is not its object's address as a mention (*decided
2026-10-03, PEE-21*). Upstream NIP-22 leaves this ambiguous, because it reads
any lowercase `a` on a `kind:1111` as the parent item. A reader that knows
NIP-22 and not this section may take the named file for the reply's parent.
An Estiva reader cannot, because a reply's parent is always its `e`.

**One level, because NIP-22 cannot name the thread otherwise.** When the thread
root is an *address*, NIP-22 carries no id for the top-level comment: the
uppercase tags name the object, and the lowercase `e` names only the immediate
parent. A reply to a reply would leave a reader to walk parents to find its
thread, one read per level. A reader that meets one anyway SHOULD walk its
parents to the top-level comment rather than drop it. None exists on
production: 0 of 342 `kind:1111` replies name a reply (2026-09-29).

**A reply to a message in a channel stays a `kind:9`,** threaded by Buzz's
`thread_tags` (`['e', <root>, '', 'reply']`, and a `root`/`reply` pair for a
nested reply). Chat is talking *in* a room (§6.7), and a `kind:1111` scopes to
an object that a channel message does not have. A reader files a nested one
under its `root`-marked `e`, which names the thread, rather than dropping it
because its parent is not a root (1 on production, 2026-09-29).
An `e` that is not 64 hex names no parent: the relay skips it and stores the
message as a top-level one, and a reader MUST draw it so (*added 2026-12-23*).
A reader that meets one on a `kind:1111`, which the relay refuses, does the
same.

**Why `1111`.** Production held two reply shapes under `kind:1111` comments on
2026-09-29: **335** live `kind:1111` replies (Peek), and **19** `kind:9` replies
(Ship's reply button, `buildConversationMessage`, on 12 roots, the newest on
2026-09-21). A `kind:9` reply names its parent and nothing else, so a client
that knows NIP-22 and not Ship does not see it, and every future app would
learn Ship's shape as a second writer rule. Ship's own reason for it was
app-internal ("the caller does not pass the anchor"): the comment being answered
already carries its `A`, so a reply can copy it.

**Reading.** CON-20 (2026-09-30) republished every comment-shaped `kind:9` on
production as a `kind:1111` — 107 legacy comment roots, 24 replies (14 more were
already copied by SHR-8 and only deleted) and the 14 events that pointed at them
— and the 24 left in deleted channels were deleted, so no `kind:9` on
production is a comment, and the strengths table's "`kind:9`'s `a` its body
does not name" row is gone. Miky's call, 2026-09-29: the protocol does not keep
an experiment's shape for compatibility when it can be migrated. The last writer,
Ship's reply button, writes a flat `kind:1111` since SHI-28 (2026-09-30), so a
reader does not read a `kind:9` as a comment or a comment's reply, and Ship's
manifest declares no `emits.alsoRead` (§7.3).

#### Resolving a thread — added 2026-11-04 (ONE-2)

*Decided 2026-10-28 (Miky): anyone who may comment resolves or reopens, and
the newest counts* (why:
https://github.com/estiva-app/estiva-docs/blob/main/decisions/anyone-who-may-comment-resolves-or-reopens-a-thread-and-the-newest-counts.md).

A thread is resolved, or reopened, by a `kind:9101` *about* its top-level
message, never by a change to it. A reopen is another `9101`, not a deletion of
the resolve before it, so who resolved, who reopened and why stay readable.

| tag | value |
| --- | --- |
| `h` | **the team of the message it is about**: the comment's `h`, or the channel's for a `kind:9` |
| `e` | the first unmarked `e`: the thread's **top-level** message, a `kind:1111` comment or a channel `kind:9` |
| `t` | `resolution` |
| `action` | `resolved` or `reopened` |
| `e` … `support` | optional, `["e", <reply id>, "", "support"]`: the reply in that thread that carried it |
| `ts` | as §6.2 |

The note, when there is one, is the `content`.

A `9101` whose `t` is `suggestion` turns a suggestion down and is read by
§6.16 alone; nothing here applies to it, and a reader of threads ignores it.

- **Who.** Anyone who may write in the message's team may resolve or reopen
  its thread. A reader does not weigh one person's `9101` above another's.
- **Which counts.** The newest, in §6.3's order: `ts` when trusted, then
  `created_at`, then the higher `id`. A resolve and a reopen in the same
  second are told apart by `ts`; without one, by `id`.
- **What a reader ignores.** A `9101` whose `h` is not its target's team,
  whatever else it says; one whose target is a reply, which is not walked to
  its root (only a top-level message has a state); and one whose `action` is
  neither value. A `support` that names an event outside the thread is dropped
  and the resolve stands.
- **Where the relay stands.** A relay SHOULD refuse a `9101` filed outside its
  target's team; a reader ignores one either way.
- **What a thread offers.** An open thread offers Resolve and a resolved one
  Reopen, while the reader may write in its team. A thread whose top-level
  message was deleted, or whose file is archived, offers neither (§6.5).

The fold is shared and normative, unlike a file's projection (§10):
`@estiva-app/conversation`'s `resolutionOf` is one implementation and C51 its
check.

### 6.5 Deletion and archiving

These have genuinely different reach and MUST NOT be offered as two styles of
the same control.

**Archive** is a change event on an `archived` field. Reversible, attributable,
and available to anyone in the file's team; a team's own archive, only to
its owners and admins (§3.3).

*Added 2026-09-30 (FOL-46), as shipped in interop 0.37–0.38, Ship and Peek:*

- **One concept for every kind.** A project, an issue, a topic, a bare file and
  a team are all archived the same way: `archived` set to `true` on the
  file's address, and an empty value to restore it. A team is archived on its
  channel's address, with `h` the team itself (§3.3, and §6.2's `h` rule).
- **An archived file hides its subtree, computed when reading.** A project's
  issues, a file's sub-files and a team's contents leave every list with it,
  and nothing is written to them, so unarchiving the parent restores exactly
  what was there. A file another, unarchived team also lists stays visible
  there. Before archiving, an app SHOULD say what would be hidden, counted.
- **The resolution is the change's `content`**, optional, and a reader shows it
  first when the archived file is opened. A link still opens an archived file;
  it is out of lists, not gone.
- **An archived file's own fields are not offered for change** (*added
  2026-10-19*, LTX). While a file is archived, its own or inherited from a
  parent, a writer SHOULD NOT offer to change its title, summary or text, in
  its own app or in a document app (§7.8).
- **An archived file takes nothing new, and nothing on it changes** (*added
  2026-10-23*, PEEKM-2; replaces "Comments stay open."). While a file is
  archived, itself or up its parent chain, a writer SHOULD NOT offer a new
  `kind:1111` rooted at it (replies included), a `kind:7` on it or on its
  comments, a `kind:40003` or `kind:5` on its comments, a `kind:5` taking back
  a reaction on it or on its comments, a `kind:9101` on its comments, a new
  child under it, or a change to its list of files or their arrangement
  (`lists:<d>`, `order:<d>`, `look:<d>`, §6.14). Its own Archive and Unarchive, Delete, and a move out of an archived
  parent stay offered, except a topic's move into or out of an archived team, which
  the relay refuses (below). A reader MUST show such events whatever their
  `created_at`: an older app, an outside client or an agent can still write
  one. Reading reactions still follows §6.6.
- **Archived with a file above it, at any depth.** A file is archived with the
  closest archived file up its parent chain; that is the file a reader names
  ("Unarchive the page to comment."), and once it is unarchived the next one
  up, if any, is named. Each level's parent is read by **that** file's own
  kind, never by the child's: for a kind whose manifest lists it as a child
  (§7.2), the change to its `movedBy` field, else its `via` tag (an issue's
  `project`); for a `kind:30840` topic or a `kind:30842` bare file, the change
  to `parent`, else its `a` tag (§6.7 Nesting). Each level's `archived` change
  is folded against that level's own root, with §6.2's `h` rule. A deleted
  level is not archived and does not end the walk: its `parent` is read as any
  other level's. The walk stops at a file already seen (a cycle). A level whose root or manifest the
  reader cannot read ends the walk: neither that level's archive nor anything
  above it counts, since its archive cannot be checked against its root.
- **No relay lock, but for a team's list.** Archive is a view folded at read
  time, not an access boundary: a lock would protect nothing, and a reader
  folds any change whenever it was made. The one exception is a team's list
  (*added 2026-11-03*; record
  [an-archived-teams-list-is-kept-by-the-server-and-a-topic-made-outside-a-team-is-the-company-teams](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-archived-teams-list-is-kept-by-the-server-and-a-topic-made-outside-a-team-is-the-company-teams.md)):
  **an archived team keeps its topics** until it is unarchived, so the relay
  refuses, with a reason that says the team is archived (`archived`, §3.3),
  any `add`, `set` or `remove` on an archived team that names a topic not
  deleted, even one it would leave as it is, and a `move` of a topic into or
  out of it. So a `set` naming a topic is refused there, while a project, an
  issue or another file is still listed and unlisted by `add` and `remove`,
  and still moves. The relay reads the team's `archived` from its owners' and
  admins' changes (§3.3's archive row) when the command arrives; an empty
  `archived` lifts the refusal. It checks an `add`, `set` or `remove` again
  where it is applied: a change found there, such as the team archived in
  between, leaves the list unchanged though the `OK` already said true, and
  the sender sees it on reading the list. A `move` is checked again as it is
  stored, in one step, and refused with its code. **A team is archived only
  by this field** (*added 2026-11-03*; record
  [a-team-is-archived-only-by-its-field](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-team-is-archived-only-by-its-field.md)):
  the relay refuses NIP-29's `kind:9002` `archived` set to `true` on a team,
  as on the Company team (§3.4), with `invalid: archive-by-field:` (§3.3). A
  `kind:9002` clearing the flag lands on a group that carries it, so a team
  flagged before this rule can be cleared; until it is, every other write
  into the team but a leave is refused `archived` (§3.3), as in a
  conversation space or a DM, which
  hold no `kind:30890` (§3.2) and keep NIP-29's flag.
- **Not covered yet.** Whether a file counts as archived because every team
  listing it is archived, and whether a `kind:9` may be sent in an archived
  team, are not settled yet; until then each app keeps what it does
  today.

**Delete is a field** (*rewritten 2026-10-30*; records
[a-file-is-its-fields-each-kept-in-order-by-the-relay](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-file-is-its-fields-each-kept-in-order-by-the-relay.md)
and
[every-file-is-an-artifact-the-relay-keeps-in-order](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-file-is-an-artifact-the-relay-keeps-in-order.md),
D3, which stands):

- **Delete** is a change setting `deleted` to `true`, and **restore** one
  setting it to the empty value, each naming its `prev` like any field, by
  anyone who may write in the file's team — not only its author. The signer
  of the delete is who deleted it, shown with it. A deleted file is left out of the list read
  (§6.13) and keeps its id, its first record and every change, so a restore
  brings it back whole and nothing is written again. It stays readable by its
  id, so an app can offer Restore. A deleted issue keeps its `ref` and a
  deleted project its `key` (§6.1).
- **Finding a team's deleted files** (*added 2026-11-18*), for an Archived
  view's Deleted filter, or to number issues and choose keys (§6.1): read the
  team's files with `"fields": "times"` (§6.13), which answers deleted files
  too, each with its current changes' ids and the fields they set. A row whose
  `changes` set `deleted` may be a deleted file: read that change, and the
  ones the app needs (its `ref`, its `key`), with the first record, by `ids`,
  and decide on those signed events, never on the row. The times read honours
  `limit` and `until` over first records, so a team with more files than one
  page is read page by page, with `until` the oldest row's `created_at`, until
  a page comes back short; then one read by `ids` for the few rows that name
  `deleted`. No list mode returns
  deleted files: the times read is the one way to find them.
- **A marked file** (§6.1, "Only the workspace's admins write here") is
  archived, deleted and restored only by the workspace's owners and admins,
  like every other change to it (*added 2026-11-16*).
- **A delete touches only the file** (*decided 2026-11-19*, record
  [every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file.md)).
  It is one `deleted` change and nothing else: no file under it gets a
  `parent` change, and no team's list gets a `kind:1852` `remove` (§3.3). A
  topic stays on every team's list that names it, and a file on every topic's
  list (§6.14); a reader skips an entry whose file is deleted. While a file is
  deleted, the files under it are drawn as under a parent the reader cannot
  read (§6.7), and a restore puts everything back where it was. An app never
  tells a person that deleting a file erases what was written in it.
- **A `kind:5` naming a file's first record or one of its changes is refused**
  (`delete-by-field`, §3.3), on every file kind and from anyone, its author
  included. A file is deleted only by its field. A file removed by a `kind:5`
  before its type was kept in order stays removed (§6.13).
- **Only an admin removes a change for good**, for a pasted password: a
  `kind:9005` from the team's owners or admins, or an owner or admin of the
  workspace on the relay's roster; the relay refuses one from anybody else, the
  change's own author included. The text is saved whole, so a password is in
  each `description` change after it until it is taken out: the admin first
  saves the text without it, then removes every earlier change that carries
  it. The current change of a field is never removed (the relay refuses that
  `9005`), so each field's line stays whole: a change that set several fields
  and is still current for one of them is removed only after that field is
  set again. **A file's first record is never removed**, by anyone, owners and
  admins of the team or the workspace included (the relay refuses that
  `9005`), so every deleted file can be brought back. A password typed into
  a file's title when it was created can be renamed away, but stays in the
  first record until removing a whole file for good, a later feature, exists.
  No Estiva app offers the action yet, and Estiva ID grants no
  app or agent `9005` (KINDS.md §5).

**Delete of what is not a file** — a message, a comment, a reaction — is a
NIP-09 `kind:5`, and three properties are normative (a file is deleted by its
field, above):

- It is a **request**. Relays MAY decline; copies held elsewhere are untouched.
- It is **author-scoped, and the author is not only the signing pubkey** — see
  the correction below.
- It removes the **record**, not the work. Children are separate events with
  their own authors; they remain in the team.
- **A deleted comment's replies stay, under "This comment was deleted."**
  *Added 2026-10-19 (COMM-5; Miky, 2026-10-16).* Every app draws them where
  the comment was, under that note, as Peek does. A reader says a comment was
  deleted only when the relay returns a `kind:5` naming it by its author:
  replies whose comment the read did not return may only be outside that read.
  The thread then takes no new replies and offers neither Resolve nor Reopen;
  each reply's author can still edit or delete their own. It shows the state
  its last resolve or reopen gave it (§6.4, "Resolving a thread"), and a reader
  folds every `9101` on it, whatever its time. On a document, the thread keeps
  its place from its replies (§13.6). A reader therefore holds a thread's
  top-level message in one of three states: **present**; **deleted**, its
  author's `kind:5` returned; or **not returned**, when only its replies were
  read and no deletion by its author is known. A not-returned comment is never
  said to be deleted: its place reads "This comment can't be shown.", its
  replies stay under it, and like a deleted comment's thread it takes no new
  replies and offers neither Resolve nor Reopen (*added 2026-11-06*, ONE-9;
  Miky, 2026-11-06). A comment the read did not return is in its
  replies' team when every returned reply names the same `h`, and in none
  otherwise (the relay files a reply only in its comment's team, §6.4,
  *Replies*). Its replies speak for it: its author is the signer of a
  returned `kind:5` that every one of their lowercase `p` tags names. A thread
  of channel `kind:9` replies names no author, and is never read as deleted. A
  thread with no team takes no `9101` and is never read as deleted.

*Removed 2026-11-20:* "It does not remove the changes" (a `kind:5` on a file's
address) and "The files nested under a deleted file may move up one level"
(LED-4). A file is no longer deleted by a `kind:5`, and a delete moves nothing
(record
[every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file.md)).

#### Corrected 2026-09-06: who a relay accepts a deletion from

*Since 2026-11-20 this holds for what is not a file — a message, a comment, a
reaction. A file is deleted by its `deleted` field, by anyone who may write in
its team, and a `kind:5` naming one is refused (above).*

This section said a relay *"honours a deletion only from the pubkey that signed
the original"*, and derived from it that **an app MUST hide the control from
non-authors rather than offer one that silently fails.** The premise is wrong,
so the rule does not follow. Both are withdrawn.

What the reference relay enforces
(`buzz-relay/src/handlers/side_effects.rs`, `validate_standard_deletion_event`)
is author **or** the author's NIP-OA owner:

```rust
if target_pubkey_bytes != actor_bytes
    && !state.db.is_agent_owner(tenant.community(), &target_pubkey_bytes, &actor_bytes).await?
{
    return Err(anyhow::anyhow!("must be event author"));
}
```

The same test applies on both branches — an `a`-tag deletion of an addressable
record, and an `e`-tag deletion of a regular event — so it covers objects and
comments alike. And the actor is the **effective** author rather than the
signing pubkey: `effective_message_author` resolves a relay-signed event to its
`actor` or `p` tag, so even the narrow reading of "the pubkey that signed the
original" was not the comparison being made.

**When this was written, no client could evaluate this predicate**: ownership
lived only on the relay. Since 2026-11-30 the owner is public, on the agent's
profile (*The owner on the agent's profile*, below), and since 2026-12-14 the
relay reads the same answer (§2.1), so a client can tell whose agent wrote
something. The rule below still holds, because the relay may refuse for other
reasons and remains the one that adjudicates:

- An app **MUST NOT** hide a delete control behind an author comparison it
  computes itself. The comparison is narrower than the relay's and cannot be
  made correct client-side, so it withholds the control from people entitled to
  use it.
- An app **SHOULD** offer deletion and let the relay adjudicate, surfacing a
  refusal in the words the relay gave. This is what archiving already does.
- An app **MUST** still keep archive and delete as visibly different
  affordances. That half of this section is unaffected.

**Why this is not a technicality.** Agent-authored content is the common case,
not an edge: measured on production 2026-09-06, **425 of 583 messages** were
written by one agent identity. Under the withdrawn rule the person who owns that
agent — the only party besides the agent itself the relay would accept — was the
one guaranteed never to see the control. Ship found this as SHI-14 and removed
its own author gate for exactly this reason; the specification had been saying
the opposite ever since.

**What stays true:** deletion is still a request, still refusable, and still
narrow. It is not an ACL. Nobody may delete another person's work; the widening
is one identity cleaning up after an agent it is answerable for.

#### Amended 2026-09-21: hiding by author label is a documented trade-off, not forbidden

The MUST NOT above forbade gating the control on a client-side author
comparison at all. Peek does it anyway: PEE-32
(estiva-app/peek#281, merged b628bd1, on production 2026-09-21) hides Edit and
Delete on any message whose author label is not the viewer's, in both
`ConversationMoreMenu` and `ReplyMoreMenu` — by Miky's decision, not an
oversight.

The reasoning holds even though the rule doesn't: a plain non-author's request
is refused by the relay every time, so offering the control there only ever
shows a button that cannot work. The comparison this section warned about —
narrower than the relay's and unable to include NIP-OA ownership — is still
true, and it lands on exactly one party: an agent's owner, who has the right
(the relay accepts the deletion from them) but does not get the control in
Peek's UI. That is a real cost, not a hidden one, and it is accepted rather
than fixed here.

So both are now acceptable, and an app picks one:

- **Offer and let the relay adjudicate** (Ship's CON-3 delete and CON-4 edit,
  unchanged). Never wrong, including for an agent's owner, at the cost of a
  control that a plain non-author will always see fail.
- **Hide by author label** (Peek, since PEE-32). Never shows a control that
  cannot succeed for the common case, at the cost of withholding it from an
  agent's owner, who must act some other way.

This does not make Ship's behavior wrong, and Ship following Peek is a
separate decision for a Ship ticket, not implied by this correction. The two
apps are expected to converge on one answer once they share a base library for
this standard, rather than being reconciled by fiat now.

#### Decided 2026-09-29: own messages and agents' messages (CON-5)

*Replaced 2026-10-06 by "own messages only", below.*

The two choices above converge on one rule, for edit and delete alike. For
these two controls it replaces both the 2026-09-06 MUST NOT and the choice of
2026-09-21:

- An app **SHOULD** offer Edit and Delete on a message **the viewer wrote**.
- An app **SHOULD** offer them on a message whose author's profile
  (`kind:0`) declares **`bot: true`** (NIP-24). The viewer may be the owner that
  profile names (*The owner on the agent's profile*, below), whom the relay
  accepts.
- An app **SHOULD NOT** offer them on a message by **another human**. The relay
  refuses that request every time.
- Whichever it offers, the relay adjudicates. An app MUST surface a refusal in
  the relay's own words, as above.

Measured on production, 2026-09-29. **1,181 of 2,345** live messages (`kind:9`
and `1111`) were written by the workspace's two agents, and both agent
profiles carry `bot: true`. Hiding by author label withheld the control from the
owners of every one of them. The owner path is used (one owner edit of their
agent's message is on the relay), and the dead control is rare (the relay's
log since 2026-09-23 holds 2 refused non-author deletions). The rule keeps the
first and removes almost all of the second. What remains is a non-owner
trying somebody else's agent's message and being refused.

`bot` is self-declared, and that is acceptable here because it decides only
what is **shown**. A false `bot: true` shows a control the relay refuses. A
missing one withholds it from an owner, which is the cost this rule removes.
An app that cannot read the author's profile offers the control, which is never
wrong. Peek adds the `bot` case to PEE-32's gate and Ship hides the control on
other humans' messages, both in CON-5's extraction.

#### Decided 2026-10-06: own messages only (SHI-29)

This replaces the 2026-09-29 rule above, for edit and delete alike:

- An app **SHOULD** offer Edit and Delete on a message **the viewer wrote**.
- An app **SHOULD NOT** offer them on any other message, **an agent's
  included**. An app that does not know who the viewer is offers neither.
- Whichever it offers, the relay adjudicates, and an app MUST surface a refusal
  in the relay's own words, as above.

The 2026-09-29 rule kept the owner's path and assumed the dead control was
rare. In use it was not. Katerina met Edit and Delete on every message by
"Claude (steered by Miky)" in both apps, and the relay refused her each time.
The owner path it kept had been used once. An agent can still edit and delete
its own messages, and its owner keeps the right on the relay. Only the
control in the apps goes. Offering the control to the agent's owner alone needs
ownership a client can verify, such as a NIP-OA `auth` tag on the agent's
`kind:0`. That is a protocol change and is tracked on its own ticket.

#### The owner on the agent's profile (*added 2026-11-30*, PEE-79)

An agent a person owns carries its owner's NIP-OA tag on its `kind:0`, next to
NIP-24's `"bot": true`: `["auth", <owner>, "", <sig>]`, where `<sig>` is the
owner's BIP-340 signature over `sha256("nostr:agent-auth:" || <agent pubkey> ||
":")`. The identity service signs it with the owner's custodied key and
republishes the profile; an agent that belongs to the workspace, such as the
relay operator, carries none.

A client reads it only on a profile marked `bot`, and only with empty
conditions. It checks the signature against `<owner>` over a statement naming
the profile's own pubkey, so the tag cannot be moved to another agent and an
agent cannot vouch for itself. A valid tag names the owner; an absent,
conditioned or invalid one names nobody. With more than one valid tag, the
first names the owner.

A client does three things with it. First, **what an agent you own does
counts for you, and the agent is never a member**: you are a member of each
file it creates and in each topic or space it opens, from their creation, of a
file it writes in, is named in, is placed on or was added to, read from this
tag when the file is read; and a name of it in a message is a name of you
(§11.8; *added 2026-12-01*, THEJ-2, record
`an-agents-owner-is-a-member-of-the-files-their-agent-writes`; *widened
2026-12-11*, NOA-4, record `an-agents-acts-count-for-its-person-on-every-file`).
Second, **a message by an agent you own
counts as your own** for what you are told about, **unless it mentions you**.
Such a message is never unread for you and makes no Screener row (§11.8); one
that mentions you lights as any mention does. Your direct messages with your
own agent are a conversation with it, and its messages there light as any DM
does. For everyone else it is a message from someone else. Edit and Delete in the apps stay on the viewer's own messages
(above). On the relay, the owner path for deletion is unchanged; Buzz's
identity archive (`9035`/`9036`) already accepts the owner this tag names, so
publishing it lets an owner archive their own agent wherever a kind ceiling
grants those kinds (none does today).
**The relay reads the same answer, for every rule** (*added 2026-12-14*, NOA-9).
Whose agent a key is, for the relay, is the owner its newest stored profile
names, read exactly as above: newest by `created_at`, the lower id on a tie;
marked `bot`; the first unconditioned `auth` tag that verifies. A relay
recomputes it from storage whenever a profile is stored or deleted, so a
re-sent older profile changes nothing, and a deleted profile leaves the key
nobody's agent unless another is still stored (a newer profile replaces the
older one, NIP-01). Everything the relay decides about a person's agent goes
by it: where it stands in a team (§3.3), its admission through its owner and
the owner header's check (§2.1), the archive count, who may delete its
messages (above), Send Later at release, and who is told. Nothing else
records an owner: not the sign-in header, an agent token, an invite claim or
a scheduled send.

Records: `an-agents-profile-says-whose-it-is`, `the-relay-reads-whose-agent-a-key-is-from-its-current-profile` for the relay, and `your-own-agent-still-reaches-you-when-it-names-you-or-in-your-dm` for a mention and a DM.

### 6.6 Reactions

**Added 2026-08-28**, recording behaviour that has been in production since before
this document existed and was never written down.

A reaction is a **`kind:7`** (NIP-25) pointing at the event being reacted to.

**A `kind:7` carries no `h` tag, and that is the whole difficulty.** Reactions
cannot be found the way messages are — a channel query does not return them. An
app MUST fetch reactions **addressed by target**: collect the event ids it is
displaying, then query for reactions pointing at those ids. The one exception
is finding the reactions to a person's messages, below.

The consequence is a horizon rather than a complete answer. A client fetching
reactions for N targets has to choose N, and the choice is invisible to the
person reading: reactions on older messages simply do not appear, and nothing
reports that they were not asked for. N is fixed at **100** — see below.

Three rules follow:

- An app MUST NOT assume a channel or cursor query returns reactions.
- An app that displays reaction counts MUST decide its own horizon deliberately,
  and MUST report when it truncates. An undocumented cap is indistinguishable
  from "nobody reacted", which is the whole difficulty — a person cannot tell a
  quiet message from an unasked question.
- An app that reads reactions across **more than one id space** — messages and
  thread replies are distinct spaces in at least one implementation — MUST share
  one budget between them rather than concatenating two capped lists and
  truncating the result. See the amendment below for why this is stated.

#### Reading a reaction — decided 2026-09-29 (CON-5)

Two apps must agree on a **count**, so what counts is specified. How the
counts are ordered is not specified.

- **Target.** The **last** `e` whose value is 64 hex, as NIP-25 says. The relay
  derives a reaction's channel and its dedupe row from that same tag
  (`handlers/ingest.rs`), so a reader that picks another `e` counts a reaction
  against a message the relay did not file it under.
- **Emoji.** The content as stored, **not trimmed**. An empty content is `+`,
  which is NIP-25's "like" and what the relay records for it. The relay refuses
  more than 64 characters.
- **Count.** One per `(target, pubkey, emoji)`. The relay already refuses an
  active duplicate (`buzz-db` `reaction.rs`, `ON CONFLICT (…, event_id,
  pubkey, emoji)`). A reader still deduplicates, because another relay, or
  a copy, need not.
- **Retraction** is a `kind:5` on the reaction (§6.5). The relay stops
  returning a deleted reaction, so a reader re-reads and does not reconcile.
- **Events, not only targets.** A reader that caps the number of reaction
  *events* it takes back MUST report that cut, as it reports the target cut.
- **Order** is presentation. An app MAY sort by count, by first reaction, or
  otherwise, and two apps that differ here do not disagree about anything.

Where the apps stood, 2026-09-29:
- **Target.** Ship and interop took the first `e`.
- **Emoji.** Ship trimmed, and skipped an empty reaction.
- **Count.** Peek and interop counted every event.
- **Event cap.** Ship asked for at most 500 events per read (`REACTION_EVENT_LIMIT`), interop for 1,000 per 100 targets, and neither reported a cut.

None of these differences shows on production today. Of 57 live reactions, 0
have more than one `e`, 0 are empty or untrimmed, 0 are duplicates, and 2 targets carry
more than one emoji, where order is visible.

### The horizon is 100

*Decided 2026-09-07, closing RFC 0.4 open question 10 (CON-1).* This section
previously said the horizon was unsettled and recorded "the reference client's N
is 100" as an observation rather than a rule.

**N is 100, and an implementation SHOULD adopt it rather than choose its own.**

The reasoning is the interoperability one rather than a performance one. A
horizon is not a private tuning constant: two apps showing the same conversation
with different N **disagree about the count, legitimately and unfixably**, and
a reader has no way to tell that from a bug. The value matters much less than
its being the same everywhere, which is why this is a number in the
specification and not a recommendation to measure locally.

100 was chosen from what production actually holds rather than from a round
number (measured 2026-09-06/07 across the reference workspace):

| surface | messages |
| --- | --- |
| busiest container | 77 |
| median container | 9 |
| busiest issue | 13 |
| containers at or over 100 | 0 |

So it covers every surface this workspace has, with room — which is the point of
picking it *now*. The truncation report is what makes the boundary visible on
the day something crosses it, and an app whose surfaces routinely exceed 100
should raise the question here rather than quietly raise its own constant.

**Where the two reference apps stand today**, stated because a rule nobody
follows is a wish:

| | horizon of 100 | reports truncation | shared budget |
| --- | --- | --- | --- |
| Ship | yes | yes — names the cap and how many were skipped | n/a, one id space |
| Peek | yes | yes — one caption under the container, since PEE-21 | yes, since the amendment below |

Peek's cell was "no — truncates silently" until 2026-09-12 (peek#196), and that
gap is why the second rule is a MUST rather than a SHOULD: Peek is the app where
the cap can actually bite, because a container is where messages accumulate.
Peek counts the omission where it truncates — in the sync, from the true totals
rather than the capped lists — and records it on the container, so every reader
sees the same number whichever of its two sync paths ran last.

**The shared-budget rule was found the hard way.** One implementation read
reactions for messages and for thread replies, capped each list at N, then
capped their concatenation at N again — which spends the whole budget on
messages first. At 100 messages in a container, *every* reply target was
dropped and every reaction on every reply silently disappeared for every
reader. Concatenating two capped lists is not a horizon; it is one id space
starving another.

#### Which 100 — decided 2026-09-29 (CON-5)

**The newest 100 targets, by the target's `created_at`, ties broken on the
higher event id**, in one budget across every id space shown (roots and
replies alike). The rest are the reported omission. `created_at` rather than
§6.3's `ts`, because every target has one and not every target carries `ts`.
The id tie-break is what keeps the cut stable between two reads of the same
page.

Ship keeps the last 100 of its caller's order (`reactionTargets`), and its one
caller sorts oldest first by time. Interop keeps the newest 100 by `at`, with
ties on the higher id (`commentDecorationsOf`). They agree except on ties at the
cut, where Ship's answer depended on thread order.

**Measured again 2026-09-29: the horizon now bites.** The table above said no
container reached 100. Now five channels hold more than 100 live messages. The
busiest holds 399 (`kind:9` and `1111` together), the busiest chat 199
`kind:9`, and the busiest single file conversation 93. N stays 100. This is the
day the truncation report was written for, and whether the busiest
chat should be read further is a question for this section, not for one app's
constant.

**Reactions attach to messages.** Whether they attach to anything else — a block
inside a rich text field, an object — is a product question RFC 0.4 §7.2 answers
in the negative for blocks, and it is not settled for objects.

#### Finding the reactions to a person — decided 2026-11-10 (ACT-6)

Record:
[a-reaction-names-whose-message-it-reacts-to](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-reaction-names-whose-message-it-reacts-to.md).

**A reaction names whose message it reacts to.** A `kind:7` carries
`["p", <its target's effective author>]` after its `e`, as its **last** `p`
(NIP-25).

**The effective author** is the one the relay itself uses (§6.5,
`effective_message_author`). An event signed by the relay's own key is its
first `actor` tag's key when that is 64 hex, else its first `p` with a 64-hex
key, else the relay's; any other event is its signer's. The name is written in
lowercase hex. An agent's message names the agent, not its
NIP-OA owner, and an edit (`40003`) never changes it: the reaction targets the
original and names its author, even when the agent's owner made the edit. Writer
and reader work it out the same way (`@estiva-app/protocol` `effectiveAuthor`).

**The relay's key** is the signer of a team record (`kind:39000`) read from
that relay, `{kinds:[39000], limit:1}`: Buzz refuses a `39000` sent by anyone
else ("unknown event kind"), so every one it stores is its own, and NIP-11 does
not carry the key on production. The `<relay pubkey>` check of §3.2 still
applies to records read from anywhere else. An app needs it
only for a target that carries an `actor` or a 64-hex `p` (`needsRelayKey`), so
reacting to an ordinary message costs no read. **A writer that cannot learn it**
— the read fails or comes back empty — names the target's signer and still
reacts; it never refuses. For a message the relay signed on someone's behalf,
that reaction names the relay's key and lights nothing. Buzz's mobile app
always names the signer.

A relay that signs a reaction on someone's behalf MUST carry `actor`, since
its NIP-25 `p` names someone else. No relay path signs one today.

**The read.** `{kinds:[7], "#p":[P], since}`, stored and kept open, answers
"the reactions to P's messages" in one request, however old the message. It
is the one exception to "fetch reactions by target". `since` is when the reader
starts counting; a reaction from before 2026-11-13 carries no name, so an
earlier `since` finds nothing more. The relay
answers only what P may read
([a-request-kept-open-hears-what-asking-again-would-return](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-request-kept-open-hears-what-asking-again-would-return.md)),
so a reaction in a team P cannot read never reaches P.

**A reader keeps a reaction only when:**

- its last `p` is P, and P is the effective author of its target (the last
  64-hex `e`), worked out with the relay's key as above, so a reaction that
  names P falsely, or names P beside someone else, lights nothing;
- that target is a message or a comment (`kind:9` or `1111`), never a team
  record or anything else the relay signed;
- P can read that target by id: the reader fetches the targets it does not
  hold in one `{ids:[…]}` read per batch, and a deleted or unreadable target
  lights nothing;
- P is not the reaction's effective author;
- its `created_at` is at most 60 seconds ahead of the reader's clock
  (*added 2026-11-13*, ACT-7). A relay may accept a skewed `created_at`
  (§5), and a reaction dated ahead would, once seen, cover every reaction
  made before that moment (§11.2).

A reader that cannot learn the relay's key works every target's author out as
its signer, as a writer does, so the reactions to messages the relay signed on
someone's behalf light nothing until it can.

**The `p` is not a mention** and makes nobody a member (§11.8): every read of
mentions names its kinds, and none includes `7`. Counting reactions under a
conversation keeps the target rule and the horizon of 100 above.

**Reactions without the name are never found this way.** That covers
reactions written before 2026-11-13, when Peek, Ship and Leaf began writing
it; reactions from a tab still running an older app; reactions from upstream
Buzz's own apps, which write only the `e`; and, as above, reactions to a
message the relay signed from a writer that could not learn its key. Nothing is
backfilled. A partner on stock Buzz lights nothing for its people until its
apps add the name.

### 6.7 The bare file

*Added 2026-09-11, from [RFC 0.5 §10.7](RFC-0.5-ASSOCIATION.md).*

**A bare file is a file no app owns.** It has a conversation, no text and no
type-added properties. A Peek topic is one. So is any subject nobody has built a
specialized app for — a job description in a workspace with no HR app. Typed
kinds (a project, an issue) add properties on top of this shape; the bare file
adds none, and that absence is why it is ownerless: NIP-89 keys ownership by
kind, and an app that owned the bare file would own every subject nobody has an
app for.

*Added 2026-10-14 (Leaf 1).* A document is not a bare file. It is its own kind,
`30842`, with this shape and an owning app (§6.11); a topic stays a `30840`.

**Shape.** `kind:30840`, addressable. Its tags, in the order the reference
writer emits them; a reader finds each by name (§6.1):

| tag | | |
| --- | --- | --- |
| `d` | REQUIRED | a random (version 4) lowercase uuid (§6.1), never a slug |
| `title` | REQUIRED | seeds the `title` field; a rename is a change event |
| `h` | REQUIRED | the team it was filed in (§3). The relay says SHOULD; **this document says MUST**, for the reason the relay already gives for issues — several apps write these, and one forgetting the `h` puts an unreachable object in the shared space that nobody can unpublish |
| `a` | at most one | the address of the file this one sits under, of any kind. Seeds the `parent` field; a move is a change event |
| `summary` | at most one | seeds the `summary` field, its one-line summary (§6.12) |

**A bare file has no text** (*decided 2026-10-19*, record
[a-card-changes-what-a-files-app-shares](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-card-changes-what-a-files-app-shares.md)).
A topic is a conversation. A writer leaves `content` empty, and a reader
ignores it. A file that needs a text is a document (§6.11) or a kind whose app
gives it one, never a topic that grows one: a file's type is part of its
address. Until 2026-10-19 this section gave the bare file a text; none of the
32 topics on the relay had one when it was taken out.

**Conversation.** `kind:1111` anchored at the file's address, in the team
§6.4 names (usually the file's own) — the shape an issue's comments already have. Threads are NIP-22
replies (§6.4). Reactions, edits, deletions and drafts follow §6.5, §6.6 and
§6.8 unchanged. A team's own conversation stays `kind:9` in the
channel (§3.2): chat is talking *in* a room, a comment is talking *about* a file, and
the line between them is the kind.

**Changes.** `kind:1851` under §6.2, targeted by `a` at the file, in the file's
own team (§6.2's `h` rule). The fields: `title` and `parent`, each seeded by
the root tag of the same name and overridden by the change stream — the way an
issue's `project` field works; `summary`, seeded by its root tag (§6.12);
`archived` (§6.5); `member:<p>` (§11.8); `lists:<d>`, the topic's list of
files from any team; and `order:<d>` and `look:<d>`, each listed file's place
and look (§6.14, *added 2026-11-10*). A consumer MUST read `parent` before the `a`
tag. There is no `description`: a reader ignores a `description` change aimed
at a `30840`.

**Projection.** A bare file has no `kind:31990`, and **a consumer MUST NOT let
one claim it**. Its projection is this section: `title` from the tag with the
`title` fold over it; `subtitle` from the `summary` tag with the `summary`
fold over it (§6.12, §7.2); no `body`; the `comment` action emitting
`kind:1111` at its address, `rename`, `summarize` (the summary, a plain string
with no format, §7.3), `move`, `archive` and `delete`; widget `card`; a `list`
of bare files beneath it. It declares no `describe`, so no app offers an editor
on a topic's text and a document app (§7.8) lists no topics.
`@estiva-app/interop` carries exactly that and answers it before consulting
NIP-89 at all. The test of a conformant consumer is that **with every manifest
removed from the relay, a bare file still resolves, lists its comments and
names its parent.** What NIP-89 contributes to this kind is only **where to
open it**: a consumer takes the `web` template of the generic app declaring the
`conversation` aspect (§7.8) — a link nobody owns still has somewhere to go. A
`kind:31989` recommendation by the file's author MAY name a different app; that
tie-break is not yet read.

**Nesting.** A bare file may sit under a file of any kind, and a file of any
kind may sit under a bare file, by the `a` tag above. The parent's owner does
not declare this and does not need to: for every other kind `parentRef` is
derived from the *parent's* declared child list; for a bare file it is the file
naming its own parent. Both directions exist and a consumer reads both. A kind
an app owns names its own parent this way when its list declares `anyParent`
(§7.2), as the document's does (§6.11); the bare file's built-in projection
behaves as if it declared it.
Nesting organises and never grants access (§3.1): a bare file's readers are
its team's, at any depth.

*Added 2026-09-23 (FOL-4):*

- **Same team.** A sub-file's `h` is its parent's: a consumer creating a
  file under any file MUST give it its parent's own team (§6.4's rule: the
  root's `h`, or `buzz-channel`), never the team whose listing it was offered
  from (*corrected 2026-10-19*, record
  [what-belongs-to-a-file-is-stored-with-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/what-belongs-to-a-file-is-stored-with-it.md)).
  A move changes `parent` and never `h`, so a consumer MUST offer as targets
  only files in the same team's listing whose own team is the moving
  file's. There is therefore no permission question
  at any depth, and nothing to check. Moving a file to another *team* is
  §3.3's move, and takes its subtree with it.
- **A move** is a `parent` change whose `value` is the new parent's address, or
  empty for the top of the team. An empty value is a move, not an absence: a
  consumer MUST NOT fall back to the root `a` tag when the change stream holds
  one. The bare file's projection declares it as the `move` action.
- **Read nesting from the team's listing, not from a tag query.** A relay
  indexes a change's `a` (the file moved) and not its `value` (where to), so
  `#a: [X]` answers "what was *created* under X" — it still returns what has
  moved away and never what has moved in. The listing folds every change
  against every file it holds, so it is the one read that answers "what is under
  X". It also makes a breadcrumb free: every ancestor of a file is in the same
  team, so the chain is walked in memory rather than one request per level. A
  parent absent from the listing is in another team, unreadable or deleted,
  and is not drawn — not even as "unavailable", because the count is the
  disclosure (the rule a team listing already follows); the file is drawn at
  the top. A file is not moved when its parent is deleted, so a restore draws
  it under its parent again (§6.5). The same holds for a parent reached
  through another field, such as an issue's `project` (§7.2).
- **Cycles.** Nothing on the wire can stop A naming B and B naming A. A reader
  MUST still draw every file in the listing, so a file on a cycle is drawn at
  the top with its parent link ignored; a file merely under a cycle keeps its
  parent. A writer SHOULD refuse to move a file under its own descendant, and
  with the listing in hand that is a lookup rather than a search.
- **Depth** is unbounded on the wire and the consumer's budget in the drawing
  (§7.2). A tree that opens one level per click needs no budget.
- **No "may nest" field in a manifest.** Whether a kind may hold bare files is
  answered here — every kind may — and whether it holds its own kinds is its
  projection's `list.children` (§7.2). A consumer offers "start a file under
  this" on any file it can address. `anyParent` (§7.2, 2026-10-14) is not such
  a field: the child's owner declares how its kind names a parent, and the
  parent's owner still declares nothing.

**No migration.** An existing Peek topic is a channel and stays one: a
conversation space (§3), its `kind:9` messages that space's conversation. New
topics are bare files inside a team. Both shapes coexist permanently in every
consumer, which is the same rule §6.4 already states for comments.

### 6.8 Edits

*Moved here 2026-09-29 (CON-5) from [RFC 0.4 §7.2.1](RFC-0.4-WORKSPACE.md),
decided 2026-09-07 (CON-4) and amended 2026-09-23. That section said it would
move once both apps implement it. Ship has since CON-4, and Peek since CON-8.*

**An edit is a new event, never a rewrite.** A `kind:9` and a `kind:1111` are
both non-replaceable, so an edit cannot overwrite what it edits. What an app
shows as "edited" is a fold over the message and its edits.

**Wire shape.** Mirrors Buzz's `build_edit` (`buzz-sdk/src/builders.rs`), which
is what the relay validates against, plus `ts`:

| Kind | Tag order | Content |
| --- | --- | --- |
| `40003` | `h`, `e`, `ts`, `[imeta…]`, `[embed…]`, `[a…]`, `[q…]` | the **new body**, in the target's own format |

- **`h`** is REQUIRED. `40003` is in the relay's `requires_h_channel_scope`, so
  an edit without one is refused with `accepted: false`, and the relay refuses
  one whose `h` is not the target's channel. The content cap is 64 KB.
- **`ts`** is REQUIRED, in epoch milliseconds, under §6.2's rule. `build_edit`
  emits `h` and `e` only, which leaves two edits in one second with no defined
  order. The relay ignores a tag it has no rule for, so adding it is safe.
- **`e`: exactly one, naming the target.**

**The target is the first `e` whose value is 64 hex, and a reader MUST NOT apply
an edit to any other `e`** (decided 2026-09-29, CON-5). That is the event whose
ownership the relay checked (`validate_edit_ownership`, `handlers/ingest.rs`:
the first `e` with a 64-hex value, marker ignored). **Since 2026-09-29 the
relay refuses an edit that does not carry exactly one `e`, or whose `e` is not
64 hex** (`invalid: an edit must name exactly one target via one e tag`,
CON-21, buzz#20). Before that, nothing refused a second `e`, so a reader that
picked a different one applied an edit the relay authorised for message X to
message Y. An edit tagged `['e', <own message>, '', 'mention'], ['e', <victim>]`
passed the relay's check on the writer's own message, and a reader taking "the
first unmarked `e` naming a message on screen" drew it on the victim's. Peek's
`foldEdits` and `@estiva-app/interop` before 0.34.0 read it that way (PEE-38);
both now read `editTargetOf`, the rule above. The reader rule stays a MUST
because a reader cannot assume every relay refuses the shape. Ship's first-`e`
rule was right except for skipping a non-hex `e`, which fails safe and can no
longer be stored. All 113 edits on production carried exactly one unmarked `e`
naming a `kind:9` or `1111` on the relay (2026-09-29), so no edit that exists is
read differently under either rule.

**The fold.** The latest edit wins, ordered `ts` (when trusted), then
`created_at`, then event `id` as a stable tiebreak. That is §6.3's ordering on
purpose, since a second ordering rule would be a second thing to get wrong. An
edit whose target the reader cannot see is held, not dropped: the target may
arrive later, and a dropped edit is not recovered by a re-read.

**An edit changes the body, the attachments and the cards, and nothing else.**
It does not change the target's kind, channel, place in a thread or author. An
edit that appears to change any of those is folded for its content and its
`imeta`, `embed`, `a`, `o` and `q` tags, and ignored for the rest. Cards (`embed`,
§13.6.2) fold exactly as attachments do below, and are matched against the
folded body, not against an `a` or `q` (amended 2026-10-13, OPT-16).

**An edit says what the message links now** (amended 2026-10-27, PEEKM-7;
record [an-edit-says-what-the-message-links-now](../decisions/an-edit-says-what-the-message-links-now.md)).
An edit carries the **whole set of `a`, `o` and `q` its new words earn**, by
the rule a send uses (§13.1): an `a` per address, an `o` per file named by its
id and a `q` per message the body names, by a `nostr:` reference or an app link
that resolves (§7.7), none for text in code, minus the comment's own file (its
`A` and its `O`) and the message it replies to (its `e`). A words-only edit that keeps every link still carries them all.
The candidates for a file's Mentioned in are read by these, and confirmed
against the folded body (§6.4).

The people a body earns — `p` and `urgent` (§13.1) — and its `part` pointers
(§13.6.1) stay as first published (CON-25, 2026-10-02). An edit carries none of
them and never notifies anyone: a person named only in an edit has no tag, and
one an edit removed keeps it. A `part` is drawn only while the folded body still
names its file, by its address or by its id. *Until 2026-10-27* an edit carried no `a` or `q` either, and
edits written before then carry none: a link an old edit added is not listed.

**Attachments fold separately from the body** (amended 2026-09-23). CON-5 found
62 attachments whose bytes existed only in Convex. The only event that can
repair a non-replaceable message in place is the one that already targets it.

- An edit MAY carry NIP-92 `imeta` tags, in the form a message carries them
  (§13), with `m` and `x` as the relay reported them. Ingest verifies `imeta` on
  any kind (`verify_imeta_blobs`), so an edit naming a blob the relay does not
  hold is refused.
- **An edit is the whole new message: its body and its files** (amended
  2026-10-26). A message's attachment set is the `imeta` set of its **latest
  edit**, in the body fold's order, and an edit with no `imeta` means the
  message has no files. If it has no edit, it is the message's own set. This is
  how Buzz's own client reads an edit (`applyEditTagOverlay`), and how an edit
  takes every file off a message.
- **A writer carries every file the message keeps on every edit**, a
  words-only edit included. An edit that adds one file to a message with two
  carries all three; one that takes one off carries the other.
- Until 2026-10-26 an edit with no `imeta` meant "unchanged". Every edit on the
  relay that would read differently under the rule above is re-saved with its
  files before readers switch, as for any earlier shape
  ([early-shapes-are-migrated-or-deleted](../decisions/early-shapes-are-migrated-or-deleted.md));
  nothing marks the old meaning on the wire.
- Taking a file off only hides it: the message and every earlier edit stay on
  the relay, and so does the file, readable to the team.

**What a reader shows.** An app that renders an edited message MUST show the
current text and MUST mark it as edited. The mark is about the **body**. An
edit whose content is byte-identical to the body it replaces, judged against
the body as it then stood, changes attachments or cards only, and a reader
SHOULD NOT mark the message edited for it. "Edited at" is the last edit that changed the
body. Whether earlier versions are reachable is the app's call, because every
event stays on the relay either way.

**Who may edit is the relay's answer.** `validate_edit_ownership` accepts the
target's effective author, or the NIP-OA owner of an authoring agent, and on
the author path re-checks channel membership. So somebody removed from a
private channel cannot rewrite what they said there. Which controls an app
offers is §6.5, decided 2026-09-29.

**An app that does not implement `40003` shows the original text.** An edit is
a progressive enhancement. Until every reader folds it, the same message reads
differently in two apps, and neither is wrong.

### 6.9 Where the apps stand (CON-5, 2026-09-30)

**Every row below is closed.** Since 2026-09-30, Peek (peek#406), Ship
(ship#215), the agent (estiva-agent#65) and `@estiva-app/interop` 0.41.0 read
these rules from `@estiva-app/conversation` 0.1.0 and have deleted their own
copies. The package's conformance tests are §9's C10–C16. A thread written
from each of the three apps, with replies, edits, reactions and a delete, read
the same in the other two on production (CON-5). The one exception is the
agent's CLI, which does not show reactions at all.

The table is kept as the record of what the extraction changed. The rules
above were lined up against Peek, Ship and `@estiva-app/interop` at
`origin/main` on 2026-09-29, before the package was extracted from them. Each
row was one app still to change. "Production" counts what that difference
changed on the relay at the time.

| rule | § | differs in | production |
| --- | --- | --- | --- |
| a reply is never a root | 6.4 | interop's `isCommentOn` is per event | 0 |
| a nested chat reply files under its `root` | 6.4 | Peek's channel read drops it | 1 |
| a `1111` with no `A`: every `a` is an `A` | 6.4 | none (Peek equivalent by `#a`) | 0 |
| Edit and Delete: own and `bot` messages (replaced 2026-10-06 by own messages only, SHI-29) | 6.5 | Peek hides `bot` messages; Ship offers on humans' | 1,181 agent messages |
| `ts` exactly within its second | 6.2 | Peek and interop accept ±1 s | 0 of 3,470 |
| edit target: first 64-hex `e` | 6.8 | none since PEE-38 (Peek, interop 0.34.0); the relay refuses a second `e` since CON-21 | 0 of 113 |
| reaction target: last 64-hex `e` | 6.6 | Ship and interop take the first | 0 of 57 |
| reaction emoji untrimmed, empty is `+` | 6.6 | Ship trims and skips empty | 0 |
| one reaction per `(target, pubkey, emoji)` | 6.6 | Peek and interop count every event | 0 |
| a reaction event cap is reported | 6.6 | Ship (500) and interop (1,000) cut silently | 57 reactions in all |
| newest 100 targets, ties on higher id | 6.6 | Ship breaks ties by thread order | ties only |

The agent, which reads through a byte-copy of Ship's `src/nostr/`, inherited
Ship's column, and the same sync closed it. Its comment lists and counts no
longer count a mention as a comment. `delete-issue`'s warning and
`edit-comment`'s candidate set still take mentions too, on purpose: both are
about every message that names the object.

### 6.10 A file's text: the `description` field

*Added 2026-10-14 (Leaf 1; decided by Miky 2026-10-13 and 2026-10-14). Written
first in §6.7 for the bare file and lifted here because it is every file's
rule. Numbered after the existing subsections for the reason §7.5 gives.*

A file's text is its **`description` fold**, whatever its kind: a Ship
project's or issue's description (§6.1), a document's (§6.11). So the suite
has one rule: a file's body is its `description`. **A new file's text is its
first change** (§6.1, *added 2026-11-18*): its first record carries none. A
first record written before that rule may carry it, and the fold is then
seeded from `content`, or from a root tag before `content`, as Ship's project
did (§7.2, rule 2); the change stream overrides either. Readers keep that seed
for older files; writers never write one. A bare file has no text (§6.7,
2026-10-19).

**Who offers an editor on it** (*decided 2026-10-19*, record
[a-card-changes-what-a-files-app-shares](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-card-changes-what-a-files-app-shares.md)).
The owning app, and the document app (§7.8) wherever the owner shares the text
by declaring a `describe` action (§7.3's sharing test). An owner that does not
declare one keeps its text to itself in every conforming app. The sharing is
advisory, not access: the rule below lets any team member write the text
through any app that signs `1851`, and a reader folds every such change.

Anyone who may write in the file's team changes it with a `kind:1851` whose
tags are, in order: `a` (the file), `["field", "description"]`, `value` (the
whole §13.3 document), `h` (the file's own team, §6.2 — never the team an
app opened it from), `["content-format", "estiva-blocks-1"]`, `ts`, `prev`
(the text change it follows, §6.2), then one `imeta` per attachment block
(§13.4); `O` goes after `a` as §6.2 orders it. A value written before block documents
carries no `content-format` and is read by §13.4's rule.

- **The author saves this way too, never by republishing the root.** A
  republished root seeds a fold that any older change still overrides, so the
  author's newer text would lose silently.
- **Last write wins** (§6.3: `ts`, then `created_at`, then the higher `id`).
  The format is read from the event the value came from (§13.4). Two people
  saving at once never lose one save: the second is refused and merged
  (below). Only saves written before their type was kept in order (§6.13) fold
  by this rule alone.
- **Version 1 is a snapshot.** Every save is a full copy of the document. Live
  merging between open windows is a later layer on top of this, not a change to
  it: the snapshot stays the stored truth every app can read.
- **Size.** The text travels in a tag, so neither the relay's 256 KiB `content`
  cap nor any advertised NIP-11 number (§12.5) bounds it. What does is the
  websocket frame, `max_message_length` 524,288 bytes for the whole message: a
  reader subscribed over a websocket receives the event inside one. Measured
  2026-10-14, the sign-and-publish path accepted a 531,582-byte event over HTTP
  — larger than a websocket can carry back. So **a writer keeps the signed event
  under 512,000 bytes and refuses the save with a message** rather than publish
  one some readers cannot receive. Files go in `attachment` blocks (Blossom,
  `24242`), never inline.
- **Cost.** A writer saves when a person leaves the text, never per
  keystroke. A file is read by §6.13's read, which answers one text however
  many saves it has had; `{kinds:[1851], "#a":[file]}` returns every save and
  is for a History panel, never for opening a file.
- **Delete** is a field, and keeps every save (§6.5).

**The text is one field, saved whole, and kept in order** (*rewritten
2026-10-30*, §6.2). A `description` change names the change it follows, like
any field, so two people saving at once no longer lose one save: the second is
refused, and its app merges its words onto the current text (§6.2, §13.3). A list
leaves the text out (§6.13), and opening a file reads only its current text
(§6.13, `"text": true`), which every relay answers.

### 6.11 The document

*Added 2026-10-14 (Leaf 1; decided by Miky 2026-10-14). Numbered after the
existing subsections for the reason §7.5 gives; it belongs beside §6.7.*

**A document is a file an app owns, written first and talked about second.**
`kind:30842`, from §8's provisional range (`30841` is retired). It has the bare
file's shape and none of its ownerlessness: an app claims the kind with a
`kind:31990` `k` tag, as Ship claims `30850` and `30851`, and that app decides
how it is drawn, what it is called and where it opens. Owning the kind grants
no write: anyone in the document's team may change it through any app that
signs `1851` (§6.10). Leaf is the first owner, with protocol 0.34.0's
`buildDocument` and interop 0.56.0 as the reference. The kind is not Leaf's:
any app MAY claim it the same way.

**Competing claims.** A document's author publishes no `kind:31989`
recommendation today, so a consumer takes the newest manifest claiming `30842`
among those of the apps the workspace added (§2.1), as §7.8 states for the bare
file's opener.

**Why a type and not a bare file.** A topic (`30840`, §6.7) is
conversation-first and owned by nobody: a generic app shows its conversation,
and it has no text. A document is document-first: the text is
the point, and some app is answerable for opening and editing it — which is
what NIP-89's ownership by kind says. A kind of its own lets an app own
documents without owning every subject nobody built an app for, which is why
the bare file has no owner.

**A document and a topic are two types.** A topic does not become a document
just because somebody writes a text on it, and a document does not become a
topic when its conversation grows: a reader MUST NOT apply §6.7's built-in
projection to a `30842`, nor a document owner's projection to a `30840`. Existing `30840`s stay topics: no app migrates a
file's type, and a file changes type only by a convert someone signs (§6.15, *changed 2026-12-01*: this
said "no conversion, in either direction"); the type directory does not name
a topic-to-document mapping yet.

**Shape.** `kind:30842`, addressable. Its tags, in the order the reference
writer emits them; a reader finds each by name (§6.1):

| tag | | |
| --- | --- | --- |
| `d` | REQUIRED | a random (version 4) lowercase uuid (§6.1), never a slug |
| `title` | REQUIRED | seeds the `title` field; a rename is a change event |
| `h` | REQUIRED | the team it is filed in (§3). MUST, and the relay refuses a `30842` without one at ingest ([KINDS §4](KINDS.md)) |
| `a` | at most one | the address of the file this one sits under, of any kind. Seeds the `parent` field; a move is a change event |
| `summary` | at most one | seeds the `summary` field, its one-line summary (§6.12) |

`content` is empty on a new document: its text is its first change (§6.1,
*changed 2026-11-18*). A document written before that rule may carry a §13.3
block document there, the first version of the text, which the `description`
fold overrides (§6.10).

**Conversation.** `kind:1111` anchored at the document's address, in the team
§6.4 names, as on a bare file. Deletions, reactions and edits follow §6.5,
§6.6 and §6.8. A comment MAY anchor to one block of the text (§13.6),
unchanged: the block is looked up in the current `description` fold.

**Changes.** `kind:1851` under §6.2, in the document's own team. The fields:
`title` and `parent`, each seeded by the root tag of the same name;
`description`, the text (§6.10); `summary` (§6.12); `archived` (§6.5); and
`member:<p>` (§11.8). They are the bare file's (§6.7) plus `description`, which
the bare file does not have since 2026-10-19. A consumer MUST read `parent`
before the `a` tag.

**Projection: the owner's.** Unlike a bare file, a document's projection is not
written in this document. It comes from its owner's manifest (§7), and with no
manifest published it has none, as a project has none without Ship's. An
owner's projection for `30842`:

- declares `records` (§7.1), and `body` as the `description` fold over
  `content` (`{"fold": "description", "field": "content"}`, §7.2);
- declares the actions `comment` (`kind:1111` at its address), `rename`,
  `describe` (the text, input format `estiva-blocks-1`, §7.3), a summary change
  (§6.12), `move`, `archive` and `delete`, and a creation with `placement` `"h"`
  and `listed: true` (§7.3). Declaring `rename`, the summary change and
  `describe` shares the title, summary and text with a document app (§7.3's
  sharing test, §7.8), as for any owned kind;
- needs no `subtitle`: every file kind's comes from its summary (§7.2);
- declares `list: { "children": { "kind": 30842, "via": "a", "movedBy":
  "parent", "anyParent": true } }` (§7.2);
- MAY declare a `noun` (§7.9). The word is the owner's: Leaf's is
  `"document"`.

A consumer names a document by the owning manifest's `noun` and opens it with
that manifest's `web` template — "Open in Leaf". §7.8's opener and its
`fileNoun` are for files nobody owns and do not apply.

**Nesting.** A document may sit under a file of any kind, by its `a` tag and
its `parent` field, as a bare file does; a bare file or another document may
sit under it. Its owner says so with `anyParent` (§7.2). Every rule under
§6.7's Nesting — same team, the move, reading from the team's listing,
cycles, depth — applies unchanged.

**Placement.** A document is created as any listed file is (§3.3 **place**):
its root with the team's `h` (under a parent, the parent's own team,
§6.7), then the team's `kind:1852` `add` naming its address. §3.2's built-in `create-file` makes a bare file, not a document; an
app owning documents leaves it out of its own interface and offers its own
creation. A team holding a document cannot be deleted (§3.3).

### 6.12 A file's summary

*Added 2026-10-15 (project "A short summary on every file"; decided by Miky
2026-10-15). Numbered after the existing subsections for the reason §7.5
gives.*

**Every file, whatever its kind, may carry a summary: one or two sentences of
plain text that say what it is**, read wherever a file is met in one line — a
card, a row, a picker. It is its own field beside the title, never the opening
of the description (§6.10): a list then reads one short value per file instead
of every file's whole text. `30850`, `30851`, `30840` and `30842` are the
reference set; an app's own file kind has it too. The tag name is NIP-23's and
NIP-99's.

- **The seed.** A root MAY carry `["summary", <text>]`, which seeds the
  `summary` field as the `title` tag seeds `title` (§6.1). The reference
  writers put it last; a reader finds it by name.
- **The change.** Anyone who may write in the file's team changes it with a
  `kind:1851` whose tags are, in order: `a` (the file), `["field", "summary"]`,
  `value`, `h`, `ts` (§6.2). The `h` is the team the root names — its `h`,
  or a project's `buzz-channel` value, written as `h`; never a `buzz-channel`
  tag on the change. A reader ignores one in any other team (§6.2), and,
  unlike §6.2's older fields, **also one it cannot check**: a change aimed at a
  root that names no team, or at a root the reader does not hold. No summary
  change predates this rule, so neither of §6.2's two exceptions applies.
- **Last write wins** (§6.3). The author changes it this way too, never by
  republishing the root: a republished seed loses to any older change, as
  §6.10 says of the text.
- **Empty means none.** A folded value that is empty after trimming whitespace
  MUST be read as "no summary", and the seed MUST NOT show through it. That is
  how a summary is cleared, the one a file was created with included. A file
  with no summary draws its title alone; a reader MUST NOT stand in the
  opening of its description, which is mostly headings and markup.
- **Plain text, always.** A summary is a scalar, outside §13.4's body rule. A
  writer MUST NOT put `content-format` on a summary change. A reader MUST draw
  the value as literal text — no §13.2 markers or links parsed, line breaks
  folded to spaces — and MUST clamp it to the room it has. A writer SHOULD
  stay at about 240 characters; the relay does not enforce that, so a reader
  MUST NOT rely on it.
- **A project's seed is readable workspace-wide.** A `30850` placed by
  `buzz-channel` (§7.3) is stored for the whole workspace, so the summary it
  was created with is read by people outside its team, and goes stale for
  them after a change they cannot read — as a project's name already does
  (decided by Miky 2026-10-15). Who may read a project's record is a question
  of its own, not settled here.
- **Not a team's.** A team's one-liner is the `about` of its `kind:39000`
  (§3.2). A reader ignores a `summary` change aimed at a `39000`.
- **Drawn as `subtitle`.** Every file kind's projection draws its summary in
  the `subtitle` slot, by default and without its owner declaring it (§7.2).
  An app writes it through the summary change action (§7.3).

Search (§5.2) does not match a summary. The list read's `search` (§6.13)
matches a file's current one.

### 6.13 A list of files: first records and newest changes

*Rewritten 2026-10-30; replaces "A file kept as an artifact", which no app ever
wrote. Numbered after the existing subsections for the reason §7.5 gives.*
Records
[a-file-is-its-fields-each-kept-in-order-by-the-relay](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-file-is-its-fields-each-kept-in-order-by-the-relay.md)
and
[osnovas-base-types-keep-their-records-and-every-new-type-starts-named](https://github.com/estiva-app/estiva-docs/blob/main/decisions/osnovas-base-types-keep-their-records-and-every-new-type-starts-named.md).

A list draws a row from a file's fields, never its text, so it should not
carry every change a file ever had. Measured on production 2026-10-29: the
newest value of a field other than the text averages 601 bytes, the newest text
8,989 bytes and up to 93,635.

**The read.** On `/query`, a filter that picks first records, with
`"fields": "newest"`:

```json
{"fields": "newest", "kinds": [30851], "#h": ["<folder>"]}
```

The relay answers each first record the filter picks, and with it, for each
field of that file, the current change (§6.2's: one a reader skips for a
field's own rules included, §6.14),
**except the text**:

- **It reads as a `REQ` would.** Every event returned passes the read rules a
  `REQ` for it would pass (§3.1); a first record or a change the reader may not
  read is left out, as if it were not there.
- **Every event is whole and signed**, as it was published. Nothing is a row
  the relay wrote, so an app checks each signature and may build its next
  change on what it read: each change's id is that field's next `prev`.
- **A change that sets only `description` is never returned.** A change that
  set several fields, `description` among them, comes whole, text included; a
  reader of the list takes no text from it, since a later text-only change may
  have replaced it.
- **A deleted file is left out**, with its changes: one whose newest `deleted`
  change is `true` (§6.5). It is still readable by its id, for Restore.
- **Who is on a file** (`member:<P>`) is read as §11.8 says, by `#O`, not from
  this read.

**How files are picked.** A team's issues, documents and topics by `#h`, and
a named type's by `"kinds": [30852]` with `#k` (§6.1). Projects are stored
workspace-wide (§3.1) and placed by `buzz-channel`, which is not a tag a Nostr
filter asks for (a buzz relay takes `#buzz-channel` on `/query` as its own
extension; a socket `REQ` and a catch-up do not), so a team's projects are the ones its
`kind:30890` lists, asked for by `#d`, and those whose `buzz-channel` names it,
read from `{"fields": "newest", "kinds": [30850]}`; a project in no other team
names the Company team (§3.4).

**A list catches up too** (*added 2026-11-25*, record
[a-file-list-catches-up-with-nip-77-too](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-file-list-catches-up-with-nip-77-too.md)).
A copy that asked a list before catches it up as §5.3 says, with the list's
filter, `"fields": "newest"` included, in the `NEG-OPEN`:

```json
["NEG-OPEN", "<id>", {"fields": "newest", "kinds": [30851], "#h": ["<folder>"]}, "<message>"]
```

- **The set is what the list read answers for this sign-in**: each first
  record the filter picks that is not deleted, and the current change of each
  of its fields except the text. A sign-in limited to some teams counts nothing
  outside them.
- **`since` and `until` pick first records**; a change goes with its file,
  whatever its own time.
- **The relay takes the filter only as the read would** (file kinds only), and
  refuses `text`, `limit`, `search` and `"fields"` other than `"newest"` with
  `invalid:`.
- **The client leaves a list's `limit` out** only when the limit cannot cut
  it: `authors`, one kind and `#d`, with a `limit` at least the number of `#d`
  values, since each address has one first record. It asks any other list with
  a `limit` with a plain list read.
- **A relay that refuses a list `NEG-OPEN`** (`invalid:` from one that predates
  this rule, or `blocked:`) leaves the client to ask the list with a plain list
  read.
- **An id the set lacks has left the list**, not necessarily the reader's
  reach: a replaced change and a deleted file's first record are still readable
  by id (History, Restore). The copy drops it from that list only.
- **Missing ids are fetched with a `REQ` by `ids`**, which returns the same
  events as the read: each change is read by id under the ordinary rules.
- **A list asked again stops at the relay's page** (buzz: 1,000 first records
  per filter); its catch-up compares them all.

**Opening a file reads its current text too** (*added 2026-11-02*, record
[opening-a-file-reads-its-current-text-not-its-history](https://github.com/estiva-app/estiva-docs/blob/main/decisions/opening-a-file-reads-its-current-text-not-its-history.md)).
The read takes `"text": true` beside `#d`, and then answers, for each file `#d`
names, its current `description` change as well, whole and as signed:

```json
{"fields": "newest", "kinds": [30850], "#d": ["<d>"], "text": true}
```

- **Only with `#d`.** A filter with `"text": true` and no `#d` is refused
  (`400`): a list never carries text.
- **Every relay takes it** (since 2026-11-24, below, "Every file is kept in
  order").
- **The current change of the text** is the newest a reader folds (§6.2), a
  change that set several fields included. **It goes only to a reader of the
  file's home**, its first record's `h`, else its `buzz-channel`, as search
  does: a project stored workspace-wide is readable by everyone while its text
  is not. To anyone else the answer looks like a file whose text was never
  changed. A file whose text was never changed has none: a new file then has
  no text yet (its first change has not landed, §6.1), and a file written
  before that rule has its first record's seed (§6.10).
- **Opening a file is this read**: its first record, one current change per
  field and one text, however many changes it has had. Each change's id is
  that field's next `prev`, the text's included. An older change is read by
  its id when something needs it, such as a History panel or a merge's base
  (§13.3).

**Live updates** are a `REQ` for `{"kinds": [1851], "#h": [<folder>]}` or by
`#a`/`#O`; a new change keeps its `a` (§6.2).

**Every relay answers the read**, with `text` and `"fields": "times"`
(below), since 2026-11-24 (*decided 2026-11-19*, record
[every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file.md)).
A relay without it is not conformant (§9.2), and an app keeps no second way of
reading files for one: reading every change of every file and folding them is
not how a file is read.

**Search.** The read takes `search`, a person's typing read by §5.2's rule
(*decided 2026-10-30 and 2026-11-02*, record
[search-finds-a-file-by-the-words-of-its-current-fields](https://github.com/estiva-app/estiva-docs/blob/main/decisions/search-finds-a-file-by-the-words-of-its-current-fields.md)):

```json
{"fields": "newest", "kinds": [30850], "search": "launch pla"}
```

- **It matches a file's current values**: its title, its summary, the fields
  its type names as words (a project's `key`, an issue's `ref`;
  [TYPES.md](TYPES.md)), and the words of its current text (§13.3 *Search
  text*). The current text is the newest `description` change, or, on a file
  written before §6.1's rule that has none, its first record's seed. Status,
  lead, assignee and archived are not words. A word that is only in an older change, a deleted file, and a
  removed change are never found. Removing a pasted password follows §6.5:
  once the text is saved without it, nothing finds it. A value is "current"
  only as §6.2's fold takes it: from a change whose `h` is the file's home, so
  a change filed in another team adds no words.
- **Only for readers of the file's home**: its first record's `h`, else its
  `buzz-channel`. That is narrower than "a plain read would return it", since a
  project stored workspace-wide is readable by everyone while its text is not.
  A file whose home the reader cannot read is not found, and nothing in the
  answer says it exists. A match is answered only for a file whose first
  record is in the same answer's `events`, so it passes §3.1's read rules as
  well. A relay never searches the author-only or ciphertext kinds KINDS.md
  lists as not searchable.
- **Best first**, by the best field that holds a typed word: **the title, then
  the summary and key together, then the text**. Among those, more typed words
  matched whole come first, then closeness.
- **The answer keeps every event as signed.** With `search` it is an object:

  ```json
  {"events": [<first records and newest changes, as the read returns them>],
   "matches": [{"a": "30850:<pubkey>:<d>",
                "match": {"fields": ["title", "text"],
                          "around": "the launch plan mentions the rollout in the middle of"}}]}
  ```

  `matches` lists the files in rank order. `fields` names every one of
  `title`, `summary`, `key` and `text` that holds a typed word, best first, so
  typing spread over a title and a text names both. `key` names the field its
  type ranks as its key word, whatever that field is called: a project's
  `key`, an issue's `ref` ([TYPES.md](TYPES.md)). `around` holds the words
  around a typed word in the text, as plain text with no markers, and is there
  only when `fields` includes `text`. How a row draws them is the app's design,
  but `around` is an author's words: a reader draws it as text, never as
  markup or a link.
  `matches` is the relay's statement and is never part of what was signed: no
  key is ever added to a signed event.
- **One answer holds the best files, at most 20**, and 20 when `limit` is left
  out. With `search`, `limit` counts files, not events. There is no next page:
  a person narrows the typing instead. A relay MAY read only the first 256 KiB
  of a text's words.
- **A type the relay does not search** is refused (`400`, `search: <type> is
  not indexed`), never answered `[]`: a person would read `[]` as "no such
  file".
- **A word is found once its change is accepted.** The words are indexed in
  the same write that accepts the change, so a search sent after its `OK`
  finds them. A `9005` that removes one of a file's older changes (§6.5)
  re-reads that file's words in the same write. Indexing never refuses a change: a text it cannot read adds
  no words.

`#h` keeps its meaning above, and `#d` narrows the search to the files named.
A search cannot be narrowed to the projects whose `buzz-channel` names a
team, since no filter asks for `buzz-channel`.

**When files changed, without the changes** (*added 2026-11-16*, record
[a-relay-may-answer-when-a-file-changed-without-the-change](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-relay-may-answer-when-a-file-changed-without-the-change.md)).
An app that orders a list by when its files last changed, such as topics by
their newest activity, needs a time per file, and a filter answers a time
only with its whole event: a saved text whole, a file under another with its
text. With `"fields": "times"`, the same read answers only the times:

```json
{"fields": "times", "kinds": [30851, 30842], "#a": ["30850:<pubkey>:<d>"], "limit": 1000}
```

The filter picks first records as the list does (`#d`, `#h`, `#k`, and `#a`
for the files under a file, §6.7), honouring `limit` and `until` over the
first records. The answer is an object:

```json
{"times": [{"a": "30851:<pubkey>:<d>", "created_at": 1789000000,
            "h": "<team>", "under": "30850:<pubkey>:<d>",
            "changes": [{"id": "<change id>", "created_at": 1789000300,
                         "fields": ["status", "description"]}]}]}
```

- **One row per first record picked**: its address, its time, its team (its
  `h`, else its `buzz-channel`, as the fold reads it), and `under`, its first
  `a` when it has one: the file it sits under.
- **`changes`**: each field's current change, once, as the list read would
  return it, the text's included, each with its id, its time, and the names of
  the fields it sets. **Never a value**: what a file says crosses only as its
  signed changes. A `member:<P>` change is left out, as in the list.
- **Times follow their events' read rules.** The rows are built from the
  same first records and changes the list read returns, so a time is answered
  only where its event would be: a change the reader may not read is not in
  `changes`. The text is named only to a reader of the file's home, as
  `"text": true` has it, whether by its own change or by one that sets more;
  to anyone else such a change names its other fields, and a change of the
  text alone is not answered. A deleted file is answered, its `deleted` change
  among the rest, since its events stay readable by id.
- **The relay's statement, not signed.** Nothing may be decided on it beyond
  the order of a list; an app that needs a change reads it by its id. What
  counts as news (a rename, tidying a topic, who is on a file) is the app's to
  judge from the fields, never the relay's.
- **Every filter asks for `"times"`**, or none does, and `"times"` takes
  neither `text` nor `search`; otherwise the read is refused (`400`).
- **A times answer only grows** (*added 2026-11-30*, record
  [a-times-answer-only-grows-so-a-copy-asks-only-what-is-new](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-times-answer-only-grows-so-a-copy-asks-only-what-is-new.md)).
  No first record and no field's current change is ever removed (§9.2,
  R5–R7), and
  a file's team never changes, so the answer to a times filter changes only
  by a new first record or a new change (a delete, a restore and a move are
  changes), or by the reader's reach. A copy may keep it current by asking only
  what is newer than its last whole answer, less the relay's floor: new files
  under the parents by `#a`, and changes to the files it holds by `#O`, their
  ids, which finds a change under any form of a converted file (§6.15) (a
  file moved in is not in an answer by `#a`, which picks a file by the parent
  it was first filed under; a reader finds it by `#A` and asks its times by
  `#d`). It folds each field's newest change into its rows, leaves
  out `member:<P>` changes as the read does, and compares who is in each
  held row's team (§5.3) instead of asking the times read again in full.

**Every file is kept in order** (*decided 2026-11-19*, record
[every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file.md)).
Since 2026-11-24, every relay that speaks this
protocol keeps every type of file in order: projects, issues, documents,
topics, every named type (`kind:30852`) and any type added later. It answers
the read above, with `"text": true` and `"fields": "times"`, for every type.
For every file kind (§6.1's table and `30852`), a relay:

- **refuses a change with no `prev`**, a `member:<P>` or `follow:<P>` change
  excepted (§11.8) (`requires-prev`, §3.3); one whose `prev` is not its
  field's current change (§6.2); and one whose `a` and `O` name different
  files;
- **writes no first record twice** (§6.1), and refuses a change filed in
  another team than its file's;
- **refuses a new first record that carries text** (`text-is-a-change`, §6.1);
- **refuses a `kind:5` naming a file's first record or one of its changes**
  (`delete-by-field`, §3.3): a file is deleted by its `deleted` field (§6.5);
- **removes no file's first record by any means** — a `kind:9005`, a
  report's resolution or an operator's action — from anyone, owners
  and admins included, nor a field's current change (§6.5);
- **refuses a file's first record or change that carries a NIP-40
  `expiration` tag**, which would remove it for good;
- **refuses to delete a team that ever held a file** (§3.3);
- **refuses a file whose id is not a random lowercase uuid** (§6.1): any
  event of a file kind without exactly one such `d`, and a `1851` or `1852`
  whose `a` names a file kind with any other `d`, or whose `o` is any other
  id, or a `1851` naming a file whose `O` is (`bad-file-id`, §3.3; *added
  2026-11-24*). Other tags that name a file (an issue's project `a`, a move's
  `A`, a field's value, a comment's or a message's tags) are left to readers,
  which read a file that cannot exist as any missing file.

There is no list of types to ask a relay about, and no second way to read or
write a file: a relay that does not do all of this is not conformant (§9.2).
A change on a team's own address (`archived` on `39000:`, §3.3) is not a
file's change and is not covered by these rules.

**Files deleted before their type was kept in order.** A file whose first
record was removed by a `kind:5` the relay accepted before its type was kept
in order stays removed: it is in no read, a relay never serves it again, no
reader offers Restore for it, and its id is never used again (§6.1, "deleted
ones included"). Its team still held a file, so the team is archived, never
deleted (§3.3). A topic removed that way is no longer a file a restore can
bring back, so its entry may be taken off its team's list (§3.3's
`leaves-by-moving` covers a topic deleted by its field, not this one). Changes written before their type was kept in order name no
`prev` and stay as they are: a reader folds them by time (§6.3), and the first
change written in order names the newest of them as its `prev`.

**NIP-11.** A relay MAY advertise the read in `file_list` and the types it
keeps in order in `files`, for apps and agents loaded before 2026-11-24, as

```json
"file_list": {"newest": true, "text": true, "times": true},
"files": {"requires_prev": ["osnova.project", "osnova.issue", "osnova.document", "osnova.topic"]}
```

and MAY leave them out: neither is part of what makes a relay conformant
(§9.2), and an app written since 2026-11-24 never reads them (*decided
2026-11-20*). `requires_prev`, where it is kept, names the four base types and
never grows: a named type, and any type added later, is in order from its
first event and is never listed.

**A writer that did not name the change it follows** — a tab or an agent
loaded before its type was kept in order — is refused: `invalid:
requires-prev: a document change names the change it follows in prev`, the
noun the file's type (`a project`, `an issue`, `a document`, `a topic`, `a
file` for a `30852`), followed by `;` and what to do (the Estiva relay says `;
reload the page and save again (an agent: restart it)`). An app matches the
code `requires-prev` (§3.3); from a relay that predates the code it matches
the words before `;`, `invalid: a <noun> change names the change it follows in
prev`, never what follows. On that refusal it opens the file (above) and
writes the change again, each field's `prev` its current change; a text change
is merged onto the text saved since, with the text the tab read as the base
(§13.3), never written over it. The person sees nothing (*decided 2026-11-09*,
ALO-8). A writer that cannot do this is told by the reason, and its words come
back to it.

**Search is optional.** A relay whose read takes `search` advertises it:

```json
"file_search": {"types": ["osnova.project", "osnova.issue", "osnova.document", "osnova.topic"], "max_page_size": 20}
```

`types` are the types it finds by their words. It advertises a type only once
every file of that type is indexed. The indexer takes a first record's
`content` (or a project's `description` tag) as the text only while the file
has no `description` change (§6.10). A document is found by the words of its
current title, summary and text; a topic by its title and summary, since a
topic has no text: what an old topic's first record carries in `content` is
not its words (*added 2026-11-20*). A search that names no type is answered
from the types listed, so a type still being indexed takes search from no
other.

**A named type is searched by its `k`** (*added 2026-12-16*). Every named
type shares `30852`, so `types` lists each by its name, and a search for one
names it: `{"kinds": [30852], "#k": ["osnova.artifact"], "search": …}`. The
relay applies `#k` to the files it answers, as it applies `#h`, so `limit`
counts files of that type only. A `#k` naming a type it does not search is
refused as any type it does not search is (above). A search of `30852` with
no `#k` is answered from every `30852` type listed. An Artifact (TYPES.md
`osnova.artifact`) is found by the words of its current title, summary and
text, its text read as §13.7's *A block's text* reads it; a signal by its
title. A reader asking for one type sends its `#k` before the relay lists a
second type on the same kind, or its answers fill with files of the other.

An app that finds no `file_search`, or
not its type, falls back to §5.2's search by title. That is a different way
to find a file, not a second way to read one: the list read above is the
only one.

**Upstream.** This section is Estiva's standard, on the Estiva relay. The
`O`/`o` reference (§6.4) is offered to Block as a client convention. The
relay's NIP-AR support (`kind:45010`) stays for Buzz's own uses, agent and team
settings, and is not how a file is kept.

**Where it stands (2026-11-24).** Every type of file is kept in order on
every team, with no switch: projects since 2026-11-11, issues since
2026-11-19, documents and topics since 2026-11-23, and from 2026-11-24 no
setting turns any of them back. Leaf, Peek, Ship and the agent read and
write every file one way, the read above and a change after the one it
follows; all four base types are found by their words.

### 6.14 A file's list of other files

*Added 2026-10-30*; record
[a-topic-keeps-its-own-list-of-files](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-topic-keeps-its-own-list-of-files.md).
A file may keep a list of other files from any team, one entry per file,
naming each by its id. Each listed file stays in its own team and its own
tree, and one file may be on many lists. A topic (`kind:30840`, §6.7) is the
reference: Estiva's apps read only topics' lists (Miky, 2026-10-30). Any other
type may carry one under the same rules, an outside company's own type
included, as any type carries a summary (§6.12).

**An app that uses a signal lists it** (*added 2026-12-10*, HIGH-6; record
[an-app-that-uses-a-signal-lists-it-on-its-own-file-and-the-add-counts-for-that-files-readers](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-app-that-uses-a-signal-lists-it-on-its-own-file-and-the-add-counts-for-that-files-readers.md)).
Adding a signal (§6.1, a `30852` of type `osnova.highlight` with sources) to
a file of its own is an entry on that file's list, never a change to the
signal. Ship is the reference: a project (`30850`) lists the signals it
added, each entry signed by the person who pressed Add, and its tab for the
signal's word draws them (TYPES.md). "Where is this signal used" is the same
read as "which topics list a file", below; a reader that wants topics only
keeps the lists whose root is a `30840`. An add counts, for §6.1's survival
after a cut and for the fade, only for a reader who can read the listing
file: anyone else reads the signal as if no app had added it.

**A file made from a signal lists it** (*added 2026-12-11*, HIGH-7; record
[a-file-made-from-a-signal-lists-it-and-the-using-file-keeps-its-answer-beside-its-add](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-file-made-from-a-signal-lists-it-and-the-using-file-keeps-its-answer-beside-its-add.md)).
Ship's reference is an issue (`30851`) made from a To-do its project added: the
new issue lists the To-do by an entry of its own, below, signed by whoever made
it, and the To-do is not changed (a signal with a source is never converted,
§6.15). The writer writes the issue's first record with an empty `title`, then
the entry, and sets the `title` to the To-do's only once the relay accepted the
entry; refused, it stops, says so, and deletes the issue it began (§6.5). So the
To-do's words never reach a team whose readers the relay would refuse. An issue
may list several To-dos, and several issues one. "Where is this signal used"
finds the issue as it finds the project. Ship leaves a To-do its project added
out of Scope to decide while an issue it can read, not deleted, lists it;
deleting that issue brings the To-do back.

**The using file's answer** (*added 2026-12-11*, HIGH-7; same record). A file
that lists a signal keeps its own answer about it beside the entry, never on
the signal: a `kind:1851` with an entry's tags, `field` `status:<d>` and a
value from the signal type's statuses (TYPES.md, `osnova.highlight`), with
`["stage", "status:<d>", <that status's stage>]`. For a To-do: `proposed` (not
answered), `open` (kept), `rejected` (turned down), `resolved` (done with no
issue made). Ship names them Later, Not doing and Done; any other app reads the
type's own labels and stages. It is folded as an entry is, newest per list and
`<d>`, skipped by the same rules, and ignored when older (§6.3) than the
file's newest `lists:<d>` = `true`: a signal taken off and added again comes
back unanswered. It counts only while the file lists the signal. The
signal's own `status`, which a signal with a source does not carry, is never
read in its place.

**An entry** is a `kind:1851` on the file that keeps the list (§6.2), signed by
whoever adds or removes the listed file, with its tags in this order:

| tag | |
| --- | --- |
| `a` | the address of the file keeping the list: the topic |
| `O` | the topic's `d`: the file the change is about (§6.2) |
| `field` | `lists:<d>`, where `<d>` is the listed file's id |
| `value` | `true` lists the file; `false` takes it off |
| `h` | the topic's team (§6.2's `h` rule) |
| `ts` | §6.2 |
| `o` | `<d>` again: the file the change points at (§6.4) |

No `K` or `k`, and no `p` except one that tells (below). `content` is empty, or a note the person wrote; each app
says "added to" and "removed from" in its own words.

**An entry that lists someone else's signal tells them** (*added
2026-12-11*, HIGH-8; records
[a-delete-names-the-people-it-tells-and-places-them-on-nothing](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-delete-names-the-people-it-tells-and-places-them-on-nothing.md)
and
[a-change-that-tells-someone-carries-the-word-told](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-change-that-tells-someone-carries-the-word-told.md),
which foresaw "Ship adding your signal"). An entry with `value` `true`
listing a signal (§6.1, a `30852` of type `osnova.highlight` with sources),
on any file that lists it (a project's add, an issue made from a To-do,
another app's file), carries `["p", P]` and `["t", "told"]` after its other
tags, where `P` is whoever marked the signal or, for one an agent marked,
the owner its profile names (§6.5 *The owner on the agent's profile*). It
carries neither when the entry's signer is `P` or `P`'s agent, and a
`false` entry names nobody. The same holds when the entry is an accepted
suggestion's several-field change setting `lists:<d>` = `true` (§6.16); a
change carrying `["t", "told"]` places nobody whatever else it sets, and a
writer puts a told `p` only on a change whose every `set` is a list field,
splitting it otherwise. A writer adds the `p` only when every reader of the
listing file can read the signal: the relay refuses any other add on a
project or an issue (§6.16, *source-readers*); on any other file, such as a
topic in a wider team, the writer checks it and names nobody when it cannot
tell, so the entry never shows people who cannot read the signal who marked
it.
Naming `P` this way tells `P` and **places `P` on nothing** (§11.8, *was
placed on it*). The relay does not check this `p`, so a reader shows the
entry to `P` only when `P` marked the signal or `P`'s agent did, never one
`P` or `P`'s agent signed, only while it is that list's newest entry for
`<d>` and passes the fold's skips below; taking the signal off (or Undo)
removes the line, and a later add tells again. The entry is filed in the
listing file's team, so `P` finds it only while `P` can read that team (the
relay serves it by `h`, §3.3), and a reader never shows a line whose listing
file it cannot read: a marker who cannot read the project learns nothing
about it. An answer (`status:<d>`) carries no `p` and tells nobody. Entries
written before this carry no `p` and tell nobody. Taking a file off is a `false` entry, never a `kind:5` of the entry
that listed it: deleting the newest entry only lets the one before it stand
again (§6.3).

Why one change per entry and not a list: a NIP-51 set is one author's
replaceable list, and a topic is listed into by anyone who may write in the
team it is stored in (not only its members, §3.3), so each
save would overwrite the others'. One change per file lets people add and
remove at once, and the listed file's id sits in the field's name because §6.3
folds last write wins per field.

**The fold.** The newest entry per list (`a`) and listed file counts (§6.3),
and the file is on the list only when that entry's `value` is exactly `true`.
A reader skips a change, and folds nothing from it, when:

- its field, or a field it sets, is `lists:<d>`, `status:<d>`, `order:<d>` or
  `look:<d>` (above and below) and none of its `o` tags is `<d>`, byte for byte. An
  `o` that no `lists:` field names is not an entry: a move or another relation
  carries `o` too;
- its `O` is not its `a`'s `d` (§6.2);
- `<d>` is the list's own `d`: a file is not on its own list;
- it fails §6.2's `h` rule against the list's root, or that root is deleted
  (its newest `deleted` change, or removed before its type was kept in order,
  §6.5) or not one the reader can read. A list whose root
  names no team takes no entry: §6.2's exception for such roots does not
  apply.

**A listed file that is deleted is not drawn.** Its entry, its `order:` and its
`look:` stay as they are, so a restore draws it again in its place (§6.5).

The team check comes before the fold: an entry filed in another team is
never the newest, so it cannot hide the entry before it.

An entry is read by everyone who reads the topic's team, as a team's own
listing is (§3.2): it tells them the listed id, who listed it and when,
whether or not they can read the file.

**Reading it.**

- **Which topics list a file** is `{"kinds":[1851], "#o":[<d>]}`, folding
  only `lists:` fields per list. It returns the file's `order:` and `look:`
  changes too, one per move (below), so a reader pages it. A file's own changes, its list among them, are `{"kinds":[1851],
  "#O":[<d>]}` or `#a`, so asking what changed on a file never returns an entry
  that only lists it.
- **A listed id resolves** by `#d` over the file kinds the reader knows
  (`30840`, `30842`, `30850` and `30851` for Estiva's apps, and any type whose
  manifest it read, §7), never a bare `#d`: a team's `kind:39000` shares its
  uuid (§11.1), and an id held only by one resolves to nothing. An id that no
  file the reader can read holds, or that two files hold (record
  [a-files-id-is-unique-across-every-kind](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-files-id-is-unique-across-every-kind.md)),
  is not drawn and not counted, because the count is the disclosure (§3.2).
- **A listed topic** is drawn as a file. Its own list is not expanded into the
  one that lists it.
- **A listed file that is archived**, itself or up its parent chain (§6.5),
  is still listed: archiving removes no entry, and the reader knows from the
  file that it is archived. How it is drawn, among the files or apart, is each
  app's. An archived topic's list takes no new entry (§6.5).
- **In one order, the list's own** (below).

**The arrangement** (*added 2026-11-10*; record
[each-file-on-a-topic-keeps-its-own-place-and-look](https://github.com/estiva-app/estiva-docs/blob/main/decisions/each-file-on-a-topic-keeps-its-own-place-and-look.md)).
Each listed file has two fields of its own on the topic, beside its entry:
`order:<d>`, its place, and `look:<d>`, `row` or `card`. Each is a
`kind:1851` with an entry's tags and, after `ts`, `prev` (§6.2), skipped by
the fold's rules above. Anyone who may write an entry may write them; a move
writes one change, which sets the moved file's place and, only where the
file must pass files that have none, theirs (Writing a place, below).

- **A place** is a key: 1 to 64 characters, only `0-9A-Za-z`, never ending in
  `0`, so a key always exists between two. Any other value is no place. A
  writer whose next key would pass 64 places every placed file afresh, in one
  change, rather than write a longer one. A place older
  (§6.3) than the file's newest `lists:<d>` = `true` is ignored too: a file
  taken off and put back comes back unplaced, unless its writer places it
  again after listing it, as an Undo does. A re-list never resets the look.
- **The order.** Placed files first, by key compared byte for byte (never by
  locale), equal keys by the lower `<d>`, byte for byte; then unplaced files,
  oldest listed first by their newest `lists:<d>` = `true` entry in §6.3's
  order. Every app that lists a topic's files MUST keep this order, and one
  that groups them, by kind say, keeps it inside each group. A reader that
  knows neither field shows the files in the order listed.
- **A project's milestones keep this order too** (*added 2026-12-07*), by
  their `milestone-order:<id>` and `milestones:<id>` fields, with their own
  `<id>` where a file's `<d>` stands and no `o` ([TYPES.md](TYPES.md)); equal
  listing times among milestones with no place go by the lower `<id>`.
- **The look is a hint.** An app draws it where it shows files as widgets
  (§7.5) and may keep its own rows, as Ship's topic page does. A file with no
  look, or a value other than `row` or `card`, draws its manifest's widget:
  the exception to §6.3's rule that a value outside the vocabulary is shown.
- **Writing a place.** Every `order:<d>` change MUST carry `prev`: the field's
  newest change on the relay, one a reader skips for its `o` included, since
  the relay chains every change it accepts; or, for the field's first change,
  the topic's first record. A drop among unplaced files places the unplaced
  files above it too, in one change of several fields (§6.2): one
  `["set", "order:<d>", <key>, <prev>]` and one `["o", <d>]` per file, taken
  whole or refused whole. Refused with `conflict:`, the writer reads the topic
  again and plans the move again, and never re-sends the places it added for
  other files. A look, or a move of one file, is re-sent as §6.2 says.
- **Reading it.** Where the relay offers the list read (§6.13),
  `{"fields": "newest", "kinds": [30840], "#d": [<topic>]}` returns the
  arrangement with the list, at most three changes per file. Where a field's
  newest change is one a reader skips, the good one before it is not in that
  answer: the reader reads that file's changes on the topic again, by `#O`
  (the topic) and `#o` (the file).
- **An archived topic takes no arrangement** (§6.5): a writer does not offer
  one, as for its entries; the relay does not refuse it.

Checked on production 2026-11-10, as QA-1 and QA-2: QA-2 saw QA-1's move and
look; their moves of two files at once both stood; a file taken off and put
back came back unplaced; two files placed in one change of several fields
folded the same from `#O` and from the list read; a stale `prev` on `order:`
was refused `conflict: order:<d> follows <id>` and the other move stood; a
`prev` naming the newest change a reader folds, under a newer one with a wrong
`o`, was refused; that wrong-`o` change moved nothing. Conformance: C31 (§9).

**A topic is a flat lens.** Its files are its list, wherever each sits in its
team's tree and however deep. A file nested under the topic by `parent`
(§6.7 Nesting) is on the list only once it is listed. Nesting stays in the
tree.

**A listing grants nothing and moves nothing.** Who reads the listed file is
its own team's rule (§3.1). A listing is not:

- **a team's listing.** The listing §3.3 counts, when the relay refuses to
  delete a team that holds a file, is the team's `kind:30890`; an entry
  filed in a team adds nothing to it. A §3.3 move carries the files nested
  under the moved file, never the files it lists.
- **a parent.** The §6.5 archive chain never walks a list.
- **a membership.** An entry is not a message in a stream, and its only `p`
  is one that tells (above), which places nobody (§11.8), so it makes nobody a
  member of the listed file or of the topic.
- **a mention.** Mentioned in and a file's activity read messages and comments
  (`kind:9`, `1111`, `40003`, §6.4). A reader that finds them by `#o` keeps to
  those kinds, so an entry never shows as one.

Checked on production 2026-10-30, as QA-1 and QA-2: QA-1's entries listing a
QA project and a document filed in another team were accepted; QA-2 found
each by `#o` and both by the topic's `#O`; the project's own changes by `#O`
and by `#a` held no entry; after QA-1's `false` entry the document's topics
folded to none while the project stayed listed. An entry filed in a team
QA-2 cannot read was returned to QA-1 by `#o` and not to QA-2. Conformance:
C31 (§9).

### 6.15 Converting a file into another type

*Added 2026-12-01.* Records
[a-file-converts-in-place-keeps-every-form-it-has-had-and-can-be-turned-back](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-file-converts-in-place-keeps-every-form-it-has-had-and-can-be-turned-back.md)
and
[a-to-do-is-a-word-of-a-highlight-and-becomes-an-issue-by-converting](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-to-do-is-a-word-of-a-highlight-and-becomes-an-issue-by-converting.md)
(both Miky, 2026-12-01).

A file can become another type and keep everything it has: its id, its
conversation, its short link, what is unread, what points at it and its
history. Miky asks for a To-do to become an issue; the same link opens the
issue, and what Katerina said about the To-do is under it. If it was the wrong
To-do, it is turned back in one step and nothing said in between is lost.

**A file keeps every form it has had, and one is current.** A *form* is a
first record of one type: a `kind:30851` for an issue, a `kind:30852` with its
`k` for a named type (§6.1). Each form has its own address (kind, author, id);
every form of a file holds the file's id. The file's earliest first record is
its first form, and the one its `form` field names is current; a file whose
`form` was never set is its first form.

**A convert is one change.** Converting, and turning back, is a `kind:1851`
like any several-field change (§6.2), so it is one entry in the file's
history with who signed it, when, and its note (an agent's says who asked,
§6.2):

```
kind: 1851
content: "Miky asked to make it an issue."
tags: ["a", <the current form's address>] ["O", <id>] ["K", <the current form's type>]
      ["set", "form", <the target form's address>, <prev>]
      ["set", <field>, <value>, <prev>] …          the values the target form shows
      ["h", <the file's team>] ["ts", <ms>] ["A", <new parent>] ["stage", "status", <stage>]
```

`["A", <new parent>]` only when the convert sets the target's parent field
(an issue's `project`, its `movedBy` field) to an address: it is a move, so it
names the new parent twice (§7.3), and the issue is found under its project.

- It is taken whole or refused whole. A turn-back is the same change naming an
  earlier form's address, so a file can go back and forth for ever, by anyone
  who may edit it, its first author included.
- The writer maps the values: it sets every value the target form shows
  (`title` and `status` included), from the type directory's mapping for the
  pair ([TYPES.md](TYPES.md)), and clears one that no longer applies with an
  empty value. **Readers never map**: they fold the fields as for any file.
- **A form the file has not had yet** gets its first record just before the
  convert: `d` the file's id, `h` the file's team, `k` on a `30852`, and
  `writers` exactly as the file's first form has it, and nothing else: no
  `title`, `a`, `ref` or `set`, and empty `content`. It counts for nothing
  until a `form` change names it. Creating is two writes, as for any file
  (§6.1), and a first record no `form` change names is ignored by readers.
- **A relay that predates converts** refuses the new form's first record as
  "One id, one file" says. The app then tells the person the file cannot
  change type there, and never writes the target type under a new id: that
  would be another file, without the conversation, the link or the history.

**What the relay checks**, and only this; it never checks a list of types
(record
[a-types-declaration-changes-how-files-are-found-never-what-is-accepted](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-types-declaration-changes-how-files-are-found-never-what-is-accepted.md)):

- A first record whose id a file already holds is accepted only as a new form
  of that file: the same `h`, the same `writers`, no seeds, a signer who is a
  member of the file's team, and a file not deleted (§6.5). A file filed by an
  old `buzz-channel` tag alone, with no `h`, takes no new form. Its tags are exactly
  `d`, `h`, `k` on a `30852`, and `writers` when the file has it: no
  `buzz-channel`, `p` or other tag. Its `created_at` is later than the file's
  first form's, so the first form, and who created the file (§11.8), never
  change. Its kind is one the relay serves only to the file's team: a `30850`,
  which every member of the workspace reads (§6.13), is never a form of a
  file, and a project takes no other form, since a convert never changes who
  reads a file. **A file has at most one form of each type**: a type it has
  had is converted back to, never written again. Anything
  else is refused as "One id, one file" says (§6.1), and a mismatch says
  `form-mismatch` (§3.3) to a member of the file's team. A channel's id is
  never a file's.
- **A named type into another named type** needs a form by another author:
  a `30852`'s address holds no `k`, so the same author's second `30852` on the
  id would be the first one written again (§6.1). No app offers such a
  convert yet.
- A `form` change is accepted only when its value is the address of a first
  record of the same id, it follows the current `form` change by `prev`, its
  signer is a member of the file's team, and the file is not deleted. Two converts at once:
  the second is refused `conflict: form follows <event id>` (§6.2).
- **A convert never changes who reads a file or which team it is in**: every
  form carries the file's `h`, and the file's readers are that team's.

**Each field is one line per file, across its forms.** The relay keeps each
field's current change by the file's id, whichever form wrote it, and `prev`
names that change. So a `title` set while the file was a To-do is the change
the issue's next `title` follows. A field never changed starts its line at
the file's first form: its first change names that form's first record as
`prev`, whichever form it is written under; a later form's first record
starts no line. A change whose `a` is a form that is not
current is refused `conflict: form follows <event id>`, so a tab that still
shows the old form reads the file again before it writes (§6.2). A
`member:<P>` or `follow:<P>` change, a comment and a read marker are
accepted on any form's address: they are about the file, whichever type a
tab shows, and a comment typed in a stale tab is never lost.

**Nothing set on a file is removed.** No event is removed by a convert, and no
field's line is cut. A field only the other form knows (a To-do's `word` and
`about`, an issue's `assignee`) stays current and unseen, shows in the file's
history, and is read again when a form that knows it is current. A field both
forms know is one line: the convert writes its new value, and the old one is
in the history. A turn-back sets a shared field whose value means nothing in
the target's vocabulary back to the value it had when that form was last
current (`status`: an issue's `todo` is no signal status); one that does
(`title`) keeps the edits made in between.

**Reading a converted file.**

- **By its id**, a file is all its forms: `#d` across the file kinds, `ids`,
  `#O` for its changes and comments, `#o` for what points at it. A reader
  takes the current form from the `form` field and draws that type.
- **An address of any form names the file.** A change (§6.2), a comment
  (§6.4), a read marker (§11.6), a link (§7.7), an embed (§13) or a mention
  whose address is the address of any form of the file holding its id is
  about that file. NIP-22's `P` on a new comment is the author of the address
  in its `A`.
- **`K` says the type the file had when the change was written**, and `#K`
  finds a change by it. A reader of a type's changes by `#K` keeps only those
  whose file's current form is that type, as it keeps a signal only while
  its `about` is a file it asked about.
- **Lists show a file under its current form only.** A read by kind, `#k` or
  `#h`, a list read and its catch-up (§6.13) return a first record only while
  it is its file's current form; search (§6.13) finds a file as its current
  form only, by the fields it has as a whole, whichever form set them. Reads
  by `#d`, `ids` and `#O` return every form, for the history. The times read
  answers every form its filter picks, current or not, as it answers a
  deleted file: a times answer only grows, and a reader takes which form is
  current from the `form` field.
- **Who created a file** (§11.8) is the author of its first form, never of a
  form a convert added.
- **A `ref` stays taken.** A ref held by a file whose current form is not an
  issue still counts when the next one is numbered, as a deleted issue's does
  (§6.5, "Finding a team's deleted files"), so converting it back brings back
  no duplicate.

**Which converts an app offers** is the app's, from the type directory
([TYPES.md](TYPES.md)), which names a mapping for each pair it describes; the
first is a To-do into an issue. Whether any type may become any other freely,
each type states its own conditions, or a file only grows, and whether who a
file is on, what it sits under and its short handle become shared names, are
not decided: they belong to the shaping of "Transforming file types".

**Where it stands (2026-12-02).** The relay accepts a convert and refuses a
wrong one (buzz#75). Probed on production as QA-1 in a private team QA-2 is not
in: a To-do converted into an issue, its next change as the issue followed the
convert, and a change on the old address was refused `conflict: form follows
…` while a comment on it landed; a turn-back and a second convert were
accepted, and the second of two turn-backs on one `prev` was refused; a list of
the team's issues showed the file only while it was an issue, a list of its
signals only while it was a To-do, and a read by its id returned both forms,
every change and both comments. A form in another team, one carrying a title,
and a project form were refused `form-mismatch`; QA-2's convert and form were
refused as not a member. `@estiva-app/interop` and Ship, Peek and Leaf follow
this section in the project "A To-do becomes an issue"; until they do, no app
writes a convert.

### 6.16 A suggested change

*Added 2026-12-04. Decided 2026-12-04 (Miky): a suggestion is its signer's own
statement beside the file, an accept is one change that names it, a no is
signed and kept, and anyone who can change the file may suggest* (why:
https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-suggestion-is-a-signed-statement-beside-the-item-and-an-accept-is-one-change-that-names-it.md).

A **suggestion** says that a file should change, and why. It is a `kind:1853`
*about* the file, never a field of it: a file's fields stay what its changes
set (§6.3), and a reader folds no suggestion into them. One side proposes, such
as an agent recording a To-do, a loop that thinks an item is outdated or a
person; a person accepts with one press, and the app they pressed it in writes
the change, signed as them.

```
kind: 1853
content: "This project made the chip, so the fix belongs here."
tags: ["a", <the file's current form's address>] ["O", <id>] ["K", <its type>]
      ["h", <the file's team>] ["ts", <ms>]
      <the answer, below>
```

- **`a`, `O`, `K`, `h` and `ts` are a change's** (§6.2): the same file, named
  the same way, in the same team. `O` and `K` MUST be present.
- **`content` is the reason**, in the signer's own words, plain text as a
  change's note is. It MUST NOT be empty: a suggestion with no reason is not
  shown.
- **The kind is regular**, so every suggestion is stored and none replaces
  another on the relay.

**The answer is what should become true, never a ready change.** The change a
person's accept signs cannot be written ahead of time: a convert's `form`
names the accepting signer's own address, a ref is the next number at that
moment, and each `prev` is the field's current change then (§6.2, §6.15). So a
suggestion carries only:

| tag | proposes |
| --- | --- |
| `["set", <field>, <value>, <based on>]` | that field at that value. With `["stage", <field>, <stage>]` after the `set`s when the field is staged, and the `p`, `o` or `A` the same change would carry (§6.2) |
| `["form", <type>, <based on>]` | converting the file into that type (§6.15), by the type's name. The values the new form shows are the writer's to map at accept time (TYPES.md) |
| `["A", <address>]` | with a `form`: the parent the converted file goes under, by its full address. A parent is always named absolutely, never as "the one it is about now", so a file that moved since is not accepted into a place nobody suggested |
| `["new", <type>, <title>]` | with a `form`, in place of `A`: a parent that does not exist yet, of that type, with that title. Whoever accepts makes it first, in the file's team, then converts into it |
| `["based", <field>, <based on>]` | nothing: it names a field the answer rests on without setting it, and the suggestion lapses once that field has changed. A To-do's place rests on its status and its form (TYPES.md), so an answer through the other one retires the suggestion even when the app that wrote it added no marker |

`<based on>` is the id of the change that field followed when the suggestion
was written, as a `prev` is (§6.2), or `""` when no change had set it; for a
`form` it is the file's current `form` change, or `""` for a file never
converted. A reader treats the id of the file's first record the same as
`""`: a field read names that record for a field no change has set. A
suggestion names at least one `set` or one `form`, and at most one
`form`. TYPES.md lists the answers a type's suggestion may propose; a reader
shows an answer it does not know as the suggestion's reason alone and offers no
accept for it. An answer is known only as a whole (*added 2026-12-07*): a
reader that knows some of its tags and not others does not know it, so it never
accepts part of what was suggested.

**Accepting is one change that names the suggestion.** The accepting app works
out the real change from the answer at that moment (the mapped values, each
field's `prev`, a new form's first record, a new parent), and the person signs
it as any change (§6.2). That change carries, after its other tags:

```
["e", <the suggestion's id>, "", "accepts"]
```

An `e` with no marker, or another marker, says nothing about a suggestion. The
marker accepts only on a change that makes the suggested change: one that sets
each suggested field to the suggested value, and sets `form` when a convert
was suggested. On any other change it says nothing, so no suggestion reads
accepted while its file never moved. When accepting takes several writes (a
new parent, a new form's first record), the marker goes on the one change to
the suggested file. One press that accepts several suggestions naming the same
new parent (the same type and title) makes that parent once and converts each
file into it; each change still names its own suggestion. The note of that
change is the accepting person's own; it does not repeat the suggestion's
reason.

**A no is signed and kept**, in one of two ways:

- **Another answer.** A change to the file that sets a field the suggestion
  would set, or converts it, to something else, SHOULD carry
  `["e", <the suggestion's id>, "", "declines"]`.
- **Turned down on its own**, when the file itself does not change: a
  `kind:9101` (§6.4) with `["h", <the file's team>]`,
  `["e", <the suggestion's id>]`, `["t", "suggestion"]`,
  `["action", "declined"]` and `ts`; the note, when there is one, is its
  `content`. A `9101` whose `t` is `suggestion` is no thread's resolution, and
  one whose `t` is `resolution` says nothing about a suggestion.

**An undone no is deleted** (*added 2026-12-10*, HIGH-6; record
[an-app-that-uses-a-signal-lists-it-on-its-own-file-and-the-add-counts-for-that-files-readers](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-app-that-uses-a-signal-lists-it-on-its-own-file-and-the-add-counts-for-that-files-readers.md)).
Whoever signed a `9101` turning a suggestion down may delete it with a
`kind:5` (§6.5), and the suggestion reads as it would without it, *waiting*
again unless something else answers it. An undone no was never a no. The
suggestion itself stays undeletable.

**An undone add is a second change** (*added 2026-12-10*, HIGH-6; Miky at its
`/land`). When the suggestion only lists a file (below), whoever signed the
entry that accepted it may undo it with a change of their own on the same
field: `value` `false`, `prev` the entry, and `["e", <the entry's id>, "",
"undoes"]`. The file keeps both changes (§6.5, nothing is deleted). A reader
reads the suggestion as *waiting* again and the list as it was before the add:
the pair is left out of the field's current entry when a suggestion's `based`
is compared. An undone add was never an add. Only the entry's own signer
undoes it so.

**A suggestion that a file list another** (*added 2026-12-10*, HIGH-6) is the
way an app is offered a signal to use (§6.14). Its answer is
`["set", "lists:<d>", "true", <based on>]`, and it carries `["o", <d>]` as the
entry would. Accepting it is the entry itself (§6.14), with the `accepts`
marker. Beside the states below: a suggestion whose listed file is deleted is
not shown, and shown again if it is restored; and the relay refuses one
(`source-readers`, §3.3) whose `lists:<d>` names a file that some reader of the
`1853`'s team could not read, so a signal is never offered where its words
would reach people who cannot read its page. It refuses a project's own entry
the same way: a `1851` on a project or an issue (its `a` names a `30850` or,
*since 2026-12-11* (HIGH-7), a `30851`, whatever its `K` says) setting
`lists:<d>` to `true` whose file some reader of that file's team could not read, whoever
signs it; one setting it to `false` is never refused, so a list can always be
emptied. Its `content` is a short why in
its writer's own words (why the signal bears on this file), never the signal's
words; an app shows the signal's title from the signal itself. The relay
checks readers once, when the suggestion arrives: the why stays readable by
the file's team even if the signal's team later turns private. How long an app keeps offering one nobody answered
is the app's (Ship: 30 days), not a state.

**Its signer takes it back with a signed statement**, never a deletion: a
`kind:9101` signed by the suggestion's own signer, with
`["h", <the file's team>]`, `["e", <the suggestion's id>]`,
`["t", "suggestion"]`, `["action", "withdrawn"]` and `ts`. A suggestion is kept
for good, as a change is (§6.5): the relay refuses a `kind:5` that names one
and a `1853` that carries an `expiration`, so the answer a person signed still
names what was suggested, and why.

**What a suggestion reads as**, the first of these that holds:

| state | when |
| --- | --- |
| *accepted* | a stored change to the same file (its `O` is the suggestion's) carries the `accepts` marker for it and makes the suggested change, as above. Accepted by that change's signer, at its time. It stays accepted if the file is later changed again, or converted back, and if its signer takes the suggestion back |
| *declined* | a stored change to the same file carries the `declines` marker for it, or a `9101` with `action` = `declined` names it, filed in the file's team. Declined by its signer |
| *withdrawn* | its own signer's `9101` with `action` = `withdrawn` names it, filed in the file's team. It is not shown |
| *replaced* | the same signer wrote a newer suggestion about the same file that sets, or is `based` on, at least one of the same fields, or both name a `form`, in §6.3's order. It is not shown. Two suggestions about different fields of one file (a project asked to list two signals) both stand (*per field since 2026-12-10*, HIGH-6) |
| *lapsed* | a field it would set, or one it is `based` on, is no longer at the change it was based on, or the file's `form` is no longer at its `form`'s. A change to any other field, a comment, or an edit to the file's text does not lapse it. So does a suggestion whose `A` names a file that is deleted, archived, or not in the suggested file's team (a convert never changes the team); and, for a `set` whose value its type defines by that parent (TYPES.md names which), one while that parent does not offer the value (*added 2026-12-07*). A lapse never reads any file but the suggested one and the one its `A` names, and one that rests on the parent holds only while it does: the parent restored or the value offered again, the suggestion waits again |
| *waiting* | otherwise |

An answer counts only from a signer its company lets answer (**Who**, below):
a marker or a `9101` from anyone else says nothing.

Only a *waiting* suggestion is offered for accept. An accept and a decline of
one suggestion are told apart by this order, not by time: an accepted one stays
accepted. A marker on a change to another file, and a `9101` filed in another
team, change nothing. Suggestions on a deleted file are not shown.

**Who.** Anyone who may change the file may suggest a change to it, person or
agent. On a private team's front, so may anyone who may comment there, though
only the team's members change the file (§3; *added 2026-12-08*, PRI-3). **Who may answer one, by accepting it or by saying no, is each
company's own rule**, as for a signal's status (TYPES.md): the protocol
carries who signed the answer, and a reader weighs it by that, so a no from a
signer the rule does not let answer hides nothing from anyone. An app MUST NOT
write an answer without a person's press unless its company's rule allows it,
and an agent that suggests never accepts its own suggestion for a person. Only
its own signer takes a suggestion back.

**The relay** takes a `1853` as it takes a change: its signer may write in its
`h`; the `h` is the file's team; its `a` is the address of the file its `O`
names and that form is current; its `K` is that file's type; the file exists
and is not deleted. It refuses with the same reasons (§3.3). It does not read
the answer, the `based on` ids or the markers: those are the readers'. It
serves a `1853` only to those it serves the file's changes to, and it keeps
one for good: a `kind:5` naming a `1853`, and a `1853` with an `expiration`,
are refused.

**Reading.** An app asks for the suggestions on the files it shows with
`{kinds:[1853], "#O":[<ids>]}`, beside the read that brings those files'
changes, and reads the markers off the changes it already has. It then asks
for the statements about those suggestions with
`{kinds:[9101], "#e":[<the suggestions' ids>]}`: the ones turned down on their
own and the ones taken back. An app that has not made that second read MUST
NOT offer an accept, since it cannot tell a waiting suggestion from one a
person already turned down. An app that does not know the kind shows the file
alone.

Checked on production 2026-12-04, as Claude (an agent), QA-1 and QA-2. Claude
recorded four To-dos in a team, each with a suggestion, and the relay took all
four. It refused one whose `a` named a form the file no longer has, one
carrying an `expiration`, a `kind:5` naming a stored one, and one about a
deleted file. QA-1 accepted two with a change of their own carrying the
`accepts` marker (one To-do became an issue, one was turned down) and both then
read accepted by QA-1; a third, whose To-do QA-1 changed without the marker,
read no longer offered; the fourth read waiting. In a private team, QA-1 (a
member) read its suggestion and QA-2 (not one) read none. Written and read
through `@estiva-app/interop` 0.130.0 and Osnova's agent 0.46.0; no app draws a
suggestion or offers an accept yet.

---

## 7. Cross-app interoperability: the projection manifest

This is the new protocol. NIP-89's `kind:31990` says how to **open** an object
in its owning app. It says nothing about how to **render** one inline, or what
another app may **do** to it. This section adds both.

> **The owner defines the projection.** The publishing app decides which of its
> fields matter; the consuming app decides how they look.

An app that publishes objects other apps should render MUST publish a
`kind:31990` handler information event whose `content` is a JSON document with
`projections`, and with `records` **if and only if it has change events**.
An owner or admin adds the app's key to the workspace first; until then a relay
refuses its manifest (§2.1).

`31989` / `31990` MUST be global — not scoped to any team. Discovery has to
work before you are a member of anything.

**Some kinds have no handler, by design, and it is not an error.** The bare
file (§6.7), the team (§3.2), the comment (`kind:1111`, §6.4) and the chat
message (`kind:9`, §6.4) are owned by no app; each one's projection is written
in this document and a consumer MUST resolve it from here rather than from the
relay, ignoring any `31990` that lists the kind. A consumer that treats "no
handler found" as "cannot render" will render a team's topics, the team
itself and every linked message as nothing. Each of them opens in the generic
app declaring the `conversation` aspect (§7.8).

**Following a manifest.** An app republishes its manifest when it renames a
choice, moves its links or adds a type. A consumer that is open SHOULD show the
new one within five minutes, without being reloaded, and MUST follow an app
added or removed that fast (§2.1). The advised way is one request kept open
(§5):

```json
["REQ", "<id>", {"kinds":[31990,13534],"since":<opened>}, {"kinds":[5],"#k":["31990"],"since":<opened>}]
```

`<opened>` allows for a publisher's clock being behind by as much as the relay
accepts. What arrives is a reason to read the manifests and the list again,
never the answer itself, because only the list says which manifests count. The
list also changes when a person joins or changes role: a consumer compares the
keys it holds as `app` with the ones its last read held, and reads again only
when they differ. What arrives while a read is out is judged once that read
lands, as the answer may be from before it. A read that fails, or comes back without the list, changes nothing
shown and is made again. A consumer that keeps no request open, or whose request
the relay closed, reads again at most five minutes apart instead.

### 7.1 `records` — how to fold this app's objects

**OPTIONAL, and this section used to say otherwise.** An app with no change
events needs no rule for folding them, and such an app exists: nothing of Peek's
folds — a topic's name is a tag the relay wrote, and a message is immutable.

A consumer **MUST** render a projection that declares no `records`, treating
every `fold` slot as absent and falling through to its `default`. It MUST NOT
refuse the projection. Refusing renders the object as *nothing*, which §7.5's
argument covers exactly: a blank object is indistinguishable from one the reader
may not be allowed to see, and reports *"that app is broken"* about an app that
published a correct manifest.

> **This was wrong in the reference implementation first, and in the same
> direction.** Both resolvers required `records` and returned null for the whole
> projection. It survived because Ship was the only app that had ever published
> a manifest and Ship folds — so the requirement was never exercised against an
> app that does not. Fixed in the runtime during PRO-6; corrected here because
> **the specification is what a stranger implements from**, and a stranger
> following the old text would have built the same failure.

When an app *does* have change events, it MUST declare this. A consumer cannot
fold without being told how, and leaving it to convention means every consumer
invents its own rule — they disagree the first time two changes land in one
second, which is the common case rather than the rare one.

```json
"records": {
  "changeKind": 1851,
  "targetTag": "a",
  "fieldTag": "field",
  "valueTag": "value",
  "order": ["ts", "created_at", "id"],
  "rule": "last-write-wins-per-field",
  "orderingTrust": "ts is epoch-ms and MUST be ignored unless it agrees with created_at to the second",
  "hiddenWhen": { "field": "archived", "equals": "true" }
}
```

### 7.2 `projections` — how to render an object

A projection names a widget and fills its slots, and MAY name what one of its
objects is called (`noun`, §7.9). A slot draws its value from exactly one
source:

| Source | Meaning |
| --- | --- |
| `{"tag": "title"}` | a tag on the root event |
| `{"field": "content"}` | a top-level event field |
| `{"fold": "status", "default": "todo"}` | a field produced by folding change events |
| `{"fold": "lead", "tag": "lead"}` | folded, **seeded** from a root tag |
| `{"fold": "description", "field": "content"}` | folded, **seeded** from the event body |
| `{"children": {"kind": 30851, "via": "a", "limit": 200}}` | child objects, found by the tag **on the child** that names this one |
| `{"children": {"kind": 30851, "via": "a", "movedBy": "project"}}` | the same, where a child **moves** by a change to the named field (below) |
| `{"children": {"kind": 30842, "via": "a", "movedBy": "parent", "anyParent": true}}` | the same, where a child of this kind names its own parent with its `via` tag, **of any kind**, as a bare file does (§6.7 Nesting; below) |

**`children` is the only source that does not read the root event.** The others
answer *"what does this event say?"*; it answers *"what points at it?"* The
inversion is forced by replaceability: an addressable record is replaceable only
by its author, so a parent cannot maintain a tag listing children other people
created. The link lives on the child, written by the child's own author.

A consumer resolves each child through *that child's own projection*, which is
what makes "a card with its children underneath" compose instead of being a
special case. **Recursion depth is the consumer's budget and MUST NOT be
declared in the manifest** — the app at risk of a render loop is the one drawing
it, and a producer able to set that number could hang any consumer that trusted
it. `limit` is the producer's hint about how many children are worth fetching;
a consumer applying it MUST apply it to what it renders and not to what it
counts, or a total silently changes with the render budget.

#### `movedBy` — the field that moves a child (MAN-1, 2026-09-29)

The `via` tag is written once, on the child's root, by the child's author, and
the root is replaceable by that author alone. So a child that can change parent
— a Ship issue moved to another project — moves by a **change event** (§6.2),
and `movedBy` names the field that change sets:

```json
"list": { "children": { "kind": 30851, "via": "a", "movedBy": "project" } }
```

A consumer MUST read a child's parent in this order:

1. **The folded `movedBy` field**, when the fold holds a value for it. An
   **empty value is a move to no parent** and not an absence: falling back to
   the tag would put the child straight back under the parent it was moved out
   of.
2. Otherwise **the `via` tag** whose value is an address of the declaring kind.

The field's value is the new parent's address, `kind:pubkey:d`, or empty. A
folded value that is not an address of the declaring kind names no parent, and
a consumer MUST treat it as empty rather than as a reference to fetch.
`movedBy` is meaningful only when `via` holds an address; a consumer MUST
ignore it on a list whose child tag holds anything else.

**A `#via` read cannot see a move.** It finds the children *created* under a
parent, still finds the ones moved away, and never finds the ones moved in,
because a relay indexes single-letter tags and a move's new parent is in a
`value`. A consumer drawing a parent's children from `#via` alone MUST drop a
child whose folded `movedBy` names another parent. A consumer that does not
draws a moved issue under its old project, which is the failure this field
exists to end. **The same holds for every read that picks by first parent**
(*added 2026-11-18*): the list read and the times read with `#a`, and the
times read's `under` (§6.13), name the parent the file was created under. A
reader by any of them also reads the `movedBy` change (an issue's `project`)
and groups by it, which is why lists read a team's issues by `#h` and group
them in the app.

**So a move names its new parent twice** (FOL-45, 2026-09-30). A change to a
`movedBy` field whose value is an address MUST also carry `["A", <that
address>]`, after `ts`; a move to no parent carries none, and no other change
carries it. A consumer finds the children moved in with `{ kinds: [<change
kind>], "#A": [<parent>] }`, reads the root of each target of the child kind,
and folds it as it folds a child found by `#via`:

- **The tag is a hint, the fold is the answer.** A later move away names the
  *next* parent, so a change found by `#A` may be stale. A consumer MUST keep a
  child found this way only while its folded `movedBy` names this parent.
- **Uppercase, because `a` is the target.** A reader takes a change's first
  `a` as what it changes, and a team listing matches a change against *every*
  `a` it carries — a second `a` would fold the move into the parent itself.
  `A` is NIP-22's root scope on a comment; on a change it means only this, and
  a consumer MUST NOT query `#A` without a `kinds` filter.
- **Moves written before this carry no `A`.** Such a child is still found only
  by a read that folds every change in the team — the team's listing — or
  once it is moved again.

> **The reference implementation meets this in both reads since interop
> 0.38.0** (MAN-7, 2026-09-30). The team listing has folded `movedBy` since
> 0.36.0. A card's inline `list` (`resolveForeignObject`'s children) now folds
> each addressable child from one more read of the children's changes, made
> only when the app declares `records`, and drops a child whose folded
> `movedBy` names another parent. Measured on production, 36 of 36 issues moved
> away from a project are on no card of it. **Since interop 0.42.0** (FOL-45)
> `buildActionEvent` writes the `A` on a move, and a card's own read asks
> `#A` for its parent, reading the roots it names with the children's changes —
> no request more. Ship's and the agent's own writers carry it too.

**The move is the action whose `emits.field` is the `movedBy` field** and which
applies to the child's kind, or to its type when it is a `30852` (§7.3). Its value is an address, so a consumer SHOULD
draw it as a choice among objects of the declaring kind rather than a text box
asking a person to type `30850:<hex>:<uuid>`. A move changes the parent and
never the child's team, which is its own placement (§7.3).

The bare file declares `movedBy: "parent"` on its own list, naming the field
§6.7 defines; §6.7's rule that a bare file's parent may be of *any* kind is
unchanged, and is why its `via` tag is not matched on the declaring kind. Absent
`movedBy`, the `via` tag is the only parent, so every manifest published before
this field reads exactly as it did.

**`anyParent` — a child that names a parent of any kind.** *Added 2026-10-14
(Leaf 1; decided by Miky).* A `children` source MAY declare `"anyParent":
true`: a child of this kind names its own parent with its `via` tag, of any
kind, as a bare file does (§6.7 Nesting). With it, every "of the declaring
kind" above reads "of any addressable kind": the `via` tag, the folded
`movedBy` value and a move's `A` each name an address of any kind
`30000`–`39999`, and `movedBy` names the field without limiting the parent.
The bare file's built-in projection behaves as if it declared it; the document
is the first owned kind to declare it (§6.11).

Three rules a consumer MUST keep, as interop 0.56.0 does: only the JSON value
`true` turns it on (nothing validates a published manifest, and a string
`"false"` is not `true`); it is ignored with `match: "identifier"`; and it is
read only from the manifest resolved for the *child's* kind, so one app's
manifest cannot change where another app's files sit.

A parent of another kind declares nothing, so its own list never names these
children; a list of the same kind (a document's list of documents) still
names its own. A consumer drawing what is under a file reads it from the team's
listing (§6.7), which folds every child whatever its kind; a consumer reading
by tag asks for each child kind whose list declares `anyParent`, by `#via` and
`#A` as above. A move's target is a choice among §6.7's targets (files in the
same team's listing with the moving file's own team), not among objects of
one kind. Absent `anyParent`, nothing
above changes.

Measured on production 2026-09-29, the 1,000 newest `kind:1851`: 41 set
`project` on a `kind:30851`, and all 41 values are a `kind:30850` address.

Three rules learned from writing a consumer rather than from reading a spec:

1. A mutable field MUST be declared as a `fold`, never as a `tag`. Declaring
   status as a tag makes every consumer render an empty status forever, because
   the root event deliberately has no status tag (§6.1).
2. A slot MAY be **both** `fold` and `tag`. A project lead starts as a tag on
   the root and is later overridden by change events. Tag alone goes stale the
   first time somebody reassigns; fold alone loses the creation value.

   A fold MAY equally be seeded from `field: "content"`, and MAY name both: the
   chain is **fold, then tag, then content, then `default`**. A description is
   where this matters, because `content` is where an app puts a body — Ship
   reads an issue's as `fields.description?.value ?? event.content` and a
   project's as the same with a `description` tag in between, and neither could
   be declared until the content seed existed. The seed tag reports no content
   format (§13.4); a tag is a scalar even when standing in for a body.
3. `as: "pubkey"` marks a slot whose value is a pubkey, so the consumer resolves
   it through `kind:0` rather than printing hex.

Slots are `title` (required), `subtitle`, `status`, `meta`, `image`, `list` and
`body` — which holds structured content, in one of the models §13 specifies. A
consumer rendering `body` MUST establish which model by §13.4's rule and MUST
NOT read one as the other; rendering it as plain text is always available
(§13.5). `truncate` MUST NOT be applied to it, for the reason §13.5 gives about
constructing output from a parsed model: a slice of a block document is not a
block document, and a consumer cannot tell that what it drew is wrong.

**`subtitle` is the file's summary** (§6.12): one line of plain text under the
title. *Added 2026-10-15 (decided by Miky).* On every addressable kind
`30000`–`39999` but NIP-29's `39000`–`39009` — the file kinds among them — it
comes from
`{"tag": "summary", "fold": "summary"}` **by default**: a consumer resolving a
projection gives the slot that source, so an app's files, an outside company's
included, show their summary on cards with nothing in its manifest. A manifest
need not declare it, and **MUST NOT point it at any other source**; a consumer
ignores a `subtitle` declared otherwise on such a kind and uses the default. A
value empty after trimming whitespace is no subtitle, and a consumer draws none
(§6.12) — not an empty line. A consumer draws it as literal text with line
breaks folded to spaces, and clamps it, with no §13 model applied. A team's
`subtitle` is its `about` (§3.2), whatever its owner's manifest says. A regular
event (a message, a comment) keeps whatever its manifest declares.

The set is closed — a slot is semantic, so a consumer must know what it
*means* to render it — but it **grows**, and producers and consumers upgrade at
different times. **A consumer MUST ignore a slot it does not implement and MUST
still render the rest**; a producer MUST NOT put information only in a slot
added after `title`, `subtitle`, `status` and `meta`.

**`image` is reserved and has no producer.** No manifest in the ecosystem
declares it and no addressable kind carries a value it could name — measured
2026-09-02 and again 2026-09-10 (RATIONALE.md). It stays in the closed set
because the slot is right the moment an object grows a cover or a thumbnail, and
because removing it would change a published vocabulary for no gain. A consumer
MAY therefore implement `image` last: there is nothing to render it against, and
the absence is the ecosystem's rather than that consumer's. An object's *avatar*
is not this slot — a person's picture is reached by declaring the slot holding
their pubkey `as: "pubkey"`, which resolves through `kind:0`.

Widgets are `card`, `row`, `table`, `stat` — and a manifest may declare others, as a chain terminating in one of those. See §7.5. The consumer owns the layout.

### 7.3 Actions

A manifest MAY declare actions a consuming app can take on the object. A change to
a file is a `kind:1851` (§6.2), and a comment and a new file have kinds of their
own (below) — so **the consumer must be permitted by the identity service to sign
the kind an action emits** (§4.3).

This is a ceiling, not a grant of meaning: it says an app *may sign* the kind,
not that it decides what one means. The relay still applies its own membership
and authorization checks.

#### `alsoRead` — the kinds an action *used* to emit

An action's `emits.kind` is the single kind a consumer publishes. It MAY also
carry `alsoRead`, a list of kinds the owner has published in the past:

```jsonc
"emits": { "kind": 1111, "scope": "address", "alsoRead": [9] }
```

A consumer MUST publish under `kind` alone, and MUST read the union of `kind`
and `alsoRead`.

**Why it exists.** An app that changes the kind it emits does not move the
events it already published, and often *cannot* — a `kind:9` message is not
replaceable at all, so its history is fixed permanently. A consumer reading only
the declared kind then shows an object's newest comments and silently drops
every earlier one: a thread that begins in the middle, with nothing reporting a
problem. The migration is not a window that closes, it is the steady state.

**Why it belongs to the owner.** The consumer could hardcode the old kind, and
that is worse in two ways: it puts a fact about one app's history in every other
app, and it does nothing for the next app that migrates. The owner is the only
party that knows what it used to publish.

Absent `alsoRead`, a consumer reads exactly one kind, so every manifest
published before this field behaves unchanged.

Ship's move of comments from `kind:9` to NIP-22 `kind:1111` is the case this was
written for, and Peek implements it as `commentKindsOf`. Ship then migrated that
history instead (CON-20) and withdrew the field (SHI-28, 2026-09-30).

#### What an action declares

Stated here because a consumer builds the event from the declaration alone, and
until MAN-1 the rules below lived only in the reference implementation.

```jsonc
{
  "id": "add-issue",
  "label": "Add issue",                  // a button caption
  "description": "File a new issue…",    // prose for a caller choosing between actions
  "effect": "writes",                    // "safe" | "writes" | "destructive"; absent means unknown
  "appliesTo": "30850",                  // what it is offered on: a kind's number, a named type's name, or a list of them (below)
  "emits": { "kind": 30851, "setTag": "a", "toAddressOf": "self" },
  "input": {
    "type": "object",
    "properties": { "title": { "type": "string" }, "description": { "type": "string", "target": "content" } },
    "required": ["title"]
  }
}
```

An action is one of four shapes, decided in this order:

| shape | declared by | the event |
| --- | --- | --- |
| **deletion** | `emits.field: "deleted"` on a file's change kind | the `deleted` change, value `true`, with its `prev` and `h` (§6.5). Offered on files only (below). Takes no value, and a consumer asks to confirm it |
| **creation** | `input.type: "object"` with `properties`, and `emits.kind` one of `30840`, `30842`, `30850` and `30851` (below); `setTag` is `"a"` or absent | a new root of `emits.kind`: a fresh `d` if addressable, one tag per property, the team tag, `[setTag, <object's address>]` when `toAddressOf` is `"self"`, and one `["p", <key>]` per distinct person a `pubkey` property names |
| **change** | `emits.kind: 1851` and `emits.field`, one an app may name (below); on a file, under `records` whose tags are `a`, `field` and `value` | a `kind:1851` carrying the fold rule's target, field and value tags (§7.1), `h`, `ts` when the rule orders by it, and `["p", <value>]` when the input is `pubkey` and the value is not empty |
| **comment** | `emits.kind: 1111` and `emits.scope: "address"` | NIP-22 `kind:1111` naming the object (§6.4) |

**Of the actions a manifest declares, a consumer offers these four and nothing
else** (*added 2026-12-22*). The protocol's built-in actions, such as a team's
(§3.2), are offered as their sections say. A declared action that is none of
the four MUST NOT be offered, and nothing is written for it; the manifest's
other actions are offered as usual. A button on a card then means the same few
things in every app, whoever declared it: change this file, comment on it,
delete it, or make a new one. What follows for an app builder:

- **Delete is offered only on a file.** A deleted file is marked and can be
  restored (§6.5), so Delete means the same in every app. An app that keeps
  something that is not a file offers its deletion in the app itself.
- **A change names a field with no `:`** (§6.2). Fields with one are the
  protocol's, and each has its own way of being changed: a person is added in
  the members list, a file is put on a topic's list. Nor does it name `form`,
  which converts a file (§6.15). Name your own field with a dot:
  `"field": "acme.salary-band"`.
- **A creation's property is named as a tag**, since its value is written to the
  tag of that name (below): two or more letters, digits, `.`, `-` or `_`,
  starting with a letter. It is a field's name, such as `title`, and never a
  tag this document uses for something else, such as `prev`, `stage` or
  `writers`. A dotted name never meets one.
- **A creation makes a topic, a document, a project or an issue.** It cannot
  yet make a file of a named type (`30852`, such as `acme.invoice`): that
  type's first record says its type and carries its values in `set` tags
  (§6.1), and a declaration has no way to say either yet. Make one in your own
  app; other apps can then show it from your manifest (§6.1).

**An action is picked for a file by the name its manifest opens the file by**
(*added 2026-12-23*). `appliesTo` holds one or more names, each a string: the
kind's number for the four base types (`"30851"`), the type's own name for a
`30852` (`"acme.customer"`, §6.1), or `"39000"`, a team. It is the same key the
manifest's `projections` uses. A consumer reads the file's kind, type and
address together, as the file is now (§6.15), and MUST offer an action only
when `appliesTo` holds exactly that name, case included:

- `"30852"` is the kind every named type shares, so it names none of them and
  matches no file. An app with two types says which one each action is for, and
  a change meant for a customer is never offered on a signal.
- A base type is named by its number: `"osnova.issue"` matches nothing.

**Whose manifest counts.** A change and a Delete on a file come only from the
manifest of the app that opens it (§6.1, §7). A comment comes from no manifest:
where a consumer opens files and shows their conversation, it MUST offer one on
every file it opens that is not archived (§6.5), declared or not (§6.4; *corrected 2026-12-27*,
this said a comment was the opening app's too), and MUST read `kind:1111`.
What that app's manifest declares adds only its label and its `alsoRead`. The
`id` `comment` is kept for it: an action with that `id` that is not a comment
MUST NOT be offered on a file, whichever app declares it. Any other app the
workspace added may offer one thing there: a creation of a kind it draws itself,
such as "New issue" on a customer. A change it declares for another app's type
MUST NOT be offered. This is about what the other apps offer: an app that adds
its own properties to a type it does not open changes them on its own screens
([a type is a shared meaning any app extends](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-files-type-is-a-shared-meaning-any-app-extends.md)).
A file no added app opens takes a comment and nothing else (§7.11).

**An action's `id` is its own.** Each `id` in a manifest MUST be used once,
across all its types, because a consumer names the action to build by it alone.
Of two with one `id`, a consumer offers and builds only the first.
The field an action changes is `emits.field`, a fixed name: renaming the
action's `label` changes no file.

**An app shows what it cannot change** (*added 2026-12-23*). An input's or a
property's `type` is its **kind of value**. Two are defined, `"string"` (also
when `type` is absent) and `"pubkey"` (below); `"object"` is a creation's form.
`format` never names a kind of value: it says how prose is written (below). A
value a consumer cannot offer rightly is one whose `type` it does not know, such
as `"date"`, or whose `enum` names a vocabulary the manifest does not carry,
whatever choices the company's own layer holds for that field (§7.4):

- **On a change**, a consumer MUST NOT offer the action or write it, and MUST
  NOT fall back to a text box: it would put words where the app keeps something
  else. It SHOULD show the field's current value, with no control.
- **On a creation**, it leaves out such a property when it is optional, and
  MUST NOT offer the creation when `required` names it.

So a new kind of value can be added here later without an older app writing
nonsense into it, and an app that waits for one still has its field shown.

`actionProblems` in `@estiva-app/interop` names what will not be offered of one
action, and `manifestActionProblems` of a whole manifest, a repeated `id` and
a name its `projections` do not open included; run it before you publish.

**Delete is declared as what it writes** (*decided 2026-11-20*, record
[every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file.md)).
A listing declares Delete on a file as a change of its `deleted` field, as
Archive is a change of `archived`; a change action with `emits.field:
"deleted"` is a deletion, takes no value and is confirmed. A consumer reads an
older listing's `emits.kind: 5` on a file the same way and writes the
`deleted` change, never a `kind:5`, which the relay refuses (§6.5).

**A property's name is the tag its value is written to**, unless it declares
`target: "content"`, when its value is the event's `content`. At most one
property may target `content`; a consumer MUST refuse a declaration with two,
because the second would silently replace the first. `input.enum` (or a
property's `enum`) names a vocabulary (§7.4) the value MUST come from — the
owner cannot enforce it, so the consumer checks. An empty property is omitted,
not written as an empty tag.

**A creation's text is its first change** (*added 2026-11-18*, §6.1). On a
creation, the property that targets `content` is the new file's text,
not the root's `content`: the consumer writes the root with empty `content`,
then, when the property has a value, a second event, the `kind:1851`
`description` change with `prev` the root's id, as §6.10 writes it. The rule
below for several events holds: a refused root stops it. The declaration's
shape does not change, so a manifest that declares `"target": "content"` on
`add-issue` means this on every relay; the relay refuses a root that carries
it (`text-is-a-change`, §3.3).

**A staged vocabulary brings its stage** (*added 2026-10-30*). When the
vocabulary an `enum` names is staged (§7.4), the consumer writes the chosen
option's stage with it, as §6.2's `stage` tag, after every other tag. No
declaration key asks for it: the vocabulary's stages are the request. The
options a consumer offers, and so the stage it writes, come from the layers
of §7.4, the company's own over the listing's. The company's layer for an
action is found from the type of the file it applies to and its `emits.field`
(or the property's name, on a creation): the company's file for that type, its
`property:<field>` (§7.4). It is never found from the name the manifest gives
its vocabulary (`issueStatuses`), which is that app's own word and means
nothing to another tracker (*added 2026-11-16*). A creation action that sets a
staged property writes `["stage", <property>, <stage>]` on the root, last.
A file created without one reads the listing's default (§6.3).

**`type: "pubkey"` names a person** (SHA-28, decided 2026-10-05), on a scalar
input or on a property. Its value is a person's key as 64 lowercase hex, or `''`
to clear the field. Every writer — the owner's own included — adds exactly one
`["p", <key>]` for each person it names, because the value tag is not indexed
and §11.8 makes a person a member of a file by that `p`. A consumer MUST refuse
any other value (an npub, upper-case hex) rather than write it without the
`p`: it would fold as the field's value and make nobody a member. There is no
opt-out; a person named by mistake leaves the file themselves (§11.8).

An action MAY produce more than one event (`listed`, below). A consumer MUST
publish them in the order given and stop at the first refusal, because each
later event assumes the earlier ones were accepted.

#### `placement` and `listed` — where a new object lives, and the command that follows (MAN-1)

A Ship project is not filed in its team the way an issue is. Its record
carries `buzz-channel` instead of `h`, so the relay stores it globally and
anybody can discover the project without being admitted to its channel (RFC 0.3
§4.2). And it is then **named** in its team with a `kind:1852`, because a
team with state (`kind:30890`) lists only what its state names and filing
never updates it. Neither could be declared, so `add-project` could not be.

```jsonc
"emits": { "kind": 30850, "placement": "buzz-channel", "listed": true }
```

**`placement`** — on a creation only — is the tag the new root names its team
with: `"h"`, the default, or `"buzz-channel"`. Those are the two tags a relay
indexes for a team's containment read and the two a consumer reads an
object's team from (`h` first), and a consumer MUST refuse any other value: a
root naming its team in a tag nothing reads belongs to no team. `buzz-channel` changes where the *record* lives and nothing else: the
changes, comments and children of that object still carry `h`, naming the
team the root's `buzz-channel` names. **`buzz-channel` is only for an open
team** (*added 2026-12-07*, PRI-2): a record stored globally would show
outside a private team, so the relay refuses one naming a team that is not
open (`other-room`, §3.3), and a consumer placing in a private team writes
`h`, whatever `placement` says.

**`listed: true`** says objects of this action's kind are named in their
team's state, so writing one is followed by a team command (RFC 0.4 §4):

- **On a creation**: publish the root, then — **only if the team has state** —
  a `kind:1852` with `op: add` naming the new address, in the team the root
  was placed in. A team without state lists by containment and already shows
  the root; a command against it would emit state listing only this one object
  and hide everything else filed there.
- **On a deletion of a file**: publish the `deleted` change, and nothing
  else (§6.5). Every team's list keeps the file, and a reader skips it while
  it is deleted, so a restore puts it back in its place.

Whether a team has state, and which teams name an object, MUST come from a
read of `kind:30890` and never from a guess — a wrong guess is silent loss. A
consumer that cannot read them MUST NOT offer a `listed` action; publishing the
root alone creates an object its team does not show, and reports success.

Measured on production 2026-09-29: 24 of 34 `kind:30850` carry `buzz-channel`
and 10 carry `h` (older records, which never move); 0 of 452 `kind:30851` carry
`buzz-channel`. Of the 24, 20 are named by an `op: add` and 4 by none — objects
in no team's listing, the failure `listed` is for. Of 5 `kind:5` naming a
`kind:30850`, 4 were followed by an `op: remove`.

#### `format` — a field whose value is prose (MAN-1, RIC-13)

Ship writes a description as a block document (§13.3) with
`["content-format", "estiva-blocks-1"]`, and nothing in a declaration could say
so: a consumer saw `{"type": "string"}` and drew a one-line box. A field is
declared as prose with a **format on the declaration, not a new type**, because
the wire value is a string either way:

```jsonc
// a creation: on the property that targets content
"description": { "type": "string", "target": "content", "format": "estiva-blocks-1" }
// a change: on the scalar input
"emits": { "kind": 1851, "field": "description" },
"input": { "type": "string", "format": "estiva-blocks-1" }
```

`format` names the richest model the owner accepts for this value. It does not
make the value mandatory, and it does not refuse a plain one:

- A value **written as a block document** carries the `content-format` tag with
  the declared format — on the event that carries the value: for a creation,
  the text's first change (above), never the root; on the change for a change, where it describes `value`. The tag is
  per event (§13.4), so a change's tag describes that change alone.
- A value **written as plain text** — from a consumer that drew a text box, or
  one that does not know the format — carries **no tag**, and is §13.2 marker
  text, which §13.4 obliges every reader to accept permanently. So a consumer
  that ignores `format` still publishes a correct event.
- A consumer MUST NOT put the tag on a value it did not produce in that format,
  and MUST NOT write a format it does not implement. A reader decides the model
  by the tag alone (§13.4), so a wrong tag renders JSON at a person, or a
  paragraph as nothing.
- A block document carrying `attachment` blocks carries one `imeta` per file,
  as §13.3 requires of every event holding one.
- On a creation, `format` is meaningful only with `target: "content"`: a tag is
  a scalar (§7.2), and an event has one `content-format`. A consumer MUST ignore
  `format` on a property written to a tag.
- A consumer that writes a prose value, as a block document or as plain text,
  also writes the membership change that adds each person the value names and
  the value it edited did not, and puts no `p` for them on the event (§11.8
  *A mention in a file's text*, §13.1; *added 2026-10-20*, WBD-2).

A consumer SHOULD draw a prose field as a block editor and MAY draw a
multi-line text box. Two formats are defined: `estiva-blocks-1` (§13.3), the
one a `describe` action declares today, and `estiva-html-1` (§13.7), which no
shared action writes yet: an Artifact's text is changed only by the app or
agent that saves it.

**A summary is not prose** (§6.12, 2026-10-15). The action that changes it
emits `{ "kind": 1851, "field": "summary" }`, and its input is a plain string
that declares **no `format`**; a consumer finds it by `emits.field ===
"summary"`, never by its `id`, and draws a short text box. A creation takes a
summary as an optional `summary` property, written to the root tag of that
name. The bare file's built-in projection declares it as `summarize`, beside
`rename` (§6.7); an app owning a file kind SHOULD declare one the same way, or
a consumer offers no way to change that kind's summary.

**Declaring a field's action shares that field** (*added 2026-10-19*, LTX;
record
[a-card-changes-what-a-files-app-shares](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-card-changes-what-a-files-app-shares.md)).
An owner shares a file field of one of its kinds with every consumer,
generic editors and agents alike, by declaring the action that changes it. The
test, applied per kind and per field, on the owner's projection for that kind:

| Field | Shared when the projection has |
| --- | --- |
| `title` | an action with `emits.kind` `1851` and `emits.field` `"title"` that applies to the file (`appliesTo`, above): by the kind, or by the type's name for a `30852` |
| `summary` | an action with `emits.kind` `1851` and `emits.field` `"summary"`, the same way |
| `description` (the text) | an action with `emits.kind` `1851`, `emits.field` `"description"` and input format `estiva-blocks-1`, the same way, **and** a `body` slot that is the `description` fold (§7.2), so that nobody edits a text the owner does not show |

A consumer looks for a shared field's action by `emits.field`, never by a
guessed `id`: an app calls its actions what it likes. An owner
keeps a field to itself by not declaring its action. The document app (§7.8)
offers exactly the shared fields, and an owner's other fields (a Ship issue's
status, assignee or project), its archive and its delete stay with the owner.
The sharing is advisory: §6.10 lets any team member write any field through
any app that signs `1851`, and a reader folds every change whoever wrote it.
What the test settles is which apps *offer* the editor.

Measured on production 2026-09-29, the 1,000 newest `kind:1851`: 234 set
`description`, and 67 of those carry `estiva-blocks-1`. **0 of 452 `kind:30851`
roots carry the tag** — an issue has never been *created* with a block
document, which is the gap RIC-13 names: rich text arrives only by a later
edit.

### 7.4 Vocabularies

An app publishing objects with enumerated fields MUST publish the vocabulary
verbatim in the manifest, as `{value, label, colour, stage}` where `colour` is a
semantic name (`neutral`, `blue`, `green`, `muted`) and never a hex code. The
consumer picks the actual colour, so the object looks native in each app.

**A vocabulary is a choice property of the type** (*added 2026-10-30*, records
[a-companys-statuses-are-its-own-layer-of-a-types-properties](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-companys-statuses-are-its-own-layer-of-a-types-properties.md)
and
[an-apps-listing-or-a-persons-database-defines-a-type](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-apps-listing-or-a-persons-database-defines-a-type.md)).
Status is a choice property, and each option has a fixed id (`value`), a
label, a colour and a stage, in the one schema shape every layer writes. The
options come in layers, each over the one before:

1. the public type says the file has the property (TYPES.md: a project and an
   issue have a Status);
2. the tracker's listing gives the default options, as this vocabulary (Ship's
   project statuses: Planned, In Progress, Completed, Cancelled);
3. the company's own options, starting from the defaults of the tracker the
   workspace added, which its owners and admins edit; a change to them from
   anyone else, an app's key included, MUST change nothing a reader shows or
   counts; they are kept in the company's file (below), and until a company
   saves its own, apps use the listing's;
4. later, a person's database, writing the same property shape.

**The company's file** (*added 2026-11-16*; record
[a-companys-statuses-are-its-own-layer-of-a-types-properties](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-companys-statuses-are-its-own-layer-of-a-types-properties.md)).
A company keeps its own layer of a type's properties in one file per type it
describes:

- **What it is.** A `kind:30852` whose `k` is `osnova.schema` and whose `of`
  names the type it describes (`["of", "osnova.issue"]`), both on its first
  record and so written once (§6.1). It is filed in this workspace's Company
  team (`h`, §3.4) and marked `["writers", "workspace-admins"]`, so only the
  workspace's owners and admins write it, and the relay keeps to that (§6.1).
- **Each property is one field**, named `property:<id>` after the described
  type's field (`property:status`), never the bare id: the file is a file
  too, and its own `title`, `archived` and `deleted` stay its own. The value is
  the whole property in the one schema shape, as JSON:

  ```json
  {"label": "Status", "type": "choice", "default": "todo",
   "options": [
     {"value": "todo", "label": "Todo", "colour": "neutral", "stage": "open"},
     {"value": "blocked", "label": "Blocked", "colour": "neutral", "stage": "started"}
   ]}
  ```

  An option's `stage` is one of the described type's own stages, as its
  directory entry (TYPES.md) gives them. An option MAY carry `"words": [...]`,
  the values of the type's `word` field it is offered for (a signal,
  TYPES.md; *added 2026-11-28*): an app offers it only for those words, and
  every reader still labels and counts it whatever the file's word is now.
  An option with no `words` is offered for every word. `default` is the option an app that
  creates a file sets (§6.3: it is written, never read). Labels, priorities
  and a company's own columns are more `property:<id>` fields of the same
  file.
- **Finding it.** A reader asks for
  `{"kinds": [30852], "#k": ["osnova.schema"], "#h": [<Company team>]}`,
  paging back to the oldest (one answer holds the files for every type), and
  keeps the files whose mark the relay honours (§6.1), name
  the type in `of`, and are neither archived nor deleted. The earliest of
  those by `created_at` is the company's file; the relay's rule on marked
  files makes that the one it stored first. A file without the mark, or in
  any other team, changes nothing. No such file, or one a reader cannot read
  (a guest is not on the Company team, §3.4), means the listing's options, and
  a status the listing does not name is shown by its id (§6.2).
- **It never changes how a file is counted.** A status change carries its own
  stage, and that is what every reader counts (§6.2), so readers who can and
  cannot read the company's file agree. The file gives the labels, the
  colours and the options an app offers.
- **This workspace's** Company team is the only place it is read from. Whose
  file labels a file in a team shared with another company is not specified
  yet.

A reader takes an option's label and colour from the company's own, and from
the listing's until a company has saved its own, or when it cannot read the
company's; a status neither names is shown by its id (§6.2). **Renaming an option keeps its id**, so a
rename changes no file.

**The tracker** is the app whose manifest publishes the kind's staged
vocabulary, and **its listing** is that manifest (§7), not a team's listing
(§3.1). Once a relay knows which apps a workspace added (record
[an-app-counts-only-once-the-workspace-adds-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-app-counts-only-once-the-workspace-adds-it.md)),
it is the first such app the workspace added. Until then a reader and a
writer take a base type's default options and their stages from its directory
entry (TYPES.md), never from a manifest they resolved, and so for every shared
type the directory lists (`osnova.*`, *added 2026-11-28*: no manifest claims a
shared type, §6.1). An app's own type takes both from the manifest that claims
it (§6.1, *changed 2026-12-23*). For any other kind
a reader counts a change with no stage by its own reading of the label. A vocabulary is **staged**
when its options carry a stage, and a change to a field it maps writes the
option's stage (§6.2). A vocabulary that is not a status may carry none (Ship's
`archived` does not), and its fields are not staged.

**`stage` says what a status *means*** — `open`, `started`, `done`,
`dropped`, `proposed`, `accepted`, `superseded` or `outdated` — as distinct
from what it is called or how it is drawn. **The eight are one list for every
type** (*the last four added 2026-11-28*; record
[every-app-relies-on-an-items-stage-and-core-fields-and-each-company-adds-its-own-on-top](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-app-relies-on-an-items-stage-and-core-fields-and-each-company-adds-its-own-on-top.md)):
a word means the same whichever type uses it, and a type's directory entry
(TYPES.md) says which of them its statuses use. `proposed` is suggested and
not yet taken up; `accepted` is taken up and standing; `superseded` was
replaced by a later one; `outdated` is no longer true. A project or an issue
uses the first four, a signal the others with `done` and `dropped`. Without it a consumer
reporting progress has to infer meaning from the label, and the only way to do
that is a list of words in the consumer, which fails for the next app that
spells its statuses differently: its objects render, its progress reads as zero,
and nothing reports an error.

`dropped` is the value nothing can infer. A cancelled item is neither
outstanding nor progress — counted as open it holds a finished container below
its total for ever, counted as done it claims work that was abandoned — and only
the owning app knows which of its statuses have that shape.

`stage` is OPTIONAL, because a manifest published before it existed cannot be
given one. A consumer MUST treat its absence as *"this app does not say"*, which
is a different fact from *"not progress"*, and MUST treat a value outside the
four as absent rather than as a fifth stage — validation here is an honour
system, and this is one app reading another's self-description.

**What `stage` does not do:** it says what a status means, never what a consumer
should draw. Whether that becomes a counter, a progress bar or nothing is the
consumer's decision. An owner that could specify that would be designing another
app's UI, which is the same objection that rules out iframes (§7).

---

### 7.5 Widgets: a closed floor, an open vocabulary

*Added 2026-08-31. Numbered after the existing subsections rather than beside
§7.2 where it belongs topically, so that every cross-reference into §7.1–§7.4
keeps resolving.*

A **slot** is semantic — a consumer must know what `title` *means* to render it
at all — so an unknown slot name is unrenderable by definition and the set is
closed. A **widget** is a layout hint, so an unknown one can degrade honestly.
The two therefore get opposite policies.

`card`, `row`, `table` and `stat` are closed: every consumer implements them.
Beyond that, **a manifest MAY declare any widget name, and MUST declare it as an
ordered chain terminating in a closed type**:

```jsonc
"widget": ["message", "card"]   // a message if you know it, otherwise a card
```

A bare string is the older form and is a chain of one, so it MUST itself be a
closed type.

**A consumer MUST walk the whole chain**, not only its first entry, and render
the first type it implements.

**A producer MUST NOT publish a chain ending in a type this document does not
close.** `["profile"]` is not publishable; `["profile", "card"]` is.

Those are the same rule from opposite sides and both are required, because they
fail differently. A consumer that stops at the first entry renders nothing for a
widget it has not heard of. A producer that does not terminate its chain makes a
**conformant** consumer render nothing, having done exactly what it was told —
and that failure appears in somebody else's app, caused by a manifest they do
not control, with nothing to report it.

**Why neither pure option.** A closed set is provably too small on day one: "a
card with its children underneath" is not any of the four, and every addition
becomes a lockstep deployment across every consumer. A bare open set makes the
fallback the risk — an object that is present but blank is indistinguishable
from one the reader may not be allowed to see, and reports *"that app is
broken"* about an app behaving correctly. The terminal type makes that outcome
impossible rather than merely unlikely.

This is the same shape as `tag: ["name", "title"]` (§7.2) and `emits.alsoRead`
(§7.3), and exists for the reason all three do: **published events are immutable
and consumers upgrade at different times.**

A widget names a *kind of thing to draw*, never how to draw it. The consumer
owns the layout throughout — an owner that could specify it would be designing
another app's product, which is the objection that rules out iframes.

A card under a message follows its `embed` tag (`detailed` draws the closed
`card`, and an old `compact` the closed `row`, §13.6.2), and a reference alone
on its line in a message draws the closed `row` in place, not the manifest's
`widget`. The manifest's `widget` still applies everywhere else a file is
drawn, such as a team listing.

---

### 7.6 Not every object has an address

*Added 2026-09-01. Numbered after §7.5 for the same reason it was — every
cross-reference into §7.1–§7.5 keeps resolving.*

A projection MAY be declared for a kind that is **not addressable**, and a
consumer MUST be able to resolve one.

| the object is | identified by | resolved from |
| --- | --- | --- |
| replaceable — has a `d` | `kind:pubkey:d` | `naddr` |
| regular — has no `d` | its event id | `nevent` |

A `kind:9` message is the case in hand: it carries no `d`, so no address exists
for it and an address-keyed resolver cannot see it at all. (Its projection is
now this document's, §7.8, as a comment's is; the rules below apply the same
to a built-in.) NIP-22 already spans
both — uppercase `E` names an event root where `A` names an address — so the
wire format was never the obstacle.

**A projection for a regular event is thinner, and nothing declares that it is.**
The object is immutable and has no folded state, so `records` does not apply; it
cannot be the target of an `a` tag, so it has no comments addressed to it and
**no actions**. A consumer discovers each of those from the object rather than
from a field, which is why no manifest change was needed to support it.

**`web` is typed per NIP-19 entity, and an app owning both shapes MUST publish
one template for each.**

```jsonc
["web", "https://example.app/#/o/<bech32>", "naddr"]
["web", "https://example.app/#/o/<bech32>", "nevent"]
```

Both may point at the same route — the entity type tells the *consumer* what it
is holding, not the app what to do. **Publishing only the `naddr` form is the
failure worth naming**: a consumer holding a regular event finds no template it
can use, has nothing to substitute for `<bech32>`, and renders the object while
silently offering no way to open it. Nothing errors, and the omission is
invisible from an app whose objects are all addressable.

### 7.7 `urls` — recovering an object from a link somebody pasted

`web` is **outbound**: given an object, build a link that opens it. `urls` is
**inbound**: given a link, recover which object it names. An app MAY declare the
URL shapes it serves, and a consumer matches a pasted link against the shapes
from every `kind:31990` that counts (§2.1).

```jsonc
["urls", "https://example.app/issue/<slug>-<d>", "30851"]
["urls", "https://example.app/message/<id>", "9"]
```

**`<d>` and `<id>` are the two identities**, and the pattern says which it
carries. `<d>` is an addressable object's identifier and resolves with
`{"#d": […]}`; `<id>` is an event id — 64 hex, all of it — for a kind that has
no `d`, and resolves with `{ids: […]}`. A consumer MUST read which from the
declaration rather than from the value's shape.

They are separate fields because they answer different questions (*changed
2026-11-24*: an app that changes its routes is not asked to keep reading the
links it published under the old ones; record
[an-old-link-shape-is-rewritten-where-it-is-stored-and-then-no-app-reads-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-old-link-shape-is-rewritten-where-it-is-stored-and-then-no-app-reads-it.md)).
[RFC 0.5 §7](RFC-0.5-ASSOCIATION.md) specifies the grammar
and the reasoning; this section is the manifest surface.

**The third element is the kind, and it is what makes this work for a stranger.**
§7.2 says the kind comes from the path segment — but `/issue/` means `30851`
only to the app serving it, and a consumer has never heard of "issue". An app
MAY omit it, in which case a consumer falls back to the kinds the manifest
declares it handles; that is sound only because a file's `d` is a random
lowercase uuid (§6.1) that one file's kinds do not share — except a team, whose `39000` and `30890` carry one
uuid (§3.2), which is why a lookup always names its kinds. Naming the kind is
cheaper and clearer.

**A consumer MUST match the `<type>` segment and the rest of the shape, and
MUST ignore only the slug.** Matching the trailing uuid alone resolves any
site's URL as this app's object, which is a way of rendering an attacker's
chosen content inside someone's conversation. A link matching no published
shape MUST render as an ordinary link — it is one, and nothing should claim
otherwise.

**A link to a file only some people read carries no slug** (*added
2026-12-07*, PRI-2): a link is pasted where people outside the team read it,
and a slug made from the title would tell them what is inside. A consumer
writes the bare `/<type>/<d>` (or the `naddr`) for any file whose `h` names a
group not everyone in the workspace reads (a private team, a private
conversation), and somebody who cannot read the file opens it as no access.

**The host is one some app declares, and the path is the same on every one of
them** (added 2026-10-20, LTX-6; record
[a-files-path-is-the-same-on-every-apps-host](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-files-path-is-the-same-on-every-apps-host.md)).
An origin is a scheme, a host and a port together.

- **A manifest declares `urls` only on its own origin.** A reader drops a
  shape whose origin is not that of one of the same manifest's `web`
  templates; a manifest with no `web` declares no shape. The declared origins
  are the origins of the shapes kept.
- **A link on a declared origin matches every kept path shape** by its path
  and query, whatever origin the shape is written on:
  `leaf.estiva.app/issue/<slug>-<d>` names the issue `ship.estiva.app`'s
  address names. `<d>`, `<id>` and query shapes all match this way. A
  fragment-route shape (`/#/…`) matches only on its own origin, which alone
  serves it, and so does a shape that names no kind, which elsewhere would
  turn the link into a lookup by `d` under every kind.
- **A match on the link's own origin wins**, whatever the specificity of
  shapes elsewhere; only when none matches there do shapes elsewhere count.
  Among the shapes that count, the most specific reading names the object, and
  every one that reads the same identity adds its kind, whatever its
  specificity and whatever order the manifests came in: the reader resolves
  the identity under all of those kinds, and one file must hold it (§13.1;
  the forms of a converted file are one file, whoever wrote each, §6.15),
  so two manifests claiming one word for different kinds turn the link plain
  rather than handing it to either. Two equally specific readings of
  different identities name nothing.
- **A link on no declared origin matches nothing** and MUST render as an
  ordinary link, whatever its path. *One exception, added 2026-12-23:* a URL in
  a message or a comment that no kept shape of a counted manifest reads, because
  its origin or its type word is declared by none, still names the file that the
  same event records in an `a` tag, when its path ends in that file's `d` or is
  its `/o/<naddr>`. So a link to a file whose app was removed keeps its chip, on
  that app's host or another's. The tag is the sender's word: it never answers
  for a URL a kept shape does read, nor for an origin written another way than a
  URL parser writes it (`:443`, an escaped dot). Such a chip MUST NOT open an
  origin no counted manifest declares: it opens the file in the reader's own app.
  A link to a message (`?thread=`, an `<id>` shape), a link on words (C24), and a
  link in a file's text, which records no `a`, stay ordinary links.

The origin check keeps declarations consistent; it is not authentication. A
reader trusts a manifest's hosts as far as it trusts the manifest. A click
opens the link as written, in the app its host names (§13.1, §13.6.2), except
for a plain file (§7.11), which opens in the reader's own app.

**A block in the fragment** (added 2026-10-07, COM-2). A pattern MAY end in a
fragment carrying a `<block>` placeholder, which names one block of the object
(§13.6.1):

```jsonc
["urls", "https://example.app/issue/<slug>-<d>#block-<block>", "30851"]
```

The block is optional: the pattern still claims the link without its fragment,
so an app adds it to a shape it already declares. A consumer that predates this
reads the pattern as the same shape without the block. A link to one block is
built from this shape, not from `web`, whose NIP-89 template has only
`<bech32>`.

A link to one block **names its object** (added 2026-10-19, WBM-11): for
drawing and for counting it is a link to the object the block is in, read by
the same one-author rule, and the block is what a `part` (§13.6.1) adds. A
reader draws it as that object's chip or row (§13.6.2), and a writer counts it
as that object for the default card, which its `part` then keeps off.

**The path is the same on every host** (added 2026-10-20, from
[RFC 0.5 §7.7](RFC-0.5-ASSOCIATION.md), 21 September; record
[a-files-path-is-the-same-on-every-apps-host](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-files-path-is-the-same-on-every-apps-host.md)).
The path names the file and the host names the perspective:
`ship.estiva.app/issue/<slug>-<d>` and `leaf.estiva.app/issue/<slug>-<d>` are
one file, which Ship draws as an issue and Leaf as a page. A person moves
between apps by changing the host and nothing else. That puts an obligation on
the app *serving* a path:

1. **A type word is the owning kind's, on every host.** The word is the
   `<type>` segment of the `urls` shape the kind's owner publishes, and a second
   app that handles the kind uses the same word. A word is lowercase letters,
   digits and hyphens, starting with a letter; a serving app ignores a declared
   word outside that rather than writing it into an address, and an app whose
   own pages still sit at the root (rule 3) ignores their words too. Two manifests declaring one word for different kinds is a
   collision, which a manifest publisher MUST refuse to publish.
   The kind's owner is the manifest that answers for its noun (*added
   2026-11-24*, LIN-2): the newest claiming the kind by `k` and projecting it
   (§6.11), and for a bare file (`30840`), which no manifest may claim, the
   newest declaring the `conversation` aspect with an `naddr` `web` template
   (§7.8). Its word is that of the first `<d>` path shape it declares for the
   kind, in tag order. The author's `kind:31989` is not read for the word,
   which is the kind's on every host. A writer ignores another manifest's word
   for the kind, and writes the file's `/o/<naddr>` (rule 3) when the owner declares
   no `<d>` path shape for it, or when its word would not match back as that
   file and kind on every declared host, as when a stranger's manifest
   declares the same word for another kind. A `30852` has no word: a `urls`
   tag names a kind, and that kind holds every named type.
2. **An app serves every declared shape.** For a path whose type word some
   manifest declares, an app resolves the `d` as a pasted link resolves it
   (`{kinds: [<kind>], "#d": ["<d>"]}`, one author) and then either draws the
   file in its own view, if it has one for that kind, or hands off to the
   owner's `web` link: at least the file's title, its app and the link that
   opens it there, the reference widget. No app builds a view of another app's
   kind to serve its address. A 404 or an empty page is not an option. A path
   that resolves to nothing, or to a file the viewer cannot read, says so. An
   `<id>` shape (a message, §7.6) is resolved by `ids` and handed off the same
   way.
3. **An app's own pages that are not files live under `/app/`**, so a new type
   word can never collide with them. A file's `naddr` form is `/o/<naddr>`.
4. **The type word is checked, not trusted.** A word no manifest declares falls
   back to `{kinds: [<every kind a manifest declares a <d> shape for, and every
   file kind of §6.1>], "#d": ["<d>"]}`, so the address of a file whose app was
   removed still finds it (*file kinds added 2026-12-23*), leaving out a team's
   `39000` (§3.2), and never a
   bare `#d`, which would cross a team's two kinds. A file reached by a stale slug, an
   undeclared word or its `naddr` form is drawn at its own word and its current
   slug; when its own app declares no `<d>` shape for the kind, the address it
   was reached at stays.

A pasted link is a different question, of matching rather than serving, and
the rules above answer it (C29). RFC 0.5's rule 5, that the host stays
significant for a pasted link, is replaced by them: the host must still be a
declared one, and the path then names the file on any of them.

**This is the projection layer's inversion applied to links**: the owner says
what its URLs look like, the consumer decides whether to draw a widget. No
central registry, no per-app integration, and no service that can go down and
take every published link with it.

### 7.8 `aspect` — what a generic app renders of everybody else's files

The `k` tags say which kinds an app **owns**. A generic app (RFC 0.5 §10.7)
owns none and renders one aspect of every file, so nothing above lets a
consumer find it. It MAY declare that aspect in `content`:

```jsonc
{ "name": "Peek", "aspect": "conversation", "projections": {} }
```

`aspect` is one of `conversation`, `document` or `highlight`. A specialized app omits it.
`highlight` is for an app made for viewing and managing every file's
signals, as Peek is for conversations (§6.1; *added 2026-11-30*); none
declares it yet.
**An app MAY own kinds and declare an aspect.** The two are read separately:
the `k` tags for what it owns, `aspect` for what it renders of everybody
else's files. Peek owns no kind; Leaf owns documents (`kind:30842`, §6.11) and
declares `document`.

**`document` — the app that writes other apps' shared fields** (*decided
2026-10-19*, record
[a-card-changes-what-a-files-app-shares](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-card-changes-what-a-files-app-shares.md);
it replaces 2026-10-14's "`document` stays reserved, and Leaf declares none").
It is the counterpart of `conversation`: where Peek shows every file's
conversation, the document app writes every file's text. A manifest declaring
`document`:

- offers its editor on the title, summary and text of any file whose owner
  shares each (§7.3's sharing test), and nothing else of that file: its own
  fields, archive and delete stay the owner's, and its noun and "Open in" link
  stay the owner's manifest's;
- lists no bare file, since a bare file has no text (§6.7);
- writes each change (§6.10) and each comment (§6.4) into the file's own
  team, and offers no change on an archived file (§6.5).

"Open in" on a file still goes to its owner.

The newest manifest declaring `document`, among those of the apps the workspace
added, is the document app (§2.1; record
[an-app-counts-only-once-the-workspace-adds-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-app-counts-only-once-the-workspace-adds-it.md)).

**This is how a bare file gets a link.** §6.7 gives it no handler, so no `web`
template is its own. A consumer resolving one takes the `naddr` template from
the manifest declaring `conversation` — newest first, among manifests that
carry a `web` template — and derives the file's open URL from it; with no such
manifest published, the file still resolves and simply has nowhere to open.
`@estiva-app/interop` 0.20.0 does exactly that, and Peek publishes the field.
**A team (§3.2) takes an `naddr` template the same way, and a comment and a
chat message an `nevent` template** (§7.6) — newest first, among manifests
declaring `conversation` that carry one: none of them is any app's, and the app
showing every file's conversation is the one that can show them. So a manifest
declaring `conversation` MUST publish both `web` templates, `naddr` and
`nevent`, whatever kinds it owns: with only the first, every linked message and
comment draws with nowhere to open. *Messages and the team added 2026-10-16.*

For all four, only the manifest of an app the workspace added counts (§2.1), as
§6.11 says of a document's claim.

**A manifest declaring only `aspect` is a whole manifest.** A generic app MAY
own no kind at all; its `kind:31990` then carries no `k` tag, and a consumer
finds it by `content`, not by `#k`.

A consumer MUST NOT read `aspect` as ownership: a manifest declaring it still
claims no kind, and a `k` tag naming `30840` is ignored as §7 says.

**`fileNoun` — what the app calls a bare file.** *Added 2026-10-02 (PRO-24).*
A manifest declaring `aspect` MAY also declare `fileNoun`: what that app calls
a file nobody owns, lower case and singular, with the meaning §7.9 gives a
projection's `noun` (Peek's is `"topic"`):

```jsonc
{ "name": "Peek", "aspect": "conversation", "fileNoun": "topic", "projections": {} }
```

A consumer naming a bare file reads both its words off the manifest it took the
link from: the app is that manifest's `name`, and the noun is its `fileNoun`.
With no such manifest, or with no `fileNoun` that is a non-empty string, the
file has no noun. The word is the opener's and not this specification's,
because a company running its own conversation app calls these whatever its
people call them. As with `aspect`, nothing else in the opener's manifest
applies to a bare file: its slots, fold rule and actions stay §6.7's.
`@estiva-app/interop` 0.44.0 reads it.

Neither word is verified: both are the app's own claim. The opener is the
newest manifest declaring the aspect among those of the apps the workspace
added (§2.1), so its `name` and `fileNoun` are exactly as trustworthy as its
link. A consumer SHOULD treat a noun or name
that is not a short word (at most 32 letters, digits, spaces, hyphens or
apostrophes) as absent, because it prints the noun inside its own sentences.

A comment (`kind:1111`, §6.4) has a noun that is not an opener's: `"comment"`,
the word NIP-22 and this specification already use. A chat message (`kind:9`,
§6.4) is the comment's case exactly: no app owns it, every app draws it from
here — `widget` `["message", "card"]`, the author's `pubkey` as the title (the
text carries structure and is no title), the `content` as the body, untruncated
— and its noun is `"message"`. It has no actions (§7.6). A `31990` with a `k`
tag naming `9` is ignored, as one naming `30840` is. *Added 2026-10-16;
until then Peek's manifest claimed it.* A team's noun is `"team"` (§3.2).

### 7.9 `noun` — what one of these is called

*Added 2026-09-30 (PEE-41). Numbered after the existing subsections for the
reason §7.5 gives; it belongs beside §7.2.*

A projection MAY declare a `noun`: what the owning app calls one object of that
kind, lower case and singular.

```jsonc
"projections": {
  "30851": { "widget": "row", "noun": "issue", "slots": { … } }
}
```

It exists for a consumer that names the object in its own sentences — a menu's
"Delete issue", a confirm's "Delete this project?". Without it the only way to
say anything better than a generic word is to recognise the kind number, which
is the check this section exists to replace.

`noun` is OPTIONAL, and a manifest published before it existed has none. A
consumer MUST treat its absence as *"this app does not say"* and use its own
word, never infer one from the app's `name` or the kind. The bare file (§6.7)
declares none: a consumer says its own word for a file nobody owns. A plain file
(§7.11) has no manifest to say a word, and is called by the last part of its
type's name.
`@estiva-app/interop` 0.39.0 resolves it onto the object as `noun`.

### 7.10 `words` — the fields search reads

*Added 2026-10-30, record
[search-looks-in-the-base-and-every-field-an-added-app-marks-as-words](https://github.com/estiva-app/estiva-docs/blob/main/decisions/search-looks-in-the-base-and-every-field-an-added-app-marks-as-words.md).
Numbered after the existing subsections for the reason §7.5 gives.*

A manifest MAY mark fields as words, per kind, for search (§5.2) to read:

```jsonc
"words": { "<kind>": ["<field>", …] }
```

- **It counts only from an app the workspace added**, and only for the fields
  of its own kinds and the fields it adds to a base type. A base
  type's own word fields are built into the relay and no listing changes
  them, so a project's core is searched alike on every relay with the same
  base.
- **Search reads the union**: the base's word fields and every field any added
  app marks. A listing from an app the workspace has not added counts for
  nothing.
- **A mark only steers search and its ranking.** It never hides or refuses
  anything, and a consumer draws a file the same with or without it.

`words` is OPTIONAL. Until a relay knows which apps a workspace has added, it
reads only the base's word fields, and a manifest's `words` changes nothing.

### 7.11 A plain file: one no app opens

*Added 2026-12-23* (record
[a-file-no-app-opens-is-shown-plainly-and-still-takes-comments](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-file-no-app-opens-is-shown-plainly-and-still-takes-comments.md)).
A file belongs to the workspace, not to the app that made it. When the
workspace's list was read and no counted manifest (§2.1) projects a file's
kind, or a `30852`'s type, the file is **plain**: its app was removed, or never
added. A bare file (`30840`, §6.7) is never plain: no app claims one and every
consumer reads it built in. Nor are Estiva's shared types (§6.1). A consumer that
can read the file:

- **MUST still list it** wherever it would list it with its app: a team's files,
  a topic's list for the kinds that list looks up (§6.14), a reference, by its
  title;
- **reads its core fields** by §6.1 and §6.2, which need no manifest: its
  `title`, `summary`, `archived` and `deleted`, and the parent of a project's
  issue or a document's sub-page, so a file archived with its parent stays hidden
  with it. Each is as the newest change or its first record gives it. It MUST NOT
  guess what any other field means;
- **says what it is** by the last part of its type's name, a hyphen read as a
  space: "Invoice" for `acme.invoice`. The kinds that carry no `k` read as this
  document names them: project, issue, document;
- **opens it itself**, on a page with that title and type that says that no app
  here opens the file. It MUST NOT send the reader to the removed app, whose
  address it no longer trusts;
- **keeps its conversation**, where it shows files' conversations: a comment is
  the protocol's own object (§6.4) and needs no app, so it stays readable and is
  still answered;
- **offers no action that changes the file's fields**, its own or one borrowed
  from another app's manifest (§7.3). What a person keeps for themselves about a
  file, such as a bookmark, is not a field of it.

This section asks nothing of a removed app about its own files: once removed, it
is not one of the workspace's apps.

It is never a way around access: a file the reader cannot read is no access, as
always, and a list that could not be read is a failed read, not a plain file.
Adding an app that claims the type makes the file that app's again at once,
with everything it held.

A `30852` with no `k`, or with more than one, is malformed (§6.1) and is not
drawn. A plain file that describes another type (its `of` tag, §6.1), such as a
company's settings, is not listed, and opens from a link.

---

## 8. Registering a kind

Three separate gates must open before a kind is usable, and **each refuses in a
way that looks like success from the layer above it**:

1. the identity service's per-app `allowed_kinds`;
2. the relay's kind→scope allowlist at ingest — refused *after* signing already
   succeeded;
3. the deployed relay image, which has no auto-update.

This applies to ratified NIPs too. See [ADDING-A-KIND.md](ADDING-A-KIND.md).

Provisional Estiva numbers are drawn from `30820`–`30899` (addressable) and
`185x` (regular).

---

## 9. Conformance

An implementation conforms if it can be observed doing all of the following
against a live relay:

| # | Check |
| --- | --- |
| C1 | Event ids match a reference implementation byte for byte, for every kind it writes |
| C2 | Every object event carries a valid lowercase UUID v4 `h` |
| C3 | It reads `accepted` from `/events` responses and surfaces `false` to the user |
| C4 | It never publishes `kind:0` |
| C5 | It renders another app's object from that app's manifest alone |
| C6 | Its fold reproduces the correct final state for five changes to one field inside one second |
| C7 | A non-author can change a field on its objects |
| C8 | **Deleting a file** (*changed 2026-11-20*, §6.5). A `kind:5` naming a file's first record, by its author or anyone else, is refused `invalid: delete-by-field:`; a `deleted` change from anyone who may write in its team lands, and one setting it empty brings the file back. A `kind:5` on a message or a comment by someone who is not its author has no effect |
| C9 | Publish failures are surfaced in the UI, not only to the console |

C9 is not decoration. Once no app can sign locally, an identity-service outage
looks exactly like nothing happening.

**Conversations** (added 2026-09-29, CON-5). An app that shows or writes a
conversation also conforms to these. They are stated so that an app can build
conversations from this document alone, without `@estiva-app/conversation`.
Every one is a fixture of events plus the expected result, runnable against a
throwaway relay or a fake query.

| # | Check |
| --- | --- |
| C10 | **Both kinds.** A thread rooted in a `kind:1111` on an object lists under that object, and a channel's `kind:9` chat lists under no object, whatever `a` it carries (§6.4) |
| C11 | **Two strengths.** On one object: a `1111` whose `A` is the object is a comment; a `1111` whose `A` is another file but whose `a` names this one is a mention; a `kind:9` whose body names the object is a mention; a `1111` with no `A` is a comment on each of its `a`. Mentions are presented apart from comments. A `kind:9` reply carrying the object's `a` lists as neither; a `1111` whose `a` equals its `A` is a top-level comment whatever its `e` says (§6.4) |
| C12 | **Edit fold.** Three edits to one message inside one second, carrying `ts`, fold to the last by `ts`. One whose `ts` is off by a second folds by `created_at`. An edit whose first `e` is marked and names another message is applied to that message and never to the second `e`. An edit byte-identical to the body does not mark the message edited. The message is marked edited, and shows the current text (§6.2, §6.8) |
| C13 | **Reaction horizon and count.** With 101 targets, reactions are asked for the newest 100 and the omission of 1 is reported. `+`, empty and a duplicate from one pubkey count as one `+`. A reaction with two `e` counts against the last (§6.6) |
| C58 | **Reactions to `P`, kept and dropped** (*added 2026-11-13*, §6.6, §11.8). From `{kinds:[7], "#p":[P]}`, kept: a reaction whose last `p` is `P` on `P`'s `kind:9` or `kind:1111`. Dropped, lighting nothing: one naming `P` on someone else's message; one naming `P` beside someone else after it; one on a team record; one on a target `P` cannot read or that is deleted; `P`'s own reaction to `P`'s message; one taken back by its author's `kind:5`, before or after it lit; one dated more than 60 s ahead of the reader's clock |
| C14 | **Deletion left to the relay.** After the author's `kind:5`, the next read no longer holds the message, and the app shows nothing for it from local state. A non-author's `kind:5` is refused and the refusal is shown in the relay's words. Edit and Delete are offered only on the viewer's own message — not on another person's or an agent's (§6.5, 2026-10-06) |
| C15 | **Attachment fold.** An edit carrying `imeta` replaces the message's set. A later edit with none leaves the message with no files. An edit carrying one file on a message with two leaves one (§6.8) |
| C16 | **Reply shape.** A reply to a comment is a `kind:1111` with the comment's `A`/`K`/`P`, `e`/`k`/`p` naming the top-level comment, the comment's `h`, and no lowercase `a` for the object. A reply to a comment carrying a `block` copies its `block` and `quote` verbatim, before the `h` (§13.6). A reply read back threads under that comment in every conforming app (§6.4). The relay refuses a reply whose parent is missing, deleted, unreadable to its writer, not a `kind:1111`, or in another team with `invalid: reply parent not found in this team`, and accepts a top-level comment without that check (§6.4, *Replies*; *2026-11-06*) |
| C17 | **Membership fold.** The file's author is a member from its first record (the earliest version, for a root written twice before its type was kept in order, §6.1); a membership change targeted by `O` counts as one by `a`, and one whose `h` is not the file's team is ignored (§11.8). A `member:<P>` change with no `prev` is accepted on every type. Writing in the stream, a body mention, an assignee change carrying `["p", P]`, and `member:<P>`=`true` by anyone each make the person a member. A comment's `p` tag alone does not, nor an assignee change without a `p`, nor a list entry's or answer's `p` (`lists:<d>`, `status:<d>`, by `field` or `set`; §6.14, *added 2026-12-11*), nor an unassign, nor a `kind:9` with an `a`. An edit of the root after the author left does not re-join them. A `member:<P>`=`false` signed by someone else is ignored. One signed by `P` ends membership until a later trigger, and member-since is then that trigger's second. Two changes inside one second order by `ts` (§11.8). On a topic or space, writing in the stream and a mention in a message put the person only in that conversation, not the place, a name in its summary places nobody, and its author is in it at Important (§11.8, *Places and following*; *added 2026-11-02*). When the author is an agent whose `bot` profile carries a valid, unconditioned `auth` tag (§6.5), the person it names is a member, and in a topic or space at Important, from the same second; with no tag, a conditioned one, or one signed for another agent's key, nobody is. That owner, once they leave, is not brought back by the agent's later messages nor by an edit of the root (§11.8; *added 2026-12-01*). The agent's key is never a member (*added 2026-12-11*): its comment on a file someone else wrote makes its person a member, but not after the person's leave; a message naming the agent, an assignee change whose `p` is the agent, and a `member:<A>`=`true` signed by someone else each make its person a member, and a name of the agent brings a person who left back as a name of them would; the agent's own `member:<A>`=`false` changes nothing; a bot whose profile names nobody makes nobody a member; a join through an agent before 1797033600 makes nothing before that second unread. A message naming `P`'s agent is unread for `P` through a mute and without membership; one by `P`'s agent naming only itself is not |
| C18 | **Unread for a member.** Someone mentioned for the first time on a year-old file has one unread message, the mention. The person's own messages, and their own agents' (§6.5) unless they mention the person, are never unread; in a DM with their agent only their own are excluded. A reply is read once its thread's marker or the reply floor passes it, or the file's marker passes it and it is at or before T0; the channel's marker never reads a file. A muted file shows only the messages that mention the person (§11.3, §11.8) |
| C19 | **Urgent mention.** A message urgent for `P` carries `["urgent", P]` and `["p", P]` and names `P` in its body as published as an ordinary reference. It is urgent for `P` and for nobody else it names. An `urgent` tag for a person the body does not name is not urgent. An app that does not draw urgency renders it as an ordinary mention (§13.1) |
| C20 | **Card fold.** A message with `["embed", V, "compact"]` whose body names `V` draws `V`'s row under it, and one with `detailed` its card. An edit with `["embed", V, "none"]` removes it and, with a byte-identical body, does not mark the message edited. A later edit with no `embed` leaves it removed. An `embed` for a value the folded body does not name draws nothing, and one for a value first named in an edit draws, with no `a` on the edit. With a `part` and an `embed` on the same address, the part wins. An unknown layout draws as `compact`. A reader that does not know `embed` draws the reference (§6.8, §13.6.2) |
| C21 | **Where a link sits.** A message with no `embed` whose body is only `nostr:naddr1…` for a file `V`, or only an app URL that names `V` by §7.7, or a bullet item that is only either, with `["a", V]`, draws `V`'s row in place and no card. A body that names `V` in a sentence, in a quote line, in a heading, inside `**…**` or beside a second reference on its line draws `V`'s chip and no card. A link on words to `V` draws its words as a link and no card. A line that is only a person's or a team's reference draws its chip. A line that is only an app URL that resolves to nothing, or to an object the reader cannot read, draws the URL; a line that is only a `nostr:` reference to an object the reader cannot read draws the unreadable row. A link to one block of `V` (`…#block-<id>`, §7.7) with no `part` draws as a link to `V` does: `V`'s row alone on its line, `V`'s chip in a sentence, each opening the URL as written (§13.2, §13.6.2) |
| C22 | **A document's lone link.** In a block document, a paragraph, a list item or a checklist item whose line is only a `reference` mark for a file `V` draws `V`'s row in place; with `attrs.embed` `detailed`, `V`'s card in its place and no row; with no `embed`, `none`, `compact`, an unknown value or a non-string, the row. A second line of the same paragraph, after a hard break, that is only `V`'s reference draws its row too. The same reference beside other words, inside `**…**`, in a heading, a quote, a callout or a table cell draws `V`'s chip and no card, `detailed` included. A person or a team alone on its line draws its chip. A reader that does not know `embed` draws the row. Inside a card's `body`, the same lone reference draws its chip: no row, no card (§13.3) |
| C23 | **An editor keeps the card.** A document with a `reference` mark carrying `embed` and a key the editor does not know, opened in the editor and saved after an edit to another block, comes back with both keys on the mark and the block's id unchanged (§13.3) |
| C24 | **A document's URL, and a link on words.** A block document whose paragraph is only an app URL that names `V` by §7.7, as plain text, draws `V`'s row in place. The same run marked `{"type":"link","attrs":{"href":<the URL>,"embed":"detailed"}}` — its text exactly its `href` — draws `V`'s card in the row's place; an editor that opens it and saves after an edit to another block writes the same run back, and one whose Row removes the card writes the URL as plain text — never a `nostr:` reference. A link to one block of `V` alone on its line draws `V`'s row, which opens that URL. A URL no app claims, or one naming what the reader cannot read, stays a link. A run `the plan` marked `{"type":"link","attrs":{"href":<the URL>,"embed":"detailed"}}` draws the words `the plan` as a link, alone on its line too: no chip, no row, no card; an editor that opens it and saves after an edit to another block writes the same run back, link and `embed` included (§13.3) |
| C25 | **A message's URL.** A message written with an app URL that names `V` by §7.7 — pasted alone, mid-sentence or typed — has that URL in its body as written, never a `nostr:` reference, and carries `["a", V]` (for a message's URL, `["q", <id>]`); on `V`'s conversation itself it carries no second `a`. A reader draws `V` by where the URL sits (C21), and `V` lists the message as a mention (C11). A URL over chosen words is written `[words](url)`, draws as a link, and carries the `a` (or `q`) its target earns. A link to one block carries its `part`, and a URL no app claims, or whose identity two authors hold, carries no tag and stays a link (§13.1, §6.4) |
| C26 | **The card replaces the row.** A message whose body is only `V`'s reference, with `["embed", V, "detailed"]`, draws `V`'s card under it and nothing in its body; with `compact` or an unknown layout, `V`'s row under it and nothing in its body; with a `part` for `V`, the part and nothing in its body. A body that is only a link to one block of `V`, with its `part` and no `embed`, draws the part and nothing in its body; `see <that link> here` with the same tags draws `V`'s chip in the sentence, the part, and no card. A body with `V` alone on one line and in a sentence on another, with `detailed`, draws the chip in the sentence, nothing on the lone line, and the card. An edit with `["embed", V, "none"]` and the same body draws `V`'s row in place and no card. An old message with `compact` for `V` and `W`, edited with `["embed", V, "none"], ["embed", W, "compact"]`, draws `W`'s row under it and no card for `V`. A body `the plan is [these words](U)`, where `U` names `V`, with `["a", V]` and `["embed", V, "detailed"]`, draws the words as a link and `V`'s card; `[U](https://example.com)` with an `embed` for `V` draws no card (§13.6.2) |
| C27 | **The default card.** A writer that adds the default writes `["embed", V, "detailed"]` for a body naming one file `V`, also beside a team, a person or a message reference; none for a body naming two files, or a file and a block link (whose `part` it writes, with no `embed`); none for `V` on `V`'s own conversation, where `V` does not count, so `V` and one other file `W` there give `W` the default; never `compact` for a value it adds. An edit that adds the first file to a body adds its default and carries the whole folded set; an edit that changes a word of a body whose card was removed before sending writes no `embed`; an edit that puts `V` back into a body it was taken out of adds its default when the edit's body names no other file, also over an earlier `["embed", V, "none"]`. A link on words counts by its target: a body naming `V` only as `[words](U)` gets `V`'s default; with a second file, on words or bare, none; with a URL no app claims beside it, `V`'s (§13.6.2) |
| C28 | **A mention in a file's text.** A save of a file's block document (a `description` change, §6.10) that names `P` with a `reference`, edited from a version that did not, is written with a separate `member:<P>`=`true` change on the file, with no `prev`, signed by the writer and carrying `["p", P]`, and the save carries no `p` for `P` and never sets `member:<P>` in a `set`; `P` is a member, and with no message in the file's stream nothing is unread for `P`. A creation naming `P` writes the same change; a save naming only the writer writes none. `P` leaves; a save that changes another word and still names `P` writes no change, and `P` stays out. A save that drops `P`, then one that names `P` again, writes the change again: `P` is a member again (§11.8, §13.1). A save naming `A`, an agent whose profile names `P` as its owner, writes the change for `P` and none for `A`; naming the writer's own agent, or an agent whose profile names nobody, writes none; `P` leaves, and a save that swaps `P`'s name for `A`'s writes none, so `P` stays out (*added 2026-12-09*) |
| C29 | **A host-swapped address.** With kept shapes `https://a.example/issue/<slug>-<d>` (30851) and `https://a.example/#/issue/<d>` from a manifest on `a.example`, and only `https://b.example/document/<slug>-<d>` from one on `b.example`: a message written with `https://b.example/issue/<any>-<d of V>` keeps that URL in its body, carries `["a", V]`, draws as C21 places it, opens that URL, and `V` lists it as a mention. `https://c.example/issue/<any>-<d of V>`, with no kept shape on `c.example`; `http://b.example/issue/…` and `https://b.example:8443/issue/…`; and `https://b.example/#/issue/<d of V>` carry no tag and stay links. A manifest whose `web` is on `c.example` and that declares `urls` on `a.example` adds no shape and no origin. A manifest on `c.example` that declares `https://c.example/issue/<slug>-<d>` for kind `K`: on `b.example`, a `d` held under both `30851` and `K` names nothing and carries no tag; on `a.example`, the link is `V` (§7.7, §13.1) |
| C30 | *Retired 2026-10-30*, with the artifact shape it tested: a list now returns signed events (§6.13), so there is no row to build a change from |
| C31 | **A topic's list** (*added 2026-10-30*, §6.14). An entry the app writes carries `a`, `O` (the topic's `d`), `field` `lists:<d>`, `value`, `h` (the topic root's), `ts`, `["o", <d>]`, in that order, and no `p`. Of two entries for one topic and file inside one second, the later by `ts` counts; a file is listed only by `true`, and `"1"` or an empty value lists nothing. Ignored, without hiding an older good entry: one whose `o` is not the field's `<d>` (with `o` naming it second, it counts); one whose `O` is not its `a`'s `d`; one listing the topic's own `d`; one whose `h` is not the topic root's. Which topics list a file names the topic for `#o`; a file's own changes by `#O` hold no entry listing it. A listed id held by two files, or only by a team's `39000`, is not drawn and not counted. **Its arrangement** (*added 2026-11-10*): placed files come by key compared byte for byte, equal keys by the lower `<d>`, then unplaced files, oldest listed first; a place older than the file's newest `lists:<d>` = `true` is ignored, so a file taken off and put back comes back unplaced; a key that is empty, holds a character outside `0-9A-Za-z` or ends in `0` places nothing; a look other than `row` or `card` draws the manifest's widget. One change setting `order:` for two files, each `set` with its `prev` and each file with its `o`, places both. An `order:` change with a stale `prev` is refused `conflict: order:<d> follows <id>`. An `order:` change whose `o` is not `<d>` neither moves the file nor hides the place before it |
| C35 | **A change names the one it follows** (*added 2026-10-30*, §6.2; *changed 2026-11-20*: every file kind, since 2026-11-24). A project's `status` change with `prev` its current `status` change is accepted; the same change with no `prev` is refused `invalid: requires-prev:`, and so is a `title` change with no `prev` on an issue, a document, a topic and a `30852`. A `member:<P>` or `follow:<P>` change with none, on any of them, is accepted (control) |
| C36 | **A field's first change** (§6.2). The first `status` change on a new project names the first record's event id as `prev` and is accepted; one naming the project's `d` instead is refused. A second first record at the same address, by its author, is refused; the identical event sent again is a `duplicate:` (§6.1) |
| C37 | **A several-field change** (§6.2, §6.3). A change with `["set", "title", T, p1]` and `["set", "status", "done", p2]`, `O`, `a`, `h` and `["stage", "status", "done"]`, where `p1` and `p2` are current, is accepted, and every conforming reader folds both fields at its time and counts it `done`. One also carrying `field`, or naming `title` twice, is refused. A reader that does not know `set` shows the older title and status, never a mix |
| C38 | **A stale `prev`** (§6.2). Two apps read a project's `status` at change S; the first sets `started` naming S and is accepted, the second sets `done` naming S and is refused with `conflict:`; it sends `done` again naming the first's id and is accepted, and nobody is asked. A several-field change whose `status` names S and whose `title` is current is refused whole: its title is not changed. Two `description` saves naming the same change: the second is refused, and its app merges and sends again, never overwriting |
| C39 | **A change that sorts before its `prev`** (§6.2, §6.3). A change whose `created_at` is a second before its `prev`'s is refused; stamped 1 ms after its `prev`, with `ts` and `created_at` agreeing to the second, it is accepted and folds after it. A change whose `h` is not its file's team, or whose `a` is not the address of the file its `O` names, is refused (§6.2) |
| C40 | **Opening a file reads one text** (*added 2026-11-02*, §6.13). A project with 40 text saves, read with `{"fields": "newest", "kinds": [30850], "#d": [d], "text": true}`, returns its first record, one change per field and exactly one `description` change, the current one, whose id names it as the next save's `prev`. The same filter without `#d` is refused. A member who cannot read the project's home team, sending the same filter, gets no `description` change. A project whose text was never changed returns no `description` change, and its text is the first record's seed. NIP-11 lists `file_list` whether or not it lists `files` |
| C41 | **A merge that asks nothing** (§13.3). Base is b1, b2, b3, b4; theirs is b1, b2′, b3, n1, b4; mine is b2, b3, m1, b1, b4′ (b1 moved, m1 added, b4 rewritten). The merge is b2′, b3, n1, m1, b1, b4′ in that order, nothing asks, and the save names theirs as `prev` |
| C42 | **A merge that asks** (§13.3). Base has b1–b3; theirs deletes b2 and rewrites b3; mine rewrites b2 and b3 differently, and sets `status` in the same change. b2 asks (edited against deleted) and b3 asks (changed by both); nothing of mine is saved, the status included. A marker text changed by both asks as one block |
| C43 | **One listing entry per file** (*added 2026-11-02*, §3.3). A team lists project P as `["a", addr]`; an `add` naming `["o", d]` leaves one entry, `a`, in its place; a `remove` by `["o", d]` takes it off. A reader given a `30890` with `["a", addr]` and `["o", d]` for one file draws it once, at the first entry. An `add` of `["a", "30851:<P's author>:d"]` or `["a", "30850:<another author>:d"]` is a separate entry: P stays listed and drawn, and a `remove` by `["o", d]` takes P's entry off and leaves that one (*added 2026-11-03*) |
| C44 | **A comment in both forms** (§6.4). A top-level comment on P carries `A`, `K` `30850`, `P`, `O` d, `K` `osnova.project`, `a`, `k` `30850`, `o` d, `k` `osnova.project`, in that order; it is found by `#A` and by `#O`, and a reader takes kind 30850 and type `osnova.project`. Its reply carries `A`, `K`, `P`, `O`, `K` `osnova.project`, `e`, `["k","1111"]`, `p`. A comment whose `O` is not its `A`'s `d` is not drawn under either file, nor is one whose `A` has P's `d` with another kind or another author, one with two `O`s or two `A`s, or one with no `A` whose `a` is not P's full address (*added 2026-11-03*) |
| C45 | **A file's marker in two keys** (§11.3, §11.6). Read state with `30850:pk:d` at T1 and `file:d` at T2 > T1 marks P's comments at or before T2 read; with only the address key, P has a marker. A read written by an app writes `file:d` |
| C46 | **One card per file** (§13.6.1, §13.6.2). A message with `["embed", addr, "detailed"]` whose edit carries `["embed", d, "detailed"]` draws one card; an edit with `["embed", d, "none"]` removes the card the address drew. Two `part` tags, one by the address and one by the id, draw the first |
| C47 | **A picked project chip** (§13.1). A pick of P from `[` inserts `https://<ship host>/project/<d>` with `["o", d]` and no title; a reader on any app's host resolves it to P (§7.7) |

C11 and C12 both have a failure that is invisible from the app that has it.
A merged mention looks like somebody said it here. A forged edit looks like an
edit, which is the reason the target rule in §6.8 is a MUST.

**Stages** (added 2026-10-30, §6.2, §7.4). An app that shows or counts a
staged field, or writes one, also conforms to these.

| # | Check |
| --- | --- |
| C32 | **A status change carries its stage.** Setting a status from any control writes one `1851` with `field` `status`, `value` the option's id and, last, `["stage", "status", <the option's stage>]`; a creation that sets a status carries the same `stage` last on its root. Clearing it writes no `stage`. A change to a field whose vocabulary has no stages, such as `archived`, carries none |
| C33 | **The change's stage counts.** A file whose current status change has value `in_progress` and stage `done` counts as done, even though the listing gives `in_progress` the stage `started`. A change whose stage is `paused` counts by the listing's stage. A change with no stage counts as before this rule. A `["stage","title","done"]` on a title change, or a `["stage","priority","done"]` on a status change, is ignored |
| C34 | **An unknown option is shown.** A file whose current status is `triage` with stage `started`, an id no layer the reader can read lists, shows `triage` as its status and counts as `started`; it is not dropped from a list, a board or a count |
| C48 | **A level on a place is its person's own** (*added 2026-11-02*, §11.8). A `follow:<P>` with `all` or `important` signed by `P` sets `P`'s level; one signed by anybody else, or with `P` not the signer's lowercase hex, is refused by the relay and ignored by a reader; any other value than `all`, `important` or empty is refused by the relay and sets nothing. `P`'s own `member:<P>`=`false` ends every level and join before it, from any app; a level, join or Add after it puts `P` back in. An Add puts `P` in at Important and never sets a level. A `follow:<P>`'s `p` places `P` on nothing |
| C49 | **A team's default** (*added 2026-11-02*, §11.8). A member of a team is in its chat and spaces at Important, a follower (by `estiva:teams:v1`) in its spaces, nobody in the topics it leads, and nobody in any place of an archived team by any way, a chosen level included; a place in `off` is not reached. Nothing before the later of the person's join (the earliest `kind:9000`/`9021` since their last leave, or the `kind:9007` for its maker) or follow `since` and the space's marking `add` or `move` (the earliest since it was last unmarked or removed) is unread. Important lights a new conversation, a reply in a conversation the person wrote in or is mentioned in, and a mention; All also every reply and the conversations on the files the place lists, not the files nested under them (§6.7 Nesting) nor a listed project's issues (*2026-11-06*); a list entry lights nothing |
| C50 | **A space, a topic's one team, and a move** (*added 2026-11-02*, §3.3, §6.5). A `kind:1852` `add` carrying `["a", <addr>, "", "space"]` (or the `o` form) marks the entry a space, and an `add` without the role unmarks it; a role a reader does not know leaves the entry listed. The relay refuses an `add` or `set` that lists a topic another team's `kind:30890` lists, a `remove` of a topic no other team lists unless its author archived it (a deleted topic is not exempt, *changed 2026-11-20*), and an `add` of a topic no team lists anywhere but its home. A `move` from team A to team B changes both lists in one write; the same move sent again is a duplicate; one from a team that does not list the topic, or into or out of an archived team, is refused and changes neither list. In an archived team an `add` naming a topic is refused and one naming a project lands. A topic found on two teams' lists is drawn in the one whose `add` or `move` naming it is newest. A move's entry keeps the role only when it carries it |
| C51 | **Resolving a thread** (*added 2026-11-04*, §6.4, §6.5). A thread's state is its newest `kind:9101` with `t=resolution` in §6.3's order, whoever wrote it: a resolve and a reopen in the same second fold by `ts`, then the higher `id`. A `9101` whose `h` is not its target's team, one whose target is a reply, and one whose `action` is neither `resolved` nor `reopened` change nothing; a `support` outside the thread is dropped and the resolve stands. A deleted top-level message keeps the state its last `9101` gave it, and its thread offers neither Resolve nor Reopen. A top-level message the read did not return is in its replies' team when every returned reply names the same `h`, and in none otherwise, and is deleted only when a returned `kind:5` is signed by the key every one of those replies names in its lowercase `p`; otherwise it is not returned: never said to be deleted, its place reads "This comment can't be shown." above its replies, and its thread takes no new replies and offers neither Resolve nor Reopen (*2026-11-06*). It is deleted only when it has a team: replies that disagree on the team, as a reply filed in another team before the relay refused one would, leave it not returned, never deleted |
| C52 | **The file a comment is on** (*added 2026-11-09*, §13.6.2). A `kind:1111` with `["A", V]` whose body is `Looks right.\n\nnostr:naddr1…` for `V` draws `Looks right.` and nothing for the second line; the same with an app URL that names `V` by §7.7 instead, or with `["O", <V's id>]` and an `naddr` of the same `d`, draws the same. One whose body is only `nostr:naddr1…` for `V` draws `V` as it would without the rule. A body that names `V` in a sentence draws `V`'s chip. A body whose second line is only a reference to another file `W` draws `W`'s row |
| C53 | **A writer that did not name the change it follows** (*added 2026-11-09*, §6.13; *changed 2026-11-20*). A tab loaded before its type was kept in order sets a document's `title` with no `prev`; the relay refuses it with a reason that starts `invalid: requires-prev:` (from a relay that predates the code, `invalid: a document change names the change it follows in prev`). The app opens the document and sends the change again with `prev` its current `title` change, and it is accepted; nothing is shown to the person. Its text change sent the same way is merged onto the text saved since, with the text it read as the base, and never replaces it. The same holds for a project, an issue and a topic |
| C54 | **What names you on a listed file** (*added 2026-11-10*, §11.8). `P` follows a topic at Important that lists a project, a document and an issue. On the issue: a comment mentioning `P` lights the topic and stays lit under two later comments naming nobody, until `P` reads the issue in any app; a reply to `P`'s comment lights it, and reading that thread clears it; a reply in a conversation `P` is not in, and a new comment naming nobody, do not light it at Important and do at All when made after `P` chose All. On an issue of the listed project, and on a page one level under a listed document, a mention lights it at both levels and a comment naming nobody at neither; on a page two levels under a listed document, nothing does. Muted, only the mention lights; not following, nothing on the files lights the topic |
| C55 | **A refusal carries its code** (*added 2026-11-10*, §3.3, §3.4, §6.5). A move of a topic into an archived team is refused `invalid: archived: …`; one by somebody who may not write in the source `restricted: not-member: …`; one naming a topic the source no longer lists `invalid: changed: …`; an `add` of a topic no team lists, in a team that is not its home, `invalid: not-home: …`; a `remove` of a topic that is not archived, deleted or live, that no other team lists `invalid: leaves-by-moving: …`; each changes neither list. An `add` naming a topic whose team the signer cannot read, and one naming a topic address the relay holds nothing at, get the same `restricted: not-member: …`; a `remove` of either, while the list does not hold it, is accepted and changes nothing. A `remove`, a `set` leaving it out, or a `move` of a topic the list holds whose team the signer cannot read gets `restricted: not-member: …` too, but a `move` naming a topic the source does not list gets `invalid: changed: …` first when the signer could open that topic; named by an id of a topic the signer could not open, it gets `restricted: not-member: …`, as a made-up id does. On an archived team, a `set` naming a topic it already lists is refused `invalid: archived: …`, and an `add` of a project lands. A `kind:9002` setting `archived` on a team is refused `invalid: archive-by-field: …`, and a `kind:1851` `archived` on it is accepted. An `add` on an open team that would list a topic, project, issue or page held inside a private team the signer cannot read gets `restricted: not-member: …`, never `invalid: other-room: …` (*added 2026-12-08*). An `add` or `set` naming a project, page, named file or other address the relay holds nothing at, and one naming an author-only event of somebody else's, get the same `restricted: not-member: …` as a project inside a private team the signer cannot read; a `remove`, or a `set` leaving out, a listed project the signer cannot read gets it too; a `move` between two open teams naming a topic the source lists plus a private team's project (by address or id), or plus an address the relay holds nothing at, gets it and changes neither list, while a project the source lists that the relay no longer serves moves with the topic (*added 2026-12-09*). A `kind:9002` making private an open group that is not a team, while a team lists one of its files by address or by id, or a file stored for the whole workspace names it by `buzz-channel` (a git repository's does not count), is refused `invalid: visibility-kept: …` and the group stays open, also when a later tag in the same event sets it open; once the file is off every list, the same event lands (*added 2026-12-09*). Each sentence after the code is the relay's own. An app shown `invalid: some-new-code: …` says only that nothing changed; shown `invalid: the team …` with no code, it reads the sentence |
| C56 | **Why a message is unread** (*added 2026-11-10*, §11.8). `P` follows a topic. Unread there: a new comment that mentions `P` is a mention; a new comment naming nobody is a new conversation, at Important and at All alike; a reply mentioning `P` in `P`'s own conversation is a mention; a reply naming nobody in it is a reply in your conversation, held root or not when its lowercase `p` names `P`; in someone else's conversation, a reply before `P` wrote there is a message (it lights only at All) and one after is a reply in your conversation. In a DM, a first message naming nobody is a message, never a new conversation. A reaction to `P`'s message is none of the four |
| C57 | **What lit a stream, new and seen** (*added 2026-11-11*, §11.8). `P` follows a topic at All and has read it up to a moment. Before it: a mention of `P` and a reply in `P`'s conversation are listed as seen, a comment naming nobody is not listed; after it: a comment naming nobody is listed as new. The new lines are exactly the topic's unread messages. On a DM read up to a moment, a mention before it is listed as seen and a message naming nobody is not. A mention of `P` on a file the topic lists is a new line on the topic's list until that file's conversation is read, then a seen one. A team whose space and topic both list one file gives one line for a mention there, naming where it was said. A limit never drops a new line |
| C59 | **A reaction is seen once** (*added 2026-11-13*, §11.1–§11.3, §11.8). `P` follows two topics at Important that both list one file; a 👍 to `P`'s comment on it gives both a new reaction, and the Desk row of the file too. A card the pointer only passes over writes nothing, and both topics and the Desk row still show it (*added 2026-12-23*). Then resting on one topic's row writes `reactions:file:<d>` with the 👍's `created_at`, not the clock, and neither topic nor the Desk row shows it after. A reaction from before 2026-11-13T17:00:00Z, or before `P`'s start in the topic, lights nothing. Muted or not following, the topic shows none |
| C60 | **Opening the file sees it; reading it does not** (*added 2026-11-13*, §11.2, §11.3). A 👍 to `P`'s comment on a listed file lights the topic. Writing only the file's own marker past the 👍 (`file:<d>` or its address) leaves it new. Opening the file's conversation in an app that draws the 👍 under the comment writes `reactions:file:<d>` and the topic shows none. For a file named both ways, `reactions:<file-address>` alone past the 👍 also clears it |
| C61 | **Unread wins the dot** (*added 2026-11-13*, §11.8). A topic with an unread mention of `P` and a new 👍 to `P`'s message shows one dot, the unread one, and its card lists both lines; once the mention is read and the 👍 is not seen, the dot is the reaction's |
| C62 | **Keys carried and floored** (*added 2026-11-13*, §11.1, §11.6). A slot holding `reactions:<uuid>` and a well-formed key no app knows (`x-later:abc`), merged and republished by a client that knows neither, keeps both verbatim, and the second lights and clears nothing. A blob trimmed to fit that drops a `reactions:` key worth `v` holds `reactions-floor` ≥ `v`, so the reactions it covered stay seen; a `reactions-floor` later than its slot's `created_at` is read as that `created_at` |
| C63 | **Times without the changes** (*added 2026-11-16*, §6.13). A project's issue with a status change and a text save, read with `{"fields": "times", "kinds": [30851], "#a": [<project>]}`, answers one row naming the project as `under`, with both changes newest first, each naming its fields (`description`, `status`); no field's value, no word of the text, the issue's content or any `sig` is in the answer. A change setting the status and the text together names only `status` to a reader outside the issue's home. A member outside the issue's team gets no row; for a project stored workspace-wide whose changes are filed in a team they cannot read, a row with no changes. A deleted issue is still answered, its `deleted` change first. `"times"` beside `"newest"`, `text` or `search` is refused. NIP-11 `file_list` says `"times": true` |
| C64 | **Only the workspace's admins write a marked file** (*added 2026-11-16*, §6.1, §6.5, §11.8). On a relay whose NIP-11 lists `"writers": {"workspace-admins": T}`: a `30852` with `["writers","workspace-admins"]` from a member who is not a workspace owner or admin is refused, and from an admin lands. On it, a member's `1851` setting `title`, `archived` or `deleted`, and their `1852` `move` of it, are refused; the same from an admin land. A member an admin added sets their own `member:<P>` to `false` and it lands. A `writers` tag on a `1851`, a `30852` with `["writers","team-admins"]`, and a second marked first record in the same team whose `created_at` is not after the first, are refused. A member setting their own `member:<P>` to `true` on it is refused, as is a `kind:9005` on its first record from anyone, a workspace admin included (*changed 2026-11-20*); a workspace admin's `9005` on one of its older changes that is no field's current change lands (control). On a relay that lists no `writers`, a reader treats a marked file as counting for nothing, and on one that lists `workspace-admins` from time `T`, a marked file dated before `T` counts for nothing too |
| C65 | **The company's file labels, never counts** (*added 2026-11-16*, §7.4). With a marked `osnova.schema` file `of` `osnova.issue` in the Company team whose `property:status` adds `blocked` (label Blocked, stage `started`), an issue whose current change is `value` `blocked` with `["stage","status","started"]` shows Blocked and counts as started; a reader that cannot read the Company team shows `blocked` and counts it as started. The same file unmarked, or in another team, changes nothing. Of two marked files `of` the same type, the earlier by `created_at` is read; an archived one is skipped |
| C66 | **The layer is found by type and field** (*added 2026-11-16*, §7.3). An action whose `appliesTo` is `30851` and whose `emits.field` is `status` offers the options of the company file `of` `osnova.issue`, field `property:status`, whatever name the manifest gives its vocabulary |
| C67 | **A new file's text is its first change** (*added 2026-11-18*, §6.1, §7.3; every file kind since 2026-11-24). A new `30851`, `30842` or `30840` with its text in `content` is refused `invalid: text-is-a-change:`; the same issue with empty `content` is accepted (control), and its text, a `kind:1851` `description` change with `prev` the first record's id, is accepted. A new `30850` with a `description` tag is refused the same way; a `30852` with a `set` of `description` is refused on any relay that takes `30852`. A list read of the team returns the issue's first record and no text. A consumer running `add-issue` with a `description` writes the root, then the change, and the `content-format` tag is on the change |
| C68 | **A deleted issue keeps its number** (*added 2026-11-18*, §6.1, §6.5). An issue `ABC-7` is deleted by a `deleted` change: a `kind:5` naming it is refused `invalid: delete-by-field:`; the list read leaves it out; the times read answers it, its `deleted` change among its changes. A client numbering a new issue under `ABC` reads it by id and gives `ABC-8`, not `ABC-7`; restoring it shows `ABC-7` again |
| C69 | **An issue is found by its words** (*added 2026-11-18*, §6.13). With `osnova.issue` in `file_search.types`, a word from an issue's current title, summary, ref or text finds it for a reader of its team, `key` naming the ref in `match.fields`; a word only in an older text finds nothing; an issue written before §6.1's rule with its only text in `content` is found by a word of that text until its first `description` change |
| C70 | **A delete touches only the file** (*added 2026-11-20*, §6.5, §6.7). Document D has sub-page E. Deleting D writes one `deleted` change: E's `parent` is unchanged and no `kind:1852` is written. The list read leaves D out and the reader draws E at the team's top. Someone who did not write D restores it, and E is under D again |
| C71 | **A deleted topic stays on its team's list** (*added 2026-11-20*, §3.3, §6.14). Topic T on team X is deleted: X's `30890` still lists T, a reader draws X's list without it, and a `remove` of T from X is refused `invalid: leaves-by-moving:`. A file T lists is not drawn on any list while it is deleted, and its entry, `order:` and `look:` stay. Restoring T puts it back in its place on X's list, with its files |
| C72 | **A topic's list is kept in order** (*added 2026-11-20*, §6.14). A `lists:<d>` change with no `prev` is refused `invalid: requires-prev:`; two people adding different files to one topic at once both land, since each `lists:<d>` is its own field: each names that entry's current change as `prev`, or the topic's first record when the file was never listed |
| C73 | **Nothing removes a whole file** (*added 2026-11-20*, §6.5, §6.13). A `kind:5` with an `a` naming a `30840` or a `30842` is refused `invalid: delete-by-field:`. A `kind:9005` on a document's first record is refused from the team's owner and from a workspace admin. A new `30842` carrying a NIP-40 `expiration` tag is refused, as is a change carrying one. A `kind:9008` on a team whose only file is deleted is refused, and one on a team that never held a file lands (control) |
| C74 | **A document is read as it is now** (*added 2026-11-20*, §6.13). A list read of a team's documents and topics with `"fields": "newest"` returns each first record and its fields' current changes, and no text; opening a document with `#d` and `"text": true` returns one text, its current one, however many saves it has had. A word in a document's current title, summary or text finds it for a reader of its team, and a word only an older save had finds nothing |
| C75 | **A change says its file's type** (*added 2026-11-20*, §6.2). A `title` change to an issue carrying `["K", "osnova.issue"]` after its `O`, and a change setting two fields with the same `K`, are accepted; `{"kinds":[1851], "authors":[<them>], "#K":["osnova.issue"]}` returns both and no change to a document, and the same read with a type no change carries returns nothing. The same change with `["K", "osnova.document"]` is refused `invalid: type-mismatch:` and the field's current change is unchanged; with no `K` it is accepted and found by `#a`, not by `#K`. An `archived` change on a team's `39000:` address carries no `K` and is accepted |
| C76 | **A file's id is a random lowercase uuid** (*added 2026-11-24*, §6.1, §9.2 R10). A project, an issue, a topic, a document and a `30852` saved with the `d` `PROJ-1`, with a version 4 uuid in capitals, with a version 1 or 7 uuid, and with the all-zero uuid are each refused `invalid: bad-file-id:`, and so is one with two `d` tags; a `1851` whose `a` names `30850:<key>:PROJ-1`, one whose `o` is `PROJ-1`, and a `1852` listing such an `a` are refused the same way, whether or not such a file is stored. The same saves with a random lowercase uuid are accepted (control), and an app setting (`30078`) keeps its own `d` |
| C77 | **A declared action does one of four things** (*added 2026-12-22*, §6.2, §7.3). The manifest that owns issues declares, for an issue, a `title` change and a change of `acme.salary-band`; beside them a change of `member:<P>`, of `lists:<d>` and of `form`, a creation of a `30852`, one of a `30851` with a property named `prev`, and a `kind:7`; and, for a kind that is not a file, `emits.kind: 5`. The first two are offered and write a `kind:1851`. None of the others is offered, on any object, and nothing is written for one |
| C78 | **Only an added app publishes a manifest** (*added 2026-12-22*, §2.1). A `kind:31990` signed by a key listed `member`, by an admin or by a person's own agent, listed `app` or not, is refused `restricted: not-an-app:`. The same manifest from any other key listed `app` is accepted, and so is that key's `kind:5` on it. A `kind:31989` from a member is accepted |
| C79 | **An app's own key only publishes the app's description** (*added 2026-12-23*, §2.1). For a key listed `app`: its `kind:31990`, and its `kind:5` on that by `a` or `e`, are accepted; a message, a file, a `kind:9007`, an ephemeral event, an upload, and a `kind:5` naming another key's event are refused `restricted: app-key:`. Its `REQ`, `COUNT` and `NEG-OPEN`, and the same over HTTP, answer `kinds:[31990]` and its own events, and refuse a team's messages, a file, a roster and `[31990]` beside another filter. A session opened while the key was listed `member` is closed when it becomes `app` |
| C80 | **A file outlives its app** (*added 2026-12-23*, §7.11). App A, on the list, claims `30851` and `acme.invoice`; issue I and invoice N are listed on team X, and a message carries A's link to I and `["a", I]`. A is taken off the list. A reader of X still draws I and N with their titles and the words "Issue" and "Invoice"; no action changes a field of either, and a comment on I is accepted; the message's link still draws as I and opens it in the reader's own app, and so does the same link on another app's host; in a message with no `a` both are ordinary links. Somebody who cannot read X sees no access, for both. When the read of the list fails, nothing is drawn as a plain file. A is added again: I and N read as before |
| C81 | **An action is picked by the type's name** (*added 2026-12-23*, §6.1, §7.3). App A, on the list, opens `acme.customer` and `acme.deal` and declares, for `"acme.customer"`: a change of `stage` from a vocabulary it carries, one of `owner` with `type` `"pubkey"`, one of `met` with `type` `"date"`, and one of `tier` from a vocabulary it does not carry; for `"acme.deal"`, a change of `phase`; for `"30852"`, a change of `note`. A customer offers `stage`, with its choices, and `owner`, and writes each as a `kind:1851` with `["K", "acme.customer"]`; `met` and `tier` are not offered, not written, and have no text box. A deal offers `phase` alone, and a signal none of these. `note` is offered on nothing. A second app on the list declares, for `"acme.customer"`, a creation of a `30851` it draws and a change of `title`: only the creation is offered. A creation with an optional `"date"` property is offered without it, and one that requires it is not offered. A customer whose first record carries `["set", "stage", "lead"]` and an `owner` shows both as its current values, and one whose first record carries `["set", "deleted", "true"]` is not deleted. Of two actions with one `id`, only the first is offered |
| C82 | **Every file takes comments** (*added 2026-12-27*, §6.4, §7.3). App A, on the list, opens `acme.customer` and `30851` and declares no comment. A consumer that shows files' conversations offers one on a customer and on an issue, and writes each as a `kind:1111` naming the file by its uppercase `A` and `K`. A declares a comment for `"acme.customer"` with `alsoRead: [9]`: a customer still offers exactly one. A instead gives the `id` `comment` to a change of `stage`: that change is not offered, the comment is, and once written it is shown. A second app on the list gives that `id` to a new `30851` on a customer: that is not offered either. A customer that is archived takes none |
| C83 | **An open app follows a manifest** (*added 2026-12-30*, §2.1, §7). App A, on the list, opens `acme.customer` and names a stage "Lead"; a consumer shows customer N and stays open. A's key leaves the list: within five minutes N is the plain file, with no action and no link to A. A is added again, then takes its manifest back with a `kind:5` tagged `["k","31990"]`: the same. A person joins, so the list changes and its `app` keys do not: nothing shown changes. The relay answers a read without the list: what is shown stays. Advised, and not needed to conform (§7): A republishes with the stage as "Prospect", and within five minutes, with no reload, the consumer shows "Prospect" |
### 9.1 Reference checks

```bash
cd ~/estiva-ship && npm run probe     # which kinds does this relay accept?
cd ~/estiva-ship && npm run verify    # full round trip, two identities
cd ~/estiva-ship && npm run manifest  # publish the manifest, check it is satisfiable
cd ~/estiva-foundation && npm test -w packages/protocol
cd ~/estiva-foundation && npm run verify:live -w packages/protocol   # needs a credential
```

The fourth pins the wire format's event ids to ids **Buzz's own Rust crates**
produced (`test/buzz-parity.test.ts`, which was
`peek-app/convex/nostr/events.test.ts` until SHA-3 moved the code it covers), and
to the ids the live relay is storing real events under. A failure means two
implementations have drifted. **Do not update the expected ids.**

The fifth is the one a green suite cannot be. It publishes a real signed event and
reads the `accepted` field back, with two negative controls — a tampered event the
relay must refuse, and a `kind:0` the identity service must refuse — so "it works"
is distinguishable from "the rule was removed". It needs a workspace credential,
which is why it is a hand-run check rather than a CI job.

**Search (§5.2)** is checked against a relay holding one object titled *Remove
Short summary from few places*, asked once over `/query` and once by a `REQ`
with the same filter. `Remov`, `remov short` and `short remov` each find it;
`"short summary"` finds it and `"summary short"` does not; `remov -short` does
not; `remov -"short summary"` does not, while `remov -"summary short"` and
`remov -"short summ` do, and `-"short summary"` alone answers `[]`; a nonsense
word such as `zqxj` answers `[]`, which tells a relay that honours `search`
from one that drops the field and answers everything. The reference relay runs
these against its search layer on Postgres
(`crates/buzz-search/tests/fts_integration.rs`), not through either
connection, so asking over `/query` and a `REQ` stays a hand-run check. It does
not yet find a word start after `.`, `@` or `/` inside a token (`pdf` in
`notes.pdf`, `x` in `jan@x.com`), or a number after a hyphen (`7` in `sum-7`),
because its index keeps those whole. Nor does it find a word or phrase typed
with a hyphen in a text that has the two words apart: `remov-short` answers
`[]` for *Remove Short summary*, because it also asks for the hyphenated word.

**Search over a file's current fields (§6.13)** is checked with a project whose
text is a block document labelled `estiva-blocks-1` and holds a word nobody
has written. The start of that word finds the project, with `match.fields`
`["text"]` and the word in `match.around`. The middle of the word does not find
it, and neither does `paragraph`. A word of its title typed with the text word
names `["title", "text"]`. A word of its title with one of its summary names
`["title", "summary"]`, with no `around`. A project with unlabelled marker
text (§13.4) is found by a word of that text, and not by a word only in a
link's URL. Once the text is saved without the word, the word does not find it. A
project with the word in its title comes above one with it only in its text. A
deleted project is not found, and a restored one is. After a password's
earlier changes are removed (§6.5), they still do not find it. A reader who
cannot read the project's home finds nothing, while a reader of the home finds
it. A `search` on a type that is not indexed is refused. A nonsense word
answers no files. The reference relay runs these through its own write
transaction on Postgres, and against production as two QA identities.

### 9.2 What every relay does

*Added 2026-11-20*, record
[every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-file-type-is-kept-in-order-and-a-delete-only-marks-the-file.md).
The checks above are what an app does; a relay that speaks this protocol does
all of the following, since 2026-11-24 (§6.13), on every file kind. One that
does not is not conformant, and an app keeps no second way of reading or
writing files for it.

| # | A relay |
| --- | --- |
| R1 | answers §6.13's read: `"fields": "newest"`, `"text": true` with `#d`, and `"fields": "times"` (advertising them in NIP-11 is optional since 2026-11-24) |
| R2 | refuses a change with no `prev`, a `member:<P>` or `follow:<P>` change excepted (`requires-prev`), and one whose `prev` is not its field's current change (`conflict: <field> follows <event id>`, §6.2) |
| R3 | writes no first record twice, and refuses a change filed in another team than its file's |
| R4 | refuses a new first record that carries text (`text-is-a-change`) |
| R5 | refuses a `kind:5` naming a file's first record or one of its changes (`delete-by-field`) |
| R6 | removes no file's first record by any means — a `kind:9005`, a report's resolution or an operator's action — and no field's current change |
| R7 | refuses a file's first record or change that carries a NIP-40 `expiration` tag |
| R8 | refuses a `kind:9008` once the team ever held a file, deleted ones and ones removed for good before their type was kept in order included, and always on the Company team (§3.3, §3.4) |
| R9 | refuses a `remove` that takes a topic its author has not archived (a deleted one included) off the only team that lists it (`leaves-by-moving`) |
| R10 | refuses a file's event whose `d` is not exactly one random (version 4) lowercase uuid, and a change or move aimed at a file by any other id (`bad-file-id`, §6.1, §6.13; *added 2026-11-24*) |
| R11 | counts no person's own agent among the workspace's owners and admins, whatever row it holds, and refuses one that signs what runs the workspace, a `9030` naming one, a `9032` making one admin, and an invite claim by one (`agent-not-admin`, `agent-not-member`, §2.1; *added 2026-12-08*); refuses a `1851` setting `member:<A>`=`true` on a file or a place where `A` is a person's own agent, and accepts `A`'s own `false` (`agent-not-member`, §11.8; *added 2026-12-09*); publishes no person's own agent in the `39001` or `39002` of any group but a direct message (`["t", "dm"]`), and takes an old row of one off with no `9001` (§3.3; *added 2026-12-11*) |
| R12 | refuses a `kind:31990` whose signer is not on the workspace's list as `app`, or is a person's own agent (`not-an-app`, §2.1; *added 2026-12-22*) |
| R13 | refuses a key listed `app` everything but publishing its `kind:31990`, taking it back, and reading `kind:31990` and its own events, on every way in (`app-key`, §2.1), and a `kind:9007` that a service signs or that names one (`service-key`, §3.4; *both added 2026-12-23*) |

`file_search` (§6.13) is optional; an app without it searches by title
(§5.2). So is catching up with NIP-77 (§5.3); an app on a relay without it
asks its questions again.

---

## 10. Independence is the point

Estiva Peek, Estiva Ship and Estiva ID share **no interpretation and no
database.** That is what makes "apps sharing no code and no database work on the
same data" a true statement rather than a claim about siblings, and it is
unchanged.

**Amended 2026-08-27 (SHA-3).** This section used to say the *duplication* was
the architecture: three separate implementations of NIP-01 serialization,
"kept honest by every implementation pinning its event ids to the same
reference", and it told an implementer to copy the shapes rather than import
them. That was right about the claim and wrong about the mechanism, and the
third copy is what settled it.

A second hand-written event-id hash is not a demonstration of independence. It is
a divergence the relay notices and we do not — and it had already happened, in
this suite, unnoticed. Peek's `buildMessage` grew an `about` parameter emitting
`a` tags; Ship's copy never received it and could not emit one at all. The same
logical message produced different bytes depending on which app sent it,
**nothing failed, and each copy was self-consistent.** Between the other two
copies — Ship's and `estiva-agent`'s — a `diff -r` somebody had to remember to
run was the entire safety mechanism. PEEK-165 had already found drift of exactly
this shape *inside one repository*, caught only because a person read two
outputs side by side.

So the wire format is one implementation on purpose:
**[`@estiva-app/protocol`](https://www.npmjs.com/package/@estiva-app/protocol)**,
public npm, Apache-2.0 (versions up to 0.80.0 were MIT), installable with no auth of any kind. Event construction, the id
preimage, NIP-19, NIP-98, signing, and the relay clients. Peek, Ship and
`estiva-agent` all consume it, and a third party installs exactly what they
install. The reasoning behind packaging it — and behind the layer split that
keeps interpretation out — is recorded in this repository's decision records
0001 §8 and 0002, which are internal while the protocol settles.

**What is still separate is the part that matters.** How an app projects a
team's events into its own screens is where apps are *supposed* to differ, and
`@estiva-app/protocol` deliberately contains none of it: Ship's `foldFolder` and
each app's projection stay in their apps. *Amended 2026-11-04 (ONE-2):* the
**conversation fold is not one of them.** A thread, its replies, a deleted
top-level message and its resolution read the same in every app and in an
outside one, so that fold is normative (§6.3–§6.8, "Resolving a thread" in
§6.4) and shared in `@estiva-app/conversation`; an app that writes its own
checks it against §9's C10–C16, C20 and C51.
The test for what belongs in the package is not "both apps need it" — it is
**"would the relay notice if the two apps disagreed?"**

**An implementer reading this may import it or copy the shapes, and both are
supported.** Everything in this document is enough to build an independent
implementation, which is the point of §9's conformance list; the package is a
convenience and never a requirement. If you do write your own, pin its event ids
to a reference implementation rather than to itself — `nostr-tools/pure`'s
`getEventHash` agrees with `@estiva-app/protocol` on every event this workspace
has published, which makes it a usable oracle for anybody.

**Two sections follow this one**, despite it reading as a conclusion — see the
note in §1.1 on why they are numbered where they are. §11 fixes what a read
marker is called, and §12 fixes where a person's own app state lives. Both are
conventions over NIPs that decline to specify them, and both are the difference
between an app interoperating and an app being a second opinion.

---

## 11. Read state

Read state is **per person, not per app.** Reading a conversation in one Estiva
app marks it read in the others, and in any other client on the relay that
implements NIP-RS. One exception is deliberate: a reply in a thread is read only
by opening its thread (§11.3), which NIP-RS does not require, so a NIP-RS client
that reads a stream may show a reply read that Estiva still shows unread. The
reverse happens only below the reply floor (§11.6).

The mechanism is NIP-RS: `kind:30078` blobs, NIP-44 encrypted to self, one per
installation, merged by taking the **maximum** timestamp per context. The relay
already implements it. What NIP-RS deliberately does not specify is the *context
identifier*, and it says so: "Interoperability between different client
implementations on context ID conventions is outside the scope of this NIP."

That single omission is the whole reason "read it in Ship, it's read in Peek"
does not already work. This section fixes the identifiers for the Estiva suite.

### 11.1 Context identifiers

| grain | context id | format |
| --- | --- | --- |
| channel | `<channel-uuid>` — **bare, no prefix** | lowercase UUID v4 |
| file | `<file-address>` — **bare, no prefix** (FOL-16) | `<kind>:<pubkey>:<d>`, kind 30000–39999, pubkey 64-char lowercase hex, `d` verbatim |
| file, by its id | `file:<d>` (*added 2026-10-30*) | random (version 4) lowercase uuid, the file's id (§6.1, §6.4) |
| thread | `thread:<root-event-id>` | 64-char lowercase hex |
| message | `msg:<event-id>` | 64-char lowercase hex |
| folder | `folder:<folder-address>` | **RESERVED, unspecified** — see §11.5 |
| reply floor | `reply-floor` | the literal key, one per blob — see §11.3 and §11.6 |
| reactions seen | `reactions:<context>` (*added 2026-11-13*) | `reactions:` and a channel, file or `file:<d>` context from the rows above — see below |
| reactions floor | `reactions-floor` (*added 2026-11-13*) | the literal key, one per blob — see §11.3 and §11.6 |
| signals start | `highlights:<word>:file:<d>` (*added 2026-11-29*) | `highlights:`, a signal's word (`[a-z][a-z0-9-]{0,31}`, TYPES.md), `:`, and a `file:<d>` context; a team is `file:<channel-uuid>` — see below |

**A container context is the scope a message carries on the wire, verbatim.**
The `h` tag scopes a message to a channel, and the channel uuid is the context.
The `a` tag scopes a comment to a file (§6.4), and the file's address is the
context. Neither is prefixed, neither is an application's own id for whatever it
renders, and nothing has to be looked up to derive either — a reader holding
the message holds its context. Prefixed forms name frontiers that are *not* a
wire scope: `thread:` and `msg:` (NIP-RS's own), and the reserved `folder:`.
`reply-floor` is not a frontier of any one conversation: it is the person's
floor under every thread (§11.3), and only the byte cap raises it (§11.6). A
NIP-RS client that does not know it carries it as an opaque context.

**The channel context is the bare channel uuid.** NIP-RS's grandfathered
clause states that "a bare channel identifier remains the channel context", and
the reference clients write exactly that. An app MUST NOT prefix it. A prefixed
variant would be a second convention for the same object on the same relay: one
app marks a container read and the other still shows it unread, and because
NIP-RS blobs are grow-only, reconciling later means tolerating both keys
permanently or migrating published blobs.

**The file context is the bare address** (added 2026-09-13, FOL-16). One rule
covers every kind of file — a Ship issue, a Ship project, a bare file (§6.7), a
document (§6.11) — because every one of them is the target of the same `a` tag,
and nothing about the rule is shaped by which app owns the file. Only an
addressable kind has an address, so the kind is 30000–39999; a key that looks
like an address outside that range is not a file context. The `d` segment is
**case-sensitive and copied verbatim** — an app MUST NOT normalise it — and the
whole key is subject to the 256-byte limit of §11.6.

`thread:` and `msg:` are NIP-RS's own optional well-known schemes, adopted
verbatim rather than replaced. A key beginning `thread:` or `msg:` whose
remainder is not 64 lowercase hex characters is not a well-known context and
MUST NOT be treated as one.

**A file named by its id is `file:<d>`** (*added 2026-10-30*, ALO-2; record
[a-files-unread-state-is-keyed-file-and-its-id](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-files-unread-state-is-keyed-file-and-its-id.md)).
A comment that names its file by its id in `O` (§6.4) is keyed by that id,
and a file's id is a random (version 4) lowercase uuid (§6.1), the same shape
as a channel's. So its
context is the id after a `file:` prefix, and the channel context keeps its
bare uuid as above. The key is a fixed function of the root comment's `O` tag;
nothing is looked up to derive it, and a comment with `O` is keyed by it even
when it also carries `A`. A key beginning `file:` whose remainder is not a
lowercase UUID is not a file context. The Estiva relay refuses an id that any
file or channel already holds (§6.1), so a link means one file, but this rule
does not depend on that refusal: upstream Buzz does not make it, and a
partner's relay in a shared team cannot be checked. `file:` is offered
upstream as an optional NIP-RS well-known scheme beside `thread:` and `msg:`;
if NIP-RS refuses it, Estiva keeps it as its own rule.

**The reactions `P` has seen in a conversation are kept under
`reactions:<context>`** (*added 2026-11-13*, ACT-7; records
[a-reaction-is-seen-once-in-its-conversation](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-reaction-is-seen-once-in-its-conversation.md)
and
[reactions-seen-is-kept-under-reactions-and-opening-it-sees-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/reactions-seen-is-kept-under-reactions-and-opening-it-sees-it.md)).
Its value is the `created_at` of the newest reaction to `P`'s messages (§6.6)
that `P` has seen there. `<context>` is the context of the stream the reacted
message is in (below): `reactions:<channel-uuid>` for the general stream,
`reactions:<file-address>` or `reactions:file:<d>` for a file's stream. A
reaction on a reply counts in its root's stream; there is no
`reactions:thread:` key. A file named both ways is read as the later of
`reactions:<file-address>` and `reactions:file:<d>`, as its marker is (§11.6),
and a new write goes under `reactions:file:<d>`. A root with two `a` tags is in
both files' streams, so a reaction to it is unseen in each until that stream's
`reactions:` key covers it. A key beginning `reactions:` whose remainder is not
a channel, file or `file:` context as above is not a reactions context: it is
carried as a key the client does not know (below), and lights or clears nothing. The
key names what it remembers, never how an app draws it. `reactions-floor` is
the person's floor under every `reactions:` key (§11.3), and only a trim raises
it (§11.6).

**A signals start is when `P` first looked at a list** (*added 2026-11-29*,
THE-28). `highlights:<word>:file:<d>` is the time `P` first opened a list of
the signals (`osnova.highlight`, TYPES.md) of that word about the file `<d>`:
a project's, an issue's, a team's. A signal of that word about `<d>`,
created after it, is **new** to `P` in that list until `P`'s marker for the
signal (its file marker, §11.6) reaches its `created_at`. An app that groups
several words in one list, such as a Journal (`decision`, `update`), writes and
reads one key per word, so a look at one list never starts another. A signal
is judged by the list it is drawn in. When its `about` or its word changes, the
list it appears in now is the one that counts. It is a **start, not a
frontier**: no stream, thread or floor marker reaches it, and it reaches none.
Being new is a mark in that list. It is not an unread count, it makes nobody a
member, and it tells nobody (§11.8). A key beginning `highlights:` whose
remainder is not a word and a `file:` context, as above, is carried as a key
the client does not know. The key names the protocol's type and word, never
the list an app draws.

**A signal drawn on the file it was marked from is new until opened**
(*added 2026-12-09*, HIGH-4). A signal with sources (§6.1) that an agent
marked, drawn on its file, is **new** to `P` until `P`'s marker for the
signal (its file marker, §11.6) reaches its `created_at`. It needs no
start: an agent's run that marks a page before `P` ever opened it leaves its
marks new to `P` until each is opened. Opening it writes the marker, which is private
(§12.4). As above, being new is a mark on that file, never an unread count, and
it tells nobody.

**A key a client does not know is carried, never judged** (*added
2026-11-13*, ACT-7). A client MUST carry a well-formed key it does not know (at
most 256 bytes, with a timestamp in the range of §11.6; a client MAY drop the
key `__proto__`, which some languages cannot hold as a map key) verbatim in its own
slot, merged by maximum like any other, and MUST NOT judge it: it is not a
frontier, not dominated, not inert, and lights or clears nothing. A client
that merged every slot and republished its own without the keys it did not
know would drop what a newer app wrote, and the next scheme could not be added
until every app had learnt it. Only the byte cap and the 10,000-context cap
drop such a key, as they drop any other (§11.6).

#### Streams: which context a message answers to

A channel's messages divide into **streams**, and a message answers to exactly
the marker of the stream it is in:

- a `kind:9` root — the team's own conversation, its chat (§3.2),
  whether or not it carries an `a`, which on a `kind:9` is a mention (§6.4) —
  is in the **general stream**, whose marker is the channel uuid;
- a root whose root-level `a` tag names a file — a `kind:1111` about that
  file, except one §6.4 ignores — is in that **file's stream**, whose marker
  is the file's address. A
  root with two `a` tags is in both streams, and is unread in each until that
  file has been read; a root whose `O` names a file, unless §6.4 ignores it,
  is in that file's stream, whose marker is `file:<d>`. For a file named both ways, the marker is the
  later of its address key and its `file:<d>` key (§11.6), whichever form the
  root carries;
- a reply is in its root's stream, under `thread:<root>`.

A thread attaches to a file by *comment* — its root's own `a` tag — and never
by *mention* (§6.4's weaker strength). A thread in the general stream that
name-drops an issue halfway through stays in the general stream: mention is
what a reader is shown alongside a file, not what the file's unread counts.

This is why the channel uuid alone stopped being enough. It was one topic per
channel, so "I have read this channel" named exactly one conversation. A team
holds its own conversation *and* several files' conversations in one channel,
and a Ship project has always held its issues that way; a per-file marker is
what says which of them you have read.

### 11.2 Write discipline

An app advances **exactly the streams it is showing**, and nothing beside them:

- Opening a file's conversation MUST advance only that file's address. It MUST
  NOT advance the channel, any other file, or the team.
- Opening a channel's general conversation MUST advance only the channel uuid.
  It MUST NOT advance any file in it.
- A screen that shows both — Ship's project page draws the team's `kind:9`
  chat and the project's own comments as one feed — advances both.
- Marking a thread read MUST advance only `thread:<root>`.
- A screen that draws a thread's replies — a thread opened in a side panel, or
  replies drawn inline under their comment, as Ship draws every thread —
  MUST advance `thread:<root>` for each thread it draws, since reading the
  stream no longer reads them (§11.3). A list that rolls threads up as titles
  draws none of them.
- Replies whose root a screen cannot show (deleted, or outside the read) MUST
  still be openable as a thread — a stand-in for the root — or nothing could
  ever read them.
- Marking a message read MUST advance only `msg:<id>`.
- None of these MUST advance a parent it is not showing.

Two actions see reactions to `P`'s messages (*added 2026-11-13*, ACT-7;
record
[reactions-seen-is-kept-under-reactions-and-opening-it-sees-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/reactions-seen-is-kept-under-reactions-and-opening-it-sees-it.md)),
and each MUST advance the `reactions:<context>` (§11.1) of every conversation
it shows one in, to the `created_at` of the newest reaction it shows there,
never the clock and never later than it (a reaction on a comment on two files
advances both files' keys):

- resting on a row whose card lists a reaction to `P`'s message (§11.8, *What
  lit a stream*), or, on a touch screen, opening that row; an app may write it
  as the card closes, once it has been open. A card open too briefly to read,
  as when the pointer only passes over the row, is not resting on it and MUST
  NOT write it; how long that is, each app chooses (*added 2026-12-23*,
  LFB-41);
- opening a conversation that draws reactions to `P` under `P`'s messages.

Seeing the reactions advances no other key: the conversation opened is read by
the rules above, apart from it. Nothing else advances a `reactions:` key:
reading a stream, a thread or a message sees none of its reactions unless the
screen draws them.

Opening a list of signals (*added 2026-11-29*, THE-28) writes, for each word
the list draws, its `highlights:<word>:file:<d>` (§11.1) and nothing else. The
value is the clock when no slot holds the key. When another slot holds it, the
app copies that value into its own slot, so the start outlives a device that
goes unused past the horizon. It never advances one: a start is written once.
The list advances none of its signals. Opening a signal reads it, by the
rules above, under its file marker.

Advancing the parent when a person reads one reply silently marks every later
top-level message read. **This became load-bearing the moment one channel
carried more than one file's conversations**: while a container held one topic,
getting it wrong was invisible; a container holding five topics marks four of
them read. A listing is not a reading — a page that *lists* files, or rolls
their activity up as titles, advances none of them.

### 11.3 Hierarchy at read time

**A reply is read by opening its thread** (CON-34, 2026-10-05). Reading a
stream reads its top-level messages. A reply stays unread until its own thread
is opened, however old the thread is and however far past it the stream has
been read. With `<stream>` the channel uuid for a root in the general
stream and the file's marker for a root about that file (the later of its
address key and its `file:<d>` key, §11.6):

```
effective(thread:<root>) = max( merged[thread:<root>],
                                merged["reply-floor"],
                                min(merged[<stream>], T0) )
```

an absent term dropping out. The floor alone is not a frontier: with neither
a thread nor a stream marker, the absent-marker rule (§11.6, §11.8) decides,
and a reply at or before the floor is read besides. **T0 is `1791226800`**
(2026-10-05T19:00:00Z), chosen to fall after every Estiva app judges by the
rule; it is set once and does not move. A reply created at or before T0 is
still read by reading its stream, so nothing read
before the cut-over lights up again. T0 is one suite constant, not per person:
every reader must agree on which replies predate it, and the rule runs on the
merged map, where a key has no blob of its own.

For a reply, `effective(msg:<id>)` is `max(merged[msg:<id>],
effective(thread:<root>))` — never the stream directly, or a client that
implements `msg:` would put the stream back. For a top-level message and for
any other context, NIP-RS's rule stands: the later of its own marker and its
stream's.

**This diverges from NIP-RS**, whose Hierarchical Frontier Rule lets a
stream's marker reach every reply under it. Above the reply floor, Estiva's
effective marker is never later than NIP-RS's, so whatever a NIP-RS client
shows unread, Estiva shows unread too. RATIONALE.md says why NIP-RS's rule was
not enough.

A `thread:` key is **inert** only when `v ≤ max(merged["reply-floor"],
min(merged[<stream>], T0))`. A client MUST NOT drop a key that is not inert as
dominated by its parent, which NIP-RS's eviction otherwise allows. A blob does
not say which stream a `thread:` key belongs to, so a client treats every
`thread:` key as live, and §11.6's floor pays for dropping one.

**The channel's marker does not propagate into a file's stream.** That is the
one place the hierarchy stops, and it is the whole point of the file grain:
reading the team's chat says nothing about which of its topics you have
read. The reserved `folder:` grain (§11.5) is the only key that would ever reach
every stream in a team, and it is not specified.

The hierarchy is applied **at read time**, never by writing extra keys.

**A `reactions:` key has no parent** (*added 2026-11-13*, ACT-7). No stream,
thread or floor marker reaches it, and it reaches none: reading a conversation
does not see its reactions, and seeing a reaction reads no message. It is never
inert, so a client MUST NOT drop it as dominated. A reaction to `P`'s message
(§6.6) in a conversation is new for `P` when its `created_at` is at or after
the start and later than what `P` has seen there:

```
start(<ctx>) = max( P's start in the place that shows it (§11.8),
                    1794589200 )
seen(<ctx>)  = max( merged["reactions:<ctx>"],
                    merged["reactions-floor"] )
```

an absent term dropping out; for a file, the first term of `seen` is the later of
`reactions:<file-address>` and `reactions:file:<d>`. **`1794589200`**
(2026-11-13T17:00:00Z) is a suite constant, set once like T0: it falls after
reactions began naming whose message they react to (§6.6), so no backlog
lights.

#### An indicator over a team

Whether an app draws one indicator for a whole team is the app's choice, not
the protocol's. An aggregate indicator over a team, if an app draws one, is
**computed at read time from the markers above** — over the streams in the
team, each judged for the person's membership of it (§11.8) — and **writes
nothing**: no key is needed for it, and it does not consume the reserved
`folder:` grain (§11.5). Hovering a team's row is hovering the conversations
its list names (§11.8, *What lit a stream*), so it writes their `reactions:`
keys as §11.2 says, and no key for the team (*added 2026-11-13*, ACT-7).

### 11.4 Monotonic, and there is no mark-as-unread

A client MUST NOT lower a timestamp. The merge rule is a maximum, so a lower
value is not merely ignored — it cannot be expressed.

**There is no mark-as-unread in this protocol**, and NIP-RS says so about itself.
An app that wants the feature needs a separate mechanism; it is not a gap to be
filled by writing a smaller number. Stated here so nobody promises it.

### 11.5 Reserved: the folder grain

*Teams, 2026-11-02:* a team is the Folder (§3), and nothing here changes with
it. A team's chat keeps the bare channel uuid as its marker, and for the team's
members it now has read state like any place they follow (§11.8, *Places and
following*). Following a team is not a read-state grain: what a person follows
is worked out from events (§11.8), and each place it reaches is read under its
own identifier. `folder:<address>` stays reserved for "everything under it at
once".

`folder:<folder-address>` is **reserved and unspecified.** "I have read
everything in this team" is a different frontier from "I have read this
conversation", and it will want a scheme.

It is reserved rather than specified because what reading everything under a team means is not settled yet.
Reserving it costs a line; discovering the need later means either colliding with
an identifier an app chose in the meantime, or migrating published blobs — and
NIP-RS blobs are grow-only, so a bad context id is effectively permanent.

The file grain (§11.1) does not take its place, and a team is not a special
case of it. A team is a file, so a comment anchored at the team's *address*
answers to that bare address like any other file's would; the team's *general*
conversation answers to its channel uuid; and `folder:<address>` remains the
name for the third thing, "everything under it at once". An indicator over a
team (§11.3), where an app draws one, is computed from the first two and
needs no third.

When comments name files by id (§6.4's `O`), a comment about a team as a
file names it by its channel uuid and is kept under `file:<channel-uuid>`,
apart from the team's chat, which keeps the bare uuid (*added 2026-10-30*,
record
[a-files-unread-state-is-keyed-file-and-its-id](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-files-unread-state-is-keyed-file-and-its-id.md)).

**No huddle context is standardised.** If huddles land as channels they get the
container scheme for free. Nothing is reserved for them.

### 11.6 Storage shape, and the limits that come with it

A client MUST publish `kind:30078` with:

- `d` = `read-state:<32 lowercase hex>` — the installation's slot id;
- exactly one `d` tag, and exactly one `["t", "read-state"]` tag;
- `content` = the NIP-44 self-encrypted blob.

The relay's NIP-RS handling is a **narrow predicate** on exactly that shape. Any
`kind:30078` that misses it is an ordinary addressable event with ordinary
replaceable semantics — which is what §12 relies on.

Limits an implementer needs before writing a client, from NIP-RS and the
reference implementation:

| limit | value |
| --- | --- |
| context entries per blob | 10,000 max |
| context id length | 256 bytes max |
| timestamp range | integer 0–4294967295 |
| plaintext per slot | 32,768 bytes in the reference client |
| slots per person | 8 in the reference client |
| schema version `v` | `1` |

To load read state, fetch every slot and merge:

```json
{"kinds": [30078], "authors": ["<pubkey>"], "#t": ["read-state"], "since": <now - horizon>}
```

**The horizon is a client choice with no protocol default.** NIP-RS states that
blobs are "best-effort recent activity hints bounded by a time horizon" and does
not fix the value. A consequence that bites: absence of a context means unread,
so a container last read before the horizon reads as unread unless the client
keeps its own cache behind the protocol.

For a **file**, membership settles it (§11.8, added 2026-09-30, CON-19): a
member's unread starts when they became a member, so a file they have never
opened is unread only for what was said since they joined. Until then each app
chose — Ship showed no divider without a marker, and Peek counted everything
inside its 90-day horizon, which is what lit a file's whole recent history the
day a mention made someone follow it. For a **channel**, the choice is still
the app's. What an app MUST NOT do in either case is write a marker to settle
the question — that is a read it did not make.

**A file whose comments move to its id keeps what was read** (*added
2026-10-30*, §6.4). Its marker is the later of its address key (§11.1's bare
address; for a converted file, the key of any of its forms, §6.15) and its
`file:<d>` key, wherever this section reads a file's marker,
the absent-marker rule above included: a file with either key has a marker. An app MAY copy the old value under the new key: that records a
read the person did make, so it is not the marker the paragraph above forbids.
A new read is written under `file:<d>`. While an app that reads only the
address key remains, an app also writes it under the address; both count
against the blob's 65,535 bytes (below). *Added 2026-11-02, ALO-4.*

**When a blob is full, the oldest markers go, and the reply floor pays for the
threads among them** (CON-34, Miky 2026-10-05). NIP-44 encryption, by the
person's signer or `/nip44/encrypt`, refuses a plaintext over 65,535 bytes
(§4.3, §12.5), so a blob is trimmed to fit, newest marker
kept first, ties by key — deterministic, so a merge does not hand back what was
dropped. Dropping a stream's marker costs that stream looking unread. Dropping
a `thread:` marker would light replies the person already read, since under
§11.3 no stream marker covers them; so before a client drops a `thread:`
marker worth `v` it MUST raise `reply-floor` to at least `v`, in the same
blob. `reply-floor` is merged by maximum like any context, is never dropped
itself — by the byte cap or by the merged view's 10,000-context cap, which
raises it the same way — and is only ever raised by this: a client MUST NOT
write it as an ordinary marker. A reader takes a slot's floor as at most that
slot's `created_at`, since a floor is the value of a marker already in the
blob, so a corrupt floor cannot mark later replies read. What the floor costs
is the oldest replies nobody opened: those at or before it count as read.

**`reactions-floor` pays for a dropped `reactions:` key the same way**
(*added 2026-11-13*, ACT-7). Dropping one would bring back reactions `P` has
already seen, since nothing else covers them (§11.3). So before a client drops
a `reactions:` key worth `v`, by the byte cap or by the merged view's
10,000-context cap, it MUST raise `reactions-floor` to at least `v` in the same
blob. Like `reply-floor`, it is merged by maximum, never dropped, raised only
this way and never written as an ordinary marker, and a reader takes a slot's
`reactions-floor` as at most that slot's `created_at`. What it costs is the
oldest reactions nobody saw: those at or before it count as seen.

**A signals start needs no floor** (*added 2026-11-29*, THE-28). It never
advances, so the trim drops it before the markers written after it. Dropping
it costs the next look starting later: signals created between the two
looks and never opened are not marked new. That is fewer marks, never one
for something already seen, so nothing pays for it.

Superseded blobs at a NIP-RS coordinate are **hard-deleted** by the relay, and a
watermark survives a NIP-09 deletion so an old signed blob cannot be
resurrected. Read state is not an audit log.

**Only the author can read their slots** (added 2026-10-02, CON-23). A blob's
`created_at` says when a person last read something, so a reader who could
fetch someone else's slots could watch them. The Estiva relay serves a
`kind:30078` carrying `["t","read-state"]` only to its author, on every read
path including `ids`, COUNT and live delivery. NIP-RS makes this a SHOULD for
relays that authenticate their readers; a client cannot detect it (§11.7), so
it should not assume it on another relay. The Estiva relay drops those rows before any
`limit`, so a short page does not reveal a hidden one either. Querying another
person's read state returns nothing. Other `kind:30078` data is unaffected.

### 11.7 What the relay does not tell you

The relay does **not** advertise NIP-RS, and `supported_nips` does not include
78. An app cannot discover this support from NIP-11 and MUST NOT gate on it.

### 11.8 Membership: whose unread a stream is

Added 2026-09-30 (CON-19). Read state says *how far* a person has read. It does
not say *which* conversations they should be told about, and without a rule for
that every stream a person can open is a candidate for a dot. **A person is told
about a file's conversation when they are a member of the file.** Every app
computes membership the same way, from events already on the relay, so a member
in Ship is a member in Peek and in Leaf.

It replaces *following* (RFC 0.4 §4.6), which was a private list that only Peek
kept and that no other app could see or add to. "Member" keeps the meaning
RFC 0.4 §4.0 gives it — a **person** — and names a different relation for each
grain:

| grain | a member is | decided by |
| --- | --- | --- |
| a team | a person on its channel's roster — in an open team, a reader who has not joined is not one | the relay roster, `kind:39002` (RFC 0.4 §5), changed only by §3.3's join, leave, add and remove |
| a file | a person involved in it | the fold below |
| a place — a team's chat, a space or a topic | a person who is **in** it, at a level | *Places and following*, below |

A topic or space is a file too, and keeps a file's membership; on a place,
being in it is what decides what is unread for a person (*Places and
following*). Every other file is unchanged.

**Membership of a file grants nothing.** Access is the team's (§3). A person
who is a member of a file in a team they cannot read has nothing to be told,
and a reader cannot see the events that would make them a member anyway.

#### What makes a person a member of a file

A person `P` **joins** file `F` with each of these events. Every one is public
and already carries what the rule needs:

| trigger | the event |
| --- | --- |
| created it | `F`'s root event, whose address names `P` as its pubkey. It joins at the earliest `created_at` of the root the reader holds. For a converted file, only its first form's root counts: converting a file makes nobody its creator (§6.15). |
| took part in its conversation | a message in `F`'s stream (§11.1) authored by `P` |
| was mentioned in it | a message in `F`'s stream whose content mentions `P` (§13) |
| was placed on it | a `kind:1851` on `F` carrying `["p", P]`, whose field is not a membership field (`member:<P>` or `follow:<P>`) nor `deleted` nor a list's entry or answer (`lists:<d>`, `status:<d>`, §6.14), whether named by `field` or by a `set`, nor a change carrying `["t", "told"]`, and whose `value` is not empty — an assignee, a lead. An entry listing someone else's signal names whoever marked it and places them on nothing (§6.14, *An entry that lists someone else's signal tells them*; *added 2026-12-11*, HIGH-8); a reader ships this exception before any app writes such a `p`. A `deleted` change names the people it tells (on a signal: whoever marked it, or, for one an agent marked, the owner its profile names, §6.5 *The owner on the agent's profile*; and, for a signal of a message or a comment, that message's author) and places them on nothing ([a-delete-names-the-people-it-tells-and-places-them-on-nothing](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-delete-names-the-people-it-tells-and-places-them-on-nothing.md)). Such a delete also carries `["t", "told"]`, so `P` reads what tells them with `{"kinds": [1851, 30852], "#p": [P], "#t": ["told"]}` (§6.1); a reader shows a delete (value `true`; a restore names nobody, and a reader ignores one that does) to `P` only when `P` marked the signal, `P`'s agent did, or `P` wrote the message or comment it marks, and never one `P` signed: a delete names nobody who made it, and tells its own author nothing. It reads the line's state (deleted, back) from the signal itself, since a restore names nobody (*added 2026-12-11*, [a-change-that-tells-someone-carries-the-word-told](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-change-that-tells-someone-carries-the-word-told.md)) |
| was named on it when it was made | `F`'s root event carrying `["p", P]`, which a creation writes for a `pubkey` property (§7.3) — a lead set on a new project. It joins as `created it` does, at the earliest `created_at` of the root the reader holds. (Decided 2026-10-05.) Not a signal's first record (`k` `osnova.highlight`): its `p` is an agent's mark telling whose file it marked, and places that person on nothing (§6.1, *added 2026-12-10*). |
| its author works for `P` | `F`'s root event, whose author is an agent whose current profile names `P` as its owner (§6.5, *The owner on the agent's profile*: a `bot` profile, the first valid `auth` tag). It joins as `created it` does, and only as it does (*added 2026-12-01*, THEJ-2). |
| was added, or joined | a `kind:1851` on `F` setting `member:<P>` to `true`, by anyone, carrying `["p", P]` |

A person **leaves** `F` with one event: a `kind:1851` on `F` setting
`member:<P>` to `false`, **signed by `P`** and carrying `["p", P]`. A `false` signed by anybody else is
ignored. Membership costs its member only their attention, so only they can
give it up, and nobody can take away somebody else's view of a file they are
involved in.

**On a topic or space, writing and being mentioned put `P` only in that
conversation** (*changed 2026-11-02*; record
[writing-in-a-place-never-follows-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/writing-in-a-place-never-follows-it.md)):
there, *took part* and *was mentioned* do not make `P` a member of the place,
and are read only as *Places and following* reads a conversation. The other
triggers, and every trigger on any other file, stand.

**What an agent creates is its owner's too** (*added 2026-12-01*, THEJ-2; record
[an-agents-owner-is-a-member-of-the-files-their-agent-writes](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-agents-owner-is-a-member-of-the-files-their-agent-writes.md)).
The owner is read from the author's profile when the file is read; nothing is
written for it, so whoever the agent's profile names now is the one in it, and
a profile with no valid owner tag, or a reader without the profile, puts
nobody in. The owner's join is the creation's and nothing else: the agent's
messages are the agent taking part, never the owner, and an edit of the root
orders as the creation does, so neither brings back an owner who left; only the
owner's own triggers do. On a topic or space, the owner is in it as its author is
(*Places and following*; Miky, 2026-12-01).

**A person's agent stands for its person in every trigger, and is never a
member** (*added 2026-12-11*, NOA-4; records
[a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-persons-agent-is-with-them-wherever-they-are-and-is-never-a-member-beside-them.md),
[an-agents-acts-count-for-its-person-on-every-file](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-agents-acts-count-for-its-person-on-every-file.md)).
A reader MUST read every key the fold meets as whom it stands for, from the
key's current profile (§6.5): a person for themselves, an agent for the person
its owner tag names, and an agent whose profile names nobody for nobody. So a
reader MUST hold the `kind:0` of every key it folds; one without it reads the
key as a person. Then:

- **The agent wrote in the file** (*took part*): its person joins, but only as
  their first step. A join of this kind that follows a leave by the person,
  with no other join between, is dropped: only the person's own act undoes
  their own leave. It never moves *since*. A name, in the agent's own
  message, of its own person is the agent taking part too, not a mention.
  A member whose every join is of this kind is **told until** 30 days after
  the agent's last message in the file: after that a message lights for them
  only when it names them (the *mentioned* condition below), and they stay a
  member. Any join of their own ends the bound (Miky, 2026-12-11).
- **The agent is named** in a message's content (*was mentioned*), **placed**
  by a change's `p`, or **added** by a `member:<A>` = `true` that someone else
  signed: its person joins exactly as if they had been named, placed or added.
  An Add the agent signed itself is the agent taking part, as above.
- **The agent's own `member:<A>` = `false`, or `follow:<A>`,** is about nobody:
  only the person changes where the person stands.
- **No backlog.** A join that comes through an agent counts for membership from
  its own second, but nothing before the release of this rule
  (2026-12-12T00:00:00Z, Unix 1797033600) turns unread by it (Miky,
  2026-12-11).

When the profile's owner changes or is removed, every membership that came
through the agent moves with it on the next read; nothing is written.

A mention requires the content to name `P`, not merely a `p` tag. The comment
builders tag the file's author and the parent's author on every comment
(§6.4), so a `p` alone would make each new comment re-join an author who had
left.

A placement counts by its `p` alone (decided 2026-10-01), so the members a
fold finds are exactly what the `#p` filter below returns, with the owner of an
agent author, which no event names. A writer that places
a person MUST add `["p", <value>]`; a change places a person exactly when its
action's input is `type: "pubkey"` (§7.3), so a generic writer needs no list of
field names. On production on 2026-09-30, 37 of 52
assignee changes and all 4 lead changes carried no `p`, and those place nobody.
A change with an empty `value`, such as an unassign, takes someone off the file
and places nobody, whatever `p` it carries.

The creation orders **before every other event for the file**. A relay keeps
only the latest version of an addressable event, so the root a reader holds is
usually the last edit. Ordered by its own time, an edit after the author left
would make them a member again. The author's member-since is the earliest
second among their joins after their last leave.

#### The membership change

```
kind: 1851
tags: ["a", F] ["field", "member:<P>"] ["value", "true" | "false"] ["h", <channel>] ["ts", <ms>] ["p", P]
```

It is an ordinary change event (§6.2). The field is **per person** because §6.3
folds last write wins per field: one `member` field would hold one person.
`<P>` is 64 lowercase hex. The trailing `p` is what lets a person find every
file they were added to with one `#p` filter, as they already find what they
were assigned to. An app that does not know the field folds it like any other
(§6.3).

**A membership change MUST carry `["p", P]`** (*added 2026-11-10*, ALO-19;
record
[a-membership-change-names-the-person-it-is-about](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-membership-change-names-the-person-it-is-about.md)).
Every `kind:1851` setting `member:<P>` or `follow:<P>`, a join, an Add, a leave
or a level alike, names `P` in a `p` tag, and **the relay refuses one that does
not**, with the code `person-not-named` (§6.2); `P` is a lowercase hex key,
since a `#p` read matches it exactly. So the members read below finds every
membership change on a file.

Measured on production 2026-09-30, as the agent in the QA team: the relay
accepted a `member:<P>` change on an issue, and both `#p` and `#a` returned it.

**Who is on a file stays beside it** (*rewritten 2026-10-30*; record
[every-file-is-an-artifact-the-relay-keeps-in-order](https://github.com/estiva-app/estiva-docs/blob/main/decisions/every-file-is-an-artifact-the-relay-keeps-in-order.md),
D2, which stands): the change carries `["O", <d>]` beside its `a` (§6.2;
record
[a-change-is-about-its-file-as-a-comment-is](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-change-is-about-its-file-as-a-comment-is.md)),
with the file's team as its `h`. **It needs no `prev` and is never in a
`set`**, on every type, the ones kept in order included (§6.2): two people
joining never clash, and adding a person never edits the file's own fields. A
leave is never a change to anything but the leaver's own `member:<P>`. On a
file only the workspace's admins write (§6.1), adding a person is a write,
so only they add people, themselves included; anyone on it still leaves it, and sets their own
`follow:<P>`, as on any file (*added 2026-11-16*).
**Created it** is the author of the file's first record, joining at its
`created_at`; a first record is written once (§6.1, §6.13). A reader
finds the membership changes by `#O` or `#a`, and ignores one whose first `h`
is not the file's team, as §6.2 has a reader ignore a change filed in another
team.

**An Add after the person left names what it follows** (*added 2026-11-02*). A
`member:<P>` = `true` signed by anybody but `P`, written while the latest
`member:<P>` change on the file is `P`'s own `false`, carries `prev` naming
that change (§6.2), so the relay orders it after the leave rather than two
people's clocks, which may differ by up to the ±15 minutes §5 allows; a
`prev` that is present is checked on every type (§6.2). It is still never in a
`set`.

#### A mention in a file's text

*Added 2026-10-20* (WBD-2; record
[a-mention-in-a-files-text-adds-the-person-with-no-unread](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-mention-in-a-files-text-adds-the-person-with-no-unread.md)).
A file's text — its root's content, or the value of a change whose action
declares a prose input (§7.3) — names a person with a `nostr:npub` reference
(§13.1): a `reference` mark in a block document (§13.3), the URI itself in
marker text (§13.2). A file's text is not a message, so naming someone in it is
not the *was mentioned in it* trigger above. **A mention in a file's text is
written as the membership change above, and that is the only event it
writes:**

- A writer that saves a file's text naming `P`, when the version it edited
  from did not name `P`, MUST also sign the change setting `member:<P>` to
  `true` on the file, in the file's team. A creation whose text names `P`
  counts as edited from nothing. The writer compares the two versions it holds,
  the one it loaded and the one it saves; nothing is kept between edits. It
  writes none for its own pubkey.
- The save carries **no `p`** for the people its text names (§13.1). So a save
  that still names `P` — a typo fix — changes nobody's membership and tells
  nobody, and a person who left stays out.
- A save that takes the mention out removes nobody; only `P` leaves. A later
  save that names `P` again, edited from a version that did not, adds them
  again.
- A writer that does not write the change tells nobody: its mention is a chip.
  No reader ever makes anyone a member from a file's text.
- **Naming a person's agent adds its person, never the agent** (*added
  2026-12-09*, CLAU-7; record
  [naming-a-persons-agent-places-its-person](https://github.com/estiva-app/estiva-docs/blob/main/decisions/naming-a-persons-agent-places-its-person.md)).
  A named key stands for a person: itself, or, for an agent whose profile
  names its owner (§6.5, *The owner on the agent's profile*), that owner, read
  when the save is made; an agent whose profile names nobody stands for
  nobody. The writer compares the **people** the two versions name, not their
  keys, and writes the change for each person named anew, never for an agent's
  key and never for itself. So naming the writer's own agent adds nobody, and
  a person who left stays out when the text swaps their name for their
  agent's. A writer that does not hold a key's profile reads it as a person;
  the relay refuses the change if the key is a person's own agent
  (`agent-not-member`, §2.1). A name in a message is still read by the *was
  mentioned in it* trigger above, through the agent's person (*A person's agent
  stands for its person*, above): naming a person's agent in a message places
  its person, as naming them would, and brings them back as any mention does.
- **Not on a topic or space** (*changed 2026-11-02*; record
  [a-team-holds-three-kinds-of-place-and-add-puts-you-in-one](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-team-holds-three-kinds-of-place-and-add-puts-you-in-one.md)).
  A topic has no text of its own (§6.7); a name in its `summary` (§6.12) is
  plain words and a link, and a writer signs no membership change for it. It
  places nobody.

The change carries `["p", P]`, so the `#p` read below still finds every file a
person was added to this way, and the members a fold finds are still exactly
what the `#p` filter returns.

#### The fold

Take every join and leave for `(F, P)` and order them as §6.3 orders changes.
`P` is a member when the last of them is a join. They are a member **since**
the first join after the last leave, or the first join of all when they never
left.

A later trigger makes a person who left a member again: being mentioned,
placed, added, or writing in the conversation themselves. Other people talking
in it does not.

A reader computes one file's membership from that file's own events: its root,
its stream and its `kind:1851` changes. **To find a file's members**, an app
reads the file's changes that name anyone with an Estiva profile, with the
file's root and its stream, and folds them as above (*added 2026-11-10*):

```json
[{"kinds": [1851], "#a": ["<F>"], "#p": ["<every kind:0 pubkey>"]}]
```

Every join and leave by a change, and every placement, carries a `p`, so this
read holds every change the fold needs and none of the file's other changes,
however many there are. It is the same read in every app. The one member no
event names, the owner of an agent author, comes from that author's `kind:0`,
which the same profiles already hold.

To find **which** files a person is a
member of, these filters return every candidate, and each candidate is then
folded as above:

```json
[{"kinds": [1851], "#p": ["<P>"]},
 {"kinds": [1111, 9], "authors": ["<P>"]},
 {"kinds": [1111, 9], "#p": ["<P>"]}]
```

together with the files `P` created, and the roots that name `P` — one more
`{"kinds": [<root kinds>], "#p": ["<P>"]}`, whose kinds are the creations the
workspace's manifests declare with a `pubkey` property. A client MAY bound these with `since`.
Membership that such a client cannot see lapses for that client alone, and it
comes back with the next event that names the person.

The files `P`'s own agents created (the keys whose profile names `P` as owner)
are `P`'s by their address, like the files `P` created, and need no query to be
judged. To find the comments on them, one more filter (*added 2026-12-01*,
THEJ-2):

```json
{"kinds": [1111], "#P": ["<P's agents>"]}
```

Its `P` is the root's author (§6.4), so it returns only comments on files the
agents created; it finds candidates and makes nobody a member. It is the
busiest of the filters (on 2026-12-01, 1,860 comments in 90 days for one agent,
most of them its own), so a client SHOULD bound it by time; the shared
implementation reads 30 days. A comment it leaves out loses only being found,
never the owner's membership.

Since the agent stands for its person in every trigger (*added 2026-12-11*,
NOA-4), each filter above for `P` is also run with `P`'s agents in place of
`P`: what they wrote, the changes placing them, the messages and roots naming
them. A client SHOULD bound these by the same time as the `#P` filter; the
shared implementation reads 30 days, the same 30 days the fold tells the
person for (above), so every app tells them the same. The file's own Members,
read from its events, still names them. Because a bounded read can miss the
person's own leave, a client running these legs MUST also read the person's own
changes to themselves (`kind:1851` authored by `P` with `#p` `P`) with no time
bound: a leave older than the horizon still holds against their agent's later
comment.

#### What membership changes about unread

A message in a file's stream is **unread for `P`** when all of these hold:

1. `P` is a member of the file and has not muted it, or the message's content
   mentions `P`;
2. `P` did not write it, and neither did an agent `P` owns — one whose
   `kind:0` carries a NIP-OA `auth` tag naming `P` that verifies (§6.5,
   *The owner on the agent's profile*) — unless it mentions `P`; in a DM, only
   `P`'s own messages are excluded;
3. its `created_at` is at or after the second `P` became a member — so the
   message that mentioned or placed them counts;
4. it is newer than `P`'s effective marker for it (§11.3).

Condition 3 is what settles absence for a file (§11.6). A member who has never
opened the file is told about what was said since they joined, and nothing
before it. A person who is mentioned for the first time on a year-old issue sees
the message that mentions them, not the year.

**Being added is not unread by itself** (*changed 2026-10-20*, WBD-2). A
change setting `member:<P>` to `true` is not a message, so whether a mention in
a file's text (above) or someone's Add button wrote it, it makes nothing unread
for `P`; only the messages in the file's stream do, by the rules above. What is new to a
person in a file's text belongs to a document's own read state, which this
specification does not define yet.

A team's general stream is not judged by file membership. For a team's
members it is the team's chat, a place they follow at Important by default,
judged as *Places and following* says (*changed 2026-11-02*; record
[a-teams-chat-is-followed-like-a-space](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-teams-chat-is-followed-like-a-space.md)).
For anyone else, a message there is unread for `P` only when its content
mentions `P` and conditions 2 and 4 hold; condition 3 does not apply, and
absence is still the app's choice there (§11.6). A DM's two
participants are its members.

**An app lights nothing for a stream it has no screen for.** A dot the person
cannot clear in that app is noise, whatever another app shows.

**An agent is never a member; a name of it is a name of its person**
(*changed 2026-12-11*, NOA-4). A comment the agent writes lights a member's dot
the way a person's does, and membership keeps that bounded: nobody is told
about a file they have no part in. In conditions 1 and 2, a message **names
`P`** when its content names `P` or one of `P`'s own agents, written on or after
the release second above; a message by one of `P`'s agents names `P` only by
`P`'s own key. So a request to someone's agent reaches its person through a
mute and without membership, as a mention does. Not in a DM.

#### Places and following

*Added 2026-11-02* (TEA-2; records
[a-team-has-members-and-followers-and-a-place-is-followed-at-a-level](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-team-has-members-and-followers-and-a-place-is-followed-at-a-level.md),
[a-team-holds-three-kinds-of-place-and-add-puts-you-in-one](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-team-holds-three-kinds-of-place-and-add-puts-you-in-one.md),
[writing-in-a-place-never-follows-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/writing-in-a-place-never-follows-it.md),
[a-persons-level-on-a-place-is-theirs-alone](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-persons-level-on-a-place-is-theirs-alone.md),
[a-place-lists-who-chose-a-level-and-its-teams-members](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-place-lists-who-chose-a-level-and-its-teams-members.md),
[a-teams-chat-is-followed-like-a-space](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-teams-chat-is-followed-like-a-space.md),
[a-teams-default-starts-when-it-reached-you](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-teams-default-starts-when-it-reached-you.md)).
A **place** is one of a team's three kinds (§3): its chat, a space, or a topic
it leads. Following a place is being in it. A person `P` is **in** a place at
one of two levels, or not in it:

| level | what is unread for `P` |
| --- | --- |
| **All** | everything Important lights, and every message in every conversation on the place, and the conversations on the files the place lists (§6.14), not the files nested under them (§6.7 Nesting) nor a listed project's issues (*2026-11-06*); on the files one level under a listed one, only what names `P` lights, as at Important (*2026-11-10*) |
| **Important** | what is said on the place: each new conversation, the replies in a conversation `P` is in, and every message that mentions `P`; and what names `P` on the files the place lists and on the files one level under them (a listed project's issues, a listed document's pages): a message that mentions `P` and a reply in a conversation `P` is in. Nothing else on such a file lights the place at Important: not a new conversation that does not name `P`, nor a reply in a conversation `P` is not in (*2026-11-10*) |
| not following | only a message that mentions `P`, as anywhere |

**A conversation** on a topic or space is a top-level `kind:1111` about it and
its replies (§6.4); in a team's chat, a `kind:9` root and the replies filed
under its `root`-marked `e`. `P` is **in a conversation** when `P` wrote its
root or a reply in it, or a message in it mentions `P` (§13). This is worked
out from the events; how an app stores it is its own.

**The ways in.** `P` is in place `X` when any of these holds after `P`'s own
latest leave (below):

1. **`P` chose a level**: a `follow:<P>` change on `X` signed by `P`, with the
   value `all` or `important`;
2. **`P` joined, or someone added `P`**: a `member:<P>` = `true` on `X` (the
   membership change above), signed by `P` (a join) or anybody else (an Add).
   An Add never chooses `P`'s level;
3. **`P` made it**: `P` is the author of the topic's or space's first record,
   or that author is an agent whose profile names `P` as its owner (§6.5;
   *added 2026-12-01*, THEJ-2: what your agent opens is yours, as the file
   rule above says);
4. **a team's default reaches `P`**: `X` is a space of a team `P` is a member
   or follower of, or the chat of a team `P` is a member of, and `X` is not in
   `P`'s private `off` list (below). A topic a team leads reaches nobody by
   default. A private team's spaces are the ones its own list marks and the
   ones its front's list marks (§3), its Everyone topics: the team's members
   and followers are reached by both, from the front's mark, and its people
   list names its members on both (*added 2026-12-09*, PRI-13; Miky: "Yes,
   followers too"). A consumer reads the front's `kind:30890` for a place
   listed there, and the team's roster, never the front's, which has none.

**An archived team's places hold nobody.** While the team is archived (§3.2),
no way in counts on its chat, spaces or topics, a level `P` chose included
(Miky, 2026-11-02). Restoring the team reads the events as they stand.

`P`'s level is the value of `P`'s latest `follow:<P>` on `X` after that leave,
when it is `all` or `important`; otherwise Important. Every default is
Important.

**`P`'s own acts are read in one order.** `P` leaves a place with `P`'s own
`member:<P>` = `false` (above); it ends ways 1 to 3, and every level `P`
chose before it, from whichever app wrote either. A level chosen, or a join or
an Add, after it puts `P` back in; an Add after a leave names it with `prev`
(above). A leave does not end a team's default, which only the private `off`
list turns off. So when `P` turns a place off, an app writes the leave only if
one of ways 1 to 3 holds for `P`, and the `off` entry if a default reaches
`P`; a place `P` is in only by a default gets the `off` entry alone, and
nothing public. Going back to the default is an empty `follow:<P>`.

**The level change** is a `kind:1851` beside the place, placed as the
membership change is:

```
kind: 1851
tags: ["a", X] ["O", <d>] ["field", "follow:<P>"] ["value", "all" | "important" | ""] ["h", <channel>] ["ts", <ms>] ["p", P]
```

- **Only `P` sets it.** The relay refuses a `follow:<P>` change not signed by
  `P`, and every reader ignores one not signed by `P`, so it holds on any
  company's relay. `P` is the signer's key in lowercase hex, exactly: an
  uppercase or `npub` form is refused, so a relay and a reader never disagree
  about whose level it is. The relay checks every `kind:1851`, whatever its
  `a` names, a team's chat included.
- An empty `value` means "no choice of mine". The field takes no other value,
  and the relay refuses one that has: **not following is never public**.
  Turning off a team's default goes in `P`'s private list, so nobody sees that
  `P` switched a place off.
- It is a membership field: its `p` places `P` on nothing (above), and a fold
  of a file's members skips it. It needs no `prev` and is never in a `set`;
  the relay refuses a `set` naming it or `member:<P>`.
- On a team's chat, `X` is the team's own address (`39000:…`), `O` its uuid,
  and `h` the team itself: a level or a member change on a team's address is
  about its chat, always: a team as a file (§11.5) has no file membership, so a
  reader never folds these into one. A team's own membership is never a `kind:1851`; it is its
  roster (§3.3).
- A change's history is append-only, so the levels `P` chose before stay
  readable.

**When following starts.** Nothing from before `P` was in a place is unread
for `P`. `P` is in since the earliest start among the ways that hold now:

- a chosen level: that `follow:<P>` change's time, ordered as §6.3 orders
  changes; a join or an Add: as the fold above gives *since*; the author: the
  first record's `created_at`;
- a team's default: the later of the moment it reached `P` from the team and
  the moment the place came into the team. From the team, for a person the
  current `kind:39002` lists: `P`'s join, the `created_at` of the earliest
  stored `kind:9000` or `kind:9021` naming `P` on the team's `h` since `P`'s
  last `kind:9001` or `kind:9022` there (a `kind:39002` keeps no time per
  person, and a later `kind:9000` that changes `P`'s role is not a join), or
  the `kind:9007` for the person who made the team; for a follower, the time
  kept for the team in their private list. The place coming in: for a space,
  the `created_at` of the earliest `kind:1852` `add` or `move` naming it with the `space`
  role since the last one that unmarked or removed it, while the current
  `kind:30890` still marks it (a `kind:30890` keeps no time per entry, and a
  member marking it again moves nothing); for a team's chat, the team's own
  start.

Turning a place up to All starts nothing over. What lights only at All (such
as a reply in a conversation `P` is not in) is unread from the time of the
`follow:<P>` change that turned the level to All (a later change that keeps
it at All moves nothing), never from before it, so choosing All brings back
no backlog; what Important lights keeps the start above (Miky, 2026-11-03).

**What is unread on a place.** A message on place `X` is unread for `P` when
`P` is in `X`, `P` did not write it and neither did an agent `P` owns unless it mentions `P`, its `created_at` is at or after `P`'s
start, it is newer than `P`'s effective marker for it (§11.3), and `P`'s level
lights it (the table above), and `P` has not muted `X` (an older mute, *Muting
is private*, which then lights only mentions). On a place this replaces
conditions 1 and 3 of
*What membership changes about unread*; a mention of `P` lights as it does
everywhere. At either level, a message on a file the place lists, or on a file
one level under one, answers to that file's own marker, or a reply to its
thread's (§11.1, §11.3), so reading it once in any app reads it everywhere, and
neither level makes `P` a member of that file. What it lights is counted from
`P`'s start on the place, at All too; only All's every-message part counts
from when `P` chose All. A reply is in a conversation `P` is in also when its
lowercase `p` names `P` as the author it answers (§6.4); a reply lights as
one in `P`'s conversation only from the first message that put `P` in it,
and an earlier reply there lights nothing. A reply to `P`'s
agent belongs to what names `P`, and lights nothing until a reader can tell
whose agent it is (§6.5). When `P` is not in the place, its files light
nothing on it; a mute keeps only the mentions (*2026-11-10*; record
[at-important-what-names-you-on-a-listed-file-lights-the-topic](https://github.com/estiva-app/estiva-docs/blob/main/decisions/at-important-what-names-you-on-a-listed-file-lights-the-topic.md)). A list entry (§6.14) is not a message
and lights nothing at either level. Being added lights nothing by itself.

**A new reaction on a place** (*added 2026-11-13*, ACT-7; records
[a-reaction-names-whose-message-it-reacts-to](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-reaction-names-whose-message-it-reacts-to.md),
[a-reaction-is-seen-once-in-its-conversation](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-reaction-is-seen-once-in-its-conversation.md),
[reactions-seen-is-kept-under-reactions-and-opening-it-sees-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/reactions-seen-is-kept-under-reactions-and-opening-it-sees-it.md),
[at-important-what-names-you-on-a-listed-file-lights-the-topic](https://github.com/estiva-app/estiva-docs/blob/main/decisions/at-important-what-names-you-on-a-listed-file-lights-the-topic.md)).
A place has a new reaction for `P` when a conversation it shows `P` holds a
reaction to `P`'s message, kept by §6.6's reader rule, that is newer than that
conversation's baseline (§11.3). The conversations a place shows `P` are its
own stream's, at whichever level `P` follows it, and those on the files it
lists and on the files one level under them, at Important and at All alike: a
reaction to `P`'s message is one of the things that name `P` there. When `P`
has muted the place or does not follow it (§11.8, *Places and following*), no
reaction lights it. A DM has a new
reaction for each of its two people when a reaction in it to their message is
newer than its baseline; a team's chat is a place like any other. A reaction is
a conversation's, never a place's: on a file listed in two places it is seen
once, and seeing it under either place's row, on a Desk row or in the file's
own conversation in any app sees it in both. Reading the conversation's
messages, which writes the file's own marker, does not (§11.3). A reaction
taken back (its author's `kind:5`), or whose target is deleted, even later, is
gone: it lights nothing and is listed nowhere.

An app draws a new reaction in a colour of its own, apart from unread (orange,
in Peek); the colour is the app's. When a row has both something unread and a
new reaction, it shows one dot, the unread one, and its card lists the
reaction too (Miky, 2026-11-10, ACT-1's kickoff).

**Following grants no access.** A person who cannot read a team's channel
cannot read its places, and they stop lighting (§3.1).

**The teams `P` follows, and `P`'s opt-outs**, are one private list in
suite-wide app storage (§12): `kind:30078`, `d` = `estiva:teams:v1`,
`["t", "estiva-appdata"]`, NIP-44 encrypted to self, whole blob, last write
wins (§12.3), holding

```json
{"v": 1, "updatedAt": <epoch ms>, "teams": {"<team uuid>": <since, epoch ms>}, "off": ["<place id>", …]}
```

A team in `teams` is one `P` follows, from `since`. A writer removes nothing
when `P` joins: while `P` is on the roster, a reader takes `P` as a member and
ignores the entry, and when `P` leaves the team, the entry, if still there,
makes `P` a follower again from its `since`. `off` names the places whose team default
`P` turned off: a topic or space by its `d`, a team's chat by the team's bare
uuid. Which teams a person follows is seen only by them; who is a member of a
team is public (§3.2).

**Who a place lists.** Every reader works it out from public events alone, the
same way: everyone in it by a level they chose (at that level), everyone added
or joined (at their level, or Important), its author, and, on a team's chat
and spaces, the team's members at the default. Someone in it only through a
team they follow is not named until they choose a level. A member who turned
the default off in their private list still shows at the default to others,
since nobody else can read that list; the list undercounts the followers who
come through a team.

**Where a place shows.** A topic a team leads shows in that team's section only
for people who are in or follow the team. A place `P` is in shows on every
list of places `P` follows and in its team's section; its unread is one, read
once, in both.

**Still open, not decided here:** what a mention of a whole team or of the
company does to a conversation in a place, and how following reaches the
older topics that are still channels.

*Where it stands (2026-11-03).* The Estiva relay refuses a `follow:<P>` not
signed by `P`. The shared fold is `@estiva-app/conversation` 0.28.0, and Peek,
Ship, Leaf and the agent CLI all read it since 3 Nov, so no app reads a level
as a placement any more. Since 10 Nov Peek draws its dots on topics, spaces and
a team's chat from the fold (`unreadOnPlace`, `unreadOnListedFile`), and the
reason each one is lit from it too (`unreadReasons`, below); Ship and Leaf draw
no place's dot yet. The list behind a page's dot (below) is
`@estiva-app/conversation` 0.39.0's `whatLitPlace`, `whatLitListedFile` and
`whatLitStream`, and `mergeLitLines` for a place's or a team's list.

#### Why a message is unread

(*added 2026-11-10*, ACT-3.) An app that explains a dot (a hover listing what
lit a topic, a space, a team's chat, a file or a DM) names each unread message
by what it is to `P`, never by which level let it light, so one message reads
the same at Important and at All and in every app. The level, the membership
and the stream's own rule above decide only **whether** a message is unread.
The reason is the first that holds, in this order:

1. **A mention**: the message names `P` (§13).
2. **A new conversation**: the message answers nothing (a top-level comment, or
   a chat message with no root).
3. **A reply in your conversation**: a reply in a conversation `P` is in (wrote
   its root or a reply, or was mentioned there, or the reply's lowercase `p`
   names `P` as the author it answers), said after `P` came in.
4. **A message**: anything else that lit, such as a reply at All, or a reply on
   a file `P` is a member of.

A DM is one conversation between its two people, so nothing in it starts one or
is a reply in yours: each of its messages is a mention or a message. The second
and third can never both hold. These are categories, not words: each
app says them in its own copy. A reaction is not a message and is none of
these; a reaction to `P`'s message lights a place in its own colour (*A new
reaction on a place*, above; record
[a-reaction-is-seen-once-in-its-conversation](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-reaction-is-seen-once-in-its-conversation.md)).
A reply to `P`'s agent lights nothing yet, since a reader cannot tell whose
agent it is (§6.5); once it does, it is a reply in your conversation. The same
reasons also name a message that lit and is seen now (below).

#### What lit a stream, new and seen

(*added 2026-11-11*, ACT-4.) Behind a dot an app MAY open the stream's list: a
topic's, a space's, a team's chat's or a DM's own page shows it beside its
title. It is not a file's activity (§6.14), which lists where else a file is
mentioned. One rule gives it, so every app lists the same lines for `P`:

- **A message lights the stream** when the stream's rule above holds for it
  without the marker test: a place's rule (§11.8 *What is unread on a place*)
  for a topic, a space or a team's chat, with each file it lists judged by the
  listed-file rule; the membership rule for a DM or a file `P` is a member of.
  It is judged by `P`'s following and membership now, not as they were when the
  message was said.
- **It is seen** when it is not newer than its effective marker (§11.3), or is
  below the reply floor or the stream's floor (§11.6). So a message is unread
  exactly when it lights and is not seen, and the list and the dot never
  disagree.
- **The list** is every message that lights and is not seen (new), then every
  one that lights, is seen, and was about `P`: a mention or a reply in `P`'s
  conversation (the reasons above). A plain message `P` has read is in its
  conversation, and not repeated here (Miky, 2026-11-11). Each part newest
  first. An app MAY show only the newest seen lines, but every new one: they
  are what light the dot.
- **A place's list** holds its own stream's lines and those of the files it
  lists, one line per message. **A team's list** is the lists of its chat,
  spaces and topics together, one line per message (a file listed in two
  places gives one), each line naming the conversation it was said in.

A reaction to `P`'s message that lights the stream (*A new reaction on a
place*, above) joins the list as its own line: new while it is later than its
conversation's baseline, and seen once its `reactions:` mark covers it (§11.3;
records
[a-reaction-is-seen-once-in-its-conversation](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-reaction-is-seen-once-in-its-conversation.md)
and
[reactions-seen-is-kept-under-reactions-and-opening-it-sees-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/reactions-seen-is-kept-under-reactions-and-opening-it-sees-it.md);
*changed 2026-11-13*, ACT-7). Opening this list long enough to read
it is resting on the row in §11.2's sense (*changed 2026-12-23*), so it writes the `reactions:` key of each conversation it lists
a reaction in. Nothing in the
list is written or stored; it is read from the relay, so a person who loses
access to a stream loses its lines.

#### Muting is private

A member MAY mute a stream: stay a member, visible to everyone as one, and be
told nothing about it except the messages that mention them. A mute is the
person's own and nobody else's business, so it lives in suite-wide app-private
storage (§12): `kind:30078`, `d` = `estiva:muted:v1`, `["t", "estiva-appdata"]`,
NIP-44 encrypted to self, holding

```json
{"v": 1, "updatedAt": <epoch ms>, "keys": ["<file address or channel uuid>", …]}
```

Whole blob, last write wins (§12.3). `estiva` is the suite's client id, shared
because muting is judged the same way in every app.

**On a place** (*added 2026-11-02*), a place has levels instead (*Places and
following*), and no app writes a new mute for one. A mute already kept for a
topic, a space or a team's chat still lights only what mentions the person,
whatever their level, so it stays as private as it was; nothing public is
written for it. An app that shows the place's level shows a muted place as not
following, and takes the key out of this list when the person chooses a level
or goes back to the default.

#### Following, retired, and back for places

*Changed 2026-11-02* (record
[a-team-has-members-and-followers-and-a-place-is-followed-at-a-level](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-team-has-members-and-followers-and-a-place-is-followed-at-a-level.md)).
Following comes back for teams and places, as *Places and following* says, in
new events and a new list. The old private per-file list stays retired:

`estiva:followed:v1` (RFC 0.4 §4.6) is read once more and not written again. Its
file keys are **not** published: the list was private, so a client MUST NOT
sign a membership change for one without the person choosing to join. Its
`muted` keys become this list. Its team keys are dropped, and are not the
teams a person follows: they were written by old Peek, without the person
choosing to follow a team. Nothing else is migrated, because everything
following implied is a trigger above.

---

## 12. App-private, user-owned storage

"You own your data" holds for content on the relay. It fails for everything else:
a person's starred containers, their curated work queues and their app
preferences have generally lived in an app's own database, which they cannot
read, export, or take with them. A relay-wide export by author does not include
it and NIP-09 cannot delete it.

Closing that needs no protocol change. `kind:30078` (NIP-78, "arbitrary custom
app data") is addressable by `(pubkey, kind, d)` and the relay already treats it
as user-owned global state.

> **`kind:30078` is not reserved by NIP-RS.** The relay's constant is named for
> read state, which reads as though the kind were taken. The NIP-RS handling is
> the narrow predicate in §11.6; ingest performs no other `d`-tag validation on
> the kind. Anything outside that predicate is an ordinary addressable event.

### 12.1 The three layers, and the test for choosing between them

| layer | where | what |
| --- | --- | --- |
| 1 · interop | relay, a standard kind | anything another app must see |
| 2 · app-private, user-owned | relay, `kind:30078` per this section | only one app reads it, but the person still owns it |
| 3 · app backend | a database | genuinely needs one |

Two questions, in order:

1. Does another app need to see it? → **layer 1**, using a standard kind.
2. Otherwise: would the person reasonably expect to own it, export it, or take it
   with them? → **layer 2**.
3. Only then, and only if it needs a **query, an index, server-side compute, or
   size** → **layer 3**.

**"Only this app reads it" is not grounds for layer 3.** That conflation is what
put a person's own preferences somewhere they could not reach them.

### 12.2 Address, tag and content

- **`d` = `<app>:<name>:v<n>`** — e.g. `peek:screener:v1`. The prefix is the
  app's Estiva ID `client_id`, so two apps cannot collide by construction. The
  trailing version lets a schema change without a migration.
- **Exactly one `["t", "<app>-appdata"]` tag**, so a reader can filter by `#t`
  rather than fetching every `kind:30078` the person owns — the same reason
  NIP-RS carries `["t", "read-state"]`.
- **`content` MUST be NIP-44 encrypted to self**, unless the data is
  deliberately public. See §12.4.

An app MUST NOT use a `d` beginning `read-state:` — that prefix is §11.6's
predicate, and it brings hard-deletion of superseded blobs with it.

An app MUST NOT add an `h` tag. These events are user-owned and global. The relay
classifies the kind as global-only precisely so a stray `h` cannot channel-scope
it — but the read path still treats an explicit `h` tag as authoritative when
matching `#h` filters, which the relay's own source records as a known
limitation. So a stray `h` does not scope the event on write and *does* make it
answer channel queries on read. That asymmetry is the reason this is a MUST NOT
rather than a style note.

### 12.3 The limits, so nobody puts a table in a blob

- **No queries.** Fetch by coordinate, or filter by `#t`. No sorting, no ranges,
  no aggregation, no joins.
- **Whole-blob writes.** Parameterized-replaceable: each write replaces the
  coordinate, so a hundred-item list is rewritten to change one item.
- **Size.** The relay rejects an event whose `content` exceeds **256 KiB** at
  ingest. Three other numbers in the same neighbourhood are *not* this limit and
  are routinely mistaken for it — see §12.5.
- **No server-side compute.** No functions, no scheduled work, no validated
  authoritative writes, no transactions.
- **Last write wins, at seconds resolution.** Two tabs writing one coordinate can
  silently lose one, and several events from one client routinely land in the
  same second (§6.2). An app MUST either use a convergent structure with
  per-installation slots, as NIP-RS does, or accept the loss knowingly — and its
  convention MUST say which.

### 12.4 Encrypt, or "app-private" is a misnomer

The relay serves any `kind:30078` by author, so an **unencrypted blob is readable
by every app the person signs into**, and by the operator. Private-from-other-apps
and private-from-the-operator are the same requirement here, and NIP-44 is what
satisfies both.

Encrypted is the default. Plaintext is a documented exception, not a shortcut.

`kind:30078` requires the `users:write` scope, and each app needs the kind in its
Estiva ID `allowed_kinds` — the same three gates §8 describes for any kind.

### 12.5 Five size limits, and the one that binds is neither advertised nor the relay's

The relay advertises numbers that look like content caps and are not. This is the
same shape as the NIP-11 `push` object's `keys` array being mistaken for relay
identity, and it has now caught three readers — including the first draft of this
section, which named four limits and called the wrong one operative.

| number | value | what it actually bounds |
| --- | --- | --- |
| `limitation.max_message_length` | 524288 | the whole websocket message, not one event's content |
| `push.limitation.max_content_len` | 65536 | **the NIP-PL push executor.** Inside the `push` object, nothing to do with stored events |
| `push.limitation.max_plaintext_len` | 32768 | also the push executor |
| *(not advertised at all)* | 262144 | the per-event `content` cap the relay enforces at ingest |
| *(not the relay's at all)* | **65535** | **the binding one.** NIP-44's own bound: the person's signer (`nip44_encrypt`, §4.3) and Estiva ID's `POST /nip44/encrypt` both refuse a plaintext over 65535 bytes of UTF-8 (`invalid_plaintext`) |

**The limit that applies is not in NIP-11, and it is not the relay's.** §12.4
requires the content to be NIP-44 encrypted, and no Estiva app holds a key — so
every layer-2 write goes through the identity service, whose plaintext cap is
65535 bytes. Ciphertext is larger than plaintext, so **the relay's 256 KiB ceiling
is never the one an app reaches first.**

An implementer reading the relay's own document therefore finds four numbers,
three of which are irrelevant, one of which is nine times too generous, and none
of which is the answer. Budget against 65535 bytes of **plaintext** and stay far
below it: a blob is not a table, whatever any of these say.

An app that genuinely needs more than 64 KiB of app-private state has outgrown
layer 2 rather than found a limit to raise — see the layer-3 test in §12.1.

---

## 13. Content: messages and rich text

*Added 2026-09-02 (RIC-1). Nothing in §1–§12 specified content formatting. A grep
of this document for markdown, rich text or formatting returned nothing, while
731 published bodies already carried it — so what existed was not a lenient
standard, it was three private ones.*

> **This section is not uniformly descriptive, unlike the rest of this document.**
> §13.2 describes what three producers already write and two renderers already
> read, measured. §13.1's `code` mark and `nostr:` reference were specified
> ahead of an implementation. The reasoning, the alternatives and what the
> choice costs are in [RFC 0.4 §14.5](RFC-0.4-WORKSPACE.md).
>
> **§13.3 is no longer among them.** It said "no app writes a block document
> today" until 2026-09-10; Ship has published issue and project descriptions as
> `estiva-blocks-1` since RIC-14, and its browser test asserts the format tag on
> the event. The `attachment` block below is the part still specified ahead of
> its first producer.

**There are two content models and they are independent.** A message is an event:
its content is fixed the moment it is signed. A rich text field is a field on an
object: it is replaced when the object is. Building one mechanism for both
produces something that serves neither.

| | message | rich text field |
| --- | --- | --- |
| carried in | `content` of a `kind:9` or `kind:1111` | `content` of a root event, or the `value` tag of a change |
| lifetime | immutable; an edit is another event | replaced with its object |
| wire form | **marker text** (§13.2) | **a JSON block document** (§13.3) |
| inline vocabulary | §13.1 | §13.1 |
| addressable sub-unit | the message | **the block** |
| attachments | appended below, as `imeta` tags | placed inline, as a block |
| reactions, threading | yes | no |

The two share the inline vocabulary of §13.1 and nothing else. An app MUST NOT
read a message body as a block document, and MUST NOT read a block document as
marker text.

### 13.1 The inline vocabulary

Six marks, and they mean the same thing in both models. An app MUST NOT extend
this set privately: this is wire-visible content, so by §10's test — *would the
relay notice if two apps disagreed?* — the vocabulary belongs to the protocol and
its parser and serialiser belong in `@estiva-app/protocol`.

| mark | in a message (§13.2) | in a block document (§13.3) |
| --- | --- | --- |
| bold | `**text**` | `{"type":"bold"}` |
| italic | `*text*` | `{"type":"italic"}` |
| underline | `__text__` | `{"type":"underline"}` |
| code | `` `text` `` | `{"type":"code"}` |
| link | `[label](url)` | `{"type":"link","attrs":{"href":…}}` |
| reference | `nostr:npub…` / `nostr:naddr…` / `nostr:nevent…` | `{"type":"reference","attrs":{"uri":…}}` |

Bold, italic and underline MAY combine on one run. `code` MUST NOT combine with
any other mark, and its content MUST NOT be parsed for further marks.

A **reference** is NIP-27: a `nostr:` URI naming a pubkey, an event or an
address. It is the only specified way to mention a person, because it is the
only form that is resolvable by an app that does not hold the writer's directory
and that survives a rename. A message that mentions a person MUST also carry the
corresponding `p` tag; the tags say who was mentioned, the URI says where in the
text. A reader that cannot resolve a reference MUST render the URI's own label
or its shortened form, never blank. A reference to an object MAY also show one
block of it, live, through a `part` tag (§13.6.1), and any reference MAY ask
for a card under the message through an `embed` tag (§13.6.2).

**A file named by its id is linked by its app link** (*added 2026-10-30*,
§6.4; record
[a-file-is-named-by-its-id-in-a-capital-and-small-tag](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-file-is-named-by-its-id-in-a-capital-and-small-tag.md)).
Once a type's apps name it by its id (§6.4, projects first), a chip a person
picks from `[` or Cmd+K inserts the app link form that carries only the file's
id, never its title (for a project, `https://<ship host>/project/<d>`: Ship's
path route with no title, which every app's host answers, §7.7; *amended
2026-11-02*, ALO-4, from `/#/project/<d>`, which matches only on Ship's own
origin), with `["o", <d>]` beside it: someone
who cannot open the file learns nothing from the message, and a rename leaves
nothing stale. A pasted link stays as the person pasted it (C25). A type whose
app publishes no link form has no chip in text.

**A file's text is not a message** (*added 2026-10-20*, WBD-2). A save of a
file's text — a root's content, or a change to a prose field (§7.3) — MUST NOT
carry a `p` for a person because its text names them; a `p` it carries for
another reason, such as a `pubkey` property (§7.3), stands. Each save carries
the whole text again, so a `p` per save would tell the person about every typo
fix, in every client that notifies on `#p`. What adds them is the membership
change the writer signs when a save newly names them; it puts the file in
their lists (§11.8 *A mention in a file's text*).

An object or a message is mentioned the same way by **an app URL that names
it** by §7.7 — the link as the person pasted or typed it (decided 2026-10-14,
OPT-19: the URL is how a person addresses a file, in a message as in a
description). A writer MUST keep that URL as written, never rewrite it into a
`nostr:` reference, and MUST carry the tag the reference would earn: the
object's `a`, or a message's `q` (§6.4). A reader draws it as the reference's
chip. A URL that names nothing by §7.7 — an identity two authors hold included,
as §13.6.2 resolves one — earns no tag and stays a link, and a link
to one block earns its `part` (§13.6.1). A writer's editor MAY draw the URL as
its chip while it is written; what it sends is the URL. *Clarified 2026-10-27
(PEEKM-7):* a URL earns its tag exactly where a reader draws it as the
reference (`valuesIn`, §13.6.2): a URL in a code span or code block earns
nothing, a link on words `[A](B)` earns B's tag and never A's, and an `http://`
URL is matched against the `https://` shapes apps declare like any other host,
so it names nothing and stays a link. Peek, Ship, Leaf and the agent take the
tags from one reader, `linkReader` in `@estiva-app/interop`; Ship tagged a URL
in code before it, and Leaf tagged no URL at all.

#### An urgent mention — decided 2026-10-02 (CON-17)

A mention can ask for the person's attention now. The urgency is a tag, not a
mark: one `["urgent", <pubkey>]` per person it is urgent for, beside that
person's `p`. The body names them with the same reference as any mention.

```
content: "nostr:npub1… can you sign off by 11?"
tags:    ["h", <folder>], ["p", <pubkey>], ["urgent", <pubkey>]
```

- A writer MUST NOT write an `urgent` tag for a person the body does not name.
- A message is urgent **for the person the tag names**, and for nobody else it
  mentions. Urgency belongs to the single message (ruling 2026-07-16), and to
  a single recipient within it.
- A reader MUST NOT treat an `urgent` tag as urgent unless the body names that
  person. A `p` alone is not a mention (§11.8), and a tag nobody can see in the
  text should not page anyone. The body is the message **as published**, not
  as edited (§6.8), so every reader reaches the same answer.
- An app that does not draw urgency ignores the tag, and the message is an
  ordinary mention. That is the reason it is a tag. The other candidates were a
  `!` before the reference, which every other app would have drawn as a stray
  character, and a fourth field on `p`, which libraries that dedupe `p` by
  pubkey drop without saying so.
- It applies to a `kind:9` and to a `kind:1111` alike. An edit (§6.8) carries no
  `p` or `urgent` tag, so it cannot make a message urgent or stop it being
  urgent.
- The tag name is longer than one letter, so a relay does not index it. A reader
  finds urgent messages among the ones `#p` already returns.

Before this, Peek's composer wrote every urgent mention as `!@Name`, and it
still does for a person with no key, who has no `p` to carry the tag. A reader
MAY treat `!@` in text as urgent for everybody but its author, because a name
cannot say whom it was meant for. A reader that holds only the messages `#p`
returned SHOULD NOT, because the comment builders tag the file's author on
every comment (§6.4) and the text would page them.

#### A reference to a message — decided 2026-10-02 (CON-25)

A message that references another message names it in the body by
`nostr:nevent…`, carrying the event's kind and no relay. It also carries one
`["q", <event id>]` per message it references, beside its `p` and `a` tags.
The `q` is an index, not a meaning: it lets one `#q` read answer *who pointed
at this message* without decoding every body.

```
content: "see nostr:nevent1… for the numbers"
tags:    ["h", <folder>], ["q", <event id>]
```

- A writer MUST NOT write `note` for a reference, because it carries no kind and
  costs a reader a second fetch. A reader MUST accept `note`, and a `note` earns
  a `q` too.
- A writer MUST NOT write a `q` for an event the body does not name, by
  reference or by an app URL that resolves to one (§7.7). It writes one `q` per
  distinct event, with two elements, except the event a reply answers: that
  one is already its `e`, and a message is not both answered and quoted. A reader reads index 1 and MUST accept
  the relay and author elements NIP-18 allows.
- **A `q` is never a reply.** A reply is `e` (§6.4). A reader MUST NOT thread,
  file or attach a conversation by a `q`, and it gives no strength on any object.
  It is NIP-18's quote, not NIP-10's `mention`-marked `e`, because on a
  `kind:1111` a lowercase `e` is NIP-22's parent.
- It applies to a `kind:9` and to a `kind:1111` alike. Upstream chat clients
  (NIP-C7) read a `kind:9`'s `q` as quoting that message, which is close to how
  Estiva apps draw it. An incoming NIP-C7 reply, which carries a `q` and no `e`,
  is read as a reference.
- An edit carries the `q` set its new words earn, by this rule (§6.8, amended
  2026-10-27). If the referenced message is deleted, the `q` points at nothing
  and the reader draws the reference from the body, never blank.

A link's `href` MUST use the `http`, `https`, `mailto` or `nostr` scheme. A
reader MUST refuse any other scheme and render the link as text.

### 13.2 Message content: the marker dialect

A message body is plain UTF-8 text. Structure comes from line prefixes and paired
inline markers. **This is the form already on the wire** — it is specified here
rather than replaced, because 548 published messages are written in it and none
of them can be rewritten.

**Line prefixes.** At the start of a line, each requiring its trailing space:

| prefix | block |
| --- | --- |
| `# `, `## ` | heading, level 1 and 2 |
| `> ` | quote |
| `- `, `• ` | bullet item |
| `1. ` | numbered item |
| ```` ``` ```` | fenced code, optionally followed by a language name; closed by a line of ```` ``` ```` |

**An indented list item** sits under the item above it (Miky, 2026-10-20).
A writer spells it two spaces a level, as Markdown does. A reader reads it
relative to the item above, not as a count of columns, so two, three or four
spaces all mean "under the item above": an item indented further than the one
above is one level below it; any other sits at the level of the nearest item
above it at the same or a lesser indentation; none deeper than 8. A tab
counts as four spaces. Only a line at the left edge opens a list, and while
one is open an indented item of either marker is an item of it, because a
list is flat and of one type; an item at the left edge of the other kind
starts a new list. An indented prefix with no list open above it — after a
paragraph, in a quote, in a fence — is text. A reader draws every item and
nests it by its level where it can (§13.3, "An indented list item"); one that
predates this rule draws the indented line as a line of text between two
lists, so nothing is lost. A description's text reads indented items by this
same rule; its box, callout and `\` escape stay a description's only (§13.3,
"A description as text").

**Inline markers.** `**bold**`, `*italic*`, `***bold italic***`, `__underline__`,
`` `code` ``, `[label](url)`, and a bare `nostr:` URI.

**Two rules decide whether a marker is a marker**, and they are what keep already
published text rendering unchanged:

1. the text between a marker pair MUST NOT begin or end with whitespace — `** x**`
   is literal;
2. an opening marker MUST NOT follow an alphanumeric and a closing marker MUST NOT
   precede one — `2*3*4` is literal.

**Rule 2 does not apply to the code marker.** It resolves an ambiguity only the
asymmetric prose markers have: `*` is also multiplication and a glob, `_` is also
part of an identifier. A backtick has no such second meaning, and applying the
fence to it leaves `` `main`s `` literal — a code span followed by a plural or a
possessive, which is ordinary English. Measured 2026-09-02: **8 such spans in 6
published messages, and zero cases where the opening side needed the fence.**
CommonMark draws the same line. Rule 1 still applies to code.

A reader MUST render an unmatched marker literally, and MUST NOT infer any
construct not listed above. In particular `###` and deeper, tables, setext
headings, images and reference-style links are **not** in this dialect and MUST
render as the characters they are.

`code` and fenced code are the only additions this section makes to what three
producers were already writing. They are additions rather than a new dialect
because backticks are the single most common construct in the message corpus and
no renderer has ever handled them (§13.4).

**A line that is only a reference** is what §13.6.2 draws as a row. It is a
line whose text, with leading and trailing whitespace trimmed, is exactly one
reference: a bare `nostr:` URI, or a bare http(s) URL. A plain line counts, and
so does a bullet or numbered item (the text after its prefix). A quote, a
heading and a fenced code line do not. Anything else on the line makes it a
sentence: other words or punctuation, a second reference, or a marker around
the reference (`**nostr:…**`). A reference in code names nothing (§13.1), and
`[label](url)` is a link on words, never a reference alone.

**Where a bare URL starts and ends.** A bare URL is `http://` or `https://`
followed by everything up to whitespace, `<`, `>`, a quote mark or a backtick;
then any trailing `.`, `,`, `;`, `:`, `!`, `?`, `)` and `]` belong to the
sentence, not to the URL. One stuck to the end of a word (`seehttps://…`, a
Unicode letter or number — `\p{L}`, `\p{N}` — just before it) is part of that
word, not a URL. A writer resolves the URL so cut to choose its `a` (C25), and a
reader resolves the same cut, so both name the same object.
`lineDrawOf` (what one line draws, by `linesOf` and `isOnlyReferenceLine`) and
`urlRunsIn` in `@estiva-app/protocol` apply these two rules.

### 13.3 Rich text content: a block document

A rich text field is a JSON document:

```jsonc
{
  "type": "doc",
  "content": [
    { "type": "paragraph", "id": "b1", "content": [ { "type": "text", "text": "Hello" } ] },
    { "type": "codeBlock", "id": "b2", "attrs": { "language": "ts" }, "content": [ … ] }
  ]
}
```

**Every block MUST carry an `id` that is unique within the document**, and an
implementation MUST keep a block's id stable across every edit that does not
replace the block. The id is what makes a block addressable: a reference to one
paragraph is the object's address plus a block id, which is what §6 anchoring
binds to and the reason this model is JSON rather than text.

Block types: `paragraph`, `heading` (`attrs.level` 1–3), `bulletList`,
`orderedList`, `listItem`, `blockquote`, `codeBlock` (`attrs.language`), `table`,
`horizontalRule`, `attachment`, and `widget` — which names a widget from §7.5 and
follows that section's fallback chain.

A `listItem`'s and a `blockquote`'s `content` is inline runs, never blocks: a
second line of either is a `\n` in the text.

A reader MUST ignore an `attrs` key it does not know and draw the block as its
type, and likewise a mark's (§13.1): an unknown key on a mark's `attrs` leaves
the mark drawn as its type. The attributes below rely on it: each adds meaning
to a block or a mark an older reader already draws. An editor that does not
know one drops it on save and keeps the block's text and id; an editor SHOULD
carry a mark's unknown keys through a save, since a mark has no id to say
something was lost.

#### An indented list item

A list is **flat**: a `bulletList`'s or `orderedList`'s `content` is its items,
and an item indented under the one above carries `attrs.indent`, a whole number
(absent means 0). A list does not hold a list.

```json
{ "type": "bulletList", "id": "l1", "content": [
  { "type": "listItem", "id": "i1", "content": [ { "type": "text", "text": "intro" } ] },
  { "type": "listItem", "id": "i2", "attrs": { "indent": 1 }, "content": [ { "type": "text", "text": "after" } ] }
] }
```

A reader MUST place an item at most one level below the item before it, and
the first item at 0; a value that is not a whole number ≥ 0 is 0. So the
children of a deleted parent hang from the item above. A reader MUST NOT nest
deeper than 8: an item deeper than that is drawn at 8, and an editor's save
writes 8. A list one level deeper per item would otherwise fit thousands of
levels inside §12.3's cap, and an editor walking that tree runs out of stack. Every indented item is of
its list's type, and an `orderedList` numbers each level from 1, starting again
under each item of the level above.

A reader that does not know `indent` draws every item, level — nothing is lost,
which is why the list is flat rather than nested: an older reader expecting
inline runs in a `listItem` would draw a nested list as an empty item, and its
editor's save would erase the text. Indenting or outdenting an item changes one
attribute, so the item keeps its id and every comment anchored to it.

#### A checklist item

A `listItem` with `attrs.checked` is a checklist item: `true` is ticked, `false`
is not. Absent, or any value that is not `true` or `false`, is a plain item; a
reader MUST NOT reject the document over it. It is per item, on either list
type, and a list may mix checklist and plain items, as GFM's task lists do. It
is independent of `indent`: an indented item does not take its parent's tick.

```json
{ "type": "listItem", "id": "i1", "attrs": { "checked": true }, "content": [ { "type": "text", "text": "ship it" } ] }
```

Ticking an item is an edit of the document like any other: a new revision of
the whole field, by someone who may write it.

#### A callout

A `blockquote` with `attrs.tone` is a callout, a quote drawn to stand out. The
tones are GitHub's alert kinds: `note`, `tip`, `important`, `warning` and
`caution`, written in lowercase and read without regard to case. A `tone` that
is not a string is a plain quote; a string a reader does not know is still a
callout and is drawn as `note`, and an editor keeps it as written.

```json
{ "type": "blockquote", "id": "q1", "attrs": { "tone": "warning" }, "content": [ { "type": "text", "text": "Blocked on the relay deploy." } ] }
```

A reader that knows neither attribute draws a plain list item and a plain
quote, with all their text. Turning an item into a checklist item or a quote
into a callout changes one attribute, so the block keeps its id. Where a
description is edited as text, both have a spelling (below); a message's §13.2
dialect has neither, and `[x]` there is text.

#### A reference's card

*Decided 2026-10-14 (Widgets); where a link sits, 2026-10-15
([a-link-on-words-counts-toward-the-card](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-link-on-words-counts-toward-the-card.md));
Row or Card, 2026-10-19
([a-lone-links-chip-menu-offers-row-or-card](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-lone-links-chip-menu-offers-row-or-card.md));
callouts and table cells, 2026-10-20 (Miky).*

In a block document, as in a message (§13.6.2), where a link sits decides how
it draws:

- **In a sentence**, a reference draws as its chip (§13.1).
- **Alone on its line**, a reference to a file draws the file's closed `row`
  (§7.5) in place, and a reference to a message draws that message as a quote
  cut to one line. A person or a team alone on its line draws its chip. A link
  to one block of a file draws that file's row, as in a message (C21). A lone
  link that does not resolve stays as written, as §13.6.2 says: an app URL that
  names nothing, or an object the reader cannot read, stays the URL; a `nostr:`
  reference to an object the reader cannot read draws the unreadable row.
- **Its card, in the row's place**, when the writer chose one: the reference
  alone on its line carries `attrs.embed` `detailed` on its mark.

A document never adds a card on its own, and never draws one under a block for
a reference in a sentence: unlike a message, it has no "under the message" and
no default card.

```json
{ "type": "paragraph", "id": "p1", "content": [
  { "type": "text", "text": "nostr:naddr1…", "marks": [ { "type": "reference", "attrs": { "uri": "nostr:naddr1…", "embed": "detailed" } } ] }
] }
```

**What a line is.** A line is one of §13.2's lines — the text of a block split
at its `\n` hard breaks — in a paragraph or a list item, a checklist item
included. A line is only a link when, with the whitespace around it trimmed, it
holds one reference or one bare URL and nothing else: other words or
punctuation, a second link, a mark around it (bold, a code span) or a link on
words make it a sentence. Every other place is a sentence, whatever is in it:
a heading, a quote, a callout — a quote with `attrs.tone`, whose tone is how it
looks, never how a link in it reads — and a paragraph inside a table cell. A
checklist item is a line because it is a list item on the wire: a reader that
does not know `checked` draws a list item, and both readers draw its link the
same way. This is a reading rule; it is the one a message's reader applies
(`linesOf`, `isOnlyReferenceLine`), so one function serves both.

**A bare URL.** An app URL written as text reads as the reference it names
(§7.7, `linksAsReferences`), in a sentence or alone. It has no mark to carry a
card, so a writer who chooses one marks that run with a `link` whose `href` is
the URL and keeps the text as written: a `link` mark whose run text is exactly
its `href` is the bare URL, and follows the line rule above. It never rewrites
the URL into a `nostr:` reference: the URL is how a person addresses the
object, and it stays what they wrote (Miky, 2026-10-14).

**A link on words** — a `link` mark whose text is not its `href` — draws as its
words, a link to its `href`, in a sentence and alone on its line alike: never
a chip, a row or a card. An `embed` on it draws nothing in a document. An
editor keeps the link, and any attribute on it, through a save (C23), when its
scheme is one §13.1 allows; a link to any other scheme is its words, as text,
for a reader and an editor alike, and no save writes one.

- **Values.** On a line that is only the link, `detailed` draws the object's
  closed `card` (§7.5) in the row's place. No attribute, `none`, `compact`, a
  value the reader does not know and one that is not a string all draw the
  row. In a sentence, any value draws the chip only. A message draws an
  unknown value's row under itself instead (§13.6.2, "An unknown value, in a
  message and in a document", side by side).
- **Writing it.** An editor's Row removes the attribute and its Card writes
  `detailed` (a-lone-links-chip-menu-offers-row-or-card). No writer writes
  `compact` or `none`; a mark that already carries one is kept as written.
- **It sits with its link.** Moving or deleting the link moves or deletes the
  card, and choosing or changing it changes one attribute, so the block keeps
  its id and every comment anchored to it. The attribute stays on a link that
  moves into a sentence, where it draws nothing, and draws again when the line
  is only the link once more.
- **Each occurrence is its own.** The same object linked on two lines may draw
  its card on one and its row on the other, unlike a message's one per value.
- **Runs.** A reference split across runs (part of it bold) has a mark around
  it, so its line is a sentence.
- **Pointer, never copy.** The row and the card are resolved as the viewer
  (§13.6.2): a deleted and an unreadable object are different states, and an
  unreadable card shows no title.
- **No cards inside a card.** Inside a card's `body` (§7.2), inside a part
  (§13.6.1) and in any excerpt of a document, a reader draws every reference as
  its chip: no row and no card, whatever its `embed` says. Without it, two
  objects that card each other nest forever.

A reader that does not know `embed` draws the row, which is what a lone link
draws anyway. An editor that drops the attribute on save loses the card and
keeps the link, which is why an editor carries a mark's unknown keys through.
Where a description is edited as text there is no spelling for a card (below).
A document saved before this rule may carry `embed` on a reference in a
sentence, where it drew a card after its block; it now draws the chip only
(Miky, 2026-10-15: old documents draw under the rule).

#### A description as text

An agent or a script edits a description as text, not as JSON. This is the
text a description's block document is spelled as, and read back from, so an
edit of one part keeps every other block, and its id, as it was. It is §13.2's
marker dialect plus what a description holds and a message does not, so it is
**for a description only**: a message's text stays §13.2, where none of the
following means anything except the indented list item, which §13.2 took
(2026-10-20). A writer turning
text into a block document SHOULD read it this way, and a reader printing one
for editing SHOULD spell it this way.

- **Blocks** are §13.2's — `# `/`## ` headings, `- ` and `1. ` lists, `> `
  quotes, fenced code, paragraphs — one block per run, a blank line between.
- **An indented list item** is spelled and read as §13.2 says: two spaces a
  level, relative to the item above, none deeper than 8.
- **A checklist item** is spelled `- [ ] ` / `- [x] ` (`X` read as `x`), and
  **a callout** as a quote whose first line is `[!WARNING]` — the tone in
  capitals, read back lowercased; an unknown one is kept as written.
- **An escape.** A plain item whose text would read as a box, and a plain quote
  whose first line would read as a callout line, are spelled with one more `\`
  in front of that text, and reading takes exactly one `\` off: `- \[ ] x` is a
  plain item whose text is `[ ] x`, and `- \\[ ] x` one whose text is `\[ ] x`.
- **A table** with a header row and each cell one line of text is spelled as a
  GFM pipe table — a header row, a `| --- |` row, then rows, `\|` for a pipe in
  a cell — and read back as a `table` of `tableRow`s, the first row's cells
  `tableHeader` and the rest `tableCell`, each cell one paragraph with
  `colspan` and `rowspan` 1.
- **No spelling**: a card, an attachment, any other table, an item the editor
  would not write (an indented first item, a jump of two levels), and an inline
  node §13.1 has no marker for. A block holding one is printed as its text, kept
  exactly as written while that text comes back unchanged, and refused rather
  than edited when it does not — writing it from text would quietly drop it.

#### The `attachment` block

A file placed in the document. Its `attrs` are NIP-92's `imeta` fields, as a
JSON object rather than a space-separated tag:

```json
{
  "type": "attachment",
  "id": "b3",
  "attrs": {
    "url": "https://relay.example/media/<sha256>.png",
    "m": "image/png",
    "x": "<sha256>",
    "size": 27564,
    "dim": "366x296",
    "thumb": "https://relay.example/media/<sha256>.thumb.jpg",
    "filename": "diagram.png"
  }
}
```

`url`, `m`, `x` and `size` are REQUIRED; `dim`, `thumb`, `alt` and `filename`
are OPTIONAL and carry NIP-92's meanings. The same fields deliberately: one
description of a file, carried two ways because the two content models differ,
so a reader that can draw a message's attachment draws this one with the same
code.

`m` and `x` MUST be the values the **relay** reported when it stored the blob,
never the client's own guess: the relay compares them against what it holds and
refuses a message whose `imeta` disagrees, with nothing in the error to say
which field was wrong. `x` is the blob's sha256, and it is also what a reader
must name in the authorization it signs to fetch the bytes — media GET is
authenticated, so an `<img src>` cannot load one.

**A producer MUST also emit an `imeta` tag on the event carrying the document,
naming the same blob.** The block is where the file *appears*; the tag is what
the relay can check.

Ingest verifies `imeta` **tags** and never parses `content`. The check is not
gated on kind — any event carrying `imeta` tags is verified — so the tag earns a
change event the same guarantee a message has: a document naming a blob the
relay does not hold is refused outright, rather than published and rendering as
a broken file for every reader. Without the tag there is no such check, and
nothing would refuse it.

A consumer MUST render the block from its `attrs` and MUST NOT require the tag
to be present: it is the producer's obligation, a consumer cannot repair its
absence, and refusing to draw a file that is plainly described would punish the
reader for the writer's omission.

A block whose `attrs` are missing a REQUIRED field is malformed: a consumer MUST
render its inline content per the unknown-block rule below rather than drawing a
broken file, exactly as it would for a type it does not know.

A block's inline content is an array of `{"type":"text","text":…,"marks":[…]}`
nodes using §13.1's vocabulary. A reader encountering an unknown block type MUST
render that block's inline text rather than dropping it, and MUST NOT drop the
block silently.

The document is JSON in `content`, so §12.3's 256 KiB ingest cap applies to its
serialised form.

#### A run of blocks

*Added 2026-10-15 (LEAF-7), from the rule decided for a shared part (COM-2,
2026-10-09).*

Several whole blocks are named by listing their ids, and the list is read as a
**span**, not a set. A comment's anchor (§13.6) is the one tag that reads it
today.

- **A writer** lists the selected blocks' ids in document order, all children
  of one parent (the document, a list, a table row). A selection that crosses
  levels is widened to the outer blocks it touches. At most 64 ids: a longer
  selection lists its first 32 and its last 32.
- **A reader** takes every id matching `[A-Za-z0-9_-]{1,64}`, drops a repeat,
  and keeps at most the first 32 and last 32. An invalid *first* id voids the
  list: there is nothing to start from. A reader reads no further than the
  first 1,024 entries, so a list no writer would send costs it little.
- **Against the document as it is now**, the run is the children of the parent
  under which most of the listed ids still sit (on a tie, the parent of the
  earliest listed one), from the earliest to the latest of those ids, in
  current order. A block inserted between them belongs to the run. A listed id
  that has moved under another parent is not in it.
- **None present** is the run's own absence, which each use names (§13.6's
  `detached`).

One id is a run of one block, so a list of one is exactly a one-block tag. A
reader that knows only one block reads the first id and gets the run's first
block.

#### A block's text, for matching words

Words quoted from a document (§13.6) are matched against one block's **wire
text**: the concatenated `text` of its inline runs, a block with child blocks
being its children's text joined by `\n`, compared exactly, code unit for code
unit, with no Unicode normalisation, so an offset into it is an offset into the
block's own text. It is the text as stored, not as drawn: a mention is its `nostr:` text (§13.1), never the
name a reader draws for it, and nothing is trimmed.

#### Search text

*Added 2026-11-02 (ALO-3), record
[search-finds-a-file-by-the-words-of-its-current-fields](https://github.com/estiva-app/estiva-docs/blob/main/decisions/search-finds-a-file-by-the-words-of-its-current-fields.md).*
A relay searches a block document's words (§6.13), never its JSON. The words
are the `text` of every `text` run, in document order, with each block ending
its line. Nothing in `attrs` adds words: not a link's `href`, a language, an
attachment's URL or a widget's settings. Block ids, types and mark names add
none either. A run marked `reference` adds nothing, so a mention is not a
word. A link on words adds those words. A labelled body that does not parse
adds no words, and is never searched as it is. A text with no
`content-format` is marker text (§13.2, §13.4). Its words are that text with
the dialect's markers taken out, and a link keeps only its words. Nothing is
refused for a missing label.

#### Merging two changes to one text

*Added 2026-11-02 (ALO-7), record
[merging-two-changes-to-one-text-never-loses-words](https://github.com/estiva-app/estiva-docs/blob/main/decisions/merging-two-changes-to-one-text-never-loses-words.md).*
When the relay refuses a `description` change with `conflict:` (§6.2), its app
merges three texts: the **base**, the text its change named as `prev`;
**theirs**, the text now current; and **mine**, the refused one. Every app
merges by this rule, so two crossing saves give the same text whichever app
was refused.

- **A block** is any node with an `id`, at any depth (a list item is one); a
  node with none, such as a table row, belongs to the nearest one around it.
  A block's **own content** is its type, its `attrs` and every node inside it
  that is not itself a block, compared as JSON. A block is **moved** on one
  side when its parent changed, or when, among the blocks under that parent
  that both the base and that side hold, it is outside the longest run still
  in the base's order (on a tie, the run whose first difference comes earlier
  in the base). So a neighbour added or deleted moves nothing, and moving one
  block moves only that one.
- **One side changed a block's own content and the other did not**: the
  change is taken. **Both changed it the same way**: it is kept once. **Both
  changed it differently: it asks.**
- **One side deleted a block** (and every block inside it) **and the other did
  not touch it**: it is deleted. **One deleted it and the other changed its own
  content: it asks.** Neither a quiet delete nor a quiet return. One deleted
  it and the other only moved it: it is deleted, since a move changes no words.
- **One side moved a block** (changed its place) and the other changed its
  content: the change is taken, at the new place. Both moved it to different
  places: theirs stands.
- **A block one side added** is kept. **Both added at one place**: both are
  kept, theirs first.
- **The order** is theirs. Then each block mine moved or added, in mine's
  order, is taken out and placed after the nearest block before it in mine
  that the merge keeps, and after any blocks theirs added right behind that
  one; or first under its parent, after theirs' additions there, when there is
  none. A block the other side added, moved or changed under a parent the
  merge deletes asks, as an edit against a delete; one nobody touched goes
  with its parent.
- **A text that is not a block document** (§13.4) is one block, so any change
  by both asks unless the two are equal.
- **When anything asks, nothing of mine is saved**, whatever else merged, and
  neither is any other field the same change sets (§6.2). The person, or an
  agent's person, resolves each block that asks, and the app merges again from
  the text then current. How the question is drawn is the app's.

The merged text is a new save of the whole document (§6.10): it names theirs
as its `prev`, keeps every block id the merge kept, and writes one `imeta` per
attachment block it holds. Refused again, the app merges again, with the text
it last sent as mine and the text it merged onto as the base.

### 13.4 Reading what is already published

Measured against production on **2026-09-02**:

| corpus | bodies | carrying structure | not covered by §13.2 |
| --- | --- | --- | --- |
| messages (`kind:9`, `kind:1111`) | 548 | 261 (48%) | 0 |
| root descriptions (`kind:30850`, `kind:30851`) | 157 | 135 (86%) | 19 tables, 20 fences |
| description changes (`kind:1851`) | 26 | 21 (81%) | 5 tables |
| **total** | **731** | **417** | |

**None of them move.** Roots are replaceable by their author alone; messages and
changes are not replaceable at all; and REW-11 established that rewriting stamps a
`created_at` the relay will not backdate. The corpus was 487 bodies five days
before this section was written, so it also grows — the set that must keep
working is not a fixed backlog to clear.

**The rule: the absence of a declaration is a declaration.**

- An event whose body is a block document MUST carry a
  `["content-format", "estiva-blocks-1"]` tag.
- A reader MUST treat a body with no `content-format` tag as §13.2 marker text —
  **in both models, permanently.** This is not a migration window.
- A reader MUST NOT decide the format by inspecting the body. A legacy
  description that happens to begin with `{` is marker text, because it carries
  no tag.
- A writer MUST NOT rewrite a published body in order to add the tag.

**The format is per event, not per object.** A description created as marker text
and later edited into blocks is a root with no tag and a change with one; the
fold takes the change's value, tag and all. An app MUST read the tag from the
event it took the value from, never from the object's root.

**A format a reader does not know** (*added 2026-12-15*) is drawn as nothing:
the file's title and summary stand in for its text, and the reader MUST NOT
show the body's source. An Artifact's HTML (§13.7) is the case: up to 512 KB of
markup and CSS is not words to show a person.

A file's summary (§6.12) is not a body: it is plain text whatever its event
carries, no `content-format` applies to it, and §13.2's markers in it are drawn
as the characters they are.

This is `emits.alsoRead` (§7.3) one level down and exists for the same reason:
published events are immutable and consumers upgrade at different times. It is
the third application of that pattern, after `alsoRead` itself and §7.2's
`tag: ["name", "title"]`.

### 13.5 Rendering, which is where the safety lives

A body is untrusted text written by other people in other apps. A reader MUST
build its output by constructing nodes from the parsed model, and MUST NOT
produce markup from the body by string interpolation — not for the marker
dialect, not for a block document, and not for a fenced block's contents.

An app MAY render any body as plain text. Doing so is conformant: what this
section forbids is *interpreting* a body as markup, not declining to format it.
For an HTML body (§13.7) plain text means its blocks' text, never its source
(*added 2026-12-15*).


### 13.6 Anchoring a comment to a run of blocks and the words in it

*Added 2026-09-02 (RIC-7). This is the answer to RFC 0.4 §6, and the reason
§13.3 requires a block id at all. Widened 2026-10-15 (LEAF-7) from one block to
a run of blocks and the words where a selection starts and ends.*

A comment MAY name a part of the object it addresses: one block, by carrying
that block's id in a `block` tag,

```jsonc
{
  "kind": 1111,
  "tags": [
    ["A", "30851:<pubkey>:<d>"], ["K", "30851"], ["P", "<pubkey>"],
    ["a", "30851:<pubkey>:<d>"], ["k", "30851"], ["p", "<pubkey>"],
    ["block", "8373a025427f"],
    ["h", "<folder>"]
  ],
  "content": "this table is out of date"
}
```

or several whole blocks and the words a person selected in them, by listing
every selected id — a run (§13.3) — and carrying the words in a `quote` tag:

```jsonc
["block", "8373a025427f", "1c0e9b7d22aa", "f04d5e6a9b31"],
["quote", "on Friday.", "Then we"]
```

The address says which object; the `block` tag says which part of it. The ids
are §13.3's — unique within the document and stable across every edit that does
not replace the block — and the tag is read as §13.3's run, so a one-block tag
is a run of one.

#### The words: where a selection starts and where it ends

`["quote", <start>, <end>, <prefix>, <suffix>]`. Each string lies inside **one**
block's wire text (§13.3, "A block's text, for matching words"), so no rule for
joining blocks into one string is needed:

| selection | `quote` |
| --- | --- |
| inside one block, up to 1,000 characters | `<start>` is exactly the selected words |
| across blocks | `<start>`: the selected words in the first listed block; `<end>`: those in the last; at most about 150 characters each, cut at a word boundary (the start keeps its front, the end its back) |
| inside one block, longer | as across blocks, both in that block |
| whole blocks, from the start of the first to the end of the last | **no `quote`** — the comment is about the blocks and grows with the run |

- `<prefix>` is the text just before `<start>` and `<suffix>` the text just
  after the words (after `<end>` when there is one), each at most 32
  characters. A writer adds them **only when** the words repeat in their block,
  so that a comment on one "the" does not light up the first.
- An absent value is an empty string where a later one needs its index, and
  omitted at the end. An empty `<start>` voids the tag, and so does a `<start>`
  or `<end>` over 1,000 characters; a `<prefix>` or `<suffix>` over 32 is
  ignored. These are a reader's limits, so one stranger's comment cannot stall
  every reader of the page.
- A writer MUST NOT trim the words or replace a reference with its drawn name:
  they are the block's text as stored.
- A `quote` without a `block` tag is ignored. A **reply** copies its root's
  `block` and `quote` verbatim (below); a comment **edit** (§6.8) carries
  neither, so an anchor cannot be re-pointed after posting.

**A reader matches exactly.** It looks for `<start>` in the first listed block
and `<end>` in the last listed block, both of them inside the run, the end after
the start; when the words repeat it takes the occurrence whose `<prefix>` and
`<suffix>` match, otherwise the first. It never searches outside the run.
A reader MAY suggest where reworded words might now be, but MUST NOT highlight a
guess as found: two apps would disagree about the same comment.

**The quote is a copy, on purpose.** §13.6.1 forbids copying an object's
content into a message; a quote is allowed because, like the `block` id, it is
the record of what the author was looking at, and it is what lets a reader tell
words that changed from blocks that went. It is the commenter's claim, not the
page's: the relay does not check it against the document, so a reader shows
reworded words as what the commenter quoted, never as what the page said.
Quoting at most the two ends keeps the copy short.

**Only a `kind:1111` anchors** (narrowed 2026-10-07, COM-2). Its `A` is what
says whose block the tag names. A `kind:9` has no `A`, so a reader MUST ignore a
`block` tag on one. Resolving it against whatever page the message happens to be
drawn on gives a confident "deleted" about the wrong document. A message that
shows a block of another object uses `part` (§13.6.1).

**A reply copies its comment's place, and an anchor resolves against the
folded body.** *Added 2026-10-14 (Leaf 1); the reply rule reversed 2026-10-19
(COMM-5; record
[a-reply-on-a-page-keeps-its-threads-place](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-reply-on-a-page-keeps-its-threads-place.md)).*
The anchor belongs to the top-level comment, one per thread. A NIP-22 reply
(`e` naming that comment, no lowercase `a`) to a comment that carries a `block`
MUST copy that comment's `block` and `quote` tags verbatim when it is written,
and MUST NOT carry a place of its own; a reply to a comment on the whole object
carries neither. A reader places a thread by its comment's anchor while the
comment is readable, else by its earliest reply that carries one, so a thread
keeps its place when its comment is deleted (§6.5). A thread with neither — a
deleted comment whose replies were written before this rule — is drawn apart,
after the threads that have a place. A reader MUST NOT draw a reply's copied
anchor as a second one: it is the thread's.

And the document a `block` id is looked up in is the object's **current** body
— its `description` fold over the root (§6.10, §6.2's `h` rule) — never the
root's `content` alone. A block somebody added in a later save is present;
resolving against the root would call it detached.

**A `block` tag is meaningful only against a block document.** Marker text has
no addressable sub-unit (§13.1), so an anchor on an object whose body is marker
text does not resolve and never will. That is not a defect to repair: it is what
"two content models" means, and it is why §13.3 is JSON.

#### Five states, and a reader MUST tell them apart

Resolving an anchor has five outcomes, and **collapsing any two of them is the
failure this section exists to prevent**:

| | when | what a reader owes the person |
| --- | --- | --- |
| **unanchored** | no `block` tag | nothing — it is a comment about the whole object |
| **resolved** | the run is present, and its `quote` is found or it has none | show what it points at: the words, or the whole blocks |
| **reworded** | the run is present, and its `quote` is not found in order | the comment beside its blocks, no highlight, and the quoted words as what the commenter quoted, marked as changed |
| **unaddressable** | the body is neither a block document nor an HTML body (§13.7) | say the comment refers to a part of something that has no parts |
| **detached** | none of the run's blocks is present | **say so** |

**A reader MUST NOT render a detached anchor as if the comment were
unanchored**, and **MUST NOT render a reworded anchor as detached**: the blocks
the comment is about are still there; only the words changed. Nor may it list a
reworded comment with the detached ones.

Detached and unanchored look identical on screen and mean opposite things: one is
a remark about the object, the other is a remark about a paragraph somebody has
since deleted. A reader that cannot tell them apart silently converts the second
into the first, and nothing reports it.

This is the same discipline §7.5 applies to an unknown widget and §13.3 to an
unknown block type, for the same reason each time: **an absence that renders as
an ordinary presence is indistinguishable from correctness.**

The same `(object, block)` address has a second use: a message that *shows* a
live part of another object instead of a copy. That is §13.6.1, and it adds the
states an anchor cannot reach.

#### An anchor is expected to break

A block can be deleted, split, or merged by somebody who never saw the comment,
and a description is replaced wholesale on every edit. An implementation
reconstructing blocks from text carries a further limit — a block that is moved
*and* edited in one save may not be recognisable as the same block at all.

So **detachment is a normal state, not an error condition**, and neither is
rewording. An implementation MUST NOT delete a comment whose anchor no longer
resolves, and MUST NOT rewrite the comment to drop its `block` or `quote` tag:
the tags are the record of what the author was looking at, and it is still true
that they were looking at it.

What edits do to a run and its words: an edit between a selection's ends, or a
block inserted or deleted in its middle, keeps it `resolved`, and an inserted
block joins the run. **For a comment with a `quote`**, an edit to the quoted
words at either end, a split of a block inside them, deleting the first or last
listed block while others remain, or moving the first listed block after the
last makes it `reworded`. **A comment on whole blocks** carries no words, so it
is never `reworded`: it stays `resolved` on whatever of its run is left. A merge
keeps either kind when the surviving block's id is listed. Undoing a delete
brings the id back, and the state with it. Only every listed block gone is
`detached`.

### 13.6.1 Showing one block of another object in a message

*Decided 2026-10-07 (COM-2), replacing RFC 0.6's draft for this case.*

A message shows a live block of another object by carrying a `part` tag beside
that object's `a`, with a body that names the object by reference (§13.1) or
by an app URL (§7.7):

```
content: "what do you think of this? https://ship.estiva.app/issue/plan-<d>#block-8373a025427f"
tags:    ["h", <folder>], ["a", "30851:<pubkey>:<d>"],
         ["part", "30851:<pubkey>:<d>", "8373a025427f"]
```

- **A file named by its id** (§6.4) is shown by its id: `["o", <d>]` beside
  the message, and `["part", <d>, <block>…]` (*added 2026-10-30*). A reader tells the two forms apart by the value: an address has two
  colons, an id is a lowercase UUID.
- The pair is §13.6's. The relation is not. An anchor is what a comment is
  *about*, and a part is what a message *shows*. They are separate tags so a
  comment can be both, and so that a reader that knows neither still draws an
  ordinary reference to the object.
- **A block of an HTML body** (§13.7) is drawn as its text, never its look: a
  block's look depends on selectors across its whole page (*added
  2026-12-15*).
- **Pointer, never copy.** A reader resolves the block against the object as it
  is now, and MUST NOT write the resolved content into the message, a draft, a
  notification or any store that outlives the view. A copy goes stale and keeps
  showing text to someone who has since lost access to the object's team.
- One `part` per file: its address and its id are one file (*added
  2026-11-02*, ALO-4). A reader takes the first and ignores the rest. Its
  ids from index 2 are a run (§13.3, "A run of blocks"): one id is one block,
  several are the span from the first to the last, live as the object changes.
  A block id outside `[A-Za-z0-9_-]{1,64}` is ignored, because it ends up in a
  URL fragment and a selector. A reader that knows only one block takes index 2
  and draws the run's first block. *Several ids decided 2026-10-09 for
  Composition 2; the index-3 extent this replaces was never written.*
- A writer MUST NOT write a `part` for an address the body does not name. A
  reader draws a part only while the body, as edited (§6.8), still names its
  address.
- A `part` gives no strength (§6.4) and no membership. The `a` beside it is the
  ordinary mention.
- It applies to a `kind:9` and to a `kind:1111` alike.
- **A signal's passages are not `part` tags** (*added 2026-12-09*, §6.1).
  A signal holds them in its `sources` field, each a run of block ids
  written as here, pinned to a save, or a comment on the file; no body names
  them, and they are pinned, not live. A reader resolves a run against its
  pinned save to show it as marked, and against the file's current text to
  draw it on the page, with "edited since marked" when the two differ. Its
  `quote` is §13.6's quote of that run, kept on purpose as a comment's is.
  Resolving it has §13.6's states (resolved, reworded, detached,
  unaddressable) and this section's (deleted, unreadable), each told apart.
  Against the current text, a detached run is a passage gone from the file and
  a reworded one is not (§6.1, "goes with its last passage").

#### Five states, and deleted is not not-permitted

| | when | what a reader shows |
| --- | --- | --- |
| **resolved** | the block is in the object | the block, attributed to the object and linking to it |
| **unaddressable** | the object's body is not a block document | that this part can't be shown, linking to the whole object; nothing was deleted |
| **detached** | the object is readable and the block is gone | that this part was deleted |
| **deleted** | the object's newest `deleted` change is `true` (§6.5); or, for one removed before its type was kept in order, the read by address is empty and a `kind:5` naming the address by `a` is found | that it was deleted, with no title |
| **unreadable** | the read by address is empty, and no deletion is found | that it is not available to the reader, with no title and no text |

A deleted file is still readable by its id, so a reader tells it by its
`deleted` field. For an empty read, a reader that gets nothing for
`{kinds:[k], authors:[pubkey], "#d":[d]}` asks for `{kinds:[5], "#a":[address]}`.
A team the reader cannot read is skipped silently, so an empty answer cannot
say why. A deletion can (42 of 52 file deletions on production carry no `h`).

A deletion counts only when the reader can trust it:

- **its signer is the address's author** (NIP-09, on any relay), or
- **it is the shape the relay checked:** no `e` tag, and the address is its
  first `a`. The reference relay accepts that shape from the author or the
  author's owner (§6.5), and no client can check ownership itself.

Any other `a` on a deletion is unchecked. Buzz validates only the `e` targets
when there are any, and only the first `a` when there are none, yet stores
every tag. Counting the rest would let any member make a hidden object read
"deleted". On a relay that does not apply §6.5's check, a reader counts only
the author's own deletions.

**`unreadable` does not claim the object exists.** An address that never existed
reads the same way, and saying "you may not see this" about a hidden object
would confirm it to anyone holding its address. A reader MUST NOT draw
`unreadable` like `deleted`. One says the work is gone, and the other says
nothing about it.

**Deleting a file deletes it by `a`.** A writer deleting an addressable object
SHOULD carry its `a`, so that a reader of a part can find the deletion. A
deletion by `e` alone leaves the part reading as `unreadable`. Ship's file
deletion already carries the `a` (2026-10-07).

No production `kind:9` carried a `block` tag when it was narrowed to
`kind:1111` (2026-10-07: none among the last 1000 messages, and Ship writes
the tag only through `buildComment`), so the narrowing changes nothing a person
sees.

#### Finding the block from a link

Ship's block menu copies `…/issue/<slug>-<d>#block-<id>`. A `urls` pattern MAY
declare the fragment with a `<block>` placeholder (§7.7), and a consumer
reading a pasted link then recovers the block as well as the object. A writer
turns such a link into the `a` and `part` above. `@estiva-app/protocol` 0.28.1
(`partsOf`, `resolvePart`, `absenceOf`) and `@estiva-app/interop` 0.52.0
(`matchObjectUrl`'s `block`, `blockUrlOf`) implement this section.

### 13.6.2 Showing a reference as a card

*Decided 2026-10-13 (OPT-16, Widgets); where a link sits, 2026-10-15; a link
on words counts, 2026-10-17
([a-link-on-words-counts-toward-the-card](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-link-on-words-counts-toward-the-card.md),
which supersedes where-a-link-sits-and-which-file-gets-the-card).*

In a message, where a reference sits decides how it draws:

- **In a sentence**, it draws as its chip (§13.1).
- **Alone on its line** (§13.2), a reference to a file draws the file's closed
  `row` (§7.5) in place, as a block of the message, and a reference to a message
  draws that message as a quote cut to one line. A person or a team alone on
  its line draws its chip, as in a sentence. This is a reading rule: no tag asks
  for it, and a message from any client draws the same way.
- **Under the message**, a card draws when the message carries an `embed` tag
  for a reference its body names:

```
content: "the plan is in nostr:naddr1… for now"
tags:    ["h", <folder>], ["a", "30851:<pubkey>:<d>"],
         ["embed", "30851:<pubkey>:<d>", "detailed"]
```

**A file with a card under the message draws nothing on its own line.** When
the message's folded set holds an `embed` other than `none` for a value (an
unknown layout included), or a `part` names it (§13.6.1), a line that is only a
reference to that value draws nothing, so a message that is only one link shows
only its card. A chip for it in a sentence still draws, and so do the words of
a link on words to it, which keep their place alone on a line too.

**The file a comment is on draws nothing on its own line.** In a comment
(`kind:1111`, and its replies and edits), a line that is only a reference to
the file the comment is on, by its `A` address or its `O` id, a `nostr:`
reference or an app URL alike, draws nothing: the reader is already on that
file, and the comment says so in its tags. A message left with no words draws
the line as it would without this rule. A chip for that file in a sentence
still draws. Ship ended every issue comment it wrote before 2026-11-09 with
such a line (`\n\nnostr:naddr1…` of its issue); a writer adds none
([a-comment-draws-no-line-for-the-file-it-is-on](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-comment-draws-no-line-for-the-file-it-is-on.md), C52).

**A lone link that does not resolve stays as written.** An app URL alone on its
line that resolves to nothing, has not resolved yet, or resolves to an object
the reader cannot read stays the URL as a link, never an empty row. A `nostr:`
reference alone on its line to an object the reader cannot read draws the
unreadable row: its kind is known from the reference, and it shows no title.

**Excerpts draw chips.** Wherever a message is shown outside its own
conversation, as a card's `body`, a part's blocks, a quoted message, a "Mentioned
in" excerpt or any preview of it, every reference in it draws as its chip: no
row, no card.

A block document (§13.3) draws its lines by the same rule, but has no card
under it: a card a writer chose there takes its lone link's row's place
(§13.3, "A reference's card").

`["embed", <value>, <layout>]`. `<value>` is what an `a`, `o` or `q` carries
for the same thing: an address, a file's id (a file named by its id, §6.4,
*added 2026-10-30*), or a 64-hex event id. `<layout>` is how much to show:

| layout | what a reader draws under the message |
| --- | --- |
| `detailed` | the object's closed `card` (§7.5) |
| `compact` | the object's closed `row` (§7.5); written by older clients only |
| `none` | no card; the reference draws by where it sits |

The values are a density, not a widget name, so a richer `detailed` can later
walk a manifest chain that ends in `card` without changing the wire. A card
under a message follows the author's layout, not the manifest's `widget`.

**An unknown value, in a message and in a document.** Both read a value they
do not know as the smallest thing the writer could have meant, a row. Only
where the row goes differs: a message has a place under it, and a document
does not (§13.3, "A reference's card"). *Said side by side 2026-10-30; no
rule changed.*

| an unknown value for `V` | in a message: `["embed", V, <value>]` | in a document: `attrs.embed` on `V`'s reference |
| --- | --- | --- |
| `V` alone on its line | `V`'s row under the message, and nothing on the line | `V`'s row in place, on the line |
| `V` in a sentence | `V`'s chip in the sentence, and `V`'s row under the message | `V`'s chip only |

- **The body names it.** A writer MUST NOT add an `embed` for a value the body
  does not name (an edit's carried set may hold one, which draws nothing), and writes the matching `a`/`o`/`q`
  on the message and on every edit, for what its words name then (§6.8, amended 2026-10-27). A reader draws a card for a value only while the
  folded body names it, by a `nostr:` reference or by an app URL that resolves
  to it (§7.7), written bare or as a link's target, and checks nothing else. A
  link on words names its target and keeps its words; a URL written in a
  link's words names nothing. *Decided 2026-10-17
  ([a-link-on-words-counts-toward-the-card](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-link-on-words-counts-toward-the-card.md)).*
  A reader MUST resolve such a URL by
  §7.7 (a declared origin, and the `<type>` and shape against a published
  `urls` pattern, and one author for the identity), never by its trailing identifier alone: otherwise a
  link to any site wears a real object's card. A reader that cannot resolve
  links draws no card for one. There is no `a`/`o`/`q` match, so a
  reference first named in an edit can carry a card. This is §13.6.1's rule for
  `part`. Text in a code span names nothing (§13.1).
- **First per value.** A reader takes the first `embed` for a value and ignores
  the rest. When a `part` and an `embed` name the same file, the part wins,
  and a writer MUST NOT write both. A file's address and its id are one value
  (*added 2026-11-02*, ALO-4; the address of any form of a converted file,
  §6.15): an `embed` by `<d>` and one by the address of
  the same file draw one card, the first, and an edit whose set carries
  `["embed", <either>, "none"]` removes it.
- **Unknown layout.** A reader draws a layout value it does not know as
  `compact`: the author asked for a card, and the smallest is the safe reading.
  `none` is defined from the start, so no reader ever draws it. A document's
  lone link draws that row in its own place instead (the table above).
- **Order.** Cards are drawn in the order their references first appear in the
  body.
- **Pointer, never copy.** A card is resolved as the viewer and never written
  into the message, as for a part (§13.6.1). Deleted and unreadable are
  different states, and an unreadable card shows no title. A card's own `body`
  draws its references as chips, never cards (§13.3, "A reference's card").
- **A message reference** (`q`, an event id) has no projection (§7.6). It is
  drawn as the reader draws a quoted message (§13.1), for either layout.
- It applies to a `kind:9`, a `kind:1111` and their `40003` edits. A reader
  ignores `embed` on any other kind. A block document puts it on the reference
  itself, not in this tag (§13.3, "A reference's card").
- An `embed` gives no strength (§6.4) and no membership.

**A reader never adds a card.** A reference with no `embed` draws by where it
sits: its chip in a sentence, its row alone on its line. An `embed` for a value
is authoritative over any default for it. Nothing else gives a message a card:
not its `a` tags, not a reference alone on its line, not an app link.
*Decided 2026-10-13 (OPT-18).*

**The default card is the writer's.** When a message's body names exactly one
value that would draw under it, a writer MAY add `["embed", V, "detailed"]` for
it as it sends, and Estiva's apps do, showing the card under the message box
with a ✕ that removes it before sending (no tag is written). What counts:

- a file named by a `nostr:` reference or by an app URL that resolves to it
  (§7.7), written bare or as a link's target, except a team (a `39000`
  address). Files are counted, not links: a link that names no file adds
  nothing and takes nothing away;
- a `part` (§13.6.1), which draws its block under the message. It counts, but
  takes no `embed`: the part wins, and a writer MUST NOT write both;
- not a person, and not a message (`q`).

So a message linking an issue and a team gets the issue's card; one linking an
issue and a block of a page gets no card, and shows the part. The object whose
conversation the message is in does not count and takes no default, so on an
issue's conversation a message linking that issue and one other file gives the
other file its card. A writer MUST NOT write `compact` for a value it adds; an
edit carries an old `compact` as it was (a set replaces), and a reader still
draws one. An outside writer that adds no default is still correct.

**The default on an edit.** An edit whose body names a value the previous
folded body did not MAY add the default for it, counted as at sending over the
edit's whole body, and then carries the whole folded set plus the new `embed`
(a set replaces). A value already named keeps what its author left it: a card
removed with ✕ before sending wrote no tag, and an edit that fixes a word does
not bring it back, nor does one after a ✕ after sending (`none`). A link taken
out of the body and put back in a later edit is named first again, and MAY get
the default whichever ✕ removed its card (Miky, 2026-10-16).

**A bare app link reads as a reference.** A URL written as itself, not as the
target of a link on words, that names an object by §7.7 is drawn as a `nostr:`
reference to it would be: its chip in a sentence, its row alone on its line. A link on words keeps its
words, a URL in code is literal (§13.1), and a URL that names nothing stays a
link — as does one whose object has not resolved yet, or resolves as one the
reader cannot read, so a reader never draws an empty chip in place of what was
written. `linksAsReferences` in `@estiva-app/protocol` applies this rule.
A reader that cannot resolve links draws the URL.

A chip or card written as a URL opens that URL as written, in the app whose
host it names, only when it is `https` and its host is the reader's own, the
one the file opens on, or one a counted manifest declares (§2.1, §7.7); otherwise
it opens the file as the reader would open its reference. The same rule in
every app (clarified 2026-10-27, PEEKM-7; Leaf's rule since WBM-11, now
`linkReader().opener` in `@estiva-app/interop`).

One exception: when the reader's own app has a page made for that kind of
file (a kind it owns, or, for a file no app owns, a page of its own for that
kind; never a general view of every file, such as a conversation or a
document view) and that page shows everything the link names, the click
stays in the reader's app, at the file's own path. A link to one message or
one block that page does not show opens as written. Each app judges this
about itself and declares nothing for it (decided 2026-11-03, record
`a-link-opens-in-the-app-you-are-in-when-it-has-a-page-made-for-that-kind`).

A link to one block (§7.7) is its object's chip in a sentence too, and the
chip opens the URL as written, so a click lands on the block. Alone on its
line it draws nothing while the message's `part` for that object draws the
block under it, as a lone reference with its card does (C26), and its object's
row when the message carries no `part` for it (an older message, another
app's).

**Edits change it.** `embed` folds as `imeta` did before 2026-10-26 (§6.8): a
message's set is the `embed` set of its latest edit carrying at least one, and
an edit carrying none leaves it. Unlike files, an absent card has a meaning of
its own (the default card, C27), so cards keep that rule. A set replaces: an edit that changes one card carries an `embed` for
every value whose card it keeps, and `none` for each it removes. So "remove
every card, keep the chips" is expressible. An edit carries an `embed` it does
not change as it was written, a layout its writer does not know included, so a
density added later is not rewritten by an older writer; an entry the edit
changes (a ✕ writes `none`, a link put back takes the default) is written anew.

A reader that does not know `embed` draws the reference as it always has. A
NIP-C7 chat client draws every `q` as a quote whatever its `embed` says.

**Not `link-preview`.** The reference relay validates an upstream Buzz tag,
`link-preview`, on `kind:9`: `["link-preview", "none"]` suppresses previews for
the whole message, and a snapshot form copies an https page's title and
description into the event. It is for external pages and is a copy, so it
cannot carry this meaning, and the relay refuses any other shape of it. `embed`
is for references to Nostr-for-Business objects and messages. A reader does
not read one as the other. Precedents: NIP-92 (a tag saying how to present what
the content names) and NIP-18 (`q` holds an id or an address).

`@estiva-app/protocol` 0.40.0 (`embedsOf`, `embedTag`, `cardsIn`,
`lineDrawOf`, `isOnlyReferenceLine`, `valuesIn`, `defaultCardOf`, `withCard`,
`valueOfReference`, and `buildEdit` with `embeds`) and `@estiva-app/conversation` 0.11.0 (`foldEmbeds`) implement
this section.

### 13.7 An HTML body: `estiva-html-1`

*Added 2026-12-15*, records
[an-ai-made-page-is-a-document-with-blocks-a-person-can-mark](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-ai-made-page-is-a-document-with-blocks-a-person-can-mark.md)
and
[an-ai-made-page-is-an-artifact-and-every-signal-its-maker-marks-is-made-on-the-page](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-ai-made-page-is-an-artifact-and-every-signal-its-maker-marks-is-made-on-the-page.md).

An **Artifact** (TYPES.md `osnova.artifact`) is a page an AI made, kept with
its own look. Its text, the `description` field (§6.10), is HTML: a change
carrying it has `["content-format", "estiva-html-1"]`. The format is read per
event, as every format is (§13.4): an Artifact whose current text is a block
document is drawn as one, and a reader never infers HTML from the type.
`estiva-html-1` on another type's field is valid only where that type's
directory entry (TYPES.md) or a `describe` action's `format` (§7.3) declares it.

**The allowlist** is published as a machine-readable list,
[`estiva-html-1.json`](estiva-html-1.json), with a `version`. It names the
elements kept, which of them are blocks, the SVG subset, the attributes, the
places a link may point, the CSS properties, the `position` values and the
at-rules. In short:

- **No script runs and nothing outside loads.** No `script`, no event-handler
  attribute, no `javascript:` link, no `iframe`, `object`, `embed`, `canvas`,
  `video` or `audio`, no form controls, no `link` or `meta`. A link may point to
  `http:`, `https:`, `mailto:` or a place in the page (`#…`); clicking one is
  not loading it.
- **Pictures come only from the company's file store**, each with its `imeta`
  on the change carrying the body (§6.10, §13.3). Any other `img` is dropped.
- **SVG is kept as a subset**: shapes, paths, text, gradients, markers, clips,
  masks, patterns and `use`. No `foreignObject`, no `image`, no `href` that does
  not start with `#`.
- **CSS is taken in as a browser takes it in, before any of it is split.** In a
  stylesheet, a `style` attribute and an SVG attribute alike, line ends are made
  one (CR LF, CR and FF become LF) and a null becomes U+FFFD (CSS Syntax §3.3).
  Splitting the text as it came can end a string where a browser does not.
- **CSS is kept by property**, never by filtering out tokens: a declaration
  whose property is not listed is dropped, as is any value with `url(` other
  than a plain `url(#id)` (a gradient or marker inside the page), `image-set(`
  (`-webkit-image-set(` included), `image(`, `cross-fade(`, `element(`, `src(`
  or `expression(`. `@import` and `@font-face` are dropped, so are `position:
  fixed` and `sticky`, and every at-rule but `@media`, `@supports` and
  `@keyframes`. An at-rule nested inside a rule's block is held to the checks on
  a selector and its block filtered, whatever its name.
- **A custom property (`--name`) is kept** when its value passes the same check
  and its name is plain: `--` and then letters, digits, `-`, `_` or characters
  outside ASCII. A quote, a bracket, a comment or an escape in a name would
  change how the rest is read.
- **The value check reads CSS as a browser does**: a comment is read as a space,
  but never inside a string, escapes are decoded and letter case is ignored, and
  only then are the functions above looked for. Reading only the text as written
  would miss them.
- **The plain `url(#id)` is matched first, in the text as written**, before any
  comment is read or escape decoded. The id is letters, digits, `_`, `.`, `:`,
  `-` or characters outside ASCII, quoted or not. Every other `url(`, an escaped
  one included, is refused: in an unquoted `url(`, a quote or a `/*` is part of
  the address and opens nothing, so it could hide what follows it from the check.
- **A value whose strings, comments or brackets do not close is dropped**, as is
  one that ends in a lone backslash once the space around it is trimmed: it
  would swallow what follows it.
- **An at-rule's condition is held to the same checks as a value**, and the rule
  goes with its block when it fails. A `<style>`'s `media` attribute is such a
  condition.
- **A `<` in the text as written is refused anywhere**: a value, an at-rule's
  condition, a selector or a name holding one, inside a comment or a string
  included, is dropped. In a value or a condition an escaped one is refused too.
  The kept text is stored with the comments inside it, so a `</style` in one
  would end the stylesheet of a reader that writes it into markup.
- **An SVG attribute** is read as CSS too and held to the same checks as a
  value, so `fill` and `mask` keep only `url(#id)`.
- **A selector is read as a value is**, comments as a space, escapes decoded and
  letter case ignored, and dropped with its block when it holds `:host`,
  `::slotted`, `::part` or `url(`, when its strings, comments or brackets do not
  close, or when it ends in a lone backslash. One holding `-->` as written is
  dropped too: a browser skips it between rules, so an `@import` after it would
  load. Each would reach past the page's own tree.
- **An element the list does not know is dropped and its text kept.** One the
  list drops whole goes with its content. A part that needed a script or an
  outside source to draw (`canvas`, `iframe`, `video`…) leaves a placeholder,
  `<div data-lost="<element name>">`, which a reader may draw as a small note.

**Readers apply the allowlist themselves.** The save is a courtesy: any app can
write a raw change, and the relay checks nothing in a body (§13.5). A reader
parses the body with an HTML parser (a browser's `DOMParser`, parse5), keeps
the list it knows and builds its output from that tree, never by inserting the
string.

**Versions.** The format's name stays `estiva-html-1` while the list only grows
or shrinks: a reader applies the list version it knows and drops what that list
does not hold, so an older reader draws a newer body less richly, never
unsafely. A change to which elements are blocks or how a block's text is read
is `estiva-html-2`.

**The stored body is a fragment**: its `<style>` elements, then the content of
the page's body. No `<html>`, `<head>` or `<body>`.

#### Its styles stay inside its area

A reader MUST keep the page's styles to the area it draws the page in, and how
is its own (a shadow root, `@scope`, rewritten selectors). What it MUST meet:

- `html`, `body` and `:root` in a selector match the area's root, where an AI's
  page sets its colours, fonts and dark-mode variables;
- no selector of the page reaches out, and none of the app's own reaches in:
  the area starts from CSS initial values. A reader MAY set the area's text and
  background colours to its theme before the page's own rules, so a page with
  no dark rules does not draw as a white sheet in a dark app;
- painting is clipped to the area (`contain: paint` or equal), so nothing drawn
  with `position: absolute` and a transform lands on the app's own controls.
  The clip sits on an element outside the page's tree (around a shadow host,
  never on it), so no rule of the page, `!important` included, can lift it;
- `prefers-color-scheme` follows the reader's theme, not the device's, so a
  page drawn in a dark app takes its own dark rules.

#### Blocks: `data-block`

§13.3's blocks, on HTML. **Which elements are blocks is set by name** in the
allowlist (`blocks`), never by how an element is drawn: headings, paragraphs,
lists and list items, tables, rows and cells, sections, `div`s, `pre`, figures,
`details`, `hr` and `svg`, among others. Every block carries a `data-block`
id matching `[A-Za-z0-9_-]{1,64}`, unique in the body; inline elements never
carry one, and an `svg`'s descendants are never blocks. A block's parent is its
nearest ancestor block (or the body). §13.3's run rule then applies unchanged:
a comment's anchor (§13.6) and a signal's sources (§6.1) name runs of these
ids.

**A block's text** is read from the parsed tree, never from the drawn page:

1. Its own text is read in runs, between its child blocks. A run is the text
   nodes in it, in document order, `<style>` and SVG `title` and `desc`
   excluded.
2. Outside a `pre`, every run of ASCII whitespace becomes one space; `<br>`
   becomes a line break, with no space either side of it; a run has no space or
   line break at its start or end, and an empty run is not one. Inside a `pre`
   the text is as written.
3. A block's text is its runs and its child blocks' texts, in document order,
   joined by `\n`. A block with child blocks and text of its own (`<div>Intro
   <p>…</p> tail</div>`) holds both.

A quote (§13.6) is matched in the innermost block holding its words, with these
offsets. This text is also what search reads (§5.2) and what an app without
the format may show.

**There is no merge** for `estiva-html-1` in this version (§6.10's three-way
merge is for block documents). A save refused with `conflict:` is planned again
against the current text, and the writer asks its person when the text
changed since it read it.

#### Saving

A writer saves an Artifact in this order, every event signed by the same key
(the agent's, for an AI):

1. **The first record**, only for a new one: a `kind:30852` with
   `["k", "osnova.artifact"]`, its team in `h`, its title and summary as first
   values (§6.1), then the team's `kind:1852` `add` naming it, which places it
   as any file is placed (§3.3).
2. **The text change**: the body kept to the allowlist, every block given its
   id, with `["content-format", "estiva-html-1"]` and an `imeta` per picture.
   A change the agent signs carries its why as its note (§6.2). A writer keeps
   the signed event under 512,000 bytes and refuses the save with a message
   (§6.10).
3. **The signals**: each passage the page's maker marked with
   `data-signal="<word>"` becomes a signal on the Artifact (TYPES.md
   `osnova.highlight`), its source that passage's block, and its words when
   only part of a block was marked, pinned to the change of step 2. It has no
   status, as a mark made in a Leaf document has none. There is no limit on how
   many a save makes; the relay's limit of 50 passages is per signal. When an agent
   saves to an Artifact someone other than its person made, each mark names
   that maker and carries `["t", "told"]`, as §6.1 says for any agent's mark; a
   person's mark names nobody.
4. **The comments**: each passage marked `data-comment="<text>"` becomes the
   maker's comment (`kind:1111`) on that passage, anchored by its run and
   quote (§13.6), in the Artifact's conversation.

`data-signal` and `data-comment` are read by the save and never stored; a
reader never draws from them. A writer that reads a stored body back to save a
new version MUST drop every `data-signal` and `data-comment` it finds there: the
stored text came from someone, and a hint written into it must never be signed
as the writer's own signal or comment.

**A new version keeps its ids.** A block that carries a valid id keeps it, and
a writer MUST keep it. A block without one SHOULD take the id of the stored
block with the same element and the same text, and MAY take the id of the
stored block of the same element whose words are most alike (the reference
build takes one when the two share at least 60% of their words). Every other
block gets a new id, never one the stored body used. A passage whose words
changed and found no match is a new passage.

**A new version never undoes a review.** Before step 3 the writer reads the
Artifact's signals (`{"kinds": [30852], "#k": ["osnova.highlight"], "#o":
[<artifact id>]}`), deleted ones included, and its top-level comments, resolved
ones included, counting only those filed (`h`) in the team that lists the Artifact: a
signal or comment filed in another team names the Artifact but is not a review
of it, so a new save may mark that block again here.

- a mark is not made again when a signal already has that block among its
  sources and that word **on its first record**: a mark someone removed stays
  removed, and one someone re-sorted to another word stays re-sorted;
- a comment is not made again when one on the Artifact already holds that
  block in its run with exactly that text.

Both checks cover only what the writer can read. A comment its author deleted
leaves nothing to check against, so a save from a copy still carrying its
`data-comment` makes it again.

`@estiva-app/protocol` 0.82.0 implements this section: `HTML_ALLOWLIST`,
`sanitizeHtml`, `htmlBlockDocument`, `htmlNodesFromDom` and `planArtifactSave`,
and on its own entry point, `@estiva-app/protocol/artifact-save`, the save from
HTML text with parse5. Two rules are the writer's, not the package's: reading
the prior signals and comments from the team that lists the Artifact, and
dropping the hints in a stored body it reads back.
