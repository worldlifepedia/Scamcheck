#!/usr/bin/env python3
"""Merge the v7 guide rows into data/tips/<slug>.json (idempotent).

Country rows are keyed by the city's countrySlug; city rows by slug.
Existing keys (stay, night, shop, sale, practical) are preserved.
"""
import json, os, sys, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import guide_country, guide_city

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TIPS = os.path.join(ROOT, "data", "tips")

def load_city_json(slug):
    p = os.path.join(ROOT, "data", "cities", slug + ".json")
    return json.load(open(p, encoding="utf-8"))

written = 0
missing_city, missing_country = [], []
for p in sorted(glob.glob(os.path.join(TIPS, "*.json"))):
    name = os.path.basename(p)[:-5]
    if name.startswith("_"):
        continue
    slug = name
    try:
        city = load_city_json(slug)
    except Exception:
        continue
    cs = city.get("countrySlug")
    t = json.load(open(p, encoding="utf-8"))
    cc = guide_country.C.get(cs)
    city_rows = guide_city.CITY.get(slug)
    if not cc: missing_country.append(slug)
    if not city_rows: missing_city.append(slug)
    if cc:
        for k in ("prep", "emergency", "depart"):
            if cc.get(k): t[k] = cc[k]
    if city_rows:
        for k in ("arrive", "eat", "photo", "plan"):
            if city_rows.get(k): t[k] = city_rows[k]
    json.dump(t, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    written += 1

print("written", written, "missing_city", missing_city, "missing_country", missing_country)
