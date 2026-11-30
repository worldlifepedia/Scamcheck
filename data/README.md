# data/ — one source

`cities/*.json` is **the** source of truth for ScamCheck v7.1.

Each city file holds every item (prices, thresholds, unit, tip, photo key), the
scam methods (with an explicit `gear` key), the travel guide, the tips and the
six local phrases. `build.py` reads only these files and writes, from the same
in-memory objects:

* `packs/<slug>.json` — what the app loads
* `ko|en/<country>/<slug>/index.html` — the SEO landing pages
* `data/citylist.json`, `data/search.json`, `data.js`, `sitemap.xml`

`meta.json` (home countries, DCC, affiliate products) and `dedupe.json`
(hand-checked duplicate names) stay separate because they are not per-city.

The v7.0 seed libraries — `expand-v4.json`, `catalog/`, `local2.json`,
`std.json`, `std-prices.json`, `scams/`, `tips/`, `guides.json` — were merged
into `cities/*.json` and moved to `_archive/data-v7.0/`. Do not add data there;
edits belong in `cities/*.json`.

Checks: `python3 build.py && python3 _build/audit.py && python3 _build/verify.py`
must all end with `0 errors`.
