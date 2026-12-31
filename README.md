# Travel bucket list

A travel bucket list on a zoomable world map. It is a static site with no build step.

**Live site:** [travel-bucket-list](https://nhoxxkienn.github.io/travel-bucket-list/)

The page structure is in `index.html` and presentation is in `style.css`. The application code is split into plain scripts in `js/` that `index.html` loads in this order. They share one script scope, so each file may use what the files before it define, and calls between files are resolved when the page runs.

| File | Contents |
| --- | --- |
| `js/data.js` | Visited places (`BEEN`), trips (`TRIPS`) and country names. |
| `js/reference.js` | Fixed lists: months, map views, Schengen goal routes, world list sections. |
| `js/model.js` | Place and trip model, shared state, and saving changes. |
| `js/map-view.js` | The map, zoom and views, and the selected-place card. |
| `js/trips.js` | Top 10, trips and budget, and the Europe goal. |
| `js/lists.js` | Trip picker filters, world list, and the main `draw()` render. |
| `js/app.js` | Start-up and syncing with saved changes. |

`store.js`, `map.js`, `highlights.js` and `photos.js` hold the storage layer and generated map, highlight and photo data, and `vendor/` holds D3 and fonts.

## Run locally

    python3 -m http.server 8000

Then open <http://localhost:8000>. Opening `index.html` directly works too, except for the place search.

## Checks

CI (`.github/workflows/ci.yml`) runs all of these on every pull request and on pushes to `main`.

- `python3 tools/check_assets.py` is a fast check that page assets exist, script order is right, and styles/application logic stay outside `index.html`.
- `python3 -m unittest discover -s tools` tests those checks.
- `python3 tools/check.py .` runs the release data checks and a browser smoke test. It needs `pip install playwright` and a browser (`python3 -m playwright install chromium`).
- `npx prettier@3.10.3 --write "**/*.{js,css}"` formats JavaScript and CSS (settings in `.prettierrc.json`; generated data and `vendor/` are skipped through `.prettierignore`). CI fails if formatting changes anything.

## Publish

Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

## Where changes are saved

Ticks, stars, added places and trips are saved in your browser only (`store.js`). The page tells a visitor this once, at the first change. Use **Save a backup** and **Load a backup** under **Make it your own** at the bottom of the page to move them between devices.
A backup can contain private trip costs. `.gitignore` skips `travel-backup*.json`; do not commit one.
Cologne keeps its original `koln-de` place ID so older saved changes and trip references still work; both place searches also recognize Köln.

After opening a place from a list, **Back to the list** restores focus and the previous scroll position, adjusting it only when needed to keep the control visible below the navigation. If the control is no longer available, focus returns to its section.

## Draft and release

`main` is the source of truth. Changes are tried out in a draft copy (a Claude artifact) and merged here once a week. `tools/promote.py` writes places ticked off in the draft into `js/data.js` and `js/reference.js`, and `tools/check.py` must pass before every push.

## Credits

- Photos: Wikimedia Commons. Author and licence are shown under each photo and listed in `photos.js`. The photos keep their own licences.
- [D3](https://d3js.org) 7.9.0, ISC licence. [Be Vietnam Pro](https://github.com/bettergui/BeVietnamPro), SIL Open Font License.
