# Travel bucket list

A travel bucket list on a zoomable world map. It is a static site with no build step.

**Live site:** [travel-bucket-list](https://nhoxxkienn.github.io/travel-bucket-list/)

The page structure is in `index.html`, place/trip data and map/interactions are in `app.js`, and presentation is in `style.css`. These files load directly in the browser.

## Run locally

    python3 -m http.server 8000

Then open <http://localhost:8000>. Opening `index.html` directly works too, except for the place search.

## Checks

Run `python3 tools/check_assets.py` for a fast check that page assets exist and styles/application logic stay outside `index.html`. Run `python3 tools/check.py .` for the release data checks and browser smoke test.

## Publish

Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

## Where changes are saved

Ticks, stars, added places and trips are saved in your browser only (`store.js`). Use **Save a backup** and **Load a backup** at the bottom of the page to move them between devices.
A backup can contain private trip costs. `.gitignore` skips `travel-backup*.json`; do not commit one.

## Draft and release

`main` is the source of truth. Changes are tried out in a draft copy (a Claude artifact) and merged here once a week. `tools/promote.py` writes places ticked off in the draft into `app.js`, and `tools/check.py` must pass before every push.

## Credits

- Photos: Wikimedia Commons. Author and licence are shown under each photo and listed in `photos.js`. The photos keep their own licences.
- [D3](https://d3js.org) 7.9.0, ISC licence. [Be Vietnam Pro](https://github.com/bettergui/BeVietnamPro), SIL Open Font License.
