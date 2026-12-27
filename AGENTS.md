# Agent and code guidelines

A static site (no build step, no package manager): `index.html`, `style.css`, plain browser JS (`app.js`, `map.js`, `store.js`, `photos.js`, `highlights.js`), data in `cities.json`, tooling in `tools/` (Python 3).

## Workflow

- `main` is the source of truth. Keep changes small and focused; do not touch unrelated files.
- Before finishing, run `python3 tools/check_assets.py` (fast) and `python3 tools/check.py .` (data checks + browser smoke test). Both must pass. The smoke test requires the Python Playwright package and a Playwright Chromium browser or Google Chrome.
- Serve locally with `python3 -m http.server 8000`.
- Update `README.md` when behavior, tooling or data flow changes.
- Never commit `travel-backup*.json` (may contain private trip costs), secrets, or personal data.

## Structure

- `index.html` holds structure only. No inline `<style>` or inline application scripts; styles go in `style.css`, logic in the `.js` files. `check_assets.py` enforces this.
- Every referenced asset must exist (images in `p/`, vendored libs in `vendor/`). Add a new third-party asset only with its licence and a Credits entry in `README.md`.
- Photos need author and licence recorded in `photos.js`.
- On the published site, user data (ticks, stars, places, trips) is persisted only via `store.js` (browser storage). Don't add servers or network calls for it. The draft Claude artifact uses its separate database adapter.

## Style (Google style guides)

Follow the Google JavaScript, HTML/CSS and Python style guides for **new and touched code**. Existing files are written in a very dense, minified-like style (one-letter names, many statements per line); do not reformat them wholesale, but do not extend that style.

JavaScript (Google JS Style Guide):
- Vanilla ES, no frameworks, no build tooling, no new dependencies unless asked (D3 is vendored).
- `const` by default, `let` when reassigned, never `var`. Single quotes, semicolons, 2-space indent, 80-column soft limit, one statement per line, braces on all blocks.
- `lowerCamelCase` for functions/variables, `UpperCamelCase` for classes/constructors, `CONSTANT_CASE` for true constants. Descriptive names; no new one-letter names outside tiny loops/callbacks.
- Prefer `===`, arrow functions for callbacks, and `for...of` over index loops. JSDoc (`@param`, `@return`) for non-obvious functions.
- Keep code scoped (existing files wrap in a block `{ ... }`); don't leak globals. Escape any user text before putting it in HTML (see `esc` in `app.js`).
- Comment only what needs clarification.

HTML/CSS (Google HTML/CSS Style Guide):
- Lowercase elements/attributes, double-quoted attribute values, semantic elements, `alt` text on images, no inline styles or handlers.
- CSS: one declaration per line, space after `:`, lowercase hex, kebab-case class names that describe purpose (not appearance), avoid `!important` (except the reduced-motion reset), avoid ID selectors for styling in new code.
- Use the `:root` variables (`--sea`, `--land`, `--ink`, `--been`, `--want`, ...) and `light-dark()` for theme colors; support light and dark themes.
- Respect `prefers-reduced-motion`; keep `:focus-visible` styles. Responsive via `clamp()`/flex.

## Architecture (Domain-Driven Design, applied lightly)

This is a small static app, so use DDD for language and boundaries, not ceremony (no layers of classes, no frameworks).

Ubiquitous language (use these terms in code, UI copy and docs; don't invent synonyms):
- **Place**: a city or site with country, coordinates and optional UNESCO flag. Has a status: *been* or *want*, and may be a *star* (top-10 rank).
- **Trip**: a plan for one or more places. Catalogue trips have duration, cost range (`lo`-`hi`) and best months, and are classified as *dream*, *break* or *day*. Saved trips have a lifecycle status: *idea*, *draft*, *planned*, *booked*, *done* or *dropped*.
- **Highlights** and **Photos**: descriptive content attached to a place (`highlights.js`, `photos.js`).
- **Backup**: exported/imported snapshot of the user's own data.

Bounded contexts and where they live (keep dependencies one-way; a context must not reach into another's internals):
- **Catalogue** (read-only reference data): `cities.json`, `CN`/`BEEN`/`TRIPS` seed data, `highlights.js`, `photos.js`.
- **Bucket list** (core domain: place status, stars, trips, planning rules such as the top-10 limit, kind/region classification): the pure logic in `app.js`.
- **Map view** (presentation of places): projection, zoom, pins and the place card are in `app.js`; `map.js` supplies static paths and country metadata.
- **Persistence**: on the published site, `store.js` is the only module that touches browser storage; it is the repository boundary. The draft uses a separate database adapter.

Rules:
- Domain rules (classification, limits, cost/date calculations) are pure functions of plain data: no DOM, D3, `fetch` or storage inside them. This makes them testable and reusable.
- The UI calls domain functions and persistence; domain and persistence never call into the UI.
- Entities have stable ids; refer to other entities by id, not by object reference, when saving. Seed place ids derive from the name slug and country code. User-added places use `own-` ids, and saved trips use their storage document ids; preserve those stored ids for backups and place references.
- Validate data at the boundary before it enters the domain. Currently `tools/check.py` checks seed data, while backup import checks basic structure and record ids; the `cities.json` loader does not validate row fields.
- When adding a feature, put new logic in the context that owns the concept; if `app.js` grows further, extract a context into its own file rather than adding to it. Add the script to `index.html` in dependency order and update both `expected_scripts` in `tools/check_assets.py` and `SCRIPTS` in `tools/test_checks.py`.
- Seed places use the pipe format `name|country code|lat,lon|u`; add country codes to `CN`. Search catalogue rows in `cities.json` are arrays of name, country code, latitude and longitude. Use `tools/promote.py` to merge draft ticks rather than hand-editing in bulk.

## Accessibility and UX

- Interactive controls must be real `button`/`input`/`select` elements, keyboard-operable, with visible focus and labels.
- Keep contrast acceptable in both themes.

## Python tooling (`tools/`)

- Standard library only, except that the `tools/check.py` browser smoke test requires Playwright and Chromium or Chrome as noted above. Argparse for CLI, `pathlib` for paths, exit non-zero on failure with clear error messages.
- Add or update `tools/test_checks.py` when changing check logic.
