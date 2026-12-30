# Production

Everything runs on **one Hetzner box**, `167.233.252.136`, under `/opt/<service>`,
behind the `estiva-prod` Cloudflare Tunnel.

| Service | Public URL | Local port | Auto-updates? |
| --- | --- | --- | --- |
| Buzz relay | `https://estiva.estiva.app` | 3000 | Yes, `estiva-buzz-update.timer` (since 2026-09-29, buzz#21) |
| Estiva ID | `https://id.estiva.app` | 8787 | Yes, `estiva-id-update.timer` |
| Estiva Peek | `https://peek.estiva.app` | 8082 | Yes, `estiva-peek-update.timer` |
| Estiva Ship | `https://ship.estiva.app` | 8081 | Yes, `estiva-ship-update.timer` |
| Docs | `https://docs.estiva.app` | 8083 | Yes, `estiva-docs-update.timer` |
| Leaf | `https://leaf.estiva.app` | 8084 | Yes, `estiva-leaf-update.timer` (since 2026-09-30, leaf#7) |

One path of the relay's address goes to Estiva ID instead (since 2026-12-30):
`https://estiva.estiva.app/.well-known/nostr.json`, which answers whose handle
is whose, goes to port 8787. The tunnel's routes live only in Cloudflare's
dashboard (Networking, Tunnels, `estiva-prod`, Routes) and the first match wins,
so the route with the path `^/\.well-known/nostr\.json$` must stay above the
plain `estiva.estiva.app` one. Estiva ID's answer carries `cache-control:
no-store`; the relay's does not, which tells them apart.

CI cannot SSH to the box — the firewall allows TCP 22 from one address — so
deployment is pull-based: CI builds an image to `ghcr.io/estiva-app/<svc>`, a
systemd timer on the box polls every 2 minutes and runs `update.sh`.

**Every unit is prefixed `estiva-`**, including Peek's and Ship's, and this
table said otherwise until 2026-09-08. It is worth more than a typo: a
`systemctl is-active ship-update.timer` returns `inactive` for a unit that does
not exist, and `systemctl list-unit-files "ship-update*"` says *"0 unit files
listed"* — which reads as **"auto-deploy is broken"** rather than *"you asked
about the wrong name"*. That cost a wrong conclusion, reported out loud, during
PER-3's deploy. `systemctl list-timers --all | grep estiva` is the check that
cannot be fooled this way, because it lists what exists rather than answering
about what you named.

Note also that the image repository is `ghcr.io/estiva-app/ship`, not
`estiva-app/estiva-ship` — the same trap one layer down. `docker manifest
inspect` on the wrong name returns nothing, and piping nothing to `sha256sum`
yields `e3b0c442…`, the hash of the empty string, which looks like a digest.

**Peek has no backend.** The final snapshot of the Convex deployment it used to
have (deleted in REM-8, 2026-09-25) is kept outside the repo at
`~/estiva-backups/rem8-20260925/honorable-guineapig-592-final-20260925.zip`,
sha256 `338f9a39530234dfaacbbee59b22b8ea6b0835ebb45fd09b980f11cb12088829`. It
holds what was dropped rather than migrated: `users.role`, `users.isExternal`,
`topicRenames`, the one huddle and DM highlights.

---

## The relay deploys differently

**Buzz deploys itself, but only the relay.** Since 2026-09-29 (buzz#21),
`estiva-buzz-update.timer` runs `/opt/buzz/update.sh` every two minutes like the
others. It pulls `BUZZ_IMAGE` from `/opt/buzz/.env` (`ghcr.io/estiva-app/buzz:nfb`)
and, when the image changed, recreates only the `relay` service and checks that
it is healthy on the image it just pulled. It refuses to run unless
`BUZZ_AUTO_MIGRATE=true`, because the relay migrates itself on start. Its
sources are `deploy/estiva/` on `nfb-demo-kinds`.

```bash
systemctl start estiva-buzz-update                       # deploy now
journalctl -u estiva-buzz-update --output=cat | grep -E "new image|healthy on|FAILED"
```

By hand, when the timer is stopped:

```bash
cd /opt/buzz && docker compose pull relay && ./run.sh restart
```

Pull `relay` only. `run.sh pull` also pulls postgres, redis and minio.

**After a pull by hand, verify by comparing the running image id to `:nfb`.**
Health alone tells you nothing: a healthy relay can be serving a stale image.

Relay images are built from the **`nfb-demo-kinds`** branch by `relay-image.yml`,
not from `main`. Only that one workflow is enabled in `estiva-app/buzz`; the
other 12 upstream workflows are `DISABLED_MANUALLY` to save minutes. That is a
repo setting, so it survives upstream merges. Re-enable with
`gh workflow enable <file>`.

---

## Opening the back-dating window

Publishing history with its real date needs **two** env vars in
`/opt/buzz/.env`, because two
gates refuse a back-dated event in sequence:

| gate | var | default | how it refuses |
|---|---|---|---|
| ingest drift | `BUZZ_MAX_TIMESTAMP_DRIFT_SECS` | 900 | `400`, with a reason in the body |
| commit-time floor | `BUZZ_CREATED_AT_FLOOR_SECS` | 960 | **bare `500`**, no reason — it aborts inside the transaction |

Only events carrying an `h` (`channel_id IS NOT NULL`) hit the floor; global
kinds are migration 0021's one structural exemption.

**Widening only the drift var relocates the failure** from the legible 400 to
the opaque 500. Both must cover the oldest event you intend to publish.

```bash
# open — values are an example; the floor must exceed the oldest created_at
printf '\nBUZZ_MAX_TIMESTAMP_DRIFT_SECS=63072000\nBUZZ_CREATED_AT_FLOOR_SECS=7200\n' >> /opt/buzz/.env
cd /opt/buzz && ./run.sh restart
```

`compose.yml` gives the relay `env_file: .env` and names neither var in its
`environment:` block, so a new key does reach the container. No image build is
involved — this is config plus a restart.

Confirm from the relay's own log, not the exit code:

```bash
docker logs --since 2m buzz-prod-relay-1 2>&1 | grep CREATED_AT_FLOOR_SECS
# WARN … overrides the commit-time created_at floor … commit_floor_secs=7200 default_secs=960
```

**Close it by deleting both lines and restarting again.** The warning above is
the only thing that says the window is open; nothing expires it.

Widening the floor is sound for the replica-read proof — `fence_wall` and the
proof's bucket (c) carry the same term, so a larger floor only makes the wall
earlier. *Narrowing* it would not be. It is also currently moot: production
runs no read replica (the relay logs `Postgres connected`, not
`(writer + read replica)`), so the proof guards nothing in use.

Verify with `peek/scripts/probe-con13-floor-knob.ts`, which publishes into a
throwaway channel it hides afterwards and checks the **status code** per leg —
a run where the 400 came first proves nothing about the floor:

```bash
set -a; . ~/.estiva-agent.env; set +a
npx tsx --tsconfig tsconfig.app.json scripts/probe-con13-floor-knob.ts --floor 7200
```

---

## Deploy order, when a change spans services

```
merge → wait for the image pull → re-seed if needed → verify the state
```

The verify step is not optional. A production re-seed that ran **before** the
new image had been pulled wrote the old values back and exited 0.

`update.sh` runs `migrate`. It does **not** run `seed`. A seed-only change
deploys into the image and then does nothing. Re-seed by hand and check the row:

```bash
docker compose exec -T postgres psql -U estiva_id -d estiva_id -tAc "select client_id, allowed_kinds from app_credentials"
```

### Adding a kind to a ceiling is a seed change for two rows and a psql change for three

This used to say adding a kind to an app's ceiling *is* the seed-only case. It
is, for `estiva-peek`, `estiva-ship` and `estiva-leaf` — and **those are the
only three rows `SEED_APPS` holds**. Production has six:

```
claude-agent    the CLI, the Desktop extension and the Claude Code plugin
estiva-leaf     seeded (estiva-id#74)
estiva-peek     seeded
estiva-ship     seeded
pc-0a4935       a self-service credential
vscode-604525   a self-service credential
```

The other three were created outside the seed, so **no seed change and no
re-seed will ever touch them**, and a green `seed.test.ts` says nothing about
what they hold — its `claude-agent` assertions are guarded with `if (agent)` and
are no-ops. Granting one of those a kind is a `psql` update, written so a re-run
is a no-op:

```bash
docker compose exec -T postgres psql -U estiva_id -d estiva_id <<'SQL'
update app_credentials set allowed_kinds = allowed_kinds || 40003, updated_at = now()
 where client_id = 'claude-agent' and not (40003 = any(allowed_kinds))
returning client_id, allowed_kinds;
SQL
```

Read **every** row before and after and compare the two, not just the one being
changed — the point of the check is the rows you did not mean to touch.

Two things that follow, both easy to miss:

- **The three unseeded rows drift apart silently**, and nothing reconciles
  them. AGE-3's first grant went to `claude-agent` alone, which would have left
  the same feature working in one surface of the agent and refused in the
  others until somebody hit it. Decide for all three in the same change, or
  write down why one is being left out.
- **The new ceiling reaches a client on its next `/token`**, not on a restart.
  It is read from the token response, so nothing needs redeploying — but a
  process holding an hour-long token keeps the old one until it renews.

---

## Logs

**Estiva ID's application logs are not in the journal.** They are held by
Docker's json-file driver:

```bash
docker logs --since 6h estiva-id-estiva-id-1
```

Filter `"path":"/(healthz|readyz)"` noise. The journal *does* hold
`estiva-id-update` (the deploy timer), which is what makes the mistake easy —
`journalctl -u estiva-id-update` works fine, so the journal looks like the right
place for everything. A `journalctl | grep -c` returning 0 proves nothing.

Two further limits:

- `docker logs` reaches back only to container start. Check
  `docker inspect -f '{{.State.StartedAt}}'` before concluding how long a bug
  has existed.
- Nothing ships these logs off the box. For anything older than the current
  container, `audit_events` in Postgres is the only durable record — and it
  holds only what the code deliberately audited.

---

## CORS

Ship, Peek and Leaf's browser code talks to the relay directly, so the relay
must name every origin. As of 2026-09-30:

```
BUZZ_CORS_ORIGINS=https://estiva.estiva.app,https://leaf.estiva.app,https://peek.estiva.app,https://ship.estiva.app,http://localhost:5173,http://localhost:5191
```

in `/opt/buzz/.env`, followed by a relay restart. **Omit an origin and that app
loads fine and then fails every request** — a slow thing to diagnose.

---

## Session and offboarding timing

**Offboarding reaches Peek at its next signature.** Peek has no backend that
validates tokens. Every relay request it makes carries a NIP-98 event signed
through Estiva ID's `/sign`, which refuses a user who is not `active`. So a
leaver's next read or write fails. Two things outlast the offboarding: what the
tab already holds, and a relay socket that is already authenticated, which
needs `/sign` again only when it reconnects.

`JWT_TTL_SECONDS` is 600 (set 2026-10-19), the code's default. It was 3600
while Ship and Leaf could not renew a token in place; since all three apps
renew with the refresh grant before a token expires, a shorter token costs
nobody a sign-in. It also bounds how long a held token stays useful after its
sign-in ends: `/sign` checks the person's status, not the session, so a
signed-out tab keeps signing for at most this long (an offboarded person is
refused at once). It does not bound what the tab has already read.

Offboarding the relay operator is refused outright — it would revoke its own
admission and disable the capability for the whole workspace. See
`estiva-id/docs/OFFBOARDING.md` for the runbook and the incident behind that
rule.

---

## Git access from the dev box

Two GitHub accounts are in play and **the transport decides which one gets the
commit**: the SSH key authenticates as `miky-btc`, `gh` is authenticated over
HTTPS as `HonzaMikula`.

`peek` and `ship` have SSH origins; `estiva-id` and `buzz` are HTTPS.

`SSH_AUTH_SOCK` goes stale when the agent restarts, and the failure is quiet —
a failed fetch leaves `origin/main` where it was, so a new branch is silently
cut from a stale commit. `ssh-add -l` distinguishes the two cases:

| Exit | Meaning | Fix |
| --- | --- | --- |
| 2 | Agent unreachable — stale `SSH_AUTH_SOCK` | Auto-repaired by the block at the top of `~/.bashrc` |
| 1 | Agent alive, no identities — after a reboot | `ssh-add ~/.ssh/id_ed25519`, once per boot. Not automatable, the key has a passphrase |

Check `ssh-add -l` succeeds before trusting any remote-tracking ref.
