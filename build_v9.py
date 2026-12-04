#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""LocalVible v9 — derive the small per-city layer from packs/*.json.

The 10,758 item packs stay untouched. This script only reads them and writes
data/v9.json with:
  - hero: one-line character of the city (curated, factual)
  - bench: 7 fixed comparison items (local meal, good meal, coffee, water,
           transit, taxi 5km, attraction) in local currency
  - budgets: three daily budgets (budget / mid / luxury) and their line items
  - example: one concrete daily-life price pair used on the hub

Everything is derived from the pack items with sanity bands around the local
meal median, so a bulk pack of water or a hotel spa never becomes the benchmark.

Run: python3 build_v9.py
"""
import json, re, statistics, os, datetime

ROOT = os.path.dirname(os.path.abspath(__file__))
CITYLIST = os.path.join(ROOT, "data", "citylist.json")
META = os.path.join(ROOT, "data", "meta.json")
OUT = os.path.join(ROOT, "data", "v9.json")

STREET = re.compile(r"길거리|노점|야시장|시장|street|stall|night market|market", re.I)
CAFE = re.compile(r"카페|커피|디저트|베이커리|찻집|빙수|cafe|coffee|dessert|bakery|tea", re.I)
TOURIST = re.compile(r"관광지|루프탑|스카이라운지|전망대|호텔|리조트|tourist|rooftop|sky ?bar|hotel", re.I)
WATER = re.compile(r"생수|물|water", re.I)
TRANSIT = re.compile(r"지하철|메트로|버스|MRT|BTS|subway|metro|bus|트램|tram|철도|기차|rail", re.I)
TAXI5 = re.compile(r"5\s?km|시내|도심|city|downtown|단거리", re.I)
ATTR = re.compile(r"입장|관람|admission|entry", re.I)
TOURSKIP = re.compile(r"투어|tour|패스|pass|체험|공연|show|스파|spa|마사지|massage|크루즈|cruise|오마카세", re.I)
MULTI = re.compile(r"[×x]\s*(\d+)|(\d+)\s*(?:병|개|입|팩)")

# curated hero lines — one fact-shaped character per city, ko/en
HERO = {
    "bangkok": ("밥값은 가볍고 택시는 흥정이 필요한, 밤이 긴 도시", "Cheap plates, haggled taxis, a city that stays up late"),
    "phuket": ("숙소 밖으로 한 걸음 나가면 값이 절반이 되는 해변", "Step off the resort strip and most prices halve"),
    "bali": ("오토바이 값과 관광지 값이 따로 노는 섬", "Scooter prices and tourist prices live in two different worlds"),
    "hanoi": ("길거리 한 그릇이 가장 싸고, 커피가 그다음인 도시", "A street bowl is the cheapest thing here; coffee comes next"),
    "ho-chi-minh": ("오토바이 물결과 싼 커피, 관광지에선 두 배가 되는 값", "Motorbike tides, cheap coffee, doubled prices at the sights"),
    "da-nang": ("한 끼 2천 원대, 그랩이 택시보다 싼 바닷가", "Two-thousand-won meals by the sea, where Grab beats a taxi"),
    "nha-trang": ("해변과 야시장 사이, 관광객 가격이 섞이는 항구", "A port town where beach and night-market prices mix"),
    "tokyo": ("비싼 택시와 싼 편의점이 같이 있는, 규칙이 정확한 도시", "Expensive taxis and cheap convenience stores, run to exact rules"),
    "osaka": ("먹는 데 돈을 쓰는 도시 — 식당은 빽빽하고 택시는 비싸다", "A city that eats; packed restaurants, pricey taxis"),
    "fukuoka": ("공항이 시내보다 가까운, 작고 조용한 식도락 도시", "The airport is closer than downtown; small, quiet, food-first"),
    "seoul": ("익숙한 기준점 — 다른 도시의 값을 여기서 재게 되는 도시", "The baseline you measure other cities against"),
    "taipei": ("야시장과 편의점이 가장 저렴한, 밤에도 걷기 좋은 도시", "Night markets and convenience stores are cheapest; walkable after dark"),
    "singapore": ("깨끗하고 비싼 도시 — 호커센터만 알면 절반이 되는 값", "Clean and costly — until you know the hawker centres"),
    "delhi": ("값의 폭이 가장 큰 도시, 로컬과 관광객 가격이 두 세계", "The widest price spread anywhere: local and tourist are two worlds"),
    "dubai": ("택시는 싸고 호텔은 비싼, 더위가 물가를 가르는 도시", "Cheap taxis, costly hotels; the heat decides where you stay"),
    "istanbul": ("차는 비싸고 빵과 차는 싼, 바자르 흥정의 도시", "Pricey rides, cheap bread and tea, and a bazaar that haggles"),
    "cairo": ("입장료는 싸고 관광지 호객은 센, 소음 많은 도시", "Cheap tickets, loud touts, very noisy streets"),
    "marrakech": ("메디나 안과 밖의 값이 다른, 흥정으로 시작하는 도시", "Inside and outside the medina prices differ; everything starts with a haggle"),
    "paris": ("카페 한 잔은 비싸고 빵은 싼, 걷는 게 가장 싼 도시", "Dear coffee, cheap bread — walking is the cheapest way to spend"),
    "barcelona": ("타파스와 지하철은 무난, 관광지 테라스만 비싼 도시", "Tapas and the metro are fair; only the sightseeing terraces are not"),
    "rome": ("커피는 서서 마시면 싸고, 앉으면 두 배가 되는 도시", "Coffee is cheap standing, doubles when you sit"),
    "amsterdam": ("자전거가 가장 싸고, 택시가 가장 비싼 도시", "The bike is cheapest; the taxi is the worst deal in town"),
    "prague": ("맥주가 물보다 싼, 구시가지 밖이 절반인 도시", "Beer can cost less than water; half price outside the old town"),
    "budapest": ("온천과 야시장 사이, 교통 패스가 답인 도시", "Between thermal baths and night markets; a transit pass pays off"),
    "lisbon": ("언덕과 트램의 도시, 관광지 카페만 값이 튄다", "Hills and trams; only the tourist cafés jump in price"),
    "london": ("택시도 지하철도 비싼 도시 — 점심 Meal Deal이 예외", "Taxis and the Tube both sting; the lunch Meal Deal is the exception"),
    "new-york": ("팁과 세금이 붙는 도시, 메뉴판 가격은 시작가다", "Tax and tip land on top: the menu price is only the start"),
    "cancun": ("호텔존과 시내의 값이 두 배 차이 나는 해변", "Hotel zone and downtown are two different price lists"),
    # v11.3 — the 25 cities added after v9 so every city has its own line.
    "kyoto": ("사찰 입장료는 낮고, 버스 한 번이 230엔인 도시", "Temple entry stays low; every bus ride is ¥230"),
    "sapporo": ("지하철 210엔, 해산물 덮밥이 값의 기준인 도시", "Subway ¥210 a ride, a seafood bowl from ¥2,000 — judge the city by these"),
    "hong-kong": ("차찬탱 한 끼는 싸고, 숙소와 택시가 비싼 도시", "Cheap cha chaan teng meals; hotels and taxis cost more"),
    "macau": ("걸어서 하루에 도는, 홍콩 달러도 통하는 도시", "Walkable in a day, and Hong Kong dollars work too"),
    "shanghai": ("강 건너 값이 다른, 동네 식당이 가장 싼 도시", "Prices change across the river; neighbourhood canteens are cheapest"),
    "beijing": ("궁 입장료는 싸고 택시 미터는 정확한 수도", "Cheap palace tickets, and taxis that run on the meter"),
    "cebu": ("배 삯이 값을 정하는, 섬으로 나가는 항구 도시", "A port city where the boat fare sets the price"),
    "kota-kinabalu": ("시장과 섬 투어 사이, 값이 느슨한 보르네오 항구", "A Borneo port where market and island-tour prices drift apart"),
    "phu-quoc": ("리조트 안과 밖의 값이 두 배로 갈리는 섬", "An island where resort and street prices split twofold"),
    "chiang-mai": ("한 달 살이 값으로 유명한, 사원과 카페의 북부 도시", "Temples and cafés in the north, priced for a month-long stay"),
    "milan": ("서서 마시는 커피가 앉아 마시는 값의 절반인 도시", "Standing for coffee costs half of sitting down"),
    "venice": ("모든 값에 배 삯이 붙는, 걸어서 다니는 물의 도시", "A walking city on water where every price carries a boat"),
    "florence": ("미술관은 예약하고, 식당은 골목으로 들어가야 싼 도시", "Book the museums; eat a lane away from the sights"),
    "vienna": ("커피하우스에 오래 앉아도 되는, 교통이 싼 도시", "Coffee houses let you linger, and transit is cheap"),
    "munich": ("맥주 한 잔이 기준이고, 일요일엔 문을 닫는 도시", "A beer sets the benchmark, and Sunday closes the shops"),
    "madrid": ("점심은 싸고 저녁은 늦고, 시간이 값을 바꾸는 도시", "Cheap lunch, late dinner: the hour changes the price"),
    "athens": ("유적 입장료는 오르고, 동네 타베르나는 싼 도시", "Ruins cost more each year; neighbourhood tavernas stay cheap"),
    "zurich": ("물은 무료, 나머지는 비싼, 정확한 도시", "Free drinking water, expensive everything else, exactly counted"),
    "doha": ("택시는 싸고 호텔은 비싼, 사막 옆 도시", "Cheap taxis, costly hotels, a city beside the desert"),
    "guam": ("리조트 값에 관광세가 붙는, 짧은 휴양지", "A short-haul resort island where tax lands on every bill"),
    "los-angeles": ("차 없이는 힘들고, 팁이 최종 값을 바꾸는 도시", "Hard without a car, and the tip changes the final price"),
    "honolulu": ("리조트와 플레이트런치, 값의 폭이 넓은 섬", "Resorts and plate lunches: a wide range on one island"),
    "sydney": ("커피는 좋고 택시는 비싼, 바다 곁의 도시", "Good coffee, costly taxis, ocean alongside"),
    "melbourne": ("골목 커피와 트램, 차 없이 다니는 도시", "Laneway coffee and trams: a city without a car"),
    "vancouver": ("바다와 산 사이, 세금과 팁이 값을 올리는 도시", "Between sea and mountain, where tax and tip lift the bill"),

}

# units per USD, same table the app falls back to (app.js FALLBACK_FX).
# The pack's stored "krw" for bigmac is stale for a few currencies (Prague was
# 1,740원 for a 115 Kč burger), so the won figure is derived here instead.
FX = {"USD": 1, "KRW": 1334.28, "EUR": 0.9143, "GBP": 0.7634, "CAD": 1.4251,
      "AUD": 1.5048, "NZD": 1.8301, "CHF": 0.8365, "SEK": 10.2616, "NOK": 9.8007,
      "PLN": 4.0847, "CZK": 22.3206, "JPY": 159.54, "SGD": 1.2907, "TWD": 32.965,
      "HKD": 7.8286, "THB": 33.921, "VND": 25828.8, "IDR": 18342, "PHP": 63.802,
      "MYR": 4.1222, "INR": 93.155, "CNY": 6.6639, "AED": 3.6725, "SAR": 3.75,
      "BRL": 5.5428, "MXN": 19.634, "TRY": 50.794, "HUF": 352.4, "EGP": 48.2,
      "MAD": 9.92, "MOP": 8.06, "QAR": 3.64}
SEOUL_BIGMAC = 5700.0


ROUND = {"JPY": 10, "KRW": 100, "VND": 1000, "IDR": 500, "HUF": 50, "CLP": 100,
         "THB": 5, "TWD": 5, "PHP": 5, "INR": 5, "CZK": 5, "TRY": 5, "MXN": 5,
         "EGP": 5, "MAD": 5, "CNY": 5, "MYR": 1, "BRL": 1, "PLN": 1, "SEK": 1, "MOP": 0.5, "QAR": 0.5,
         "NOK": 1, "DKK": 1, "CHF": 0.5, "USD": 0.5, "EUR": 0.5, "GBP": 0.5,
         "SGD": 0.5, "AUD": 0.5, "CAD": 0.5, "NZD": 0.5, "AED": 0.5, "SAR": 0.5}


def mid(it):
    return (it["f"][0] + it["f"][1]) / 2.0


def median(xs):
    return statistics.median(xs) if xs else None


def pick(cands, lo, hi, fallback=None):
    """median of candidates inside a sanity band around the local meal median"""
    ref = fallback if fallback else 1
    ok = [x for x in cands if lo * ref <= x <= hi * ref]
    if len(ok) >= 2:
        return median(ok)
    if len(ok) == 1:
        return ok[0]
    if cands:
        m = median(cands)
        if lo * ref <= m <= hi * ref:
            return m
    return None


def per_bottle(it):
    """a 6-pack of water is not the price of one bottle"""
    n = mid(it)
    m = MULTI.search(it["n"][0] + " " + it["s"][0])
    if m:
        k = int(m.group(1) or m.group(2) or 1)
        if 2 <= k <= 24:
            return n / k
    return n


def rnd(v, cur):
    if v is None:
        return None
    s = ROUND.get(cur, 1)
    return max(s, round(v / s) * s)


def city_v9(pack):
    its = pack["items"]
    cur = pack["cur"]
    dining = [i for i in its if i.get("c") == "dining"]
    dm = [mid(i) for i in dining]
    meal_all = median(dm) or 1

    street = [mid(i) for i in dining if STREET.search(i["n"][0] + " " + i["s"][0])]
    cafe = [mid(i) for i in dining if CAFE.search(i["n"][0] + " " + i["s"][0])]
    tourist = [mid(i) for i in dining if TOURIST.search(i["n"][0] + " " + i["s"][0])]
    local = [mid(i) for i in dining if not STREET.search(i["n"][0] + " " + i["s"][0])]

    meal_local = pick(local, 0.55, 1.45, meal_all) or meal_all
    meal_street = pick(street, 0.25, 0.95, meal_local)
    meal_good = pick(tourist, 1.2, 8.0, meal_local)
    if meal_good is None:
        tops = [mid(i) for i in dining if i.get("top") == 1]
        meal_good = pick(tops, 1.2, 8.0, meal_local)
    if meal_good is None:
        top25 = sorted(dm)[int(len(dm) * 0.75) - 1] if dm else None
        meal_good = top25
    coffee = pick(cafe, 0.05, 0.9, meal_local)

    water_c = [per_bottle(i) for i in its if i.get("c") == "mart" and WATER.search(i["n"][0])]
    water = pick(water_c, 0.005, 0.25, meal_local)

    taxi = [i for i in its if i.get("c") == "taxi"]
    transit = pick([mid(i) for i in taxi if TRANSIT.search(i["n"][0] + " " + i["s"][0])], 0.01, 0.4, meal_local)
    taxi5 = pick([mid(i) for i in taxi if TAXI5.search(i["n"][0] + " " + i["s"][0])], 0.4, 4.0, meal_local)
    attr = pick([mid(i) for i in its if i.get("c") == "ticket"
                 and ATTR.search(i["n"][0])
                 and not TOURSKIP.search(i["n"][0] + " " + i["s"][0])],
                0.15, 10.0, meal_local)

    # fallbacks keep every city complete without inventing a different scale
    if meal_street is None:
        meal_street = meal_local * 0.7
    if coffee is None:
        coffee = meal_local * 0.35
    if water is None:
        water = meal_local * 0.06
    if transit is None:
        transit = meal_local * 0.12
    if taxi5 is None:
        taxi5 = meal_local * 0.9
    if attr is None:
        attr = meal_local * 1.5
    if meal_good is None:
        meal_good = meal_local * 2.2

    def line(label, amt):
        return {"label": label, "amt": rnd(amt, cur)}

    tiers = {
        "budget": [
            line("street", 3 * meal_street),
            line("transit", 2 * transit),
            line("water", water),
        ],
        "mid": [
            line("local", 3 * meal_local),
            line("transit", 2 * transit),
            line("coffee", coffee),
            line("water", water),
            line("attraction", attr),
        ],
        "luxury": [
            line("good", 3 * meal_good),
            line("taxi", 2 * taxi5),
            line("coffee", coffee),
            line("water", water),
            line("attraction", attr),
        ],
    }
    budgets = {}
    for k, lines in tiers.items():
        budgets[k] = {"items": lines, "total": sum(l["amt"] for l in lines)}

    # Big Mac index — the one number the home card leads with (2026-12-03).
    bm_local = (pack.get("bigmac") or {}).get("local")
    bm = None
    if bm_local and cur in FX and "KRW" in FX:
        krw = bm_local / FX[cur] * FX["KRW"]
        bm = {"local": bm_local, "krw": int(round(krw / 10.0) * 10),
              "pct": round((krw / SEOUL_BIGMAC - 1) * 100)}

    return {
        "cur": cur,
        "sym": pack["sym"],
        "hero": HERO.get(pack["slug"], ["", ""]),
        "bigmac": bm,
        "bench": {
            "meal_local": rnd(meal_local, cur),
            "meal_good": rnd(meal_good, cur),
            "coffee": rnd(coffee, cur),
            "water": rnd(water, cur),
            "transit": rnd(transit, cur),
            "taxi5": rnd(taxi5, cur),
            "attraction": rnd(attr, cur),
        },
        "budgets": budgets,
        "example": {
            "meal": rnd(meal_local, cur),
            "street": rnd(meal_street, cur),
            "coffee": rnd(coffee, cur),
        },
    }


def main():
    citylist = json.load(open(CITYLIST, encoding="utf-8"))
    meta = json.load(open(META, encoding="utf-8"))
    out = {"updated": meta.get("updated") or datetime.date.today().isoformat(),
           "countries": {}, "cities": {}}
    for c in citylist:
        p = os.path.join(ROOT, "packs", c["slug"] + ".json")
        if not os.path.exists(p):
            print("missing pack", c["slug"]); continue
        pack = json.load(open(p, encoding="utf-8"))
        out["cities"][c["slug"]] = city_v9(pack)
        cs = c.get("countrySlug")
        # representative city per country = the one with the most items
        if cs and (cs not in out["countries"] or c["count"] > out["countries"][cs]["count"]):
            out["countries"][cs] = {"city": c["slug"], "count": c["count"]}
    # the home side of the comparison is that representative city's own benchmark
    for cs, v in out["countries"].items():
        v["bench"] = out["cities"][v["city"]]["bench"]
        v["budgets"] = out["cities"][v["city"]]["budgets"]
        v["cur"] = out["cities"][v["city"]]["cur"]
    json.dump(out, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("wrote", OUT, os.path.getsize(OUT), "bytes")
    for slug in ("bangkok", "seoul", "hanoi", "new-york", "paris", "prague", "tokyo"):
        v = out["cities"][slug]
        print(slug, "bigmac", v["bigmac"], v["bench"]["meal_local"],
              {k: b["total"] for k, b in v["budgets"].items()})


if __name__ == "__main__":
    main()
