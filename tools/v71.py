"""v7.1 data patches applied at build time.

Every entry fixes a defect an outside audit found in the v7.0 build:
headline numbers that mixed a train fare with a taxi scam line, duplicate
rows, USD-multiplied prices, and prices that were plainly wrong.  Kept as a
patch table (not hand-edited output) so a rebuild reproduces it exactly.

Keys are (city slug, item id); values override fields on the merged item.
`drop` removes the row (duplicates that survive the name-level dedupe).
"""
import re

DROP = {
    # --- Tokyo: one Skyliner row (there were three), one fan, one unagi bowl, one magnet
    ("tokyo", "tokyo-c054"),            # 게이세이 스카이라이너 (dup of 나리타 스카이라이너)
    ("tokyo", "tokyo-c036"),            # 접이식 부채 (dup of 접부채)
    ("tokyo", "tokyo-c005"),            # 우나기 덮밥 (dup of 우나기동)
    ("tokyo", "tokyo-c044"),            # 기념 자석 (dup of 냉장고 자석)
    ("tokyo", "tokyo-tenugui"),         # 테누구이 (dup of 텐구이 수건)
    ("tokyo", "tokyo-tyo-teamlab"),     # 팀랩 보더리스 (dup of 팀랩 입장)
    ("tokyo", "tokyo-c060"),            # 스카이트리 (dup of 도쿄 스카이타워 전망대)
    ("tokyo", "tokyo-c048"),            # 지하철 1회 (dup of 지하철·버스 1회)
    ("tokyo", "tokyo-tamago"),          # 타마고야키 꼬치 (dup of 츠키지 타마고야키)
    ("tokyo", "tokyo-c030"),            # 센베이 10장 (dup of 센베이 세트)
    # --- Bangkok
    ("bangkok", "bangkok-daypass"),     # 교통 1일권 (dup of BTS 1일권)
    ("bangkok", "bangkok-c063"),        # 에어포트 레일 링크 (dup of ARL)
    ("bangkok", "bangkok-c009"),        # 로티 1장 (dup of 로띠)
    ("bangkok", "bangkok-c010"),        # 칸놈크록 6개 (dup of 카놈크록 한 판)
    ("bangkok", "bangkok-c065"),        # 짜오프라야 페리 (dup of 짜오프라야 보트)
    ("bangkok", "bangkok-c077"),        # 무에타이 경기장 (dup of 무에타이 경기 관람)
    ("bangkok", "bangkok-c058"),        # 도자기 찻잔 (dup of 셀라돈 찻잔)
    ("bangkok", "bangkok-c052"),        # 향 꾸러미 (dup of 타이 향)
    ("bangkok", "bangkok-c056"),        # 툭툭 자석 (dup of 자석 기념품)
    ("bangkok", "bangkok-c046"),        # 타이 팬케이크 (dup of 로띠)
    ("bangkok", "bangkok-c016"),        # 팟씨유 (dup of 팟시유)
    # --- Cairo: one airport ride, one ta'ameya, one feteer, one magnet, one perfume oil
    ("cairo", "cairo-cai-airtaxi"),     # 공항→시내 우버 E£150–250 (conflicts with the E£250–400 row)
    ("cairo", "cairo-c034"),            # 공항 택시 (same ride again)
    ("cairo", "cairo-c002"),            # 타메야 10–20 (dup of 타미야, and below cost)
    ("cairo", "cairo-c008"),            # 피테 1개 (dup of 페이티르)
    ("cairo", "cairo-c029"),            # 자석 (dup of 냉장고 자석)
    ("cairo", "cairo-perfume"),         # 향유 (dup of 향수 오일 30ml)
    # --- other cities: same-thing rows that survived the name dedupe
    ("lisbon", "lisbon-daypass"),       # 교통 1일권 (dup of 24시간 교통권)
    ("prague", "prague-daypass"),       # 교통 1일권 (dup of 24시간 교통권)
}

# Name-based duplicates (ids differ between catalog/expand rows).
DROP_NAME = {
    "amsterdam": ["스트룹와펠", "스트룹바펠"],
    "bali": ["따나롯 사원"],
    "budapest": ["공항버스 100E", "공항 100E 버스"],
    "fukuoka": ["부채", "젓가락"],
    "lisbon": ["교통 1일권", "신트라 투어", "오세아나리오"],
    "london": ["런던 지하철 1회", "펍 파인트"],
    "marrakech": ["바부시", "바부시 슬리퍼", "하맘 1회"],
    "new-york": ["딤섬 4개", "스트리트 프레첼?", "로컬 초콜릿"],
    "osaka": ["부채", "젓가락", "지하철 1회"],
    "prague": ["공항 119번 버스", "트르들니크", "보헤미아 유리", "베헤로프카", "페트르진 전망탑"],
    "rome": ["판테온", "로컬 초콜릿"],
    "seoul": ["지하철 1회", "찜질방"],
    "singapore": ["TWG 티 1캔", "호커 투어", "아이스 카창"],
    "taipei": ["牛肉麵 1그릇"],
    "delhi": ["타지마할 입장"],
    "hanoi": ["쌀국수 한 그릇"],
    "ho-chi-minh": ["쌀국수"],
}

PATCH = {
    # ---------- Tokyo: split the train fare from the taxi fare ----------
    ("tokyo", "tyo-narita"): {
        "top": None,
        "n": ["나리타 → 신주쿠 (정액 택시)", "Narita → Shinjuku (fixed taxi)"],
        "s": ["약 4인 · 90분", "About four passengers · 90 min"],
        "f": [20000, 26000],
        "tp": ["4인 승차면 1인당 5,000~6,500엔. 공식 택시 승강장에서만 타세요.", "About ¥5,000–6,500 each when four share. Use the official rank only."],
    },
    ("tokyo", "tokyo-tyo-nex"): {
        "top": 1,
        "n": ["나리타 → 신주쿠 (N'EX)", "Narita → Shinjuku (N'EX)"],
        "s": ["성인 지정석 · 53분", "Reserved seat · 53 min"],
        "f": [3250, 3250],
        "tp": ["성인 지정석 기준. 우에노행은 스카이라이너 2,570엔입니다.", "Adult reserved seat. For Ueno, the Skyliner is ¥2,570."],
    },
    ("tokyo", "tokyo-tyo-skyliner"): {
        "n": ["나리타 → 우에노 (스카이라이너)", "Narita → Ueno (Skyliner)"],
        "s": ["게이세이 · 41분", "Keisei · 41 min"],
        "f": [2570, 2570],
        "tp": ["41분. 신주쿠·시부야로는 우에노에서 JR 환승입니다.", "41 min. For Shinjuku or Shibuya, change to JR at Ueno."],
    },
    ("tokyo", "tokyo-melon"): {
        "f": [2500, 4500],
        "tp": ["과일집 기준. 백화점 선물용은 1만 엔이 넘습니다.", "Fruit-shop price; department-store gift melons run past ¥10,000."],
    },
    # ---------- Cairo: prices that had been multiplied from USD ----------
    ("cairo", "cai-airport"): {
        "f": [300, 450],
        "tp": ["우버·케림 승차점은 T2 게이트 7, T3 게이트 B5 앞 주차장입니다.", "Uber and Careem pick up outside T2 gate 7 and T3 gate B5."],
    },
    ("cairo", "cairo-pizza"): {"f": [150, 250], "tp": ["로컬 피자집 기준. 체인은 더 비쌉니다.", "Local pizzeria; chains cost more."]},
    ("cairo", "cairo-burger"): {"f": [150, 220], "tp": ["체인점 세트 기준.", "A chain set meal."]},
    ("cairo", "cairo-kebab"): {
        "n": ["케밥 꼬치 1개", "Kebab skewer"],
        "f": [70, 130],
        "tp": ["꼬치 1개 기준. 접시 요리는 200~300 EGP입니다.", "Per skewer; a full plate runs E£200–300."],
    },
    ("cairo", "cairo-tshirt"): {"f": [250, 500]},
    ("cairo", "cairo-postcard"): {"f": [10, 30]},
    ("cairo", "cairo-keychain"): {"f": [20, 60]},
    ("cairo", "cairo-tote"): {"f": [150, 300]},
    ("cairo", "cairo-chocolate"): {"f": [100, 200]},
    ("cairo", "cairo-honey"): {"f": [200, 350]},
    ("cairo", "cairo-tea"): {"f": [100, 200]},
    ("cairo", "cairo-molokhia"): {"f": [30, 80]},
    ("cairo", "cairo-falafel"): {"f": [15, 30], "tp": ["아침에 갓 튀긴 것. 1개 10~20 EGP가 흔합니다.", "Freshest in the morning; E£10–20 each is common."]},
    # ---------- Delhi: Akshardham is free; the exhibition ticket is not ----------
    ("delhi", "del-aksHardham"): {
        "n": ["악샤르담 사원 (전시관)", "Akshardham (exhibition)"],
        "f": [220, 220],
        "tp": ["입장은 무료, 전시관만 220루피. 전자기기 반입 금지.", "Entry is free; exhibitions cost ₹220. No electronics inside."],
    },
}


# ---------- v7.1 second pass: category and representative-route fixes ----------
RECLASS = {
    # airport lounges are a service, not transport
    ("bangkok", "bangkok-c084"): "ticket",
    ("fukuoka", "fukuoka-c047"): "ticket",
    ("osaka", "osaka-c065"): "ticket",
    ("rome", "rome-c081"): "ticket",
    ("tokyo", "tokyo-c072"): "ticket",
    # bike repair is a service too
    ("amsterdam", "amsterdam-c078"): "ticket",
    ("taipei", "taipei-c047"): "ticket",
}

DELETE = {
    # accommodation prices are outside what this app verifies
    ("marrakech", "marrakech-c080"),   # 메디나 리야드 1박
    ("marrakech", "marrakech-c031"),   # 리야드 대여 1일
}

TOP = {
    # a city's headline should be its airport rail/bus where one exists, as in Tokyo
    ("osaka", "osa-kansai-namba"): None,
    ("osaka", "osaka-c049"): 1,
    ("fukuoka", "fuk-airport-hakata"): None,
    ("fukuoka", "fuk-subway"): 1,
    ("bangkok", "bkk-arl"): 1,
}

NAME = {
    ("osaka", "osaka-c049"): (["난카이 라피트 → 난바", "Nankai Rapi:t → Namba"], ["38분, 지정석", "38 min, reserved seat"]),
    ("fukuoka", "fuk-subway"): (["공항 지하철 → 하카타역", "Airport subway → Hakata"], ["5분, 2정거장", "5 min, two stops"]),
}


# ---------- v7.1 third pass: Seoul airport row ----------
PATCH.update({
    ("seoul", "sel-icn"): {"top": None, "f": [65000, 80000],
                           "tp": ["호객은 무시하고 공식 승강장에서 타세요. 4인 승차면 1인당 2만 원 안팎입니다.",
                                  "Use the official rank only; about ₩20,000 each when four share."]},
    ("seoul", "seoul-airbus"): {"f": [9500, 17000]},
})
DELETE.add(("seoul", "seoul-sel-airtaxi"))
DROP_NAME.setdefault("taipei", []).append("牛肉麵(뉴러우몐)")

REVIEW = {
    ("lisbon", "lisbon-c064"): {"f": [120, 180], "tp": ["4시간 기사 포함, 팁 별도. 공식 요금표보다 앱 견적이 쌉니다.",
                                                 "Four hours with driver; tip extra. App quotes beat the official tariff."]},
    ("prague", "prague-c040"): {"f": [2000, 3000], "tp": ["4시간 기준, 공항 픽업 포함인지 확인하세요.",
                                                  "Four hours; confirm airport pickup is included."]},
}
PATCH.update(REVIEW)

# App-taxi partners actually used in each market (the generic Grab/Bolt/Uber line was wrong in Seoul, Bali…)
APPS = {
    "south-korea": ("카카오T·우버", "Kakao T / Uber"),
    "indonesia": ("그랩·고젝", "Grab / Gojek"),
    "mexico": ("우버·디디", "Uber / DiDi"),
    "singapore": ("그랩·고젝", "Grab / Gojek"),
    "vietnam": ("그랩·Be", "Grab / Be"),
    "thailand": ("그랩·볼트", "Grab / Bolt"),
    "japan": ("GO·우버", "GO / Uber"),
    "taiwan": ("우버·55688", "Uber / 55688"),
    "uae": ("우버·케림", "Uber / Careem"),
    "egypt": ("우버·케림", "Uber / Careem"),
    "morocco": ("우버·케림", "Uber / Careem"),
    "turkiye": ("비탁시·우버", "BiTaksi / Uber"),
    "india": ("우버·올라", "Uber / Ola"),
    "netherlands": ("볼트·우버", "Bolt / Uber"),
    "france": ("볼트·우버", "Bolt / Uber"),
    "spain": ("볼트·우버", "Bolt / Uber"),
    "portugal": ("볼트·우버", "Bolt / Uber"),
    "italy": ("프리나우·우버", "FreeNow / Uber"),
    "united-kingdom": ("볼트·우버", "Bolt / Uber"),
}
for _slug, _pair in [(s, p) for s, p in APPS.items()]:
    pass

# Wording the audit flagged as absolute or 100% certain.
TEXT_FIX = [
    ("100% 스캠", "대부분 호객 유인"),
    ("전부 위험", "상당수 위험"),
    ("거의 항상 거짓말", "자주 나오는 말"),
    ("전부 정식 기사가 아니다", "상당수 정식 기사가 아니다"),
    ("무조건 정액", "정액 요금이 원칙"),
    ("무조건", "원칙적으로"),
    ("100%", "대부분"),
]


def _round(v, cur):
    if cur in ("VND", "IDR"):
        return int(round(v / 1000.0) * 1000)
    if cur == "KRW":
        return int(round(v / 100.0) * 100)
    if cur == "JPY":
        return int(round(v / 10.0) * 10)
    if cur in ("EUR", "SGD", "USD", "GBP"):
        return round(v * 2) / 2
    if cur == "HUF":
        return int(round(v / 100.0) * 100)
    if cur in ("EGP", "THB", "TWD", "INR"):
        return int(round(v / 5.0) * 5)
    return float(round(v))


AIRPORT = re.compile(r"공항|airport|→ 시내|→ 다운타운|→ 메디나|시내로", re.I)
NOT_A_TAXI = re.compile(r"택시|taxi|버스|bus|기차|train|철도|rail|리무진|limousine|셔틀|shuttle|그랩|grab|우버|uber|모노레일|monorail|지하철|metro|subway|MRT|페리|ferry|보트|boat|라운지|lounge|보관|locker|스카이라이너|skyliner|공항철도|airport rail|푸니쿨라|funicular|익스프레스|express|N'EX|NEX|라피트|rapi:t", re.I)


def apply(c):
    slug = c["slug"]
    drop = {i for (s, i) in DROP if s == slug} | {i for (s, i) in DELETE if s == slug}
    names = set(DROP_NAME.get(slug, []))
    out = []
    for it in c["items"]:
        if it["id"] in drop or it["n"][0] in names:
            continue
        if (slug, it["id"]) in RECLASS:
            it["c"] = RECLASS[(slug, it["id"])]
            if it["c"] == "ticket":
                it["ic"] = "clock" if "라운지" in it["n"][0] or "보관" in it["n"][0] else "ticket"
        if (slug, it["id"]) in TOP:
            if TOP[(slug, it["id"])] is None:
                it.pop("top", None)
            else:
                it["top"] = TOP[(slug, it["id"])]
        if it["id"] == slug + "-app5" and c["countrySlug"] in APPS:
            it["s"] = list(APPS[c["countrySlug"]])
        if (slug, it["id"]) in NAME:
            nm, sb = NAME[(slug, it["id"])]
            it["n"], it["s"] = list(nm), list(sb)
        p = PATCH.get((slug, it["id"]))
        if p:
            if "n" in p:
                it["n"] = list(p["n"])
            if "s" in p:
                it["s"] = list(p["s"])
            if "tp" in p:
                it["tp"] = list(p["tp"])
            if "top" in p:
                if p["top"] is None:
                    it.pop("top", None)
                else:
                    it["top"] = p["top"]
            if "f" in p:
                lo, hi = _round(p["f"][0], c["cur"]), _round(p["f"][1], c["cur"])
                it["f"] = [lo, hi]
                if lo == hi:
                    it["cau"], it["rip"] = lo, lo
                else:
                    it["cau"] = max(_round(hi * 1.55, c["cur"]), hi)
                    it["rip"] = max(_round(hi * 2.3, c["cur"]), hi)
                it["ng"] = 0 if lo == hi else it.get("ng", 0)
        # a taxi row should say so, or the headline reads like a generic transfer —
        # but never invent "택시" for a train, bus, boat or shuttle row. City data
        # carries rail rows inside the transport category; appending the word here
        # is what once put a ¥1,150 JR fare under "공항 택시".
        nm = it["n"][0] + " " + it["n"][1]
        if (it["c"] == "taxi" and "→" in it["n"][0] and not NOT_A_TAXI.search(nm)
                and re.search(r"택시|taxi|툭툭|tuk|그랩|grab|우버|uber|볼트|bolt", nm, re.I)
                and not re.search(r"택시|taxi", nm, re.I)):
            it["n"] = [it["n"][0] + " 택시", it["n"][1] + " taxi"]
        # keep the "can I bargain?" flag honest after a rename
        it["fixed"] = 1 if it["f"][0] == it["f"][1] else 0
        if it["fixed"]:
            it["cau"] = it["rip"] = it["f"][1]
        if it["c"] == "taxi":
            it["ng"] = 0 if it["fixed"] else (1 if re.search(r"택시|taxi|툭툭|tuk|그랩|grab|호객", it["n"][0] + " " + it["n"][1], re.I) else it.get("ng", 0))
        # soften absolute wording everywhere
        for k in ("n", "s", "tg", "tp", "warn"):
            if k in it and isinstance(it[k], list):
                it[k] = [soft(x) for x in it[k]]
        out.append(it)
    c["items"] = out
    for k in ("warn",):
        c[k] = [soft(x) for x in c[k]]
    if isinstance(c.get("safety"), dict):
        s = c["safety"]
        s["note"] = [soft(x) for x in s.get("note", ["", ""])]
        for m in s.get("methods", []):
            for k in ("t", "h", "f"):
                if k in m:
                    m[k] = [soft(x) for x in m[k]]
    return c


def soft(x):
    for a, b in TEXT_FIX:
        x = x.replace(a, b)
    return x
