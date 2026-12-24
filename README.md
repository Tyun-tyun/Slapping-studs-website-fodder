# The Slapping Studs — website foundation

The bones only: identity, colour, type, layout, and the page list.
Everything visual is up for redesign; this is the part that should
survive one.

## The club

SIJHV **The Slapping Studs** — student ice hockey association at the
University of Twente, in Enschede. Founded **1982**; one of the oldest student
ice hockey clubs in the Netherlands. Roughly 50–60 members across four
squads — **Studs 1, Studs 2, Striking Stallions, Cadets** — and one
coach. English is the working language.

- **Home ice:** IJsbaan Twente, Colosseum 90, 7521 PT Enschede
- **Board:** bestuur@slappingstuds.nl · Postbus 217, 7500 AE Enschede
- **2026:** the Striking Stallions won the 5th Division North — the club's first divisional title.

## Build

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies. Each page is its own `.html` file; open `index.html`directly or serve the folder. The only external request is Google Fonts.

## Colour

Dark by default, with a light "paper" tone for reading sections.
**Gold is the only warm colour and belongs to the club. Cyan belongs to the editing layer and appears nowhere else.**

| Token | Value | Role |
|---|---|---|
| `--ink` | `#0C0D0E` | page background |
| `--ink2` | `#131518` | raised panel |
| `--ink3` | `#1B1E22` | hover / menu surface |
| `--bone` | `#EDEAE1` | text on dark; background of paper sections |
| `--bone2` | `#DFDBCF` | second paper tone |
| `--gold` | `#F7C325` | club accent (jersey gold) — the only warm colour |
| `--ice` | `#93A9B8` | labels, meta, data text |
| `--edit` | `#62C9DE` | admin / CMS layer only |
| `--danger` | `#E06B5A` | destructive actions |
| `--ok` | `#8FD1B0` | success / coach role |
| `--line-d` | `rgba(237,234,225,.13)` | hairline on dark |
| `--line-l` | `rgba(12,13,14,.16)` | hairline on paper |

## Type

Two families, strict jobs.

- **Archivo** sets everything. Display: condensed (~66% width axis),
  weight 800, uppercase. Text: normal width, 17px / 1.6.
  Labels, dates, scores and meta: Archivo, sentence case, 14–15px.
- **NY Rangers** (`/fonts`) is the club's own face: the home hero
  wordmark and jersey numbers only.
- Never: monospace, tiny uppercase letter-spaced labels, eyebrow
  labels above headings, 01/02/03 numbering, hairline rules or 1px
  outlined boxes (separate with space or a tone step), gradients
  (except a scrim over a photo), shadows on things at rest.
  `--mono`, `--hdr-disp` and `--hdr-ui` remain as token names and
  all resolve to Archivo.

Headline scale: `d1` clamp(52–158px) · `d2` clamp(38–90px) ·
`d3` clamp(26–50px) · `d4` clamp(19–28px).

## Layout

- Content max width `--maxw` = **1340px**, centred.
- Page gutter `--pad` = **clamp(18px, 4vw, 56px)**.
- A fixed header and a shared footer on every page.
- **Photos are never faked.** An image slot with no file shows a
  hatched placeholder captioned with what belongs there.

All of the above lives in `css/tokens.css` — change it there and it
changes everywhere. Start there.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Home — hero, latest news, upcoming events |
| `about.html` | About the association |
| `history.html` | Club history, 1982 → today |
| `players.html` | Rosters and coaching staff |
| `training.html` | Training times and how a practice works |
| `games.html` | This season's fixtures and competitions |
| `past-games.html` | Results archive by season |
| `news.html` | Latest posts |
| `archive.html` | Season archive: games played and results, counted from the real results |
| `hockey.html` | The game explained — rules, gear |
| `pictures.html` | Photo albums (members) |
| `contact.html` | Board, e-mail address, how to find the rink |
| `sign-in.html` | Accounts and the permission model |
| `admin.html` | Content admin console (gated) |
| `account.html` | Member area, one view per `?v=`: overview, training, games & lifts (names, club van, travel signup), one game per `?v=game&id=`, profile (signed in only; `js/account.js`, `css/account.css`) |
| `404.html` | Not found |

## Data

Fixtures, past results, game sheets and stats are real: they are copied
from the club's public pages by two Node scripts (Node 18+, no
dependencies) and refreshed by running them again.

```
node tools/sync-stats.js [--current]   # js/live-stats.js, data/live-stats.json, data/skaters-*.csv
node tools/sync-games.js [--current]   # js/live-games.js, js/sheets/<game>.js, data/live-games.json, data/games-*.csv
```

`--current` refreshes only the running season and keeps the archive from
the last full run. The club publishes no league tables, referees or
season records, so those stay empty rather than invented.

Still hand-written in `js/data.js`: news, events, the board (checked
against slappingstuds.nl/contact), competitions text, history chapters
and timeline. Parts of the history are marked PARTLY PLACEHOLDER there
and need checking against the club archive. The member area runs on
sample accounts and a fixed demo date (`js/account.js`).

### Training times (Google Sheet)

The weekly ice times on `training.html` are not in `js/data.js` any more:
the club admin edits a Google Sheet ("Slapping Studs – Training times") and
`js/live-training.js` reads it when the page loads. No deploy needed.

- Columns: Day, Start, End, Group, Weeks, Note. Length and the
  "1st, 3rd & 5th Friday" line are worked out by the script.
- `sessions` in `js/data.js` stays as the fallback (sheet unreachable or
  no valid rows). The last good copy is kept in the browser.
- `SHEET_URL` at the top of `js/live-training.js` holds the sheet's
  published-CSV link; empty means "use data.js".
- The admin console no longer edits `sessions`; the same data feeds the
  member calendar (`js/account.js`) and the line on the training page.
- Instructions for the admin: `docs/training-sheet-howto.md`; starting
  rows: `docs/training-sheet-template.csv`; check: `node tools/test-live-training.js`.
- Design: `docs/superpowers/specs/2026-12-20-training-sheet-design.md`.

## Caching

Every page links its CSS and JS with `?v=<hash>`, so the host may keep
those files for a year (`_headers`, read by Netlify and Cloudflare Pages)
and a changed file still reaches everyone at once. After editing anything
in `js/` or `css/`, and before publishing, run

```
node tools/stamp.js
```

The sync scripts run it themselves. Pages are re-checked on every visit;
`assets/` is kept for a week, since a photo can be replaced under the same
name.

## Layout of the repo

```
*.html      one file per page (see the table above)
css/        tokens, base, layout, components, paper, account, admin and a few page-specific files
js/         data.js (hand-written content), live-*.js and sheets/<game>.js (generated; live-training.js reads the Google Sheet), core, views, app, account, admin, auth, routes, stats and page effects
tools/      sync-stats.js, sync-games.js, stamp.js (versions on CSS/JS links), test-live-training.js
data/       generated JSON and CSV from the sync
assets/ fonts/   pictures and the club typeface
```

`js/data.js` holds the content; `js/core.js`, `js/views.js` and `js/app.js` are the engine.
