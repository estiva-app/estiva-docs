# A dynamic view is HTML that names widgets from the apps' listings and runs no script of its own; the app showing it draws the widgets, reads only queries a listing declares, and each app has its own Desk of views

- Date: 2026-12-15
- Status: Accepted
- Decided by: Miky, in a Claude session on 2026-12-15, on the brief "Views from app listings" ([briefs/views-from-app-listings.html](briefs/views-from-app-listings.html))
- Area: Links & widgets

## Who it affects

People increasingly ask an AI for a page made for them instead of using an app's
fixed screens: "my week in Ship, the way I want to see it", with a button that
moves an issue to Done. Katerina wants a morning view of new signals, her tasks
and what Miky built that needs her eye (meeting with Miky, 11 Dec 2026). With
this, a person or their AI makes such a view, pins it on an app's Desk and uses
it inside the app. An outside company gets views of its own data for free by
declaring its widgets, queries and actions in its listing. "View" is a working
name; the name is still to be chosen.

## Context

- SPEC §7.5: a widget "names a kind of thing to draw, never how to draw it",
  which is why the protocol refuses iframes. A closed floor (card, row, table,
  stat) is drawn by every app, and a listing may add widget names that fall
  back to the floor.
- Apps declare their actions in their listings, with inputs and an effect, and
  any app may run another app's declared action (SPEC §7.3,
  [an-app-makes-another-apps-file-in-place-from-its-declared-action](an-app-makes-another-apps-file-in-place-from-its-declared-action.md)).
  Apps also teach agents their skills there
  ([an-app-teaches-agents-its-skills-beside-its-actions](an-app-teaches-agents-its-skills-beside-its-actions.md)).
- A person's key stays on their device, and an app signs by its address
  ([a-persons-key-lives-only-on-their-devices-and-a-lost-key-is-replaced-not-restored](a-persons-key-lives-only-on-their-devices-and-a-lost-key-is-replaced-not-restored.md)).
  Code a person or their AI wrote has no address and no key.
- Buzz's plugins (`block/buzz-app`) take the other route: real code, unsandboxed
  inside one app, trusted by who signed it.

## Decision

- A view is **HTML and CSS plus widgets** named from the apps' listings. A
  person or their AI writes it. **Neither may add any script.** The app showing
  the view brings all the code that makes the widgets work.
- **Reads are queries a listing declares.** An app declares the queries others
  may run over its files, each with its parameters and a known cost, beside its
  actions. A view picks from them and may narrow and arrange the results, but it
  never sends a free-form query.
- **Reads use the viewer's access,** never the maker's. A shared view shows each
  person their own data.
- **Writes are declared actions,** run as the person who pressed the button the
  app drew: Undo after a write, confirmation before a delete.
- **A view draws in the app's own page.** The app rebuilds it from an HTML and
  CSS allowlist (SPEC §13.5), not in a sandboxed frame. CSS that could imitate
  the app or reach outside it is refused.
- **Every app has its own Desk with its own views.** Ship's Desk pins Ship's
  views, Peek's pins Peek's. A view is a file, private until shared.

## Rejected alternatives

- **Scripts in a sandboxed frame calling the app through a bridge** (the MCP
  Apps shape). Every write would need a permission screen, a view's code could
  send what it reads anywhere it is allowed to talk to, and every view would
  load its own copy of the widgets.
- **Views as app plugins** (Buzz's way). A plugin runs with the app's full
  power and works in one app only. On a protocol whose point is that apps share
  data and actions, a view belongs to the protocol.
- **A view as a small app of its own** (its own listing and grant). A person
  would need a steward before their own view works. This stays the path for a
  view a whole team adopts.
- **Snapshots only, refreshed by asking the AI again.** Stale, and they cannot
  act.
- **Any filter on any field.** It needs a query language every app agrees on
  forever, and a view could ask for reads too slow for a workspace Miky's size.
  Nothing would say what a view costs to load.
- **Only the lists an app already shows.** Views would be reskins of the
  existing screens.
- **One set of pins shown in every app.** Miky chose a Desk per app.

## Consequences

- Listings gain declared queries beside actions, and the widget vocabulary grows
  from a floor every app implements. What it covers decides what views can do: a
  board or a calendar is added by an app's listing, never by a view.
- No silent write is possible: every write starts with a person's click on
  something the app drew.
- Anything beyond the vocabulary is an app, not a view.
- A view that mixes several apps' data is pinned in each app that should show
  it.
- Still open: the element names, the queries Ship and Peek declare first, and
  the name.
