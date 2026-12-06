# ScamCheck v7.5 — build notes (internal)

## v9 layer (2026-12-03)
- `data/v9.json` — derived, never hand-edited: `cities[slug] = {cur, sym, hero:[ko,en], bench{meal_local,meal_good,coffee,water,transit,taxi5,attraction}, budgets{budget,mid,luxury:{items[],total}}, example}` and `countries[countrySlug] = {city, bench, budgets, cur}` (the home side of the comparison). Regenerate with `python3 build_v9.py` after `build.py`; the 10,758 item packs are read-only input.
- Routes: `#/` home · `#/c/{slug}` hub · `#/c/{slug}/prices|tips|spots` · `#/map` · `#/tools` · `#/trip`. Legacy `#/{lang}/{slug}` opens the hub.
- Screen contract: hub ≤ 7 elements (hero name+line, one KPI, 3 entry cards, checklist line, community line); prices split into `하루 예산` and `품목 시세` tabs; scam lines live only in tips > 필수 정보; DCC/tax only in tips > 결제·할인 and the card sheet.

## v9.3 data (2026-12-03)
- `data/coupons.json` — hand-curated, built by `_build/v9_coupons.py`. `items[] = {id, countries[], cities[], kind: discount|taxfree|refund|notice, brand, brandEn, title[ko,en], save[ko,en], url, urlLabel[ko,en], cond[[ko,en]...], show{loc,rom,ko,en}, note[ko,en]}`. Only store- or authority-official `https://` links; no barcode or QR is generated — `show` is a phrase card for the clerk. Every card carries the build date (2026-12-03) and is filtered by `countrySlug`, city-specific first.
- `data/spots.json` — built by `_build/v9_spots.py`, v10.5 copy by `_build/v10_5_data.py`, v10.7 expansion by `_build/v110_spots_{a,b,c1,c2,d1,d2,repair}.py`. `cities[slug] = {center:[lat,lng], zoom, areas[{id,n[ko,en], orig:[latin,local]}], spots[{id, n[ko,en], orig:[latin,local], why[ko,en], a:areaId, k: food|market|shop|sight|night|area, lat, lng, fee, price:[lo,hi]|null, note[ko,en], rating, reviews (number), reviews_txt, source, path?: [[lat,lng],…]}]}`. Coordinates are the place itself (4 decimals ≈ 10 m), `fee`/`price` in local currency. `orig` is the name as written locally, `why` the one-sentence "known for" line, `note` the practical tip. `rating`/`reviews`/`source` are 2026-12 approximations from public map listings, kept beside `reviews_txt` ("8,900") for the human-readable count. All 53 cities carry pins — 560 spots, 136 areas in the ten launch cities raised to 20–23 pins each.
- Map: Leaflet 1.9.4 via unpkg, OSM tiles `tile.openstreetmap.org`, `vendor/leaflet/` as the offline fallback. City spot map = `#/c/{slug}/spots`; `#/map` = Leaflet world view with 53 city pins (the older SVG world map stays in the DOM as the no-Leaflet fallback).
- Home card: `bigmac` comes from the pack, the won figure and `pct` are recomputed in `build_v9.py` with the app's FX table; the badge compares against the home country's `base.bigmac` (서울 5,700원).

## v11 UI (2026-12-03, local only) — optional data fields the app now reads
The app draws these when they exist and falls back cleanly when they do not. All are optional; no existing file has to change.
- `spots.json` → `cities[slug].spots[]` may carry a shape: `path: [[lat,lng], …]` for a street (drawn as a white casing + a 5 px line in the kind colour) or `polygon: [[lat,lng], …]` (3+ points; line + 14–18% fill). Without either, the pin is drawn exactly as before.
- `spots.json` → `cities[slug].areas[]` accepts the same `path` / `polygon`; a district with a polygon draws its own boundary instead of the centroid circle.
- `safety_zones.json` → each zone accepts `path` / `polygon`; the field is then a red dashed (6 5) line with a translucent fill instead of a circle, and `r` may be omitted.
- `spots.json` → `spots[].google = {rating, reviews, url}` (or flat `rating` / `reviews` / `gurl`) prints `★ 4.6 · 리뷰 1,284` with a Google link. Missing → the sheet links to Google Maps instead of inventing a score.
- `spots.json` → food spots may carry `menu: [{n:[ko,en], local, rom, price:[lo,hi] | number}]` (first dish is preselected) and `order_options` — either an array `[{id, n:[ko,en], local, rom}]` or an object `{mild|hot|peanut|sweet|takeaway: local | [local, rom]}`. Ids the app knows: `mild, hot, coriander, peanut, sweet, ice, takeaway`; v10.7 chips also carry `n:[ko,en]`.
- Without `menu`, the order builder shows the city's own dishes from `ORDER_DISHES` in `app.js`, priced by matching the dish name to the city pack's `dining` rows (no invented numbers). Without `order_options`, option phrases come from `data/meta.json → order[countrySlug]` (안 맵게 · 고수 빼고 · 얼음 빼고 · 포장) plus `ORDER_OPTS[lang]` in `app.js` for 맵게 · 땅콩 · 덜 달게.
- Root trust pages `about.html` · `contact.html` · `privacy.html` · `terms.html` are hand-written (not generated); `build.py → page_shell` links them from every static page and the app footer links them too.

## v11.2 data (2026-12-04, local only) — spot photos and long copy
- `spots.json` now carries 2,094 pins across the 53 cities (ten launch cities 34–39 each, the other 43 cities 20–21 each). Built on top of v11 by `_build/v11_2/city_01…city_17_*.py` through `_build/v11_2/expand_lib.py` (geocoded with Nominatim, cache `_build/v11_2/geo.json`).
- `spots[].img` — `img/spots/{spot-id}.jpg`, 560 px wide, JPEG q72 (about 45 KB each). `spots[].img_c = [author, licence, commonsPageUrl]` prints the CC credit under the hero photo. 1,109 of 2,094 spots carry a photo (53.0%) — the 871 v12 spots are photo-less until a photo pass runs; the rest show the category banner — no photo beats a wrong one.
- `spots[].detail = [ko, en]` — the 3–5 sentence description shown in the spot sheet ("이곳은"). Every spot has one. `spots[].bk = [ko, en]` is the optional "best time" line printed under it.
- Photo sources are Wikipedia `pageimages` (article matched to the pin, coordinates within 8 km) with a Commons file search fallback; maps, flags, logos, SVG, coats of arms, diagrams, satellite images, paintings and portraits are vetoed in `_build/v11_2/fetch_spot_photos.py → bad_file`. Every download was eyeballed on contact sheets (`_build/v11_2/sheets/`); wrong matches were either re-picked (`fix_photos.py`, `fix_title.py`) or deleted.
- `data/img-credits.json → spots{spot-id: {file, page, author, license, title}}` holds the credit for every image beside the existing `cities{}` / `items{}` maps.
- These are optional fields like the v11 shapes: without `img` the list keeps its category icon and the sheet keeps its coloured banner, and without `detail` the sheet simply shows `why` + `note`.

## v11.3 data (2026-12-04, local only) — LocalVibe cards

`data/like_local.json` — one entry per city (all 53), 3–4 cards each:

```json
{"updated": "2026-12-04",
 "cities": {"barcelona": [{
   "word": "tapear",
   "title": {"ko": "...", "en": "..."},
   "body":  {"ko": "...", "en": "..."},
   "tip":   {"ko": "...", "en": "..."},
   "spot": "bcn-tapas-bar",
   "img":  "img/spots/bcn-tapas-bar.jpg",
   "name": ["타파스 바", "Tapas bar"]
 }]}}
```

Each card is one local word or habit (a daily rhythm, a meal schedule, a bar
custom), a photo taken from that city's own `spots.json` entry, and a caution.
Tapping a card opens the linked spot sheet; a card without a spot opens the map.
Rebuild with `_build/like_local_build.py` after editing the card sets in
`_build/like_local_1..4.py`.

`data/seasonal_alerts.json` — every city now carries a `nye` period (12/31
countdown) and the five Japanese cities carry `jp-new-year-period`
(12/29–1/3 closures), so a year-end trip never shows an empty day.

## Structure
- `data/safety_zones.json` — hand-curated caution zones for all 53 cities (v10.7: 116 zones, 2–3 per city), each also carrying a `polygon` block outline beside its `r` radius. `cities[slug] = [{id, n[ko,en], tag[ko,en] (short map label), t: pick|scam|night, lat, lng, r (radius in metres), s[ko,en] (one-line gist), why[ko,en], how[ko,en]}]`. 2–3 zones per city; the field is drawn as a dashed `#DC2626` circle and is not a crime map — the sheet says so.
- `data/cities/{slug}.json` — the single source per city: items, scams (`gear`), tips (incl. `tips.entry`), guide, six phrases (`loc/rom/kr/ko/en`), emergency numbers (`emg`).
- `data/meta.json` — home countries, products, DCC, **ordering show cards per country (`order`)** and the consular hotline (`consular`).
- `data/citylist.json` — light list for home/map/preview: id, slug, names, cur/sym, lat/lng, accent, count, top3.
- `data/search.json` — flat search entries (generated by build.py, loaded on first search).
- `build.py` — reads only `data/cities/*.json` (+ meta/dedupe), writes `packs/*.json`, citylist, search, data.js, static pages, info pages, sitemap. Static HTML and app packs never come from different inputs.
- `index.html` + `app.js` + `styles.css` + `store.js` + `map.js` — app shell.
- `sw.js` + `manifest.json` — PWA offline (cache shell, map, meta, citylist, visited city packs).

## v7.3 notes
- Static pages quote the reader's money: Korean pages `약 9,800원`, English pages `≈ $7.4` from `FX_REF` (dated reference rates). The app converts with live FX in the chosen home currency.
- Per-city hotel note: `localStorage sc_v2_prefs.hotel_<slug>` (the old global `hotel` key is ignored — it showed one city's hotel in another).
- `🚨 바가지 주의만` filters on a documented tout ask (`note` / `scam` / `tout`); pack data carries no bare `scam` flag.
- Quick bar: 3 items on home, 4 in a city, removed from the DOM flow while a sheet is open.

## v7.4 notes
- `tools/wherebuy.py` decides every `wt` at build time. A rule now has to pass a topic
  guard (`_fits`): a ramen line cannot land on an airport taxi, a fruit line cannot land
  on a dessert, a market-bargaining line stays on gift rows, an airport-transfer line
  stays on airport rows (airport codes count). Rows that still need their own advice use
  `OVERRIDE[(city, item id)]`; transport rows fall back to `TAXI[city]`.
- `_build/audit_deep.py` is the second-sweep audit: haggling on board-priced items,
  wrong-topic `wt`, working notes ("? no", "아님"), another city's landmark or currency,
  duplicate rows, wrong icon/photo, a Japanese bar label outside Japan, and the pinned
  price checks. It must print `0 errors` before a push.
- Board-priced rows (dining, produce, mart, plain tickets) carry `메뉴판 정찰가` /
  `시장·마트 정찰가` / `매표소 정찰가`, never `흥정 가능`.
- A city that has no metro, airport rail or tourist day pass carries none of those rows
  (`TEMPLATE_DROP` in `_build/v74_patch.py` lists them).
- `_build/v74_patch.py` holds every data edit of this sweep, written to be re-runnable.

## v7.5 notes
- **First screen at 375×812**: the city hero is 142 px, the home-country baseline is one
  quiet line under the metrics (it used to be a 44 px card), and the duplicate judge line
  under the verdict is gone. Measured: search + category chips + three price rows sit above
  the floating bar (Bangkok, warning included). `_build/v75_checks.py` asserts it, not a screenshot reader.
- **Home hero**: badge + count on one line, one line of copy, one compact fact line; the city
  picker's own subtitle is hidden under 640 px because the hero already says it.
- **Country marks are `.cflag` badges (KR/US)**, never the emoji flag: Android, Windows and
  desktop Chrome render 🇰🇷 as a boxed "KR" and the baseline line looked broken.
- **Show cards**: 22 countries × 10 phrases in `data/meta.json` → `order`
  (`식당·주문` 5 + `가격·택시·안내` 5), grouped in the sheet and in the static pages. The five
  restaurant asks are the native-review versions (Mexico `Agua natural`, Thailand `เช็กบิล`,
  Vietnam `Tính tiền`, Czech `Účet`); the five survival asks are new in v7.5.
- **Counter-offer line**: `data/meta.json` → `offer`, one line per country with `%s` for the
  amount; the app reads `M.offer` (no copy in `app.js` any more) and the static pages share it.
- **Verdict → card**: a 🟡/🔴 verdict renders `#offerSlot`; the card's amount is the fair top
  (`f[1]`, rounded by `roundOffer`) so the card and the verdict sentence agree. One listener on
  `[data-offer]` opens `showOffer`; the card's foot quotes the whole fair range.
- **DCC**: the "charge me in the local currency" button sits above the result, before any
  number is typed, and opens the city's `dcc` phrase full screen.
- **Emergency numbers re-checked 2026-12-01** (GOV.UK travel advice, French consular pages, the
  national operators). Morocco: 190/19 police and 150/15 ambulance-fire (mobile vs landline),
  177 gendarmerie. Egypt: 122 police, 123 ambulance, 180 fire, 126 tourist police.
- Returning to the home route now re-renders the home view: going city → home kept the previous
  language's hero and search hint.
- Thai tone marks look thin in the build box's headless Chromium even with Google's own Noto
  Sans Thai file (byte-identical to `fonts/NotoSansThai-subset.woff2`); a system Thai font in the
  same engine draws them correctly, so this is the capture environment, not the CSS.

## v8.0 notes (local build, not deployed)
- **Mart catalogue**: every city carries 35 supermarket rows (`c: "mart"`, id `{slug}-m01`…`{slug}-m35`)
  with a sub-category in `sc` (`meat`, `dairy`, `veg`, `staple`, `drink`, `pantry`). Delhi also keeps the
  patch's own `del-water-1l` mart row (36 mart rows there). The mart tab shows one chip line
  (`전체 · 정육·수산 · 유제품·계란 · 채소·과일 · 쌀·빵·면 · 음료·주류·간식 · 조미료·생필품`) and filters on `sc`.
- **City-level price aids**: `bigmac: {local, krw}`, `mart_name`, `math_tip: [ko,en]` and
  `tax_tip: {vat, svc, tip_pct, inc, note:[ko,en]}`. `inc` says the menu price already carries VAT;
  the card-sheet `++` calculator adds VAT only when `inc` is false, always adds service and tip.
- **Third metric is a Big Mac**, not a coffee: `metrics_of()` reads `bigmac.local`, and the home
  baseline (`data/meta.json` → `homeCountries[].base.bigmac`) uses the same item (Seoul ₩5,700).
- **Photos**: mart rows use only a curated `im` that really shows the product (wine, beer, water,
  banana, apple, orange, cut fruit, snack, instant noodles, cheese, ham, tea). Everything else
  falls back to the `i-market` icon; `img_for()` never name-matches a photo for a mart row, so no
  grilled-meat photo lands on raw beef and no key can 404. `icon_for()` returns `market` for mart.
- **Dedupe**: the fuzzy duplicate pass skips `mart` rows on purpose (a supermarket price and a
  market price of the same product are two useful rows), and `KEEP_APART` keeps a `관광` row apart
  from the local row (Budapest chimney cake, Amsterdam stroopwafel).
- **UI (v8)**: verdict reads `f[0]*0.75 → f[1] → cau → rip` (a far-too-low ask is `low`); list rows
  clamp the name to two lines and print `rip+` under the price plus a channel badge; city quick bar
  is three buttons (search/show/guide, `i-book`); four situation presets live under the category
  chips; the counter-offer amount is editable before the show card; `#cityBody` reserves 88 px for
  the floating bar.
- **Show cards**: Japan loses the bargaining line (면세·포장·영수증 instead), Korea swaps it for a
  receipt ask, and the European second line asks about service/coperto instead of coriander.
- **Audits**: `_build/audit_deep.py` accepts the `market` and `water` symbols; `_build/v80_patch.py`
  is the re-runnable data merge (`_build/v80_city_patch.json`, `v80_mart.json`, `v80_order.json`),
  and `_build/v80_shots.py` is the 375×812 Playwright verifier (screens/v80/).

## City JSON schema (short keys)
```
{
 "id":"bangkok","slug":"bangkok","region":"asia",
 "country":["태국","Thailand"],"countrySlug":"thailand",
 "name":["방콕","Bangkok"],"cur":"THB","sym":"฿","accent":"#f5a524",
 "lat":13.7563,"lng":100.5018,
 "warn":["ko","en"],
 "safety":{"level":"주의","note":["ko","en"],
   "methods":[{"t":["ko","en"],"h":["ko","en"],"f":["ko","en"]}]},
 "phr":[{"id":"meter","loc":"เปิดมิเตอร์ด้วยครับ","rom":"bpòet mí-dtêr dûai kráp","ko":"미터기 켜 주세요","en":"Please turn on the meter"}],
 "src":[{"t":"AOT 공식","d":"2026.11","u":"https://..."}],
 "items":[
  {"id":"bkk-airport-asok","c":"taxi","ic":"taxi","n":["공항 택시 → 아속·시암","Airport taxi → Asok/Siam"],
   "s":["수완나품, 약 30km","Suvarnabhumi, ~30km"],
   "f":[350,580],"cau":700,"rip":1000,"note":["호객 1,000–2,000","Touts 1,000–2,000"],
   "tg":["미터 켜라","Meter on"],"tp":["1층 4~7번 게이트","Level 1 gates 4–7"],
   "ph":["meter"],"si":0,"top":1}
 ]}
```
- `c`: taxi | fruit | dining | gift | ticket | mart  (`fruit` = produce & market goods, `dining` = anything cooked, baked or poured)
- `sc` (mart only): meat | dairy | veg | staple | drink | pantry — the sub-category chip on the mart tab
- `f`: [fair low, fair high] in city currency; `cau`: yellow starts; `rip`: red starts.
- `si`: index in `src` (optional). `top`: 1–3 highlight (optional). `ph`: phrase ids (optional).
- `emg`: `[{"k":"police","n":"191","t":["경찰","Police"]}]` — the numbers the show card dials.
- `wt` is generated at build time from `tools/wherebuy.py` (specific rule → city snack/fruit/market default); a stale copy in the data is ignored.
- All localized strings are `[ko, en]`.
- Currency uses city `cur`/`sym`. Home conversion is client-side with live FX.

## v11.9 data (2026-12-06, local only) — fare regime, body & procedure, spot meta

The 30-traveller run (`_research/v118-30travelers-sim-2026-12-06.md`) and the community
research (`_research/travel-community-needs-2026-12-06.md`, `traveler-needs-ai-deepdive-2026-12-06.md`)
added four optional fields. All are written by `_build/v119_needs.py`; nothing is generated at runtime.

- `cities[slug].fare` — `"fixed" | "meter" | "nego"`. A taxi row in a `fixed` or `meter` city gets no
  counter-offer card (the sheet shows the posted/metered note plus alternatives). `nego` keeps the
  counter-offer and the 3-step ladder. Paris/Rome/Milan/Florence/Venice are `fixed`; Japan, Korea, UK,
  US, most of Europe, Australia and Canada are `meter`; Thailand, Vietnam, Indonesia, the Philippines,
  Malaysia, India, Egypt, Turkey and Morocco are `nego`.
- `cities[slug].guide.{toilet,water,transit,taxfree,luggage,power,sim,entry,dress,citytax}` — `[ko, en]`
  lines. Country defaults + per-city overrides in `_build/v119_needs.py`. Rendered in the tips sheet:
  `sim`/`entry` in 도착 직후, `toilet`/`water`/`transit`/`luggage`/`power`/`dress` in 필수 정보,
  `taxfree`/`citytax` in 결제·할인. Each key also becomes a search row (`kind: "need"`, `chap`) so
  화장실 · 검표 · 텍스리펀 · ATM · eSIM find the chapter that answers them.
- `spots[].meta` — `{stay: minutes, book: "required"|"advised", dress: "…", pay: "…"}` for 139 sights
  (stay/booking/dress/payment). Drawn as chips under the Google score; a spot without it draws nothing.
- `spots[].okind` — now derived from the menu text with a word-boundary rule (`_build/v119_needs.py`);
  a mixed menu carries no `okind` so each dish is judged by its own name. 150 spots carry one
  (food 119, noodle 14, drink 7, rice 6, dessert 4).

## v11.9 P0/P1 copy pass (2026-12-07, local only) — posted fares and four labels

From `_research/v119-multi-ai-review-2026-12-07.md`. Copy and markup only; no data regenerated.

- **Static lead / FAQ (`build.py`)** — `posted_fare(it, c)` decides whether the headline row is a
  published fare: a rail / bus / limousine / shuttle row, an app ride, or any taxi in a `fixed` or
  `meter` city. Those rows now print `… 게시 요금은 €18–25 … 정찰제 요금이라 흥정할 값이 아닙니다`
  (EN: `the posted fare is … not a bid`) instead of `넘으면 흥정, 넘으면 바가지`. `nego` cities keep the
  old line. Of the 31 ko + 31 en pages that carried the haggle line, 22 change: the 18 `fixed`/`meter`
  cities (Paris, London, Rome, Milan, Barcelona, Shanghai, Dubai, Macau, Prague, Singapore, Taipei, Kyoto,
  Amsterdam, Lisbon, Budapest, New York, Guam, Cancun) and four `nego` cities whose first row is a posted
  shuttle / bus / Grab fare (Istanbul, Phu Quoc, Kota Kinabalu, Cebu). The 9 `nego` taxi cities (Hanoi,
  Da Nang, Ho Chi Minh, Nha Trang, Bali, Phuket, Cairo, Marrakech, Delhi) still read the haggle line.
- **Verdict sheet (`app.js → taxiRipSub`)** — the red verdict's next line follows the ride: an app ride
  gets `앱에 찍힌 예상가·공식 승강장 값과 비교하세요`, a taxi in a `fixed` city `게시된 정액 요금·공식
  승강장·앱 예상가를 확인하세요`, `meter` `공식 큐·미터기·앱 예상가를 확인하세요`, `nego` the old line.
- **Search rows** — `· ` between the item and the city (`ATM·현금 인출 · 방콕`), `.sr-row em` gets a
  muted colour and 5 px gap.
- **Home region chips** — the unfiltered chip is `인기 12` / `Top 12` (it shows twelve), `미주` becomes
  `미주·대양주` / `Americas · Oceania` ($t("regionsTop")).
- **Home guide rows** — the 2-line clamp cut words in half, so `clip()` trims at a space and a post-render
  loop drops whole words until the row fits two lines; `.hg-t em` loses `-webkit-line-clamp`.
- **Hub rhythm** — a closed slot no longer repeats its own state word: the pill says `닫힘`, the message
  says `다음 06:00 아침 국수`.


## v12.0 data (2026-12-07) — LocalVibe 240, phrases 762, packing 684, spots 2,094

- `data/spots.json` — merged the 871-place expansion into the 1,223 pins → **2,094** across 53
  cities. Ids, area codes and Korean names were checked for duplicates before the merge; the
  expansion's own `dropped` list (97 duplicate / geo-miss rows) stayed out. New rows have
  `img: null` and keep the research trail in `_meta`.
- `data/localvibe.json` — **240 cards / 53 cities** (4–5 each). Per card: `slot` (아침·낮·노을·밤·심야),
  `area` (free prose) + `areaId` (only when the prose really matched a `spots.json` area), `title`
  [ko,en], `word`, `pron`, `routine`, `trap` vs `local`, `type`. Loaded lazily by the home/hub/tips
  LocalVibe screens; not part of the first bundle.
- `data/phrases.json` — **762 entries**: 25 language packs (`greetings` 4 · `numbers` 7 ·
  `ordering` 5 · `slang`) + 53 cities (`local_slang` 4–5, `numberTip`). `langs[code].name` carries
  the language label. TTS uses a BCP-47 map in `app.js` (`PACK_LANG`).
- `data/packing.json` — **684 items / 53 cities**, `tier: essential (266) | recommended (418)`,
  with `why` (ko) and `why_en` where the source had it. Ticks are stored per city
  (`pk:<slug>:<id>`) in the same `chk` prefs bucket as the country checklist.
- Runtime version: `sw.js` `lb-v12-0`, `index.html` `?v=12.0.0`, `app.js` `VER = "12.0"`.
