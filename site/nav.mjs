/**
 * Which documents the site publishes, and how they are grouped in the sidebar.
 *
 * **Publication is opt-in, and that is the whole point of this file.** A doc
 * added to the repo is NOT published until it is listed here. The alternative —
 * publishing everything except a denylist — puts one forgotten entry between an
 * internal runbook and the public internet. The site is public (since
 * 2026-12-16), so every listed page is served to anyone.
 *
 * The test for adding something: **is this fine for anyone on the internet to
 * read?** If the answer needs a caveat, leave it out.
 *
 * Deliberately absent, and not to be added without a decision:
 *
 *   operations/PRODUCTION.md      the box's address, its SSH accounts, deploy
 *                                 commands, JWT lifetimes, the offboarding
 *                                 levers. None of this belongs on a public host
 *   operations/SILENT-FAILURES.md internal debugging lore naming container
 *                                 names and paths on the box
 *   operations/READ-STATE.md      what shipped, what to watch, and the way back;
 *                                 names a devtools diagnostic
 *
 * Both stay in the repo, which is where the people who need them already are.
 */

export const SITE = {
  title: 'Estiva',
  tagline: 'Nostr for Business',
  /** Shown on every page while the site is gated. Set to null once it is public. */
  banner: null,
}

export const NAV = [
  {
    section: 'Introduction',
    items: [
      { file: 'README.md', slug: 'index', title: 'Overview' },
    ],
  },
  {
    section: 'Build an app',
    items: [
      { file: 'guide/QUICKSTART.md', slug: 'quickstart', title: 'Quickstart' },
      { file: 'guide/MANIFEST.md', slug: 'manifest', title: 'Manifest' },
    ],
  },
  {
    section: 'Protocol',
    items: [
      { file: 'protocol/SPEC.md', slug: 'spec', title: 'Specification' },
      { file: 'protocol/KINDS.md', slug: 'kinds', title: 'Event kinds' },
      { file: 'protocol/TYPES.md', slug: 'types', title: 'File types' },
      { file: 'protocol/ADDING-A-KIND.md', slug: 'adding-a-kind', title: 'Adding a kind' },
      { file: 'protocol/CHANGING-AN-APPS-DATA.md', slug: 'changing-an-apps-data', title: 'Changing an app’s data (proposal)' },
      { file: 'protocol/RATIONALE.md', slug: 'rationale', title: 'Rationale' },
      { file: 'protocol/RFC-0.2-RECONCILIATION.md', slug: 'rfc-0-2', title: 'RFC 0.2 reconciliation' },
    ],
  },
  {
    section: 'Design',
    items: [
      { file: 'design/DESIGNING-ACROSS-APPS.md', slug: 'designing-across-apps', title: 'Designing across apps' },
    ],
  },
  {
    section: 'Building on it',
    items: [
      { file: 'local-dev/RUNNING.md', slug: 'running', title: 'Running locally' },
      { file: 'repos/README.md', slug: 'repos', title: 'The repositories' },
    ],
  },
]

/** Flat list, in sidebar order — drives prev/next and the search index. */
export const PAGES = NAV.flatMap((s) => s.items.map((i) => ({ ...i, section: s.section })))

/**
 * Documents that exist in the repo and are deliberately NOT published.
 *
 * A link to one of these is rendered as plain text marked "internal" rather
 * than as a dead link — the reader is told the document exists and that they
 * need the repo, instead of clicking into a 404.
 *
 * Listing them here is also what makes the build's check meaningful: a link to
 * anything in neither this list nor NAV is a mistake (a typo, or a new doc
 * nobody decided about) and fails the build.
 */
export const INTERNAL = new Set([
  'operations/PRODUCTION.md',
  'operations/SILENT-FAILURES.md',
  // A cutover runbook: what people are told and the day-one checks. Names a
  // devtools diagnostic, and is only meaningful for the weeks around the change.
  'operations/READ-STATE.md',
  // The site's own runbook — it names the box, its SSH account and the pull
  // token. Publishing the instructions for the gate alongside the gate would
  // be its own kind of funny.
  'deploy/README.md',
  // A living plan: ticket refs, gate ordering, and the psql that verifies a
  // re-seed. It changes weekly and would be stale on a public host within days.
  'ROADMAP.md',
  // Design debate rather than specification — written as a response to a
  // proposal that is not restated, in the first person. The conclusion it
  // reaches (documents use relay git) belongs in the spec if it is ever wanted
  // publicly; this is the working out.
  'protocol/FILES_ARCHITECTURE.md',
  'protocol/nips/NIP-FC.md',
  // 0.4 was accepted 2026-08-28, so the first of the two reasons these were
  // held back is gone. The second stands: it cites ticket ids throughout and
  // names production measurements by ticket, so publishing it would leak a
  // trail of references nobody outside can follow. Publish once those are gone.
  // 0.3 is a pointer stub and follows whatever 0.4 does.
  'protocol/RFC-0.3-FOLDERS.md',
  'protocol/RFC-0.4-WORKSPACE.md',
  // 0.5 is a draft and cites ticket ids and production measurements, same as 0.4.
  'protocol/RFC-0.5-ASSOCIATION.md',
  // 0.6 likewise: a draft, and it cites production measurements by date.
  'protocol/RFC-0.6-COMPOSITION.md',
  // How we write Ship projects and issues. Internal working practice that names
  // the people usage scenarios are anchored to, not documentation of the suite.
  'process/PROJECT.md',
  'process/ISSUE.md',
  'process/ARCHITECTURE.md',
])

/**
 * Folders whose every document is INTERNAL. decisions/ is read in the repo,
 * never on the site (Miky, 2026-10-15), and a new record must not need a line
 * here before a published page may mention it. The Dockerfile does not copy it
 * either.
 */
export const INTERNAL_DIRS = ['decisions/']

export const isInternal = (file) => INTERNAL.has(file) || INTERNAL_DIRS.some((dir) => file.startsWith(dir))

/**
 * Self-contained HTML pages published as they are, at the same path — a
 * project's architecture page (process/ARCHITECTURE.md) is drawings, not
 * markdown. Opt-in like NAV, and the same test applies: each page is listed
 * by name, and only if it is fine for anyone on the internet to read.
 * Not in the sidebar or search; the project's description links it (the base
 * page, from architecture/README.md).
 */
export const DRAWINGS = [
  // The Manifest page's screenshots: the real apps, with made-up content and no real team's name.
  'guide/images/manifest-card-in-chat.png',
  'guide/images/manifest-status-menu-in-document.png',
  'guide/images/manifest-issue-in-ship.png',
  'guide/images/manifest-add-issue-form.png',
  // Not a drawing: estiva-html-1's machine-readable allowlist (SPEC §13.7), published as the file it is.
  'protocol/estiva-html-1.json',
  'architecture/claude-s-pages-live-in-leaf-as-artifacts.html',
  'architecture/our-relay-stays-close-to-upstream-buzz.html',
  'architecture/no-agent-is-listed-in-a-team.html',
  'architecture/what-your-claude-did-shows-your-face.html',
  'architecture/every-open-says-where-its-time-went.html',
  'architecture/highlights-marked-in-a-leaf-document.html',
  'architecture/leaf-opens-instantly.html',
  'architecture/each-sweep-catches-what-got-slow-and-why.html',
  'architecture/claude-changes-a-team-wherever-you-may.html',
  'architecture/ship-peek-and-leaf-wait-round-2.html',
  'architecture/private-teams.html',
  'architecture/issues-grouped-by-milestone-in-ship.html',
  'architecture/ship-opens-instantly.html',
  'architecture/scope-to-decide-in-ship.html',
  'architecture/a-to-do-becomes-an-issue.html',
  'architecture/the-journal-in-ship-with-claude-recording-into-it.html',
  'architecture/links.html',
  'architecture/the-relay-says-what-a-copy-is-missing.html',
  'architecture/move-ship-onto-the-shared-read.html',
  'architecture/k-in-every-app.html',
  'architecture/tests-that-try-thousands-of-inputs.html',
  'architecture/documents-and-topics-stop-downloading-every-edit.html',
  'architecture/real-page-open-timings.html',
  'architecture/smoke-test-after-every-deploy.html',
  'architecture/production-errors-reach-us-sentry.html',
  'architecture/issues-stop-downloading-every-edit.html',
  'architecture/insights-journal-and-risks.html',
  'architecture/activity-indicator-on-each-topic-and-team.html',
  'architecture/topics-level-up-the-topic-experience.html',
  'architecture/topics-main-and-all.html',
  'architecture/leaf-topics-navigation.html',
  'architecture/ship-topics-navigation.html',
  'architecture/teams-and-following.html',
  'architecture/each-company-sets-its-own-statuses.html',
  'architecture/topics-group-files.html',
  'architecture/one-conversation-in-every-app.html',
  'architecture/leaf-works-for-everyday-documents.html',
  'architecture/estiva.html',
  'architecture/template.html',
]

/**
 * Maps a repo-relative markdown path to its published slug, so cross-document
 * links keep working on the site.
 *
 * A link to a file that is NOT published must not silently 404, and `build.mjs`
 * enforces that in the render pass — there is no separate checker, and a
 * `check.mjs` naming this rule has never existed. A link to something in
 * INTERNAL becomes plain text with a marker; a link to something in neither
 * list fails the build. Otherwise the split above leaks as a trail of dead
 * links pointing at documents nobody outside can read.
 */
export const BY_FILE = new Map(PAGES.map((p) => [p.file, p]))
