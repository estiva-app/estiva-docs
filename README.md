# Estiva Suite — shared documentation

The cross-repo documentation for the Estiva Suite: what the protocol is, how to
run the whole thing on one machine, and how it is deployed.

**This repo holds only what is true across repos.** Anything that goes stale
when one repo's code changes belongs in that repo. The test:

> If I change code in repo X, does this document become wrong?
> Yes → it lives in X. No → it lives here.

That rule is why `estiva-id/docs/ARCHITECTURE.md` is *not* copied here, only
linked. A second copy of a design drifts from the first, and the drift is
invisible until someone builds against the wrong one.

---

## What the suite is

**Buzz is the neutral protocol layer. Estiva is a vendor suite on top of it.**
The apps interoperate through published Nostr events and NIP-89 manifests,
exactly as a third party's app would — there is no shared database and no
private channel between them.

They do share libraries for *speaking* the protocol — event construction,
NIP-98 auth, the relay clients. Since SHA-3 that is one published package,
**`@estiva-app/protocol`**, rather than three hand-written copies: a second
hand-written copy of an event-id hash is not duplication, it is a divergence the
relay notices and we do not, and two of the three copies had already drifted.
What they never share is **interpretation**: how an app folds events into current
state is where apps are supposed to differ, and the package deliberately contains
none of it. See [ROADMAP.md](ROADMAP.md) and [SPEC.md §10](protocol/SPEC.md) —
which argued the opposite until SHA-3 amended it, and the amendment says why.

| Repo | What it is | Language |
| --- | --- | --- |
| **buzz** | The relay. Forked from [block/buzz](https://github.com/block/buzz). Storage, access control, the HTTP bridge, the kind allowlist | Rust |
| **estiva-id** | Identity: passkeys, key custody, remote signing, the profile publisher, admission | Node + Hono + Postgres |
| **peek** | Team communication — DMs, Topics, Huddles, Screener, Desk | React + Vite, no backend |
| **ship** | A minimal issue tracker — projects, issues, comments | React + Vite, no backend |

Peek and Ship are the proof: two apps, built separately, sharing no application
code and no database, working on the same objects in the same Folder.

## Naming, and where things live

Three naming schemes are in circulation. **This is the canon**, and the scripts
in this repo depend on it:

| Called | GitHub | Local path |
| --- | --- | --- |
| Buzz | `estiva-app/buzz` | `~/buzz` |
| Estiva ID | `estiva-app/estiva-id` | `~/estiva-id` |
| Estiva Peek | `estiva-app/peek` | `~/peek-app` |
| Estiva Ship | `estiva-app/ship` | `~/estiva-ship` |
| *(these docs)* | `estiva-app/estiva-docs` | `~/estiva-docs` |
| Foundation packages | `estiva-app/estiva-foundation` | `~/estiva-foundation` |
| Estiva UI | `estiva-app/estiva-ui` | `~/estiva-ui` |
| The agent | `estiva-app/estiva-agent` | `~/estiva-agent` |

All of them are siblings. Cross-repo links in this repo are written relative to
that layout (`../peek-app/...`), never as absolute paths.

---

## Start here

| If you want to… | Read |
| --- | --- |
| **Get the whole suite running on your machine** | [local-dev/RUNNING.md](local-dev/RUNNING.md) |
| **Build an app that works with Estiva** | [protocol/SPEC.md](protocol/SPEC.md) |
| Look up an event kind | [protocol/KINDS.md](protocol/KINDS.md) |
| Add a *new* kind to the ecosystem | [protocol/ADDING-A-KIND.md](protocol/ADDING-A-KIND.md) |
| Understand *why* the protocol is shaped this way | [protocol/RATIONALE.md](protocol/RATIONALE.md) |
| See what became of RFC 0.2 | [protocol/RFC-0.2-RECONCILIATION.md](protocol/RFC-0.2-RECONCILIATION.md) |
| Deploy, or debug production | [operations/PRODUCTION.md](operations/PRODUCTION.md) |
| Know which docs in each repo are worth reading | [repos/](repos/) |
| Publish or operate the docs site | [deploy/README.md](deploy/README.md) |
| Write a Ship project or issue | [process/PROJECT.md](process/PROJECT.md), [process/ISSUE.md](process/ISSUE.md) |

## The docs site

Part of this repo is published to **https://docs.estiva.app**, behind a shared
password while the protocol settles. Live since 2026-08-19; ask Jan for the
credentials.

Pushing to `main` redeploys it within about two minutes — CI builds an image and
a systemd timer on the box pulls it. Nothing connects inward to the server.

**Publication is opt-in.** `site/nav.mjs` lists what goes out; anything not
listed stays in the repo, and `operations/` is not even copied into the image.
The build fails if a published page links to an unpublished one, because that is
the only way the split can go wrong quietly.

```bash
npm install && npm run serve      # preview at localhost:5195
DOCS_PASSWORD=x npm run serve     # preview with the gate on
```

Before publishing anything new, ask the question the split was made against:
**would this still be fine to serve on the day the password comes off?**

## For Claude

Each repo's `CLAUDE.md` covers that repo. This one covers the seams between
them. If you are working in one repo and need to know how another behaves, read
the page here rather than reading the other repo's source — the pages here state
what is *guaranteed* across the boundary, which is a much smaller surface than
what the other repo happens to do today.

**Three things that have repeatedly cost hours, all the same shape:** a
component reported success while the state it should have produced was never
written. Before calling anything done, go and look at the state — the relay's
stored event, the Postgres row, `origin/main` — not at the tool that reported
success. See [operations/SILENT-FAILURES.md](operations/SILENT-FAILURES.md).

## License

- All text (the specification, design guidelines, decisions, process and every other page): [CC BY 4.0](https://github.com/estiva-app/estiva-docs/blob/main/LICENSE), © 2026 Estiva.
- Code, scripts and code samples in the text: [Apache-2.0](https://github.com/estiva-app/estiva-docs/blob/main/LICENSE-CODE).
