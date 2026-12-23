# Event kind registry

Every Nostr event kind the Estiva Suite writes or reads, what it means here, and
which component owns it.

**This table is the one place to look before choosing a number.** The kinds are
spread across three repos and a non-default branch, and until this page existed
nobody held the whole list.

> **Verify before trusting.** A kind is only usable if *three* separate gates
> allow it, and each refuses in a way that looks like success from the layer
> above. Run `npm run probe` in `~/estiva-ship` to ask a live relay what it
> actually accepts. See [ADDING-A-KIND.md](ADDING-A-KIND.md).

---

## 1. What Estiva writes

### Identity — owned by Estiva ID

| Kind | Name | Notes |
| --- | --- | --- |
| `0` | Profile | **Estiva ID is the sole publisher.** `/sign` refuses kind:0 for every app, checked *before* the per-app allowlist so it cannot be granted by editing a database row |
| `9030` | Add member (admission) | NIP-43 relay admin command. Enrolment admits a pubkey. A bare `["service"]` admits a key that only does a job, such as an operator's or one that syncs a calendar: it may write, and is on no team (SPEC §3.4). `["role", "app"]` adds an app by its key, always a service; an admin may send it (`not-a-service`; SPEC §2.1). That key may only publish the app's description (`app-key`), and the sessions it had open close. A person's own agent neither signs one nor is named by one (`agent-not-admin`, `agent-not-member`; SPEC §2.1) |
| `13534` | Workspace roster | NIP-43 list the relay signs: one `["member", <pubkey>, <role>]` per admitted key, the role `owner`, `admin`, `member` or `app` (SPEC §2.1), with a fourth element `"service"` on a service key, which every `app` is (SPEC §3.4). Read-only to apps |
| `9031` | Remove member | Offboarding revokes admission. This is the door, and it is separate from the key. An admin removes a member or an app; the owner, anyone but an owner (SPEC §2.1) |
| `9032` | Change role | Buzz relay admin command, the owner only: `["p", <key>]`, `["role", "admin"]` or `["role", "member"]`. Never makes a person's own agent admin, and never makes or changes an app (SPEC §2.1) |
| `9033` | Workspace icon | Buzz relay admin command, owners and admins: a company-wide setting, never signed by a person's own agent (SPEC §2.1) |
| `24242` | Blossom auth | BUD-11. Signs avatar uploads to the relay's media store |
| `27235` | NIP-98 HTTP auth | Authenticates every write to the relay's HTTP bridge. Constrained by URL prefix |

### Communication — written by Estiva Peek

| Kind | Name | Notes |
| --- | --- | --- |
| `5` | Deletion | NIP-09, for what is not a file: a message, a comment, a reaction. A *request* — relays may decline. Accepted from the author **or** the owner the author's current profile names ([SPEC §6.5](SPEC.md)). **Refused on a file's first record or change** (`delete-by-field`): a file is deleted by its `deleted` field ([SPEC §6.5](SPEC.md)). An app's own key deletes only its own `31990` (`app-key`, [SPEC §2.1](SPEC.md)) |
| `9101` | **Estiva assertion** | A statement *about* something in the channel rather than a message in it. `resolution` is the first subtype, named by the `t` tag, and `suggestion` the second (with `action` = `declined` it turns a suggestion down, and with `withdrawn` its own signer takes it back, SPEC §6.16). `resolution`: it resolves or reopens a thread, `h` its top-level message's team, and the newest counts (SPEC §6.4, "Resolving a thread"). Estiva-specific |

### Issue tracking — written by Estiva Ship

| Kind | Name | Notes |
| --- | --- | --- |
| `30850` | Project | Addressable. Root event carries immutable facts only. Its `key` (3–6 letters, root seed + `1851` override) prefixes its issues' refs — SPEC §6.1 |
| `30851` | Issue | Addressable. **Status and assignee are not on it** — see §4. A file converted into an issue (SPEC §6.15, *added 2026-12-01*) has an empty `30851` on its id, the issue form the convert added: `d` and `h` only, its title and ref being changes |
| `1851` | Change | Regular, append-only. Authored by whoever acts, not by the object's author. `field` `summary` is a file's one-line summary, plain text, on every file kind — SPEC §6.12. `field` `lists:<d>` lists file `<d>` in the file it changes (a topic's list, the signals a project added, 2026-12-10, or the To-dos an issue was made from, 2026-12-11; an entry listing someone else's signal carries `["p", <whoever marked it>]` and `["t", "told"]`, which places nobody, 2026-12-11), and `status:<d>` is that file's own answer about a signal it lists, with its `stage`, with `O` = that file's `d` and `o` = `<d>` — SPEC §6.14. On a topic, `field` `order:<d>` (a place key) and `look:<d>` (`row` or `card`) arrange listed file `<d>`, with the same `O` and `o` and with `prev`, which an `order:` change always carries — SPEC §6.14. On a project, `field` `milestones:<id>` (`true`/`false`), `milestone-name:<id>`, `milestone-note:<id>` and `milestone-order:<id>` are its milestones, and on an issue `field` `milestone` names the one it is in; no `o`, since a milestone is not a file — [TYPES.md](TYPES.md). `field` `member:<P>` (`true`/`false`) is who is on a file, and on a place (a team's chat, a space or a topic) who is in it; `field` `follow:<P>` (`all`, `important` or empty) is `P`'s own level on a place, refused by the relay and ignored by readers unless signed by `P`. Both carry `["p", P]`, place nobody and are never in a `set`; a `member:<P>`=`true` naming a person's own agent is refused (`agent-not-member`), and naming one in a file's text adds its person instead — SPEC §11.8; they need no `prev`, except an Add after `P`'s own leave, which names that leave — SPEC §11.8. Every other change to a file names its `prev`, on every file kind, and one without it is refused (`requires-prev`, SPEC §6.13). `field` `deleted` (`true` or empty) deletes and restores a file, by anyone who may write in its team, and touches nothing else (SPEC §6.5); a delete (`true`, never a restore) may carry `["p", P]` for each person it tells (on a signal: whoever marked it, or for one an agent marked, the owner its profile names; and for a signal of a message or a comment, that message's author), which places them on nothing, and then also carries `["t", "told"]` so they read it with `{"kinds": [1851, 30852], "#p": [P], "#t": ["told"]}` — SPEC §11.8, §6.1. A file's current `description` change is read with its fields by the list read's `"text": true` (NIP-11 `file_list`), and one refused `conflict: <field> follows <id>` is merged by SPEC §13.3's rule, never resent over the current text — SPEC §6.2, §6.13 |
| `1853` | Suggestion | **Allocated 2026-12-04; accepted by the relay since that day.** Regular, append-only. A statement *about* a file that it should change, and why: named like a change (`a`, `O`, `K`, `h`, `ts`), carrying the answer it proposes (`set`, `form`, `A`, `new`) and the reason as its `content`. Never folded into the file. Written by whoever may change the file, in every app; accepted by a person's own `1851` carrying `["e", <id>, "", "accepts"]`, declined by one carrying `declines` or by a `9101` with `t` = `suggestion` — SPEC §6.16 |
| `31989` / `31990` | Handler recommendation / information | NIP-89 manifest. Global, not channel-scoped — discovery must work before you are a member of anything. A `31990` is accepted only from a key the workspace added as an app (SPEC §2.1), and is all that key may publish (`app-key`); a `31989` from anyone let in but an app's key |

### Documents — owned through a manifest; Leaf the first owner

| Kind | Name | Notes |
| --- | --- | --- |
| `30842` | Document | **A file type an app owns — SPEC §6.11, decided 2026-10-14 (Miky).** Addressable, the bare file's shape (`d`, `title`, `h`, `[a]`); claimed by an app's `kind:31990` `k` tag, not built in, so any app may own it. `MessagesWrite`; `h` required at ingest. Its text is the `1851` `description` fold (SPEC §6.10). Not a topic: a `30840` never becomes one, nor the reverse. Taken after `30841`, which is retired (§6) |

### A named type's first record ([SPEC §6.1](SPEC.md))

| Kind | Name | Notes |
| --- | --- | --- |
| `30852` | Named first record | **Accepted by the relay since 2026-11-02** (reserved 2026-10-30), kept in order and written once from its first event (SPEC §6.13), and never deleted by a `kind:5`. The first record of every type that is not one of Osnova's four base types (`30840`, `30842`, `30850`, `30851`): `d`, exactly one `k` naming the type ([TYPES.md](TYPES.md)), `h` always (never `buzz-channel`), one `["set", <field>, <value>]` per first value but never `description`, empty `content`: a text given at creation is the file's first change, and the relay refuses a `30852` carrying text (SPEC §6.1, code `text-is-a-change`; *added 2026-11-18*). Addressable, written once. The relay refuses no `k`, two, or one naming a base type. Changes are `1851`s naming it by `a` and `O`, each but a `member:<P>` with `prev` from the start (SPEC §6.2). Ask with `"kinds": [30852]` and `#k`. *Added 2026-11-16:* an optional `["of", <type>]` names the type a file describes (a company's `osnova.schema` file, SPEC §7.4), and an optional `["writers", "workspace-admins"]` marks a file only the workspace's owners and admins write; the relay lists the values it enforces in NIP-11 `writers`, each with the time it began, and a reader ignores a marked file dated before it. The relay refuses any other value, and a `writers` tag on anything but a first record (SPEC §6.1, codes `workspace-admins`, `writers-mark`, `writers-order`). Neither is indexed. A file converted into a named type gets a new, empty `30852` on its id, one form of the file (SPEC §6.15, code `form-mismatch`, *added 2026-12-01*). *Added 2026-12-09:* a `k` `osnova.highlight` first record may carry its sources, one `o` naming a file and `["set", "sources", <JSON list of passages in it>]`, stored only when everyone who reads the signal can read that file; a `1851` adds passages by writing the list again, longer, and the relay refuses one that drops or changes a passage (SPEC §6.1, codes `source-readers`, `bad-source`); a file finds them with `#o`. *Added 2026-12-10:* an agent's mark on a file someone else made carries one `["p", <P>]` naming whoever made it, which tells `P` and places them on nothing, and then also carries `["t", "told"]` (*added 2026-12-11*); `P` reads them with `{"kinds": [1851, 30852], "#p": [P], "#t": ["told"]}` (SPEC §6.1, §11.8). *Added 2026-12-15:* `k` `osnova.artifact` is an AI-made page, its text an `estiva-html-1` body on its `description` changes (SPEC §13.7, TYPES.md); no new kind or relay rule, and not upstream NIP-AR's `45010` |

### Buzz's artifacts — upstream NIP-AR, not files

| Kind | Name | Notes |
| --- | --- | --- |
| `45010` | Artifact save | **Buzz's own uses (agent and team settings), not files** (2026-10-30, record [a-file-is-its-fields-each-kept-in-order-by-the-relay](https://github.com/estiva-app/estiva-docs/blob/main/decisions/a-file-is-its-fields-each-kept-in-order-by-the-relay.md)). Upstream Buzz NIP-AR; the relay keeps the saves of one `d` in order. No Estiva app writes one, and a file is never kept as one (SPEC §6.13) |
| `45011` | Artifact removal | **Relay-signed**, never an app's. Buzz's own, with `45010` |

### Teams — written by every app, owned by none ([SPEC §3](SPEC.md))

| Kind | Name | Notes |
| --- | --- | --- |
| `9007` | Team create (NIP-29 create group) | The container. Followed by a `1852` so the team has state from birth. With `["visibility", "private"]` it makes a private team, whose front the relay creates at that first `1852` (SPEC §3). Refused when a service signs it or a `p` names one (`service-key`, SPEC §3.4) |
| `9002` | Team rename (NIP-29 edit metadata) | The only rename: owners and admins only (relay), and on a team with no owner the workspace's owners and admins (SPEC §3.3). The team's title is the `39000` name; a `1852` never carries one. Refused by the relay when it carries a `company` tag, and on the Company team when it archives it, makes it private or sets a `ttl` (SPEC §3.4). NIP-29's `archived` flag is refused on any team: a team is archived by its `1851` `archived` field only (SPEC §6.5). Refusal codes (SPEC §3.3): `archive-by-field`, `company-team-kept`, `visibility-kept` (a team's or a front's `visibility` never changes, and a group that is not a team stays open while any team's `kind:30890` names a file whose `h` is that group, by `a` or `o`, or a file stored for the whole workspace names it by `buzz-channel`, a git repository's aside; SPEC §3.1, 2026-12-09), `front-of-team` (sent to a private team's front, which follows its team), and `archived` on a group carrying the flag. A person's own agent renames where its person may (SPEC §3.3, 2026-12-08). |
| `9008` | Team delete (NIP-29 delete group) | **Refused by the relay while the team holds a file** (a `30840`/`30842`/`30850`/`30851`/`30852` first record under its `h` — deleted ones included, a file deleted as a field counting — or anything its listing names); no file's first record is ever removed, so a team that ever held one is archived instead. Always refused for the Company team (SPEC §3.4) and for a private team's front (`front-of-team`: it goes with its team); the team's owner (a person's own agent stands where its person does, SPEC §3.3) or a workspace owner/admin. An accepted one hides every event under the `h` |
| `1852` | Team command | `add` / `remove` / `set` addresses, or a file by its id in an `o` tag, or `move` them with one `["from", <source>]`, changing both teams' lists in one write or neither (SPEC §3.3); any member may send one, so it carries no name. Never names a `39000:` address — teams do not nest. An entry's fourth element is its role, after an empty third: `["a", <addr>, "", "space"]` marks a team's space, and an `add` without it unmarks; only the team's members may give, change or remove an entry carrying a role, by `add`, `remove` or `set` (relay). A topic is on one team's list: it is listed first at its home, leaves only by a `move` (or once archived; a deleted topic stays listed), and an archived team's topics stay (relay) — SPEC §3.3, §6.5. Whatever its kind, an entry it newly lists (or a `move` names unlisted) must be one the relay holds and the signer could read, and one it takes off must be readable too; otherwise `not-member`, the same answer for both (relay, since 2026-12-09). Refusal codes (SPEC §3.3): `archived`, `not-member`, `changed`, `not-home`, `leaves-by-moving`, `author-lists-first`, `other-room` (a private team and its front each list only their own files, and nothing moves between rooms) |
| `30890` | Team state | **Relay-signed**, never an app's. What a team lists: addresses in `a` tags, files by id in `o` tags. A NIP-29 group without one is a conversation space, not a team. An entry carries the role its `1852` gave it as the fourth element (`space`: one of the team's spaces) — SPEC §3.2, §3.3. Global, except a private team's own, stored under its `h` for its members; its front's is global (SPEC §3.1) |
| `39000` | Group metadata | Relay-signed, NIP-29. The team's address; no `kind:31990` may claim it. A bare `["company"]` marks the workspace's Company team, on one team only (SPEC §3.4). `["front", <id>]` marks a private team, whose `39000`, `39001` and `39002` everyone reads; `["front-of", <team>]` (with `closed`) marks its front, which is never drawn as a team; any other private group carries `hidden` (SPEC §3). A direct message carries `["t", "dm"]` |
| `39001` / `39002` | Group admins / members | Relay-signed, NIP-29. People only: no group's list but a direct message's names a person's own agent, which stands where its person stands (SPEC §3.2, §3.3, 2026-12-11). A direct message's lists name its parties. An agent finds its teams by its person's `p` |
| `9000` / `9001` | Add / remove member | NIP-29's events with the suite's rules: **any member** of a team may add someone (upstream: admins only), but only owners and admins (on a team with no owner, the workspace's, SPEC §3.3) may grant or change a role; removing someone else stays with owners and admins, never the team's last owner. A `9000` goes into a team only: the relay refuses one into a DM or any group holding no `30890`. On the Company team the relay adds everyone in the company and refuses a removal — SPEC §3.3, §3.4. Refusal codes (SPEC §3.3): `9000`: `not-member`, `archived` (a team carrying NIP-29's flag), `not-in-company`, `service-key`; `9001`: `not-member`, `archived`, `company-team-kept`; both `front-of-team` on a private team's front. A person's own agent adds as its person, and adding one to a team is refused (`agent-not-member`, SPEC §3.3, 2026-12-08). |
| `9021` / `9022` | Join / leave a team | NIP-29, signed by the person: anyone in the company may join an open team, and a team's last owner may leave it (SPEC §3.3). The relay refuses a leave from the Company team (`9022`: `company-team-kept`, SPEC §3.3), and a join by a service key (`9021`: `service-key`), onto the Company team by a key not in the company (`not-in-company`), or into a team carrying NIP-29's `archived` flag (`archived`). A `39002` keeps no time per person, so a team default's start is read from the stored join or add. Both refused on a private team's front (`front-of-team`) — SPEC §3.3, §11.8. A person's own agent's `9021`/`9022` joins or takes out its person (SPEC §3.3, 2026-12-08). |

### Messages and comments — written by every app, owned by none ([SPEC §7.8](SPEC.md))

| Kind | Name | Notes |
| --- | --- | --- |
| `9` | Chat message | NIP-29 group message. A team's conversation, a DM, and a Ship project conversation are all this. Drawn from SPEC §7.8, noun "message"; no `kind:31990` may claim it. A team's built-in "Start a conversation" writes one with only the team's `h` (SPEC §3.2) |
| `1111` | Comment | NIP-22. Drawn from SPEC §7.8, noun "comment"; written by every app on any file it can read (SPEC §6.4). A reply to a comment on part of a document copies its `block` and `quote` (SPEC §13.6) |
| `40003` | Edit | Buzz's message edit, on a message or a comment; Peek, Ship and Leaf write it on their own. `e` names the target, `content` is the new body, its `imeta` tags are the message's whole file set (none means no files), its `a` and `q` tags are what its new words link (since 2026-10-27; never `p`, `urgent` or `part`), and it carries no `block` or `quote`, so a comment never moves (SPEC §6.8). `h` required: the target's team. The relay accepts it only from the target's author or their NIP-OA owner (`validate_edit_ownership`) |
| `7` | Reaction | NIP-25, on a message or a comment; Peek, Ship and Leaf write it, and take their own back with a `5`. Emoji capped at 64 chars (`build_reaction`). The relay files it under its target's channel (`derive_reaction_channel`). Counted under the reaction horizon (SPEC §6.6). Its last `p` names the target's effective author (SPEC §6.5), so `{kinds:[7], "#p":[P], since}` finds the reactions to a person's messages (SPEC §6.6; record a-reaction-names-whose-message-it-reacts-to); upstream Buzz writes none |

---

## 2. Kind number ranges, and why they matter

Nostr's ranges are not cosmetic — the relay's storage behaviour follows from
the number:

| Range | Behaviour | Consequence |
| --- | --- | --- |
| `1000`–`9999` | **Regular** — stored, append-only | Every event survives. History is preserved |
| `10000`–`19999` | Replaceable | One per pubkey+kind. Latest wins |
| `20000`–`29999` | Ephemeral | Not stored at all |
| `30000`–`39999` | Addressable | One per `(pubkey, kind, d)`. Latest wins |

Two live consequences:

- **`9101` sits in the regular range on purpose.** A replaceable kind would
  overwrite the previous assertion and destroy exactly the history it exists to
  keep. It clears NIP-29's `9000`–`9030` block deliberately.
- **`1851` Change must be regular, not addressable.** NIP-33 addresses are
  `(pubkey, kind, d)`, so only an author can replace their own event — and
  "Ana opens an issue, Ravi closes it" is otherwise inexpressible.

---

## 3. The team is a `kind:9007`, and `h` points at it

The single structural rule of this protocol. A team is a NIP-29 group with a
relay-signed `kind:30890` listing ([SPEC §3](SPEC.md)). Every object filed in it
carries that team's id in an `h` tag; what it *lists* is its `30890`, and a
listing never changes who can read a file.

| Event | `h` |
| --- | --- |
| `30850` Project | the team it was filed in (or `buzz-channel`, SPEC §7.3) |
| `30851` Issue | the team it was filed in |
| `30840` Bare file / `30842` Document | the team it was filed in |
| `1851` change | the team of the object it changes |
| `1853` suggestion | the team of the file it is about (SPEC §6.16) |
| `1111` comment / `9` message | the team it was filed in |
| `9101` assertion | the team of the message it is about (SPEC §6.4, "Resolving a thread") |

**There is no workspace object, deliberately.** Buzz resolves a *community*
from the request host before a connection is authenticated, so **the relay URL
is the workspace**. Everyone pointed at the same relay is in the same
workspace, in every app. An index object invented by one app would be a second,
app-private notion of the same thing — invisible to the others.

This is why a Peek topic and a Ship project are never "linked": an object
lives beside another by being filed and listed in the same team.

---

## 4. What the relay does with each kind

Buzz maps every accepted kind to a required scope in
`crates/buzz-relay/src/handlers/ingest.rs` (`required_scope_for_kind`).
**A kind with no arm returns `Err` and is rejected at ingest** — this is gate 2
of the three.

| Scope | Meaning | Estiva kinds |
| --- | --- | --- |
| `UsersWrite` | User-owned global state | `0`, `31989`, and `31990` from an added app's key only (SPEC §2.1) |
| `MessagesWrite` | A write into a channel | `5`, `7`, `9`, `1111`, `1851`, `1853`, `30840`, `30842`, `30850`, `30851`, `40003` |
| `AdminChannels` | Channel administration | `9007` |
| `AdminUsers` | Membership administration | `9030`, `9031`, `9032`, `9033` |

`45010` takes NIP-AR's own path (`handlers/artifact.rs`), for Buzz's own uses
only. A client's `45011` is refused: only the relay writes one. `30852` is
`MessagesWrite` like the four base kinds.

`1853` is `MessagesWrite` too, checked as a `1851` is against the file it
names (SPEC §6.16). Osnova's agent credentials hold it; no app's sign-in does
yet, so no app writes one.

`MessagesWrite` on `1851` is doing real work: it is what lets one member set a
field on another member's object, which is the normal case in a tracker.

**A file's `d` is a random lowercase uuid, or the event is refused** (*added
2026-11-24*, SPEC §6.1, §9.2 R10). Every `30840`, `30842`, `30850`, `30851`
and `30852` without exactly one `d` matching
`^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$` is
refused `invalid: bad-file-id:`, every save and not only the first. So is a
`1851` or `1852` that names a file by any other id in its `a` (a file kind's
address), its `o`, or a `1851`'s `O`. It is read from the event alone, after
membership, so the answer is the same whether or not such a file is stored.
Any other kind keeps its own `d` (an app's `30078` settings, a `31990`
listing).

`30842` / `30851` / `1851` / `40003` **require `h` at ingest.** The team is not
optional — several apps write these kinds, and one of them forgetting would put
an unreachable object into the shared space that nobody can unpublish.

A `30850` does not: its `h` is optional at ingest. A project carrying one is
filed in that team, as every record written before SPEC §7.3's `placement`
is; one carrying `buzz-channel` instead is stored for the whole workspace, so
anybody can discover it, and its name and its seeded summary (SPEC §6.12) are
readable outside its team. Its changes, comments and issues still carry `h`,
naming the team its `buzz-channel` names.

What a NIP-50 `search` matches, per kind ([SPEC §5.2](SPEC.md); buzz
migrations 0035 and 0036). Every typed word matches the start of a word, `"…"`
is an exact phrase, `-word` leaves a word out and `-"…"` a phrase, the same
over a `REQ` and `/query`:

| Kind | Searchable by |
| --- | --- |
| `0`, `9`, `1111` | `content` |
| `30850`, `30840`, `30842`, any object kind `30000`–`39999` except `39000`–`39009` and the private kinds below | root `title` |
| `30851` | root `title` and root `ref` (a file converted into an issue: its current `title` and `ref` changes, SPEC §6.15) |
| `1851` | `value`, only for a `title` change aimed at an object or a `ref` change aimed at a `30851` |
| `30850`, `30851`, `30842`, `30840` through the list read's `search` (SPEC §6.13), not the plain search of this table | its current title, summary, key and text, under its home's read access; a converted file only as its current form, by the fields it has as a whole (SPEC §6.15) |
| `5`, `7`, `9007`, `9030`, `9031`, `30078`, the author-only or ciphertext kinds `30179`, `30300`, `30350`, `30622` (and a `1851` aimed at one), any other `1851` | not searchable |

These are the base's word fields, built into the relay. A field an added app
marks as words in its listing (SPEC §7.10) is read too, once the relay knows
which apps a workspace added; until then nothing is added to this table.

---

## 5. Per-app signing ceilings

Gate 1 of three. **The person's signer** refuses any kind not in the asking
app's `allowed_kinds`, with the error `kind_not_allowed` (SPEC §4.3; *since
2026-12-11*). Estiva ID's `/sign`, the interim path for a browser without the
key and for agents, applies the same rows and returns
`422 policy_violation / kind_not_allowed`. The signer reads the rows from
Estiva ID with the person's sign-in; the table below documents Estiva's own
deployment, not a list every company publishes.

**A named type's first record is checked by its kind only** (*since
2026-11-01*, estiva-id#91). The per-type list a credential held beside
`allowed_kinds` (`allowed_types`, estiva-id#90) is removed, so `/sign` checks a
`30852` as it checks any kind, and the relay is what refuses one with no `k`,
two, or a base type (SPEC §6.1). The four base types are granted by their own
kinds. The `refuses_old_projects` fence built for the artifact move is retired
(SPEC §6.13), and no app holds `45010` any more.

Source of truth: `SEED_APPS` in `estiva-id/src/db/seed.ts`, stored in the
`app_credentials` table.

| App | `client_id` | Allowed kinds |
| --- | --- | --- |
| Estiva Peek | `estiva-peek` | `9, 7, 5, 9007, 9021, 9022, 9000, 27235, 1851, 9101, 9002, 9008, 1111, 30078, 41010, 41011, 41012, 22242, 30851, 40003, 1852, 24242, 30840, 30850` |
| Estiva Ship | `estiva-ship` | `9101, 30850, 30851, 1851, 9, 5, 9007, 9002, 31989, 27235, 1111, 30078, 7, 40003, 1852, 24242, 22242` |
| Estiva Leaf | `estiva-leaf` | `27235, 22242, 30842, 1852, 1851, 1111, 40003, 5, 24242, 9101, 7` |

*Copied from `seed.ts` on origin/main, 2026-11-02.* **Every installed app
also holds `30852`** (`EVERY_INSTALLED_APP` in `seed.ts`, ALO-11; record
[an-app-defines-the-files-it-needs-and-the-owner-installs-it](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-app-defines-the-files-it-needs-and-the-owner-installs-it.md)),
so Peek, Ship and Leaf may each start a named file, a signal included
(checked on origin/main and, for a signal, signed as QA-1, 2026-11-28). The agents'
credentials are not seeded: `claude-agent`, `pc-0a4935` and `vscode-604525`
are rows an admin grants kind by kind (record
[an-agent-signs-for-an-app-only-by-an-admin-grant](https://github.com/estiva-app/estiva-docs/blob/main/decisions/an-agent-signs-for-an-app-only-by-an-admin-grant.md)).
`claude-agent` holds `5, 9, 1111, 1851, 1852, 1853, 9000, 9002, 9007, 9022,
9101, 24242, 27235, 30078, 30840, 30842, 30850, 30851, 30852, 40003, 41010`
(read from its token, 2026-12-08). Since 2026-12-08 (CLAU-2) it adds someone to
a team and changes a team's settings (`9000`, `9002`) wherever its person
may, and takes its person out of a team (`9022`) (CLAU-1); it no longer
deletes a team (`9008` taken away), and holds no `9001`, so it removes nobody
else from a team. All three hold `9101` since 2026-12-07, so Claude resolves
and reopens a thread (SPEC §6.4); the same kind lets it decline or withdraw a
suggestion (§6.16), which Miky granted knowing that. No
credential holds `9005`, so no app or agent removes a change for good (SPEC
§6.5).

*Copied from `seed.ts` on origin/main, 2026-10-03 (MAN-3); Leaf's row
2026-10-14 (Leaf 1), its `9101` 2026-10-16 (LEAF-5: resolving a comment's
thread, as Peek does), and its `7` 2026-10-17 (COMM-4: reacting to a comment,
as Peek and Ship do); Ship's `9101` 2026-11-09 (ONE-8: resolving a comment's
thread, as Peek and Leaf do).* Against SPEC §3.3's team set (`9007, 9002, 9008, 1852,
1851, 9, 5`): Peek holds all of it; Ship all but `9008`, so Ship does not offer
deleting a team ("deleting a Folder stays Peek's", the seed's own note); Leaf
only `1852, 1851, 5`, enough to place a document in a team and change it, not
to make, rename or delete a team. Leaf does not sign `30840`: it offers no
bare-file creation (SPEC §3.2), and its `31990` (claiming `30842`) is signed by
a dedicated manifest key the relay admits as an app (`9030`, SPEC §2.1), not here.

Two things this table teaches:

- **Peek is allowed to sign `1851`, which is Ship's kind.** Acting on another
  app's object means writing that app's kind — Peek takes the number from the
  target app's published manifest, not from its own vocabulary. Any further
  cross-app action needs the same treatment: the list is the union of what an
  app writes for itself and what the apps it acts on declare.
- **The list says what an app may *sign*, not what a kind *means*.** `9007`
  creates a NIP-29 group for every app; it is a team only once the group has
  a listing (SPEC §3), and a Peek huddle or DM is the same kind without one.

Read the live values rather than trusting this page, because a seed change only
reaches production through a manual re-seed:

```bash
docker compose exec -T postgres psql -U estiva_id -d estiva_id -tAc "select client_id, allowed_kinds, allowed_types from app_credentials"
```

---

## 6. Buzz kinds we do not write

Buzz's registry (`crates/buzz-core/src/kind.rs`) is much larger than what
Estiva uses — forum posts, agent personas, moderation commands, DM visibility,
push leases, stream message variants. **Do not read that file as a menu.** Most
of it belongs to upstream Buzz features the Estiva suite does not ship, and
picking a number out of it will produce an event no Estiva app renders.

One that was registered *for* NfB, went unused, and now has a use:

| Kind | Name | Status |
| --- | --- | --- |
| `30840` | **Bare file** | **The file no app owns — SPEC §6.7, decided 2026-09-11.** A Peek topic is one. Registered on `nfb-demo-kinds` as `KIND_FILE`, `MessagesWrite`; `h` is SHOULD at ingest and MUST in SPEC. Granted to `estiva-peek` (estiva-id#66). Built by `buildBareFile` in `@estiva-app/protocol` 0.20.0; resolved without a manifest by `@estiva-app/interop` 0.19.0. **Its text is the `1851` `description` fold, seeded from `content`** (SPEC §6.10, 2026-10-14): anyone in its team saves it, the author included, with interop 0.55's `describe` action; each save names the one it follows, and two saves at once merge (SPEC §6.13, §13.3); a change whose `h` is not the file's team is ignored (§6.2) |

### Retired numbers

A retired number was allocated and is now refused by the Estiva relay and by
Estiva ID. **Never reallocate one** — an old client or a stray event would give
it two meanings.

| Kind | Name | Status |
| --- | --- | --- |
| `30841` | Component | Retired 2026-10-06. Allocated by NIP-FC, never published on production. Refused by the relay (buzz#26), granted to no app by Estiva ID, and no longer built by `@estiva-app/protocol` (0.27.0). Blocks carry ids (SPEC §13.3), so nothing needs it |

---

## 7. Choosing a new number

Provisional Estiva numbers are taken from ranges unused in the NIP index:
**`30820`–`30899`** for addressable objects and **`185x`** for regular ones.
`9101` is outside both — it was chosen to sit in the regular range while
clearing NIP-29's admin block. Skip the retired numbers in §6.

Before you take a number, read [ADDING-A-KIND.md](ADDING-A-KIND.md). Registering
the number is the easy part; three gates have to open, and each one refuses
silently.
