#!/usr/bin/env python3
# LocalVible build: validate data, emit data.js / citylist / search index / static pages / sitemap
import json, os, re, glob, html, shutil, sys, difflib

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "tools"))
try:
    import wherebuy
except Exception as _e:  # pragma: no cover
    print("WARN wherebuy not loaded:", _e); wherebuy = None
try:
    import v71
except Exception as _e:  # pragma: no cover
    print("WARN v71 not loaded:", _e); v71 = None

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, "data")
CATS = ["taxi", "fruit", "dining", "gift", "ticket", "mart"]
CAT_LABEL = {
    "taxi": ["🚕 택시·교통", "🚕 Transport"],
    "fruit": ["🥭 과일·시장", "🥭 Fruit & produce"],
    "dining": ["🍜 먹거리·식당", "🍜 Food & dining"],
    "gift": ["🎁 특산품·기념품", "🎁 Souvenirs"],
    "ticket": ["🎟️ 마사지·티켓", "🎟️ Tickets & services"],
    "mart": ["🏪 마트·편의점", "🏪 Mart & stores"],
}
LANGS = ["ko", "en"]
LOCALE = {"ko": "ko_KR", "en": "en_US"}
SITE = "https://worldlifepedia.github.io/Scamcheck"
NUM = {"THB": 0, "VND": 0, "IDR": 0, "KRW": 0, "JPY": 0, "HUF": 0, "TWD": 0, "CLP": 0}

def die(msg):
    print("ERROR:", msg); sys.exit(1)

DERIVED_DISABLED = [
    ("tissue", "mart", "tissue", ["휴대용 티슈 10팩", "Pocket tissues, 10 packs"], ["편의점", "Store"], 2.8, 4.6, ["10팩", "10 packs"], ["가방에 한 팩", "Keep one in your bag"]),
    ("wipes", "mart", "tissue", ["물티슈 20매", "Wet wipes, 20"], ["편의점", "Store"], 2.2, 3.4, ["20매", "20 sheets"], ["야시장에서 손 닦기", "Handy at night markets"]),
    ("sanitizer", "mart", "medicine", ["손소독제 50ml", "Hand sanitizer 50 ml"], ["약국·편의점", "Pharmacy"], 3.6, 5.4, ["50ml", "50 ml"], ["길거리 음식 전에", "Before street food"]),
    ("chocolate", "mart", "snack", ["초콜릿바", "Chocolate bar"], ["편의점", "Store"], 1.8, 2.8, ["1개", "1 bar"], ["기념품으로도", "Also a cheap gift"]),
    ("icecream", "mart", "ice", ["아이스크림 콘", "Ice cream cone"], ["편의점·노점", "Store / stall"], 2.2, 3.6, ["1개", "1 cone"], ["관광지 2배", "Double at sights"]),
    ("energy", "mart", "water", ["에너지드링크", "Energy drink"], ["편의점", "Store"], 2.6, 4.2, ["1캔", "1 can"], ["더위·장거리 이동", "Heat and long rides"]),
    ("soymilk", "mart", "water", ["두유 250ml", "Soy milk 250 ml"], ["편의점", "Store"], 1.6, 2.4, ["1팩", "1 pack"], ["아침 대용", "Cheap breakfast"]),
    ("adapter", "mart", "card", ["여행용 어댑터", "Travel adapter"], ["마트·전자상가", "Mart / electronics"], 9.0, 15.0, ["1개", "1 pc"], ["콘센트 모양 확인", "Check the plug type"]),
    ("painkiller", "mart", "medicine", ["진통제 10정", "Painkillers, 10"], ["약국", "Pharmacy"], 5.0, 8.5, ["10정", "10 tabs"], ["성분 확인", "Check the ingredient"]),
    ("mask", "mart", "shield", ["보건용 마스크 5매", "Face masks, 5"], ["편의점·약국", "Store / pharmacy"], 4.0, 7.0, ["5매", "5 pcs"], ["미세먼지·혼잡", "Dust and crowds"]),
]

KEYWORDS = {
 "app5": ["그랩", "앱 택시", "볼트", "우버"], "meter5": ["미터 택시"],
 "airbus": ["공항버스", "공항철도", "에어로버스", "리무진"], "transit": ["지하철", "메트로", "트램", "시내버스", "BTS", "MRT"],
 "daypass": ["1일권", "10회권"], "water": ["생수"], "water15": ["생수 1.5", "생수 2"],
 "soda": ["콜라"], "beer711": ["편의점 맥주", "창·싱하", "맥주 (편의점)"], "ramen": ["컵라면"],
 "sandwich": ["샌드위치"], "milk": ["우유"], "yogurt": ["요거트"], "sunscreen": ["선크림"],
 "mosquito": ["모기"], "sim": ["유심"], "laundry": ["세탁"], "umbrella": ["우산"],
 "coffee": ["아메리카노"], "meal": ["로컬 한 끼"], "beerbar": ["바 맥주"], "magnet": ["자석"],
 "snack": ["편의점 과자"], "short2": ["짧은 구간"], "locker": ["짐 보관"], "aircoffee": ["공항 커피"],
 "icecoffee": ["아이스커피"], "nighttaxi": ["심야 택시"], "tissue": ["티슈"], "wipes": ["물티슈"],
 "sanitizer": ["손소독"], "chocolate": ["초콜릿"], "icecream": ["아이스크림"], "energy": ["에너지드링크"],
 "soymilk": ["두유"], "adapter": ["어댑터"], "painkiller": ["진통제"], "mask": ["마스크"],
}

def dup(c, key):
    keys = KEYWORDS.get(key, [])
    if not keys: return False
    for i in c["items"]:
        n = i["n"][0]
        if any(k in n for k in keys): return True
    return False

DERIVED2_DISABLED = [
    ("locker", "ticket", "clock", ["짐 보관소 1일", "Luggage locker, 1 day"], ["역·공항", "Station / airport"], 3.2, 4.6, ["1일", "1 day"], ["큰 캐리어는 2배", "Large cases cost double"], "coffee"),
    ("aircoffee", "dining", "coffee", ["공항 커피", "Airport coffee"], ["출국장", "Departures"], 1.2, 1.6, ["1잔", "Per cup"], ["시내의 1.5~2배", "1.5–2× the city price"], "coffee"),
    ("icecoffee", "dining", "coffee", ["편의점 아이스커피", "Convenience iced coffee"], ["1잔", "Per cup"], 0.7, 1.0, ["1잔", "Per cup"], ["체인커피보다 싸다", "Cheaper than a chain"], "coffee"),
    ("nighttaxi", "taxi", "taxi", ["심야 택시 3km", "Late-night taxi, 3 km"], ["22시 이후", "After 22:00"], 1.15, 1.5, ["할증 포함", "Surcharge included"], ["미터 할증은 1회만", "One surcharge only"], "short2"),
]

# Measured 2026 shelf prices for the long-tail derived items (v3.3).
# The multiplier derivation anchors on the 500ml water high price, which is a
# convenience-store price in EUR/JPY, so small goods came out 1.5-3x too high there.
FIX = {
    ("bangkok", "energy"): (18, 35), ("bangkok", "soymilk"): (12, 22),
    ("bangkok", "painkiller"): (30, 70), ("bangkok", "mask"): (30, 60),
    ("bangkok", "locker"): (100, 200),
    ("da-nang", "energy"): (10000, 20000), ("da-nang", "soymilk"): (8000, 15000),
    ("da-nang", "painkiller"): (20000, 50000), ("da-nang", "mask"): (20000, 40000),
    ("da-nang", "sanitizer"): (20000, 40000), ("da-nang", "tissue"): (15000, 30000),
    ("da-nang", "wipes"): (12000, 24000), ("da-nang", "icecream"): (10000, 20000),
    ("da-nang", "locker"): (50000, 100000), ("da-nang", "aircoffee"): (35000, 55000),
    ("tokyo", "energy"): (190, 300), ("tokyo", "soymilk"): (90, 160),
    ("tokyo", "painkiller"): (600, 1100), ("tokyo", "mask"): (300, 600),
    ("tokyo", "tissue"): (330, 550), ("tokyo", "wipes"): (220, 400),
    ("tokyo", "sanitizer"): (400, 650), ("tokyo", "chocolate"): (160, 280),
    ("tokyo", "adapter"): (1000, 1800), ("tokyo", "locker"): (400, 800),
    ("tokyo", "aircoffee"): (550, 750), ("tokyo", "icecoffee"): (150, 280),
    ("paris", "energy"): (1.5, 2.6), ("paris", "soymilk"): (1.2, 2.2),
    ("paris", "painkiller"): (3.5, 7), ("paris", "mask"): (4, 8),
    ("paris", "tissue"): (3.5, 6.5), ("paris", "wipes"): (2.5, 4.5),
    ("paris", "sanitizer"): (2.5, 5), ("paris", "chocolate"): (1.5, 3.2),
    ("paris", "adapter"): (10, 20), ("paris", "icecream"): (2.5, 4.5),
    ("paris", "locker"): (5.5, 9.5), ("paris", "aircoffee"): (4.5, 6.5),
    ("paris", "icecoffee"): (2.5, 4),
    ("barcelona", "energy"): (1.5, 2.6), ("barcelona", "soymilk"): (1.2, 2.0),
    ("barcelona", "painkiller"): (2.5, 5), ("barcelona", "mask"): (3, 6),
    ("barcelona", "tissue"): (2.5, 4.5), ("barcelona", "wipes"): (2, 3.5),
    ("barcelona", "sanitizer"): (2.5, 4.5), ("barcelona", "chocolate"): (1.5, 2.8),
    ("barcelona", "adapter"): (8, 15), ("barcelona", "icecream"): (2.2, 3.8),
    ("barcelona", "locker"): (5.5, 9.5), ("barcelona", "aircoffee"): (3, 4.5),
}


def derived_price(c, key, lo, hi):
    """Measured override first, then currency rounding of the multiplier value."""
    fix = FIX.get((c["slug"], key))
    if fix: return fix
    if c["cur"] in ("EUR", "USD", "GBP", "SGD", "MAD", "AED", "TRY", "MXN"):
        return round(lo, 1), round(hi, 1)
    if c["cur"] in ("VND", "IDR", "KRW", "JPY", "HUF", "EGP", "INR", "CZK", "TWD"):
        return round(lo / 10) * 10, round(hi / 10) * 10
    return round(lo), round(hi)


def merge_derived(c, prices):
    pr = prices.get(c["slug"], {})
    base = (pr.get("water") or [0, 0])[1]
    for k, cat, ic, n, s, fl, fh, tg, tp, src in []:
        iid = f"{c['slug']}-{k}"
        if iid in {i['id'] for i in c['items']} or dup(c, k): continue
        b = (pr.get(src) or [0, 0])[1]
        if not b: continue
        lo, hi = derived_price(c, k, b * fl, b * fh)
        c["items"].append({"id": iid, "c": cat, "ic": ic, "n": n, "s": s, "f": [lo, hi], "cau": round(hi * 1.7, 1), "rip": round(hi * 2.3, 1), "tg": tg, "tp": tp, "ph": [], "si": 0, "std": 1})
    if not base: return c
    have = {i["id"] for i in c["items"]}
    for k, cat, ic, n, s, fl, fh, tg, tp in []:
        iid = f"{c['slug']}-{k}"
        if iid in have or dup(c, k): continue
        lo, hi = derived_price(c, k, base * fl, base * fh)
        c["items"].append({"id": iid, "c": cat, "ic": ic, "n": n, "s": s, "f": [lo, hi], "cau": round(hi * 2.0, 1), "rip": round(hi * 2.7, 1), "tg": tg, "tp": tp, "ph": [], "si": 0, "std": 1})
    return c

STD_SKIP = {"sunscreen", "mosquito", "umbrella", "laundry", "sandwich", "yogurt", "snack", "water", "water15", "soda", "beer711", "ramen", "milk", "sim"}


def merge_std(c, std, prices):
    """Add the shared standard items with city prices (data/std-prices.json)."""
    pr = prices.get(c["slug"], {})
    have = {i["id"] for i in c["items"]}
    for t in std:
        k = t["k"]
        if k in STD_SKIP: continue
        if k not in pr or dup(c, k): continue
        lo, hi = pr[k]
        if hi <= 0: continue
        iid = f"{c['slug']}-{k}"
        if iid in have: continue
        c["items"].append({
            "id": iid, "c": t["c"], "ic": t["ic"], "n": t["n"], "s": t["s"],
            "f": [lo, hi], "cau": round(hi * t["mul"][0], 2), "rip": round(hi * t["mul"][1], 2),
            "tg": t["tg"], "tp": t["tp"], "ph": [x for x in t.get("ph", []) if x in {p["id"] for p in c["phr"]}], "si": 0, "std": 1,
        })
    return c

# Popularity order inside each region (Korean travellers' demand, then item count).
# Keeps Bangkok/Da Nang/Tokyo above alphabetical neighbours such as Bali or Delhi.
POP = [
    "bangkok", "da-nang", "nha-trang", "tokyo", "osaka", "fukuoka", "kyoto", "sapporo", "taipei",
    "hanoi", "ho-chi-minh", "hong-kong", "macau", "shanghai", "beijing", "cebu", "kota-kinabalu",
    "phu-quoc", "chiang-mai", "guam", "singapore", "bali", "delhi", "phuket", "seoul",
    "paris", "barcelona", "london", "rome", "milan", "venice", "florence", "amsterdam", "prague",
    "lisbon", "budapest", "vienna", "munich", "madrid", "athens", "zurich", "istanbul",
    "dubai", "doha", "marrakech", "cairo",
    "new-york", "los-angeles", "honolulu", "sydney", "melbourne", "vancouver", "cancun",
]
POP_RANK = {s: i for i, s in enumerate(POP)}


FLAG = {
    "thailand": "🇹🇭", "vietnam": "🇻🇳", "japan": "🇯🇵", "taiwan": "🇹🇼", "singapore": "🇸🇬",
    "france": "🇫🇷", "spain": "🇪🇸", "united-kingdom": "🇬🇧", "italy": "🇮🇹", "netherlands": "🇳🇱",
    "czechia": "🇨🇿", "portugal": "🇵🇹", "hungary": "🇭🇺", "turkiye": "🇹🇷", "uae": "🇦🇪",
    "morocco": "🇲🇦", "egypt": "🇪🇬", "united-states": "🇺🇸", "mexico": "🇲🇽", "india": "🇮🇳",
    "indonesia": "🇮🇩", "south-korea": "🇰🇷",
    "hong-kong": "🇭🇰", "macau": "🇲🇴", "china": "🇨🇳", "philippines": "🇵🇭", "malaysia": "🇲🇾",
    "austria": "🇦🇹", "switzerland": "🇨🇭", "germany": "🇩🇪", "greece": "🇬🇷", "qatar": "🇶🇦",
    "australia": "🇦🇺", "canada": "🇨🇦",
}

# Photo key for the 1,700+ items.  Specific dishes first, then category fallbacks.
IMG_RULES = [
    (r"망고 스티키|mango sticky", "mangosticky"),
    (r"팟타이|pad thai", "padthai"), (r"팟카파오|pad kra", "padthai"),
    (r"쏨땀|솜땀|som tam|somtam", "sontam"), (r"똠얌|똠카|tom yum|tom kha", "thaicurry"),
    (r"굴라시|goulash", None), (r"논라|conical hat|non la", None),
    (r"카레|curry", "curryrice"), (r"카오만가이|치킨라이스|chicken rice|껐m가|하이난", "chickenrice"),
    (r"반미|bánh mì|banh mi", "banhmi"), (r"포보|phở|pho\b", "pho"),
    (r"미꽝|mi quang", "miquang"), (r"분짜|bun cha", "buncha"),
    (r"반쎄오|banh xeo", "banhxeo"), (r"춘권|spring roll|짜지오|고이꾸온|반꾸온", "springroll"),
    (r"락사|laksa", "laksa"), (r"칠리크랩|chili crab", "chilicrab"),
    (r"카야|kaya", "kayatoast"), (r"바쿠테|bak kut", "bak kut teh"),
    (r"사테|satay", "satay"), (r"로티|roti", "roti"),
    (r"타코야키|takoyaki", "takoyaki"), (r"오코노미야키|okonomiyaki", "okonomiyaki"),
    (r"야키토리|yakitori|닭꼬치|꼬치", "yakitori"), (r"스시|초밥|sushi", "sushi"),
    (r"라멘|ramen", "ramen"), (r"우동|udon", "udon"), (r"소바|soba", "soba"),
    (r"돈카츠|tonkatsu", "tonkatsu"), (r"텐동|텐푸라|tempura|튀김", "tempura"),
    (r"규동|gyudon|불고기|beef bowl", "beefnoodle"), (r"야키니쿠|yakiniku|삼겹살|갈비|고기", "yakiniku"),
    (r"오니기리|onigiri|도시락|bento", "onigiri"), (r"만두|교자|gyoza|딤섬|dim sum|샤오롱", "dimsum"),
    (r"루러우|lu rou", "luroufan"), (r"牛肉麵|뉴러우몐|beef noodle", "beefnoodle"),
    (r"버블티|bubble tea", "bubbletea"), (r"타이 아이스티|타이티|thai tea|차 담", "thaitea"),
    (r"에그 커피|egg coffee", "eggcoffee"), (r"코코넛 커피|coconut coffee", "coffee"),
    (r"카페|커피|coffee|\blatte\b|americano", "coffee"),
    (r"에스프레소|에sua|쓰어다", "vncoffee"),
    (r"맥주|비어|beer|하이볼|사케|sake|소주|상그리아|sangria|카바|cava|와인|wine|베르무트", None),
    (r"아이스크림|ice cream|젤라토|gelato|빙수|셰이크|스무디|smoothie|아이스", "icecream"),
    (r"마카롱|macaron", "macaron"), (r"크루아상|croissant", "croissant"),
    (r"바게트|baguette", "baguette"), (r"치즈|cheese", "cheese"),
    (r"파에야|paella|해산물밥|해물밥", "paella"), (r"하몽|jamon|초리조|chorizo", "ham"),
    (r"올리브 오일|olive oil", "oliveoil"), (r"추로스|churros", "churros"),
    (r"타파스|tapas", "tapas"), (r"감바스|gambas|새우|해산물|seafood|오징어|가리비|게 1kg|게 구이|꽃게|\bcrab\b|랍스터|굴 구이|굴 3개|굴 6개|oyster", "seafood"),
    (r"딸기|strawberry", "strawberry"), (r"샤인머스캣|포도|grape", "grape"),
    (r"망고|mango", "mango"), (r"두리안|durian", "durian"),
    (r"코코넛 ?오일|coconut ?oil", None), (r"코코넛|coconut", "coconut"),
    (r"바나나|banana", "banana"), (r"수박|watermelon", "watermelon"),
    (r"파인애플|pineapple", "pineapple"), (r"망고스틴|mangosteen", "mangosteen"),
    (r"람부탄|rambutan|리치|lychee", "rambutan"), (r"구아바|guava", "guava"),
    (r"용과|dragon fruit|dragonfruit", "dragonfruit"), (r"파파야|papaya", "papaya"),
    (r"복숭아|peach", "peach"), (r"사과|apple", "apple"), (r"멜론|melon", "melon"),
    (r"귤|오렌지|orange|주스|juice", "orange"),
    (r"피시소스|fish sauce|누옥맘", "fishsauce"), (r"칠리|chili|고추장|머스터드|향신료|spice|사프란", "spice"),
    (r"실크|silk|스카프|손수건|후로시키|유카타|원단|넥타이", "silk"),
    (r"향|incense", "incense"), (r"자석|magnet", "magnet"), (r"엽서|postcard", "postcard"),
    (r"열쇠고리|키링|keychain", "keychain"), (r"티셔츠|t-shirt|유니폼|모자(?!이크)|\bhat\b", "tshirt"),
    (r"가방|bag|바구니|파우치|에코백|슬링", "bag"),
    (r"원두|coffee bean|커피콩", "coffeebeans"), (r"캐슈|cashew", "cashew"),
    (r"건망고|dried mango", "driedmango"), (r"꿀|honey|잼|jam", "honey"),
    (r"말차|matcha|녹차|차\b|tea|홍차", "tea"), (r"라면|noodle cup|컵라면", "instant"),
    (r"유심|sim", "sim"), (r"마사지|massage", "massage"),
    (r"과일|fruit", "fruitmarket"),
    (r"(?<![가-힣])물(?![가-힣])|생수|water", "water"),
    # v7.0 — goods and sights that used to fall back to an icon (or to the wrong photo)
    (r"부채|fan\b|folding fan", "fan"),
    (r"젓가락|chopsticks", "chopsticks"),
    (r"찻잔|다기|teacup", "teacup"),
    (r"도자기|자기\b|pottery|ceramic", "pottery"),
    (r"목각|목공예|wood ?carv", "woodcarving"),
    (r"바틱|batik", "batik"),
    (r"대추야자|dates?\b", "dates"),
    (r"올리브|olive", "olive"),
    (r"초콜릿|chocolate", "chocolate"),
    (r"아르간|argan", "arganoil"),
    (r"바구니|basket", "basket"),
    (r"인형|marionette|puppet|닌교", "puppet"),
    (r"비누|soap", "soap"),
    (r"양초|candle", "candle"),
    (r"주얼리|jewel|은 장신구|금 장신구|necklace|귀걸이", "jewelry"),
    (r"에센셜|essential oil", "essentialoil"),
    (r"석류|pomegranate", "pomegranate"),
    (r"포멜로|pomelo", "pomelo"),
    (r"패션프루트|passion ?fruit", "passionfruit"),
    (r"롱안|longan", "longan"),
    (r"잭프루트|jackfruit", "jackfruit"),
    (r"스타프루트|star ?fruit|카람볼라", "starfruit"),
    (r"타마린드|tamarind", "tamarind"),
    (r"사탕수수|sugarcane", "sugarcane"),
    (r"코코넛 ?워터|코코넛 ?주스|coconut water", "coconutwater"),
    (r"스무디|smoothie", "smoothie"),
    (r"샐러드|salad", "salad"),
    (r"샌드위치|sandwich", "sandwich"),
    (r"버거|햄버거|burger", "burger"),
    (r"케이크|cake", "cake"),
    (r"페이스트리|pastry|scone|스콘", "pastry"),
    (r"훠궈|hot ?pot|샤브샤브", "hotpot"),
    (r"만두|교자|gyoza|dumpling", "dumpling"),
    (r"꼬치|skewer|사테|satay", "skewer"),
    (r"(?<![가-힣])밥|rice bowl|볶음밥|fried rice", "rice"),
    (r"국수|noodle(?! cup)|누들", "noodle"),
    (r"모스크|mosque|masjid", "masjid"),
    (r"박물관|museum|미술관|gallery", "museum"),
    (r"유람선|크루즈|cruise", "cruise"),
    (r"온천|onsen|hot spring|노천탕", "hotspring"),
    (r"스쿠버|diving|다이빙", "diving"),
    (r"스노클|snorkel", "snorkeling"),
    (r"카약|kayak|래프팅", "kayak"),
    (r"케이블카|cable ?car|로프웨이", "cablecar"),
    (r"동물원|zoo\b", "zoo"),
    (r"수족관|아쿠아리움|aquarium", "aquarium"),
    (r"경기장|stadium|아레나", "stadium"),
    (r"스파|\bspa\b", "spa"),
]
BEER_IMG = (r"맥주|비어|beer|하이볼|사이더", "beer")
WINE_IMG = (r"사케|sake|소주|상그리아|sangria|카바|cava|와인|wine|베르무트|칵테일", "wine")


def img_for(it):
    """A photo only when it truly shows this item. No category fallbacks.

    v5.0: the old fallback painted one street-food photo on every unmatched item
    (gazpacho, croquetas and bocadillo all got the hot-dog cart). Items without
    their own photo now get a type icon instead.
    """
    if it.get("im"):
        return it["im"]
    # A supermarket row shows the packaged product or nothing: a name match here used
    # to put a grilled-beef photo on raw beef, so mart rows only use the curated key.
    if it.get("c") == "mart":
        return ""
    txt = (it["n"][0] + " " + it["n"][1]).lower()
    for pat, key in (BEER_IMG, WINE_IMG):
        if re.search(pat, txt):
            return key
    for pat, key in IMG_RULES:
        if re.search(pat, txt):
            return key or ""
    return ""


def resolve_img(it):
    """Use the stored key only when that file exists; otherwise re-match by name."""
    def ok(key):
        return key and os.path.exists(os.path.join(ROOT, "img", "items", str(key) + "-160.jpg"))
    im = img_for(it)
    if ok(im):
        return im
    if it.get("im"):
        probe = dict(it); probe["im"] = ""
        im2 = img_for(probe)
        if ok(im2):
            return im2
    return ""


def icon_for(it):
    """Type icon used when the item has no photo of its own."""
    txt = (it["n"][0] + " " + it["n"][1]).lower()
    cat = it["c"]
    if cat == "mart":
        return "market"
    if cat == "taxi":
        if re.search(r"페리|ferry|보트|boat|크루즈|cruise|유람선|수상택시|water taxi|아브라|abra|갠트|gondola", txt): return "boat"
        if re.search(r"바이크|bike|자전거|bicycle|오토바이|스쿠터|scooter", txt): return "bike"
        if re.search(r"지하철|메트로|metro|subway|기차|train|철도|rail|트램|tram|bts|mrt|공항철도|airport rail|케이블카|cable car|모노레일", txt): return "train"
        if re.search(r"버스|bus|셔틀|shuttle|송태우|songthaew|미니밴|minivan|코치|coach|버너|van\b", txt): return "bus"
        if re.search(r"공항|airport", txt) and not re.search(r"버스|bus|철도|rail", txt): return "taxi"
        return "taxi"
    if cat == "ticket":
        if re.search(r"마사지|massage|스파|spa|온천|sauna|사우나", txt): return "massage"
        if re.search(r"투어|tour|크루즈|cruise|보트|boat|페리|ferry|승마|horse", txt): return "boat" if re.search(r"보트|boat|페리|ferry|크루즈|cruise", txt) else "ticket"
        if re.search(r"박물관|museum|미술관|gallery|전시|exhibition", txt): return "gem"
        if re.search(r"사원|신사|temple|shrine|궁|palace|성당|cathedral|basilica|교회|church|유적|ruins|요새|castle", txt): return "temple"
        return "ticket"
    if cat == "gift":
        if re.search(r"향|incense|차\b|tea|커피|coffee|원두", txt): return "gift"
        return "gift"
    if cat == "dining":
        if re.search(r"커피|coffee|라떼|latte|에스프레소|espresso|아메리카노|americano|(?<![가-힣])차(?![가-힣])|\btea\b|말차|matcha", txt): return "coffee"
        if re.search(r"맥주|beer|사케|sake|소주|와인|wine|칵테일|cocktail|하이볼|위스키|whisky|럼|rum", txt): return "beer"
        if re.search(r"아이스크림|ice cream|젤라토|gelato|빙수|디저트|dessert|케이크|cake|푸딩|pudding|와플|waffle", txt): return "ice"
        return "food"
    # fruit / street-food category
    if re.search(r"망고|mango|두리안|durian|코코넛|coconut|파인애플|pineapple|바나나|banana|수박|watermelon|딸기|strawberry|포도|grape|용과|dragon|파파야|papaya|오렌지|orange|과일|fruit|리치|lychee|람부탄|rambutan|망고스틴|mangosteen|귤|tangerine|사과|apple|배\b|pear|복숭아|peach|자두|plum", txt): return "fruit"
    if re.search(r"아이스크림|ice cream|젤라토|gelato|빙수|디저트|dessert|케이크|cake|와플|waffle|도넛|donut|쿠키|cookie|푸딩|pudding|타르트|tart", txt): return "ice"
    if re.search(r"맥주|beer|사케|sake|소주|와인|wine|칵테일|cocktail", txt): return "beer"
    if re.search(r"커피|coffee|라떼|latte|(?<![가-힣])차(?![가-힣])|\btea\b", txt): return "coffee"
    return "food"


# ---- v5.0 city catalogue -------------------------------------------------
# data/catalog/<slug>.json holds hand-curated local items:
#   [ko name, en name, venue, fair_low, fair_high, unit?, img?, tip_ko?, tip_en?]
# venue letter picks the subtitle, category and venue level.
VENUE = {
    "s": (["길거리·노점", "Street stall"], "fruit", "street", ["1개", "Each"]),
    "n": (["야시장", "Night market"], "fruit", "street", ["1개", "Each"]),
    "m": (["재래시장", "Local market"], "fruit", "street", ["1kg", "Per kg"]),
    "f": (["푸드트럭", "Food truck"], "fruit", "street", ["1개", "Each"]),
    "r": (["로컬 식당", "Local restaurant"], "dining", "local", ["1인분", "Per person"]),
    "c": (["카페", "Cafe"], "dining", "local", ["1잔", "Per cup"]),
    "b": (["바·이자카야", "Bar / izakaya"], "dining", "local", ["1인분", "Per person"]),
    "g": (["식료품점", "Grocery"], "dining", "local", ["1개", "Each"]),
    "t": (["관광지", "At the sights"], "ticket", "tourist", ["1인", "Per person"]),
    "p": (["공항", "Airport"], "taxi", "tourist", ["편도", "One way"]),
    "h": (["호텔·리조트", "Hotel / resort"], "dining", "tourist", ["1인분", "Per person"]),
    "q": (["상점·기념품", "Shop / souvenir"], "gift", "local", ["1개", "Each"]),
    "d": (["백화점", "Department store"], "gift", "local", ["1개", "Each"]),
    "x": (["택시", "Taxi"], "taxi", "", ["편도", "One way"]),
    "u": (["대중교통", "Public transport"], "taxi", "", ["1인", "Per person"]),
    "v": (["배·페리", "Boat / ferry"], "taxi", "", ["1인", "Per person"]),
    "k": (["투어·입장권", "Tour / ticket"], "ticket", "tourist", ["1인", "Per person"]),
}
VENUE_TIP = {
    "street": ["현지인 표준가, 흥정 가능", "Local norm; haggling is normal"],
    "local": ["메뉴판·현지 표준가", "Menu price, local norm"],
    "tourist": ["관광지 기준, 2배까지 부른다", "Sightseeing premium, up to 2x"],
    "": ["공식 요금·앱 견적 기준", "Official fare or app quote"],
}
CATALOG_FALLBACK_TIP = {
    "fruit": VENUE_TIP["street"], "dining": VENUE_TIP["local"],
    "ticket": VENUE_TIP["tourist"], "gift": ["시장·상점가 기준", "Market or shop price"],
    "taxi": VENUE_TIP[""],
}


def merge_catalog(c, rows):
    have = {i["id"] for i in c["items"]}
    names = {re.sub(r"[^0-9a-z가-힣]", "", i["n"][0].lower()) for i in c["items"]}
    def rnd(v):
        if c["cur"] in ("VND", "IDR"):
            return int(round(v / 1000.0) * 1000)
        if c["cur"] == "KRW":
            return int(round(v / 100.0) * 100)
        if c["cur"] == "JPY":
            return int(round(v / 10.0) * 10)
        if c["cur"] in ("EUR", "SGD", "USD", "GBP"):
            return round(v * 2) / 2
        return float(round(v))
    added = 0
    for idx, r in enumerate(rows):
        ko, en, ven = r[0], r[1], r[2]
        lo, hi = float(r[3]), float(r[4])
        if ven not in VENUE:
            die(f"catalog {c['slug']}: bad venue {ven!r} on {ko}")
        sub, cat, vl, unit = VENUE[ven]
        norm = re.sub(r"[^0-9a-z가-힣]", "", ko.lower())
        if norm in names or hi <= 0:
            continue
        unit_pair = unit
        img = ""
        tip = None
        rest = list(r[5:])
        if rest and isinstance(rest[0], str):
            if "|" in rest[0]:
                a, b = rest[0].split("|", 1)
                unit_pair = [a.strip(), b.strip()]
            elif rest[0]:
                img = rest[0]
            rest = rest[1:]
        if len(rest) >= 2 and rest[0] and rest[1]:
            tip = [rest[0], rest[1]]
        lo, hi = rnd(lo), rnd(hi)
        if hi < lo:
            hi = lo
        cau, rip = max(rnd(hi * 1.55), hi), max(rnd(hi * 2.3), hi)
        iid = "%s-c%03d" % (c["slug"], idx)
        while iid in have:
            iid += "x"
        it = {
            "id": iid, "c": cat, "n": [ko, en], "s": list(sub), "f": [lo, hi],
            "cau": cau, "rip": rip, "tg": list(unit_pair),
            "tp": tip or list(CATALOG_FALLBACK_TIP[cat]),
            "ph": [], "si": 0, "vl": vl, "v5": 1,
        }
        if img:
            it["im"] = img
        c["items"].append(it)
        have.add(iid); names.add(norm); added += 1
    return c, added


def merge_expand(c, rows):
    """Add the v4 catalogue rows (already priced in the city's currency)."""
    have = {i["id"] for i in c["items"]}
    names = {re.sub(r"[^0-9a-z가-힣]", "", i["n"][0].lower()) for i in c["items"]}
    phids = {p["id"] for p in c["phr"]}
    def rnd(v):
        if c["cur"] in ("VND", "IDR"):
            return int(round(v / 1000.0) * 1000)
        if c["cur"] == "KRW":
            return int(round(v / 100.0) * 100)
        if c["cur"] == "JPY":
            return int(round(v / 10.0) * 10)
        if c["cur"] in ("EUR", "SGD", "USD", "GBP"):
            return round(v * 2) / 2
        return float(round(v))
    for r in rows:
        (key, cat, ic, ko, en, sk, se, lo, hi, tko, ten, pko, pen, im, ph, mlo, mhi) = r
        iid = "%s-%s" % (c["slug"], key)
        norm = re.sub(r"[^0-9a-z가-힣]", "", ko.lower())
        if iid in have or norm in names or hi <= 0:
            continue
        lo, hi = rnd(lo), rnd(hi)
        if hi < lo:
            hi = lo
        cau, rip = max(rnd(hi * mlo), hi), max(rnd(hi * mhi), hi)
        c["items"].append({
            "id": iid, "c": cat, "ic": ic, "n": [ko, en], "s": [sk, se], "f": [lo, hi],
            "cau": cau, "rip": rip, "tg": [tko, ten], "tp": [pko, pen],
            "ph": [ph] if ph in phids else [], "si": 0, "im": im, "v4": 1,
        })
        have.add(iid); names.add(norm)
    return c


def metrics_of(c):
    """Three labelled reference prices per city — the real route, never a blended guess."""
    want = [
            ("meal", "-meal", ("한 끼 식사", "One meal"), (r"로컬 한 끼|local meal",))]
    out = []
    h = air_headline(c)
    t = h["n"][0]
    if "공항버스·공항철도" in t:
        label = ("공항 교통", "Airport transport")
    elif re.search(r"택시|taxi", t):
        label = ("공항 택시", "Airport taxi")
    elif re.search(r"버스|bus|리무진|limousine|셔틀|shuttle|플라이어웨이|flyaway", t):
        label = ("공항 버스", "Airport bus")
    elif re.search(r"지하철|메트로|metro|subway|기차|train|철도|rail|라피트|스카이라이너|N'EX|모노레일|ARL|공항철도", t):
        label = ("공항 철도", "Airport rail")
    else:
        label = ("공항→시내", "Airport to city")
    out.append({"k": "air", "n": list(label), "f": h["f"]})
    for key, suffix, label, pats in want:
        it = next((i for i in c["items"] if i["id"] == c["slug"] + suffix), None)
        if not it:
            it = next((i for i in c["items"] if any(re.search(p, i["n"][0] + " " + i["n"][1], re.I) for p in pats)), None)
        if not it:
            continue
        out.append({"k": key, "n": list(label), "f": it["f"]})
    # v8.0: the third card is a Big Mac, not a coffee — one item every city sells at a
    # posted price, so the number is comparable across the list and the home baseline.
    bm = c.get("bigmac") or {}
    if bm.get("local"):
        out.append({"k": "bigmac", "n": ["빅맥", "Big Mac"], "f": [bm["local"], bm["local"]]})
    return out


def classify(c):
    """Venue level for food items and whether the price is quoted / negotiable."""
    for it in c["items"]:
        it.pop("vl", None); it.pop("ng", None)
        cat = it["c"]
        txt = " ".join(list(it["n"]) + list(it["s"]) + [str(x) for x in it.get("tg", [])])
        vl = ""
        if cat in ("fruit", "dining"):
            if re.search(r"관광|tourist|공항|airport|몰|mall|호텔|hotel|리조트|resort|전망|rooftop|백화점|department|공연장|venue", txt, re.I):
                vl = "tourist"
            elif re.search(r"노점|야시장|시장|포장마차|stall|night market|market|street|푸드트럭|food truck|편의점|convenience", txt, re.I):
                vl = "street"
            elif cat == "fruit" and not re.search(r"카페|cafe|레스토랑|restaurant|식당|shop", txt, re.I):
                vl = "street"
            else:
                vl = "local"
        it["vl"] = vl
        ng = False
        if cat == "taxi":
            quoted = re.search(r"택시|taxi|툭툭|tuk|오토바이|motorbike|보트|boat|호객|투어|tour|미터", txt, re.I)
            fixed = re.search(r"지하철|metro|subway|버스|bus|BTS|MRT|기차|train|철도|rail|패스|pass|1일권|tram|페리|ferry", txt, re.I)
            ng = bool(quoted) and not bool(fixed)
        elif cat == "fruit":
            ng = not re.search(r"편의점|convenience", txt, re.I)
        elif cat == "dining":
            ng = bool(re.search(r"무게|1kg|\bkg\b|시장가|market price|해산물|seafood|게\b|crab|랍스터|lobster|전골|hotpot", txt, re.I))
        elif cat == "gift":
            ng = not re.search(r"백화점|department|몰|mall|공항|airport|정품|체인", txt, re.I)
        elif cat == "ticket":
            ng = bool(re.search(r"투어|tour|리셀|resale|툭툭|tuk|호객", txt, re.I))
        it["ng"] = 1 if ng else 0
        # A single listed price has no bargaining step — the app must never offer "negotiate".
        it["fixed"] = 1 if it["f"][0] == it["f"][1] else 0
    return c


ICONIC = {
    "bangkok": [r"팟타이|pad thai", r"망고 스티키|mango sticky"],
    "phuket": [r"팟타이|pad thai", r"해산물 1kg|seafood, 1 kg"],
    "da-nang": [r"반미|bánh mì", r"까오러우|cao lau"],
    "nha-trang": [r"반칸|banh canh", r"분짜까|bun cha ca"],
    "hanoi": [r"쌀국수 한 그릇|pho", r"분짜|bun cha"],
    "ho-chi-minh": [r"쌀국수 한 그릇|pho", r"반미|bánh mì"],
    "tokyo": [r"라멘|ramen", r"스시|sushi"],
    "osaka": [r"타코야키|takoyaki", r"오코노미야키|okonomiyaki"],
    "fukuoka": [r"라멘|ramen", r"오코노미야키|okonomiyaki"],
    "taipei": [r"牛肉麵|뉴러우몐|beef noodle", r"망고 빙수|mango shaved"],
    "singapore": [r"치킨라이스|chicken rice", r"칠리크랩|chili crab"],
    "paris": [r"크루아상|croissant", r"크레페|crepe"],
    "barcelona": [r"빠에야|paella", r"타파스|tapas"],
    "seoul": [r"광장시장|gwangjang", r"치킨|chicken"],
}


def add_venue_variants(c):
    """Retired in v5.0: the "· 관광지" copies read as duplicate rows."""
    return c
    for pat in ICONIC.get(c["slug"], []):
        base = next((i for i in c["items"] if i["c"] in ("fruit", "dining") and i.get("vl") != "tourist"
                     and re.search(pat, i["n"][0] + " " + i["n"][1], re.I)), None)
        if not base:
            continue
        if c["cur"] in ("VND", "IDR"):
            f = [int(round(base["f"][0] * 1.9 / 1000) * 1000), int(round(base["f"][1] * 1.9 / 1000) * 1000)]
        elif c["cur"] == "JPY":
            f = [int(round(base["f"][0] * 1.9 / 10) * 10), int(round(base["f"][1] * 1.9 / 10) * 10)]
        elif c["cur"] in ("EUR", "SGD", "USD", "GBP"):
            f = [round(base["f"][0] * 1.9 * 2) / 2, round(base["f"][1] * 1.9 * 2) / 2]
        else:
            f = [int(round(base["f"][0] * 1.9)), int(round(base["f"][1] * 1.9))]
        iid = base["id"] + "-tourist"
        if any(i["id"] == iid for i in c["items"]):
            continue
        c["items"].append({
            "id": iid, "c": base["c"], "ic": base.get("ic"), "n": [base["n"][0] + " · 관광지", base["n"][1] + " · tourist"],
            "s": ["관광지·쇼핑몰 식당 · 1인", "Tourist / mall restaurant · per person"],
            "f": f, "cau": round(f[1] * 1.4, 2), "rip": round(f[1] * 1.9, 2),
            "tg": ["1인", "Per person"], "tp": ["같은 음식이 노점·로컬 식당에서는 절반 이하입니다", "The same dish costs half or less at a stall or local shop"],
            "ph": base.get("ph", []), "si": 0, "im": base.get("im"), "v4": 1, "vl": "tourist", "ng": 0,
        })
    return c


BANNED_ITEM = re.compile(r"선크림|진통제|보건용 마스크|손소독|물티슈|휴대용 티슈|여행용 어댑터|모기 기피|계산서 자릿수|\bbill\b|dinner for two|장바구니|shopping haul|쇼핑 목록", re.I)
RENAME = {"껐m가(닭밥)": "껌가(닭밥)", " pork chop rice": "Pork chop rice", "Pork chop rice": "Pork chop rice"}
DROP_NAME = re.compile(r"^샌드위치$|^Sandwich$|^타미야 샌드위치$|^팔라펠 샌드위치$|^Falafel sandwich$|델리 샌드위치|파스트라미 샌드위치|Deli sandwich|Pastrami sandwich", re.I)


def canon_name(n):
    # keep what is inside parentheses: "(N'EX)" and "(정액 택시)" are different products
    s = re.sub(r"\(([^)]*)\)", r" \1 ", n).lower()
    s = re.sub(r"[0-9]+(?:\.[0-9]+)?\s*(?:kg|g|ml|l|개|장|접시|그릇|인|명|잔|병|팩|봉|미|입|pc|pcs|piece|pieces)?", "", s)
    s = re.sub(r"[^0-9a-z가-힣]", "", s)
    return s


QUAL = re.compile(r"(1인분|1인|1개|2인|60분|1시간|30분|500g|200g|100g|1kg|1병|1잔|1장|1세트|1팩|1통|1봉|관광지|현지가|정찰제|기념품|메뉴판|· 관광지)")
KEEP_APART = [("택시", ""), ("발마사지", "마사지"), ("48시간", "72시간"), ("24시간", "48시간"), ("24시간", "72시간"), ("앱", "택시"), ("쌀국수 보", "쌀국수 가"), ("미고렝", "바미"),
              ("칙킨", "사테"), ("슬링", "키트"), ("갈비", "닭갈비"), ("가든스", "온실"), ("택시", "버스"), ("관광", "")]


def _core(name):
    x = re.sub(r"[^0-9a-z가-힣]", "", QUAL.sub("", name.lower()))
    return x


def _keep_apart(a, b):
    for x, y in KEEP_APART:
        if (x in a) != (x in b):
            return True
    return False


NUMTOK = re.compile(r"(\d+)\s*(시간|일|회|개|kg|g|ml|L|장|병|잔|인|명|팩|봉|송이|통|컵|마리|꼬치|접시|그릇|판)")


def _nums(name):
    return sorted(NUMTOK.findall(name))


def cleanup(c):
    drop = DEDUPE.get(c["slug"], set())
    out, seen, cores = [], {}, []
    for it in c["items"]:
        if it["n"][0] in drop:
            continue
        for k, v in RENAME.items():
            if it["n"][0] == k:
                it["n"][0] = v
        name = it["n"][0] + " " + it["n"][1]
        if BANNED_ITEM.search(name) or DROP_NAME.search(it["n"][0]) or DROP_NAME.search(it["n"][1]):
            continue
        # A mart row is the supermarket price of a product the market list may also
        # carry (치즈 200g vs 체다 치즈 200g). Both are useful; never fuzzy-drop it.
        if it["c"] == "mart":
            out.append(it)
            continue
        key = canon_name(it["n"][0])
        if key and key in seen:
            # "48시간권" and "72시간권" are different passes, not one item twice
            if _nums(it["n"][0]) == _nums(seen[key]):
                continue
        seen[key] = it["n"][0]
        core = _core(it["n"][0])
        dup = None
        if core and len(core) >= 3:
            for prev_core, prev_name in cores:
                if abs(len(prev_core) - len(core)) > 6:
                    continue
                r = difflib.SequenceMatcher(None, prev_core, core).ratio()
                contained = (prev_core in core or core in prev_core) and abs(len(prev_core) - len(core)) <= 4 and min(len(core), len(prev_core)) >= 4
                if (r >= 0.85 or contained) and not _keep_apart(it["n"][0], prev_name):
                    dup = prev_name
                    break
        if dup:
            continue
        cores.append((core, it["n"][0]))
        out.append(it)
    c["items"] = out
    return c


DEDUPE = {}
_pd = os.path.join(DATA, "dedupe.json")
if os.path.exists(_pd):
    _raw = json.load(open(_pd, encoding="utf-8"))
    DEDUPE = {k: set(v) for k, v in _raw.items() if not k.startswith("_")}


def load():
    """data/cities/*.json is the one source. It holds every item, scam, tip and phrase;
    both packs/*.json (the app) and ko|en/**/index.html (search) are built from it."""
    meta = json.load(open(os.path.join(DATA, "meta.json"), encoding="utf-8"))
    cities = []
    for p in sorted(glob.glob(os.path.join(DATA, "cities", "*.json"))):
        c = json.load(open(p, encoding="utf-8"))
        c["safety"]["count"] = len(c["safety"].get("methods") or [])
        for it in c["items"]:
            it["im"] = resolve_img(it)
            it["ic"] = icon_for(it)
        cleanup(c)
        classify(c)
        _air = next((x for x in metrics_of(c) if x["k"] == "air"), None)
        AIR_TAXI[c["slug"]] = air_taxi_of(c, (_air["n"][0] + " " + _air["n"][1]) if _air else None)
        if v71:
            v71.apply(c)
        # the unit tag must be a unit, not a pricing mode or a repeated price
        MODE = re.compile(r"현지가|정찰제|고정 요금|앱 고정가|타기 전|미터|기념품 기본|점심 기준|카페 기준|교통카드|공식 요금|정가|무시|전액|흥정|가격표|총액", re.I)
        PRICEY = re.compile(r"\d[\d,.]*\s*(밧|엔|원|동|루피|리라|디르함|파운드|달러|유로|페소|바트|baht|yen|won|rupee|dirham|lira|pound|dollar|euro|peso|AED|THB|JPY|KRW|VND|EGP|INR|TWD|CZK|HUF|MAD|TRY|MXN)|\d+\s*[~–-]\s*\d+", re.I)
        for it in c["items"]:
            tg = it.get("tg") or ["", ""]
            curated = (tg[0] or "").strip()
            name_unit = UNIT_RE.findall(it["n"][0])
            # the unit printed in the item name wins; a curated unit is kept only when
            # the name has none and the tag really is a unit (not "현지가"/"1,200밧").
            curated_ok = curated in UNIT_EN
            if name_unit or not curated_ok:
                it["tg"] = [unit_of(it, c, 0), unit_of(it, c, 1)]
            else:
                it["tg"] = [curated, UNIT_EN[curated]]
        if wherebuy:
            for it in c["items"]:
                # named rule > a hand-written tip on a v9 row > the city/category default
                wt = (wherebuy.specific(it, c["slug"], it["c"])
                      or (it.get("wt") if it.get("wtown") else None)
                      or wherebuy.pick(it, c["slug"], it["c"]))
                if wt:
                    it["wt"] = wt
                else:
                    it.pop("wt", None)
        cities.append(c)
    # region order: asia, europe, mena, americas; then popularity, then item count
    order = {"asia": 0, "europe": 1, "mena": 2, "americas": 3}
    cities.sort(key=lambda c: (order.get(c["region"], 9), POP_RANK.get(c["slug"], 999), -len(c["items"]), c["name"][1]))
    seen = set()
    for c in cities:
        if c["slug"] in seen: die("dup city " + c["slug"])
        seen.add(c["slug"])
        for k in ["id", "slug", "region", "country", "countrySlug", "name", "cur", "sym", "accent", "lat", "lng", "warn", "safety", "phr", "src", "items"]:
            if k not in c: die(f"{c['slug']}: missing {k}")
        ids = set(); ph = {p["id"] for p in c["phr"]}
        for it in c["items"]:
            if it["id"] in ids: die(f"{c['slug']}: dup item {it['id']}")
            ids.add(it["id"])
            if it["c"] not in CATS: die(f"{it['id']}: bad cat {it['c']}")
            if not (isinstance(it["f"], list) and len(it["f"]) == 2): die(f"{it['id']}: bad fair")
            if it["f"][1] < it["f"][0]: die(f"{it['id']}: fair reversed")
            if not (it["f"][1] <= float(it["cau"]) <= float(it["rip"])): die(f"{it['id']}: thresholds not ordered {it['f']} {it['cau']} {it['rip']}")
            for k in ["n", "s", "tg", "tp"]:
                if k not in it or len(it[k]) != 2: die(f"{it['id']}: {k} needs 2 langs")
            for p in it.get("ph", []):
                if p not in ph: die(f"{it['id']}: unknown phrase {p}")
            if "si" in it and not (0 <= it["si"] < len(c["src"])): die(f"{it['id']}: bad src index")
        c["items"].sort(key=lambda i: (CATS.index(i["c"]), i.get("top", 9), -i["f"][1]))
    return meta, cities

def fmt(n, cur):
    if cur in NUM or float(n).is_integer():
        return f"{int(round(n)):,}"
    return f"{n:,.2f}".rstrip("0").rstrip(".")

def esc(s):
    return html.escape(str(s), quote=True)

def money(it, c, lang):
    lo, hi = it["f"]
    if lo == hi:
        return f"{c['sym']}{fmt(lo, c['cur'])}"
    return f"{c['sym']}{fmt(lo, c['cur'])}–{fmt(hi, c['cur'])}".replace(c["sym"], c["sym"], 1)

# R1: an airport taxi tile must never borrow the airport rail or bus fare. The
# citylist's top three can put "Airport JR rapid" first; that is a train, not a taxi.
AIR_TAXI_RE = re.compile(r"택시|taxi|툭툭|tuk[- ]?tuk|그랩|grab|우버|uber|\bbolt\b|볼트|차량|car with driver", re.I)
# An airport into town row does not always spell out the word "공항": city data has
# "CDG → 파리 택시", "피우미치노 → 시내 택시", "말펜사 → 시내 택시". Recognise the airport.
AIRPORT_RE = re.compile(
    r"([가-힣]{2,12}\s?공항|공항|[A-Za-z]{3,}\s+Airport|airport|"
    r"\b(CDG|ORY|JFK|EWR|LGA|LAX|DXB|IST|SAW|YVR|HKG|MFM|ICN|GMP|NRT|HND|KIX|ITM|FCO|CIA|MXP|"
    r"LHR|LGW|LTN|STN|AMS|ZRH|VIE|MUC|FRA|ATH|MAD|BCN|PRG|BUD|LIS|DOH|CAI|CMN|DEL|BKK|DMK|CNX|HKT|SGN|"
    r"HAN|DAD|CXR|PQC|KUL|BKI|DPS|MNL|CEB|TPE|PVG|SHA|PEK|PKX|SYD|MEL|CUN)\b|"
    r"나리타|하네다|인천|김포|간사이|이타미|수완나품|돈므앙|깜란|노이바이|탄손녓|타오위안|스키폴|샤를|오를리|"
    r"히스로|히드로|루턴|게트윅|개트윅|엘프|말펜사|피우미치노|차암피노|프라트|사비하|메나라|모하메드|바츠|"
    r"서우두|훙차오|푸둥|창이|응우라라이|알막툼|마르코 폴로|페레톨라|바츨라프|클로텐|엘레프테리오스|"
    r"스탠스테드|뉴왁|라과디아)", re.I)
GENERIC_AIR = {"공항", "airport", "공 항"}
AIR_NOT_TAXI_RE = re.compile(
    r"JR|\bARL\b|\bMTR\b|\bBTS\b|\bMRT\b|철도|지하철|메트로|리무진|버스|급행|쾌속|라피트|스카이라이너|"
    r"모노레일|rail|train|express|bus|limousine|metro|subway|tram|shuttle|boat|ferry|vaporetto|"
    r"셔틀|기차|전철|페리|보트", re.I)


def air_taxi_of(c, air_name=None):
    """The airport-into-town *taxi* item, or None. Same rule the hub tile uses.

    The item must name a taxi in its own name (택시·그랩·우버·툭툭…). Rail, bus and
    boat rows are called what they are, so they can never land in the taxi tile.
    Ranking: the same airport the city's air metric uses, then into-town wording,
    then the top flag, then the shorter (cheaper) standard fare.
    """
    airport = None
    if air_name:
        for m in AIRPORT_RE.finditer(air_name):
            tok = m.group(0).strip()
            if tok.lower() not in GENERIC_AIR:
                airport = tok
                break
    pool = []
    for i in c["items"]:
        if i.get("c") != "taxi":
            continue
        nm = (i["n"][0] if i.get("n") else "") + " " + ((i["n"][1] if i.get("n") and len(i["n"]) > 1 else "") or "")
        if not AIRPORT_RE.search(nm):
            continue
        if not AIR_TAXI_RE.search(nm) or AIR_NOT_TAXI_RE.search(nm):
            continue
        if price_kind(i) == "tout":
            continue
        pool.append(i)
    if not pool:
        return None
    if not airport:
        # which airport do this city's rows actually talk about? (Osaka: KIX, not Itami)
        seen = {}
        for i in pool:
            for m in AIRPORT_RE.finditer(i["n"][0] + " " + (i["n"][1] or "")):
                tok = m.group(0).strip()
                if tok.lower() not in GENERIC_AIR:
                    seen[tok] = seen.get(tok, 0) + 1
        if seen:
            airport = sorted(seen.items(), key=lambda kv: (-kv[1], len(kv[0])))[0][0]

    def key(i):
        nm = i["n"][0] + " " + (i["n"][1] or "")
        named = [m.group(0).strip() for m in AIRPORT_RE.finditer(nm)
                 if m.group(0).strip().lower() not in GENERIC_AIR]
        if not named:
            same = 1  # "공항 → 시내": this city's own generic airport row
        else:
            same = 0 if (airport and any(airport.lower() in x.lower() for x in named)) else 2
        word = 0 if re.search(r"택시|taxi", nm, re.I) else 1
        into = 0 if re.search(r"→|->|시내|다운타운|중심가|역|downtown|station|centre|center", nm, re.I) else 1
        return (0 if i.get("top") == 1 else 1, same, word, into, i["f"][0])

    best = sorted(pool, key=key)[0]
    return {"n": best["n"], "f": best["f"], "c": best["c"], "id": best["id"]}


AIR_TAXI = {}


def citylist(meta, cities):
    out = []
    for c in cities:
        top = [i for i in c["items"] if i.get("top")][:3]
        if len(top) < 3:
            top = c["items"][:3]
        out.append({
            "id": c["id"], "slug": c["slug"], "region": c["region"],
            "country": c["country"], "countrySlug": c["countrySlug"],
            "name": c["name"], "cur": c["cur"], "sym": c["sym"], "accent": c["accent"],
            "lat": c["lat"], "lng": c["lng"], "count": len(c["items"]),
            "warn": c["warn"], "level": c["safety"]["level"], "flag": FLAG.get(c["countrySlug"], "🌍"),
            "im": "img/cities/%s.jpg" % c["slug"], "m": metrics_of(c),
            "top": [{"n": i["n"], "f": i["f"], "c": i["c"], "id": i["id"]} for i in top],
            "airTaxi": AIR_TAXI.get(c["slug"]),
        })
    return out

# The words a traveller types for a procedure, not a price: "화장실", "검표", "텍스리펀",
# "eSIM". v11.8's index held items and spots only, so these returned nothing.
NEED_ROWS = {
    "toilet": ({"ko": "화장실 · 무료/유료", "en": "Toilets · fees & paper"}, "info",
               "무료 화장실 휴지 위치 tip toilet WC washroom トイレ 洗手间 厕所"),
    "water": ({"ko": "수돗물·얼음 안전", "en": "Tap water & ice"}, "info",
              "수돗물 얼음 배탈 물 tap water ice safe drinking 饮用水"),
    "transit": ({"ko": "검표·벌금 · 교통 표", "en": "Ticket validation & fines"}, "info",
                "검표 벌금 승차권 개찰구 펀칭 validate stamp fine penalty ticket 打票 检票"),
    "taxfree": ({"ko": "텍스리펀 5단계", "en": "Tax refund in 5 steps"}, "pay",
                "텍스리펀 면세 환급 부가세 tax refund VAT GST 세관 退税 免税"),
    "luggage": ({"ko": "짐 보관·코인락커", "en": "Luggage lockers"}, "info",
                "짐 보관 라커 코인락커 캐리어 locker luggage storage cloakroom 寄物 储物柜"),
    "power": ({"ko": "전압·고데기·플러그", "en": "Power, plugs & hair irons"}, "info",
              "전압 플러그 콘센트 돼지코 고데기 드라이기 adapter voltage plug 电压 插头"),
    "sim": ({"ko": "eSIM·데이터 안 될 때", "en": "eSIM & no data"}, "arrive",
            "eSIM 유심 데이터 로밍 APN 통신 개통 sim data roaming 上网 卡"),
    "entry": ({"ko": "입국 전자신고 공식 주소", "en": "Arrival card, official site"}, "arrive",
              "입국신고 전자신고 비자 ETA ESTA 피싱 arrival card visa eTA 入境 申报"),
    "cash": ({"ko": "ATM·현금 인출", "en": "ATMs & cash"}, "info",
             "ATM 현금 인출 환전 카드 수수료 인출한도 withdrawal cash machine exchange fee 取款"),
}
NEED_CITY_EXTRA = {
    "citytax": ({"ko": "도시세·관광세", "en": "City tax at the hotel"}, "pay",
                "도시세 관광세 숙박세 city tax tourist tax resort fee 城市税"),
}


def search_index(cities):
    rows = []
    for c in cities:
        for i in c["items"]:
            rows.append({"c": c["slug"], "i": i["id"], "n": i["n"], "k": i["c"], "f": i["f"], "s": i["s"]})
        # procedure rows: open the city's tips at the chapter that answers them
        for key, (nm, chap, kw) in NEED_ROWS.items():
            if not (c.get("guide") or {}).get(key):
                continue
            rows.append({"c": c["slug"], "i": "need-" + key, "n": [nm["ko"], nm["en"]],
                         "k": "need", "kind": "need", "chap": chap, "f": None,
                         "s": [kw, kw]})
        for key, (nm, chap, kw) in NEED_CITY_EXTRA.items():
            if not (c.get("guide") or {}).get(key):
                continue
            rows.append({"c": c["slug"], "i": "need-" + key, "n": [nm["ko"], nm["en"]],
                         "k": "need", "kind": "need", "chap": chap, "f": None,
                         "s": [kw, kw]})
    # v11.6 unified search: spots (1,223) and LocalVibe words (204) were invisible
    # to the one search field. `kind` tells the app which sheet to open.
    try:
        spots = json.load(open(os.path.join(DATA, "spots.json"), encoding="utf-8"))
        for slug, city in (spots.get("cities") or {}).items():
            for s in city.get("spots") or []:
                nm = s.get("n") or []
                if not nm:
                    continue
                fee = s.get("fee")
                lo = hi = fee if isinstance(fee, (int, float)) else None
                kind_word = {"market": "야시장 시장 market night market",
                             "food": "맛집 식당 food restaurant",
                             "night": "야시장 밤거리 night market",
                             "sight": "관광지 사원 sight temple",
                             "shop": "쇼핑 shop mall",
                             "area": "동네 산책 area walk"}.get(s.get("k"), "")
                rows.append({"c": slug, "i": s.get("id"), "n": nm, "k": "spot", "kind": "spot",
                             "f": [lo, hi] if lo is not None else None,
                             "s": s.get("orig") or ["", ""], "a": s.get("a") or "",
                             "t": " ".join(x for x in [s.get("a") or "", kind_word] if x)})
    except Exception as e:
        print("search: spots skipped:", e)
    try:
        vib = json.load(open(os.path.join(DATA, "like_local.json"), encoding="utf-8"))
        for slug, cards in (vib.get("cities") or {}).items():
            for n, card in enumerate(cards):
                title = card.get("title") or {}
                word = card.get("word") or ""
                nm = [title.get("ko") or word, title.get("en") or word]
                rows.append({"c": slug, "i": "lv%d" % n, "n": nm, "k": "vibe", "kind": "vibe",
                             "f": None, "s": [word, word], "w": word, "spot": card.get("spot") or ""})
    except Exception as e:
        print("search: localvibe skipped:", e)
    return rows

def page_shell(lang, title, desc, rel, canonical, body, jsonld="", hreflang=None, og_img=None):
    hre = ""
    if hreflang:
        for l, href in hreflang.items():
            hre += f'<link rel="alternate" hreflang="{l}" href="{href}">\n'
    og_img = og_img or (SITE + "/img/cities/bangkok.jpg")
    footer_aff = ("© 2026 LocalVible · worldlifepedia · 데이터 기준 2026-12-01 · Amazon Associate로서 해당 구매에서 수수료를 받습니다. 쿠팡 파트너스 활동의 일환으로 일정액의 수수료를 제공받습니다."
                  if lang == "ko" else
                  "© 2026 LocalVible · worldlifepedia · data as of 2026-12-01 · As an Amazon Associate I earn from qualifying purchases.")
    return f"""<!DOCTYPE html><html lang="{lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{esc(title)}</title><meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{canonical}">{hre}
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}">
<meta property="og:site_name" content="LocalVible"><meta property="og:type" content="website"><meta property="og:locale" content="{LOCALE[lang]}"><meta property="og:url" content="{canonical}"><meta property="og:image" content="{og_img}">
<meta name="theme-color" content="#0c0f14">
<link rel="icon" href="{rel}favicon.svg">
<link rel="stylesheet" href="{rel}styles.css">
{jsonld}
</head><body class="doc-body">
<header class="doc-top"><a class="doc-brand" href="{rel}{lang}/">{esc('LocalVible' if lang=='ko' else 'LocalVible')}</a>
<nav class="doc-nav"><a href="{rel}{lang}/">{"도시" if lang=='ko' else "Cities"}</a><a href="{rel}{lang}/methodology/">{"기준" if lang=='ko' else "Method"}</a><a href="{rel}{lang}/about/">{"소개" if lang=='ko' else "About"}</a><a href="{rel}contact.html">{"문의" if lang=='ko' else "Contact"}</a><a class="doc-lang" href="{rel}{'en' if lang=='ko' else 'ko'}/">{"EN" if lang=='ko' else "Korean"}</a></nav></header>
{body}
<footer class="doc-foot"><p>{footer_aff}</p>
<p><a href="{rel}{lang}/about/">{"소개" if lang=='ko' else "About"}</a> · <a href="{rel}{lang}/privacy/">{"개인정보" if lang=='ko' else "Privacy"}</a> · <a href="{rel}terms.html">{"이용약관" if lang=='ko' else "Terms"}</a> · <a href="{rel}contact.html">{"문의" if lang=='ko' else "Contact"}</a> · <a href="{rel}{lang}/methodology/">{"데이터 기준" if lang=='ko' else "Methodology"}</a> · <a href="{rel}{lang}/affiliate/">{"제휴 고지" if lang=='ko' else "Affiliate disclosure"}</a></p></footer>
</body></html>"""

# ---- v7.1 static page helpers -------------------------------------------
# Reference rates for the SEO landing pages. The app converts with live FX; these
# pages are static, so they carry a dated rate and say so. The Korean pages quote
# KRW, the English pages quote USD — a reader arriving from Google is not being
# asked to convert won in their head.
FX_REF = {  # local currency units per 1 USD, 2026-12-01
    "USD": 1, "KRW": 1334.28, "JPY": 159.54, "THB": 33.921, "VND": 25828.8,
    "IDR": 18342, "TWD": 32.965, "SGD": 1.2907, "HKD": 7.8286, "EUR": 0.9143,
    "GBP": 0.7634, "AED": 3.6725, "MAD": 9.92, "TRY": 50.794, "MXN": 19.634,
    "EGP": 48.2, "INR": 93.155, "CZK": 22.3206, "HUF": 352.4, "CAD": 1.4251,
    "AUD": 1.5048, "NZD": 1.8301, "CHF": 0.8365, "SEK": 10.2616, "NOK": 9.8007,
    "PLN": 4.0847, "CNY": 6.6639, "SAR": 3.75, "BRL": 5.5428, "PHP": 63.802,
    "MYR": 4.1222, "CLP": 947.0, "PYG": 7350.0, "MOP": 8.07, "QAR": 3.64,
}
FX_DATE = "2026-12-01"
FX_NOTE = {"ko": f"원화 환산은 {FX_DATE} 기준 참고 환율입니다. 실제 결제 금액은 카드사 환율에 따라 다릅니다.",
           "en": f"Dollar figures use a reference rate as of {FX_DATE}; your card rate will differ."}


def won(v, cur):
    r = float(v) / FX_REF.get(cur, 1) * FX_REF["KRW"]
    if r >= 100000:
        return int(round(r / 1000.0) * 1000)
    if r >= 1000:
        return int(round(r / 100.0) * 100)
    return int(round(r / 10.0) * 10)


def usd_txt(v, dec=None):
    if dec is None:
        dec = 2 if v < 10 else (1 if v < 100 else 0)
    t = f"{v:,.{dec}f}" if dec else f"{v:,.0f}"
    if "." in t:
        t = t.rstrip("0").rstrip(".")
    return "$" + t


def ref_range(it, c, lang=0):
    """What this range is in the reader's money: 원 on Korean pages, $ on English ones."""
    if it["f"][0] <= 0:
        return ""
    if lang:
        rate = FX_REF.get(c["cur"], 1)
        a, b = float(it["f"][0]) / rate, float(it["f"][1]) / rate
        # both ends share one precision, so a range never reads "$7.37–11.8"
        dec = 2 if b < 10 else (1 if b < 100 else 0)
        return f"≈ {usd_txt(a, dec)}" if a == b else f"≈ {usd_txt(a, dec)}–{usd_txt(b, dec).lstrip('$')}"
    a, b = won(it["f"][0], c["cur"]), won(it["f"][1], c["cur"])
    return f"약 {a:,}원" if a == b else f"약 {a:,}~{b:,}원"


UNIT_RE = re.compile(r"(\d+(?:\.\d+)?\s?(?:kg|g|ml|L|l|개|장|병|잔|인분|인|명|팩|봉|미|입|벌|세트|송이|통|컵|회|일|시간|분|km|마리|꼬치|관|정|캔|접시|그릇|판|대|척))")
UNIT_BAD = re.compile(r"현지가|정찰|기념품 기본|점심 기준|카페 기준|흥정|미터|교통카드|정가|앱|타기 전|가격표|공식|무시|정식|전액|총액|^편도$|^왕복$|^카드$|\d+\s*[~–—-]\s*\d+|Fixed|Local price|Negotiable|Meter|Official|App price|As listed|Menu price", re.I)
CAT_UNIT = {"taxi": ["편도", "One way"], "fruit": ["1개", "Each"], "dining": ["1인분", "Per person"],
            "gift": ["1개", "Each"], "ticket": ["1인", "Per person"], "mart": ["1개", "Each"]}



UNIT_EN_WORD = [("인분", "per person"), ("시간", "hr"), ("분", "min"), ("개", "pcs"), ("마리", "pcs"),
                ("꼬치", "skewers"), ("장", "sheets"), ("병", "bottles"), ("잔", "cups"), ("인", "for"),
                ("명", "for"), ("일", "day"), ("회", "rides"), ("벌", "set"), ("팩", "packs"), ("봉", "packs"),
                ("세트", "set"), ("송이", "bunch"), ("통", "whole"), ("컵", "cups"), ("접시", "plate"),
                ("그릇", "bowl"), ("관", "pieces"), ("판", "tray"), ("대", "car"), ("척", "boat"), ("캔", "cans"),
                ("정", "tabs"), ("미", "pcs"), ("입", "pcs"), ("kg", "kg"), ("g", "g"), ("ml", "ml"), ("l", "L")]


def en_unit(u):
    """Translate a Korean unit tag ("3개") into English ("3 pcs")."""
    if u in UNIT_EN:
        return UNIT_EN[u]
    m = re.match(r"^(\d+(?:\.\d+)?)\s*(.+)$", u)
    if not m:
        return u
    num, word = m.group(1), m.group(2)
    for k, v in UNIT_EN_WORD:
        if word == k:
            if v in ("pcs", "skewers", "sheets", "bottles", "cups", "packs", "cans", "tabs", "pieces", "rides"):
                return f"{num} {v}"
            if v == "for":
                return f"for {num}"
            return f"{num} {v}"
    return u

UNIT_EN = {"1인": "Per person", "1인분": "Per person", "1개": "Each", "1잔": "Per cup", "1병": "Per bottle",
           "1장": "Each", "1회": "One ride", "1일": "Per day", "1대": "One car", "1척": "One boat",
           "1벌": "One set", "1팩": "One pack", "1세트": "One set", "1송이": "One", "1통": "One",
           "1컵": "One cup", "1kg": "Per kg", "1마리": "Each", "1꼬치": "Each skewer", "1접시": "One plate",
           "1그릇": "One bowl", "1관": "Each", "1캔": "One can", "1정": "Each", "1봉": "One pack",
           "1미": "Each", "1입": "Each", "1명": "Per person"}


def unit_of(it, c, lang=0):
    """A real unit: from the item name first, then the unit field, then category."""
    m = UNIT_RE.findall(it["n"][0])
    if m:
        u = m[-1].strip().replace(" ", "")
        return en_unit(u) if lang else u
    t = ((it.get("tg") or ["", ""])[lang] or "").strip()
    if t and len(t) <= 12 and not UNIT_BAD.search(t) and not re.search(r"[¥฿₩₫€£$]|\d[\d,]*\s*(밧|엔|원|동|루피|리라|디르함|파운드|달러|유로|페소|바트|baht|yen|won|rupee|dirham|lira|pound|dollar|euro|peso)", t, re.I):
        return en_unit(t) if lang else t
    return CAT_UNIT[it["c"]][lang]


GENERIC_TIP = {
    "공식 요금·앱 견적 기준", "관광지 기준, 2배까지 부른다", "현지인 표준가, 흥정 가능",
    "시장·상점가 기준", "메뉴판·현지 표준가", "공항 기준, 2배",
}


def tip_of(it, lang=0):
    tp = ((it.get("tp") or ["", ""])[lang] or "").strip()
    if not tp or tp in GENERIC_TIP:
        return ""
    return tp


TOUT_RE = re.compile(r"호객|tout|taxi\?|미터 고장|정액을 부르|바가지로 부르|사설 차량", re.I)


def price_kind(it):
    """official (one listed price) / range (fair band) / tout (what a tout asks)."""
    if TOUT_RE.search(it["n"][0] + " " + it["n"][1]) or it.get("scam") or it.get("tout"):
        return "tout"
    if it["f"][0] == it["f"][1]:
        return "official"
    return "range"


def taxi_rank(it):
    """Airport into town first, then airport buses/rails, city transit, taxis, lounge last."""
    t = it["n"][0] + " " + it["n"][1]
    if re.search(r"라운지|lounge|짐 보관|locker", t, re.I):
        return 9
    airport = re.search(r"공항|airport|나리타|하네다|인천|김포|수완나품|돈므앙|깜란|노이바이|탄손녓|타오위안|스키폴|샤를|오를리|히스로|JFK|게트윅|엘프|말펜사|프라트|쿠타이시|사비하|메나라|모하메드|카이로|부다페스트 공항|바츠|리스본 공항|푸켓 공항", t, re.I)
    into_town = re.search(r"→|->|시내|다운타운|신주쿠|시부야|파야타이|하카타|텐진|1군|메디나|중심가|역", t, re.I)
    if airport and into_town:
        return 0
    if (airport or re.search(r"라피트|rapi:t|스카이라이너|skyliner|공항 지하철|airport subway", t, re.I)) and re.search(r"공항버스|공항철도|리무진|에어포트|에어로버스|airport bus|airport rail|airport express|\bARL\b|모노레일|셔틀|shuttle|라피트|rapi:t|공항 지하철|airport subway", t, re.I):
        return 1
    if re.search(r"지하철|메트로|metro|subway|BTS|MRT|트램|tram|버스|bus|1일권|24시간|교통권|패스|day pass|JR|전철|기차|페리|ferry|보트|boat", t, re.I):
        return 2
    if re.search(r"택시|taxi|툭툭|tuk|그랩|grab|우버|uber|볼트|bolt|바이크|bike|오토바이", t, re.I):
        return 3
    return 5


def hero_of(c):
    """The headline airport route: flagged first, then a fixed rail/bus fare, then the cheapest."""

    def key(i):
        return (0 if i.get("top") == 1 else 1, i["f"][0])

    pool = [i for i in c["items"] if i["c"] == "taxi" and taxi_rank(i) <= 1 and price_kind(i) != "tout"]
    named = [i for i in pool if "공항버스·공항철도" not in i["n"][0] and "airport bus or train" not in i["n"][1].lower()]
    if named:
        return sorted(named, key=key)[0]
    if pool:
        return sorted(pool, key=key)[0]
    r0 = [i for i in c["items"] if i["c"] == "taxi" and taxi_rank(i) == 0 and price_kind(i) != "tout"]
    if r0:
        return sorted(r0, key=key)[0]
    return sorted(c["items"], key=lambda i: (i.get("top", 9), -i["f"][1]))[0]


# A hotel shuttle is the hotel's own van (often free), and a fare band that starts at
# zero says "some hotels charge nothing" — neither is the public airport transfer a
# traveller budgets for. v11.5: Shanghai, Milan and LA had the shuttle as the headline
# row and the hub printed "버스 ¥0". When the headline is that row, the cheapest posted
# airport transfer takes its place, with a bus/limousine first because it is the one
# transfer every city sells at a board price.
HOTEL_SHUTTLE_RE = re.compile(r"호텔\s*셔틀|hotel\s*shuttle", re.I)
AIR_BUS_RE = re.compile(r"버스|bus|리무진|limousine|셔틀|shuttle|플라이어웨이|flyaway", re.I)


def air_headline(c):
    """hero_of, but never a hotel shuttle and never a band that starts at zero."""
    h = hero_of(c)
    name = h["n"][0] + " " + (h["n"][1] or "")
    if h["f"][0] > 0 and not HOTEL_SHUTTLE_RE.search(name):
        return h
    pool = [i for i in c["items"] if i["c"] == "taxi" and i["f"][0] > 0
            and price_kind(i) != "tout"
            and not HOTEL_SHUTTLE_RE.search(i["n"][0] + " " + (i["n"][1] or ""))
            and AIRPORT_RE.search(i["n"][0] + " " + (i["n"][1] or ""))]
    bus = [i for i in pool if AIR_BUS_RE.search(i["n"][0] + " " + (i["n"][1] or ""))]
    pick = sorted(bus or pool, key=lambda i: (0 if i.get("top") == 1 else 1, i["f"][0]))
    return pick[0] if pick else h


# v11.9 P0: a posted fare has no bid to make. The static page used the haggle line
# on whatever row happened to be first, so the Paris page told a reader to bargain
# over the Le Bus Direct fare and the London page over the Tube. Immigration-grade
# bus, rail, limousine, shuttle and app rides are posted fares; a flat-fare or
# metered taxi city is posted too. Those pages compare with the published fare.
POSTED_FARE_RE = re.compile(
    r"지하철|메트로|metro|subway|전철|기차|열차|train|철도|rail|하루카|haruka|공항버스|리무진|limousine|"
    r"셔틀|shuttle|버스|bus|공항철도|airport express|공항 급행|그랩|grab|우버|uber|볼트|bolt", re.I)
APP_RIDE_RE = re.compile(r"그랩|grab|우버|uber|볼트|bolt", re.I)


def posted_fare(it, c):
    """True when the figure is a published fare or an app price, not a price to haggle."""
    if it.get("c") != "taxi":
        return price_kind(it) == "official"
    txt = (it["n"][0] or "") + " " + (it["n"][1] or "")
    if POSTED_FARE_RE.search(txt):
        return True
    return (c.get("fare") or "nego") in ("fixed", "meter")


def posted_note(it, c, ko):
    """What replaces '넘으면 흥정, 넘으면 바가지' on a posted fare."""
    txt = (it["n"][0] or "") + " " + (it["n"][1] or "")
    fare = c.get("fare") or "nego"
    if APP_RIDE_RE.search(txt):
        return ("호출앱에 찍힌 금액만 내면 됩니다. 기사가 앱 밖에서 더 부르면 그 차는 타지 마세요." if ko
                else "Pay the price the app shows; if the driver asks more than the app, skip that car.")
    if it.get("c") == "taxi" and not POSTED_FARE_RE.search(txt):
        if fare == "fixed":
            return ("이 도시 택시는 게시된 정액 요금제입니다. 부른 값이 아니라 공식 승강장에 붙은 게시 요금과 견주세요." if ko
                    else "Taxis here run on a posted flat fare — compare the ask with the fare on the board at the official rank.")
        if fare == "meter":
            return ("이 도시 택시는 미터제입니다. 부른 값이 아니라 미터기와 앱 예상가에 견주고, 미터를 안 켜면 타지 마세요." if ko
                    else "Taxis here run on the meter — compare with the meter and the app estimate, and skip the ride if the meter stays off.")
    return ("정찰제 요금이라 흥정할 값이 아닙니다. 요금표·발권기·앱에 나온 금액만 내면 됩니다." if ko
            else "It is a posted fare, not a bid — pay the price on the fare board, the ticket machine or the app.")


def fare_line(it, c, ko):
    """The posted-fare lead: the published price, then what to compare it with."""
    if ko:
        return f"{it['n'][0]} 게시 요금은 {money(it,c,'ko')}({ref_range(it,c,False)})입니다. {posted_note(it,c,True)}"
    return (f"{plain_name(it['n'][1])}: the posted fare is {money(it,c,'en')} ({ref_range(it,c,True)}). "
            f"{posted_note(it,c,False)}")


def sentence(txt):
    """Turn a stray field into a sentence so it never ends a FAQ with 'T2는 게이트 7, T3는 B5'."""
    t = (txt or "").strip().rstrip(".")
    if not t:
        return ""
    if t.endswith("?"):
        return t
    if re.search(r"(다|요|까|죠|세요|습니다|합니다|십시오)$", t):
        return t + "."
    if re.search(r"[가-힣]", t):
        return "팁: " + t + "."
    return "Tip: " + t + "."


def plain_name(s):
    """A product name that reads inside an English sentence (no arrows or slashes)."""
    t = re.sub(r"\s*→\s*", " to ", s or "")
    t = re.sub(r"\s*/\s*", " or ", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t


def faq_for(c, lang):
    """Four numeric Q&A per city — airport transport, a dish, money, and scams."""
    ko = lang == "ko"
    t = air_headline(c) if any(i["c"] == "taxi" for i in c["items"]) else None
    food = (next((i for i in c["items"] if i["c"] == "dining" and i.get("top")), None)
            or next((i for i in c["items"] if i["c"] == "fruit" and price_kind(i) != "tout"), None)
            or next((i for i in c["items"] if i["c"] == "dining"), None))
    q = []
    if t:
        kind = price_kind(t)
        if ko:
            head = f"{t['n'][0]} 정상 요금은 얼마인가요?"
            if kind == "official":
                body = f"{t['n'][0]}은 공식 정가 {money(t,c,'ko')}({ref_range(t,c,1 if lang=="en" else 0)})입니다. {sentence(tip_of(t,0))}"
            elif posted_fare(t, c):
                body = fare_line(t, c, True) + (" " + sentence(tip_of(t,0)) if sentence(tip_of(t,0)) else "")
            else:
                body = (f"{t['n'][0]}의 정상 범위는 {money(t,c,'ko')}({ref_range(t,c,1 if lang=="en" else 0)})입니다. "
                        f"🟡 흥정선 {c['sym']}{fmt(t['cau'],c['cur'])}, 🔴 바가지선 {c['sym']}{fmt(t['rip'],c['cur'])}을 기준으로 보세요. {sentence(tip_of(t,0))}")
        else:
            head = f"{plain_name(t['n'][1])} — what is a fair price in {c['name'][1]}?"
            if kind == "official":
                body = f"It is a fixed {money(t,c,'en')} ({ref_range(t,c,1)}). {sentence(tip_of(t,1))}"
            elif posted_fare(t, c):
                body = fare_line(t, c, False) + (" " + sentence(tip_of(t,1)) if sentence(tip_of(t,1)) else "")
            else:
                body = (f"A fair range is {money(t,c,'en')} ({ref_range(t,c,1)}). "
                        f"Above {c['sym']}{fmt(t['cau'],c['cur'])} ask for less; above {c['sym']}{fmt(t['rip'],c['cur'])} it is overcharging. {sentence(tip_of(t,1))}")
        q.append((head, body.strip()))
    if food:
        if ko:
            body = (f"{food['n'][0]} — 정상 범위는 {money(food,c,'ko')}({ref_range(food,c,1 if lang=="en" else 0)})입니다. "
                    f"{c['sym']}{fmt(food['rip'],c['cur'])}을 넘으면 관광객 가격입니다. {sentence(tip_of(food,0))}")
            q.append((f"{food['n'][0]} 얼마예요?", body.strip()))
        else:
            body = (f"A fair range is {money(food,c,'en')} ({ref_range(food,c,1)}). "
                    f"Above {c['sym']}{fmt(food['rip'],c['cur'])} is tourist pricing. {sentence(tip_of(food,1))}")
            q.append((f"{plain_name(food['n'][1])} — what is a fair price?", body.strip()))
    g = c.get("guide") or {}
    if ko:
        cash = (g.get("cash") or ["", ""])[0]
        tip = (g.get("tip") or ["", ""])[0]
        if cash or tip:
            q.append((f"{c['name'][0]}에서 카드와 팁은 어떻게 하나요?", sentence(" ".join(x for x in (cash, tip) if x))))
    else:
        cash = (g.get("cash") or ["", ""])[1]
        tip = (g.get("tip") or ["", ""])[1]
        if cash or tip:
            q.append((f"How do cards and tipping work in {c['name'][1]}?", sentence(" ".join(x for x in (cash, tip) if x))))
    q.append((f"{c['name'][0]}에서 조심할 것은?" if ko else f"What should I watch out for in {c['name'][1]}?", c["warn"][0 if ko else 1]))
    return q


def guide_block(c, lang):
    """v7.0 city guide, summarised for the static landing page."""
    # lang arrives as the route string ("ko"/"en") from city_page — comparing it to
    # 0 used to be True for the boolean the caller passed, which printed the Korean
    # guide on every English page.
    ko = lang == "ko" if isinstance(lang, str) else not lang
    g = c.get("guide") or {}
    tp = c.get("tips") or {}

    def L(x):
        if isinstance(x, list) and len(x) == 2 and all(isinstance(v, str) for v in x):
            return x[0 if ko else 1]
        return ""

    def take(key, n):
        v = tp.get(key) or []
        if not isinstance(v, list):
            return []
        return [L(x) for x in v[:n] if L(x)]

    groups = [
        ("도착 직후" if ko else "On arrival", [L(g.get("air")), L(g.get("fx"))] + take("arrive", 2)),
        ("입국·출국" if ko else "Entry & departure", take("prep", 2) + take("depart", 2)),
        ("응급·안전" if ko else "Safety & emergencies", take("emergency", 3)),
        ("동네·숙소" if ko else "Neighbourhoods & stays", take("stay", 3)),
        ("결제·팁" if ko else "Paying & tipping", [L(g.get("cash")), L(g.get("tip")), L(g.get("trap"))]),
    ]
    out = ""
    for title, rows in groups:
        rows = [r for r in rows if r]
        if not rows:
            continue
        out += (f'<div class="d-ggroup"><h3>{esc(title)}</h3><ul class="d-list">'
                + "".join(f"<li>{esc(r)}</li>" for r in rows) + "</ul></div>")
    if not out:
        return ""
    note = ("2026년 12월 확인 기준입니다. 규정·요금은 바뀔 수 있으니 출발 전 공식 사이트에서 한 번 더 확인하세요."
            if ko else "Checked December 2026. Rules and fares change — confirm on the official site before you fly.")
    return (f'<section class="d-sec"><h2>{"여행 가이드" if ko else "Travel guide"}</h2>'
            f'<p class="d-small">{"도착·입국·응급·동네·결제까지 한눈에" if ko else "Arrival, entry, emergencies, areas and payment at a glance"}</p>'
            f'<div class="d-guide">{out}</div><p class="d-small">{esc(note)}</p></section>')


def showcards_block(c, meta, lang):
    """v7.2 show cards: what to show a waiter, and who to call in an emergency."""
    ko = lang == "ko"
    order = (meta.get("order") or {}).get(c["countrySlug"]) or []
    emg = c.get("emg") or []
    cons = meta.get("consular") or {}
    if not order and not emg:
        return ""
    def card(o):
        return (f'<div class="d-phrase"><div class="d-loc">{esc(o["loc"])}</div>'
                f'<div class="d-kr">{(esc(o["kr"]) if ko else esc(o["rom"]))}</div>'
                f'<div class="d-mean">{esc(o["ko"] if ko else o["en"])}</div></div>')
    # v7.5: the ten lines are read in two places — the table, then the street
    cut = min(5, len(order))
    head1 = "식당·주문" if ko else "Restaurant &amp; ordering"
    head2 = "가격·택시·안내" if ko else "Price, taxi, asking"
    cards = (f'<h3 class="d-pgroup">{head1}</h3>' + "".join(card(o) for o in order[:cut]) +
             (f'<h3 class="d-pgroup">{head2}</h3>' + "".join(card(o) for o in order[cut:]) if order[cut:] else ""))
    nums = "".join(f'<li><b>{esc(e["t"][0 if ko else 1])}</b> {esc(e["n"])}</li>' for e in emg)
    if cons:
        nums += (f'<li><b>{esc(cons["ko"] if ko else cons["en"])}</b> '
                 f'{esc(cons["num"])} · {esc(cons["intl"])}</li>')
    note = ("식당·노점에서 이 화면을 그대로 보여주세요. 응급 번호는 오프라인에서도 열립니다. 숙소 이름·주소는 앱의 쇼카드에서 메모해 두면 크게 보여줄 수 있습니다."
            if ko else
            "Show this screen as it is at a restaurant or stall. Emergency numbers work offline. Note your hotel name and address in the app's show card to show a driver.")
    return (f'<section class="d-sec"><h2>{"현장 쇼카드 — 주문·응급" if ko else "Show cards — ordering and emergencies"}</h2>'
            f'<p class="d-small">{esc(note)}</p>'
            f'<div class="d-phrases">{cards}</div>'
            f'<h3>{"응급 번호" if ko else "Emergency numbers"}</h3><ul class="d-list d-emg">{nums}</ul></section>')


def city_page(c, lang, cities, meta):
    other = "en" if lang == "ko" else "ko"
    path = f"{lang}/{c['countrySlug']}/{c['slug']}/"
    rel = "../../../"
    canonical = f"{SITE}/{path}"
    hre = {"ko": f"{SITE}/ko/{c['countrySlug']}/{c['slug']}/", "en": f"{SITE}/en/{c['countrySlug']}/{c['slug']}/", "x-default": f"{SITE}/en/{c['countrySlug']}/{c['slug']}/"}
    name = c["name"][lang == "en"]
    country = c["country"][lang == "en"]
    ko = lang == "ko"
    title = (f"{name} 물가·택시비·대표음식 시세 (2026) — 바가지 기준·호객 사기 총정리 | LocalVible" if ko
             else f"{name} Prices & Tourist Scams (2026) — The Local Travel Bible")
    hero = air_headline(c)
    mets = {m["k"]: m for m in metrics_of(c)}
    meal = mets.get("meal")
    desc = (f"{name} 2026 물가 {len(c['items'])}개 품목. "
            + (f"{mets['air']['n'][0]} {money(mets['air'],c,lang)}({ref_range(mets['air'],c,False)})" if 'air' in mets else "")
            + (f", {meal['n'][0]} {money(meal,c,lang)}({ref_range(meal,c,False)}). " if meal else ". ")
            + "정상 시세·흥정선·바가지 기준과 호객 사기 대처까지.") if ko else (
        f"{name} 2026 prices: "
        + (f"{mets['air']['n'][1].lower()} {money(mets['air'],c,lang)} ({ref_range(mets['air'],c,True)})" if 'air' in mets else "")
        + (f", a local meal {money(meal,c,lang)} ({ref_range(meal,c,True)}). " if meal else ". ")
        + f"{len(c['items'])} fair-price ranges, overcharge lines and the tourist scams to expect.")

    def price_cell(it):
        p = esc(money(it, c, lang))
        w = esc(ref_range(it, c, lang=="en"))
        kind = price_kind(it)
        if kind == "tout":
            label = "호객이 부르는 값 — 정상 시세 아님" if ko else "tout price — not the normal price"
            return (f'<span class="d-tout">{p}</span><br><span class="d-sub">{w}</span>'
                    f'<br><span class="d-kind bad">⚠ {esc(label)}</span>')
        # a documented tout / extra-demand quote is shown apart from the normal price
        note = it.get("note") or ["", ""]
        note_txt = (note[0] if ko else note[1]) or ""
        extra = (f'<span class="d-note">⚠ {esc(note_txt)}</span>'
                 if note_txt and kind != "tout" else "")
        if kind == "official":
            label = "공식 정가" if ko else "official price"
            return (f'<b>{p}</b><br><span class="d-sub">{w}</span><br><span class="d-kind ok">✓ {esc(label)}</span>'
                    + extra)
        cau = f'{c["sym"]}{fmt(it["cau"], c["cur"])}'
        rip = f'{c["sym"]}{fmt(it["rip"], c["cur"])}'
        return (f'<b>{p}</b><br><span class="d-sub">{w}</span>'
                f'<br><span class="d-kind">🟡 {esc(cau)} · 🔴 {esc(rip)}</span>' + extra)

    def rows(cat):
        items = [i for i in c["items"] if i["c"] == cat]
        if cat == "taxi":
            items.sort(key=lambda i: (taxi_rank(i), i["f"][0], -i["f"][1]))
        else:
            items.sort(key=lambda i: (i.get("top", 9), -i["f"][1]))
        out = []
        for i in items:
            sub = i["s"][lang == "en"]
            # the venue label ("대중교통", "택시") is already the section heading
            if sub in ("대중교통", "택시", "관광지", "투어·입장권", "상점·기념품", "Public transport", "Taxi", "At the sights", "Tour / ticket", "Shop / souvenir"):
                sub = ""
            unit = unit_of(i, c, lang == "en")
            tip = tip_of(i, lang == "en")
            nm = esc(i['n'][lang == 'en'])
            extra = ('<br><span class="d-sub">' + esc(sub) + '</span>') if sub else ''
            tipm = ('<span class="d-tipm">' + esc(tip) + '</span>') if tip else ''
            out.append('<tr><td><b>' + nm + '</b>' + extra + tipm + '</td>'
                       '<td class="d-price">' + price_cell(i) + '</td>'
                       '<td class="d-unit">' + esc(unit) + '</td>'
                       '<td class="d-tipcell">' + esc(tip) + '</td></tr>')
        return "".join(out)

    tables = ""
    if ko:
        tables += ('<section class="d-leg"><h2>3초 판정 기준</h2>'
                   '<div class="d-lg"><span>🟢</span><div><b>정상 범위 안</b> = 정가, 그대로 내면 됩니다.</div></div>'
                   '<div class="d-lg"><span>🟡</span><div><b>흥정선</b> = 상한을 넘었지만 협상 여지가 있습니다. 흥정선 아래면 정상의 1.5배 안팎.</div></div>'
                   '<div class="d-lg"><span>🔴</span><div><b>바가지선</b> = 넘으면 바가지입니다. 아래 현지어 문장을 보여주세요.</div></div>'
                   '<div class="d-lg"><span>✓</span><div><b>공식 정가</b> = 매표소·요금표에 적힌 한 가지 값(입장료·정찰제).</div></div>'
                   '<div class="d-lg"><span>⚠</span><div><b>호객가</b> = 상인이 부르는 값이라 정상 시세가 아닙니다. 참고만 하세요.</div></div>'
                   f'<p class="d-small">{FX_NOTE["ko"]}</p></section>')
    else:
        tables += ('<section class="d-leg"><h2>How the 3-step verdict works</h2>'
                   '<div class="d-lg"><span>🟢</span><div><b>Inside the range</b> = fair, pay it.</div></div>'
                   '<div class="d-lg"><span>🟡</span><div><b>Negotiable</b> = above the top of the range, with room to bargain.</div></div>'
                   '<div class="d-lg"><span>🔴</span><div><b>Overcharging</b> = past the red line. Show the local phrase below.</div></div>'
                   '<div class="d-lg"><span>✓</span><div><b>Official price</b> = a single listed price (tickets, fixed-price shops).</div></div>'
                   '<div class="d-lg"><span>⚠</span><div><b>Tout price</b> = what a tout asks; not the normal price.</div></div>'
                   f'<p class="d-small">{FX_NOTE["en"]}</p></section>')
    for cat in CATS:
        body = rows(cat)
        if not body:
            continue
        head = ("품목", "정상 시세", "단위", "핵심 팁") if ko else ("Item", "Fair price", "Unit", "Tip")
        tables += (f'<section class="d-sec"><h2>{CAT_LABEL[cat][lang=="en"]}</h2>'
                   f'<table class="d-table"><thead><tr><th>{head[0]}</th><th>{head[1]}</th><th>{head[2]}</th><th>{head[3]}</th></tr></thead>'
                   f'<tbody>{body}</tbody></table></section>')

    methods = "".join(f'<li><b>{esc(m["t"][lang=="en"])}</b> — {esc(m["h"][lang=="en"])} → {esc(m["f"][lang=="en"])}</li>' for m in c["safety"]["methods"])
    phr_note = c.get("phr_note") or []
    phrases = "".join(
        f'<div class="d-phrase"><div class="d-loc">{esc(p["loc"])}</div>'
        f'<div class="d-kr">{"한글 발음 · " + esc(p["kr"]) if (ko and p.get("kr")) else esc(p["rom"])}</div>'
        f'<div class="d-mean">{esc(p["ko" if ko else "en"])}</div></div>'
        for p in c["phr"][:6])
    if phr_note:
        phrases += f'<p class="d-small">{esc(phr_note[0 if ko else 1])}</p>'
    srcs = "".join(
        (f'<li>{esc(s["t"])} ({esc(s["d"])}) <a href="{esc(s["u"])}" rel="nofollow noopener">{esc(s["u"].split("/")[2])}</a></li>' if ko else
         f'<li><a href="{esc(s["u"])}" rel="nofollow noopener">{esc(s["u"].split("/")[2])}</a> · checked {esc(s["d"])}</li>')
        for s in c["src"])
    faqs = faq_for(c, lang)
    faq_html = "".join(f'<details class="d-faq"><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in faqs)
    quick = hero
    if price_kind(quick) == "official":
        quick_txt = (f"{quick['n'][0]} 공식 정가는 {money(quick,c,'ko')}({ref_range(quick,c)}). 매표소·요금표 값 그대로입니다."
                     if ko else f"{plain_name(quick['n'][1])} is a fixed {money(quick,c,'en')} ({ref_range(quick,c,1)}). That is the counter price.")
    elif posted_fare(quick, c):
        quick_txt = fare_line(quick, c, ko)
    else:
        quick_txt = (f"{quick['n'][0]} 정상 시세는 {money(quick,c,'ko')}({ref_range(quick,c,False)}). {c['sym']}{fmt(quick['cau'],c['cur'])} 넘으면 흥정, {c['sym']}{fmt(quick['rip'],c['cur'])} 넘으면 바가지입니다."
                     if ko else
                     f"{plain_name(quick['n'][1])}: a fair price is {money(quick,c,'en')} ({ref_range(quick,c,True)}). Above {c['sym']}{fmt(quick['cau'],c['cur'])} ask for less; above {c['sym']}{fmt(quick['rip'],c['cur'])} it is overcharging.")

    others = [x for x in cities if x["slug"] != c["slug"] and x["region"] == c["region"]][:6]
    links = "".join(f'<a class="d-chip" href="{rel}{lang}/{x["countrySlug"]}/{x["slug"]}/">{esc(x["name"][lang=="en"])}</a>' for x in others)
    cta = (f"{name} 전체 {len(c['items'])}개 품목 판정기로 보기" if ko else f"Open the {name} price checker")
    lang2 = "en" if ko else "ko"
    lang_label = "Read in English" if ko else "Read in Korean"
    body = f"""<main class="doc-main">
<nav class="d-crumb"><a href="{rel}{lang}/">{"도시" if ko else "Cities"}</a> / <span>{esc(country)}</span> / <span>{esc(name)}</span></nav>
<h1>{esc(name)} {esc("물가·택시비 2026" if ko else "fair prices & tourist scams (2026)")}</h1>
<p class="d-quick"><b>{esc(quick_txt)}</b></p>
<p class="d-warn">⚠️ {esc(c["warn"][lang=="en"])}</p>
<p><a class="d-cta" href="{rel}#/{lang}/{c['slug']}">{esc(cta)} →</a> <a class="d-alt" href="{rel}{lang2}/{c['countrySlug']}/{c['slug']}/">{lang_label}</a></p>
{tables}
{guide_block(c, lang)}
<section class="d-sec"><h2>{"현지어로 말하기" if ko else "Say it in the local language"}</h2><div class="d-phrases">{phrases}</div></section>
{showcards_block(c, meta, lang)}
<section class="d-sec"><h2>{"조심할 수법" if ko else "Scams to know"}</h2><p>{esc(c["safety"]["note"][lang=="en"])}</p><ul class="d-list">{methods}</ul></section>
<section class="d-sec"><h2>{"자주 묻는 질문" if ko else "FAQ"}</h2>{faq_html}</section>
<section class="d-sec"><h2>{"출처·검증" if ko else "Sources"}</h2><ul class="d-list">{srcs}</ul>
<p class="d-small">{"가격은 2026년 공개 요금표·현지 물가 자료를 교차해 만든 범위입니다. 현장에서 달라질 수 있고, Numbeo 같은 크라우드 자료는 참고용으로만 씁니다." if ko else "Ranges cross-check official 2026 fares and published local price guides. Crowd data such as Numbeo is a reference only; prices on the ground can differ."}</p></section>
<section class="d-sec"><h2>{"근처 도시" if ko else "Nearby cities"}</h2><div class="d-chips">{links}</div></section>
</main>"""

    faq_json = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": lang,
                           "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]}, ensure_ascii=False)
    crumb_json = json.dumps({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Cities" if lang == "en" else "도시", "item": f"{SITE}/{lang}/"},
        {"@type": "ListItem", "position": 2, "name": name, "item": canonical}]}, ensure_ascii=False)
    jsonld = f'<script type="application/ld+json">{faq_json}</script><script type="application/ld+json">{crumb_json}</script>'
    outdir = os.path.join(ROOT, path)
    os.makedirs(outdir, exist_ok=True)
    open(os.path.join(outdir, "index.html"), "w", encoding="utf-8").write(
        page_shell(lang, title, desc, rel, canonical, body, jsonld, hre, f"{SITE}/img/cities/{c['slug']}.jpg"))
    return path

def lang_index(cities, lang):
    rel = "../"
    name = "도시별 물가·바가지 지도" if lang == "ko" else "City price & scam map"
    cards = ""
    for c in cities:
        top = c["items"][0]
        cards += (f'<a class="d-city" href="{c["countrySlug"]}/{c["slug"]}/"><b>{esc(c["name"][lang=="en"])}</b>'
                  f'<span>{len(c["items"])} items · {esc(money(top,c,lang))} {esc(top["n"][lang=="en"])}</span></a>')
    body = f"""<main class="doc-main"><h1>{esc(name)}</h1>
<p class="d-quick">{"%d개 도시, %s개 품목의 2026 정상 시세와 바가지 기준. 도시를 고르면 공항 교통·야시장·식당·기념품·투어까지 한 번에." % (len(cities), format(sum(len(c["items"]) for c in cities), ",")) if lang=="ko" else "%d cities, %s items with 2026 fair prices and overcharge thresholds." % (len(cities), format(sum(len(c["items"]) for c in cities), ","))}</p>
<p><a class="d-cta" href="{rel}#/{lang}">{"지도에서 열기" if lang=="ko" else "Open the map"} →</a></p>
<div class="d-grid">{cards}</div></main>"""
    outdir = os.path.join(ROOT, lang)
    os.makedirs(outdir, exist_ok=True)
    open(os.path.join(outdir, "index.html"), "w", encoding="utf-8").write(
        page_shell(lang, "LocalVible — " + name, name, rel, f"{SITE}/{lang}/", body))

INFO = {
 "about": {
   "ko": ("소개", "LocalVible은 여행지에서 불린 값이 정상인지 3초 안에 판정하는 도구입니다.", [
     ("무엇을 하는가", "도시를 고르면 택시 구간, 과일·길거리 음식, 식당·카페, 기념품, 입장권·마사지까지 2026년 시세를 정상 범위와 바가지 기준으로 보여줍니다. 숫자를 넣으면 🟢 정가 / 🟡 흥정 / 🔴 바가지로 판정하고, 필요하면 현지어 문장을 크게 띄워 보여줄 수 있습니다."),
     ("왜 만들었나", "여행 정보는 넘치는데, 정작 공항 택시를 타기 직전이나 야시장에서 값을 부를 때 쓸 판단은 없습니다. LocalVible은 그 순간에 필요한 숫자와 문장만 남깁니다."),
     ("어떻게 쓰나", "지도에서 도시를 누르고 품목을 누른 뒤, 상인이 부른 값을 입력하세요. 오프라인에서도 최근 본 도시는 열립니다."),
     ("연락", "worldlifepedia@gmail.com")]),
   "en": ("About", "LocalVible tells you in three seconds whether the price you were quoted is normal.", [
     ("What it does", "Pick a city and see 2026 price ranges for airport and city transport, fruit and street food, restaurants and cafes, souvenirs, tickets and massage, each with a fair range and an overcharge threshold. Type a quoted price and it answers fair, negotiable or overcharged, with a local-language line you can show the driver or vendor."),
     ("Why", "Travel advice is everywhere; the number you need at the taxi rank is not. LocalVible keeps only that number and the sentence."),
     ("How to use", "Open the map, tap a city, tap an item, type the quoted price. Cities you opened stay available offline."),
     ("Contact", "worldlifepedia@gmail.com")])},
 "privacy": {
   "ko": ("개인정보처리방침", "LocalVible의 개인정보 처리 방침.", [
     ("수집하는 정보", "가격 제보·설정(언어·통화·최근 도시·여행 날짜)·동네 도장·영수증 기록은 이용자 브라우저(localStorage)에만 저장됩니다. 서버로 전송하지 않으며 이름·전화번호·이메일을 받지 않습니다."),
     ("외부 요청", "환율 표시를 위해 open.er-api.com, 여행 날짜의 날씨 예보를 위해 api.open-meteo.com에 익명 요청을 보냅니다. 지도는 OpenStreetMap·Esri 타일을 씁니다. 이름·계정 정보는 전송하지 않습니다."),
     ("쿠키·광고", "이 사이트는 Google AdSense 광고를 게재할 수 있고, Google을 포함한 제3자 광고 사업자는 쿠키로 광고를 표시할 수 있습니다. 맞춤 광고는 adssettings.google.com, 제3자 쿠키는 aboutads.info/choices에서 거부할 수 있습니다. 자세한 내용은 개인정보처리방침(privacy.html) 5장에 있습니다."),
     ("오프라인 저장", "오프라인으로 저장한 도시 팩(pack_*), 도시 목록, 검색 색인, 지도·화면 캐시가 브라우저 저장소(IndexedDB·Cache Storage 포함)에 남습니다. 모두 서버로 전송되지 않고, 지우면 함께 삭제됩니다."),
     ("제휴", "제휴 링크를 누르면 해당 사업자가 쿠키를 설정할 수 있습니다. 구매 금액은 달라지지 않습니다."),
     ("삭제", "브라우저 사이트 데이터를 지우면 제보·설정·오프라인 저장이 모두 삭제됩니다.")]),
   "en": ("Privacy", "How LocalVible handles your data.", [
     ("What is stored", "Price reports, settings (language, currency, recent cities, trip dates), district stamps and receipt notes stay in your browser's localStorage. Nothing is sent to a server, and we do not collect your name, phone or email."),
     ("External calls", "We call open.er-api.com for exchange rates and api.open-meteo.com for the forecast on your travel dates, and use OpenStreetMap/Esri map tiles. No name or account data is sent."),
     ("Cookies and ads", "This site may show Google AdSense ads; Google and other third-party vendors may use cookies to serve them. Opt out of personalised ads at adssettings.google.com and third-party cookies at aboutads.info/choices. Section 5 of the privacy policy (privacy.html) has the details."),
     ("Offline cache", "Cities saved for offline use (pack_*), the city list, the search index and map/screen caches stay in your browser (IndexedDB and Cache Storage included). None of it is sent to a server, and clearing site data removes it."),
     ("Affiliate", "Clicking an affiliate link may set a cookie from that partner. The price you pay does not change."),
     ("Deletion", "Clearing site data removes your reports, settings and offline copies.")])},
 "methodology": {
   "ko": ("데이터 기준", "시세·판정 기준과 검증 방법.", [
     ("범위", "모든 가격은 현지 통화 기준 정상 범위(하한–상한)입니다. 2026년 공개 요금표(공항·택시·입장권)와 현지 물가 자료, 여행자 물가 글을 교차해 만들었습니다. 직접 현장 관측한 값이 아닙니다."),
     ("판정", "정상 범위 안 = 🟢 정가. 상한을 넘고 ‘흥정 시작선’ 아래 = 🟡 네고 가능. 그 위 = 🔴 바가지. 흥정선·바가지선은 정상 상한에 배수(약 1.5·2.3배)를 적용한 참고값으로, 공식 기준이 아닙니다. 한 가지 값만 있는 입장료·정찰제 품목은 ✓ 공식 정가로 표시하고 흥정 판정을 하지 않습니다. 상인이 부르는 호객가는 ⚠로 따로 표시합니다."),
     ("환산", "정적 페이지의 원화 값은 2026-12-01 기준 참고 환율로 계산합니다. 앱은 실시간 환율을 쓰고, 표시 통화는 내 나라 설정을 따릅니다."),
     ("검증일", "도시 페이지와 앱 상세에 출처와 기준일을 표시합니다. 3개월 주기로 다시 확인합니다."),
     ("한계", "환율·물가·계절에 따라 달라집니다. 판정은 협상의 근거이지 법적 효력이 없습니다. 응급 상황에서는 현지 경찰·영사관에 연락하세요.")]),
   "en": ("Methodology", "How prices and verdicts are built.", [
     ("Ranges", "Every price is a normal range in local currency, built by cross-checking 2026 published tariffs (airports, taxis, tickets), local price guides and traveller price reports. These are not first-hand field measurements."),
     ("Verdict", "Inside the range = fair. Above the top but below the bargaining line = negotiable. Above that = overcharged. A single listed price (tickets, fixed-price shops) is marked as the official price and gets no bargaining verdict; what a tout asks is marked separately."),
     ("Conversion", "Dollar figures on these pages use a reference rate as of 2026-12-01. In the app prices show in your chosen currency at live rates; Korean readers see won."),
     ("Dates", "City pages and item details show the source and check date. We re-check every three months."),
     ("Limits", "Prices move with FX, inflation and season. A verdict is a bargaining reference, not a legal ruling. In an emergency contact local police or your embassy.")])},
 "affiliate": {
   "ko": ("제휴 고지", "제휴 링크와 수익에 관한 고지.", [
     ("아마존", "LocalVible은 Amazon Associates 프로그램의 참여자이며, 자격을 갖춘 구매에서 수수료를 받습니다. 링크에는 rel=\"sponsored\"가 붙습니다."),
     ("쿠팡", "쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다. 한국 사용자에게는 쿠팡 상품 링크가 표시됩니다."),
     ("독립성", "제휴 수수료는 가격 데이터와 판정에 영향을 주지 않습니다. 광고·제휴 업체의 가격을 정상가로 올리지 않습니다."),
     ("광고", "공항 호객·비공식 업체 광고는 받지 않습니다.")]),
   "en": ("Affiliate disclosure", "How affiliate links work here.", [
     ("Amazon", "As an Amazon Associate I earn from qualifying purchases. Affiliate links carry rel=\"sponsored\"."),
     ("Coupang", "We take part in the Coupang Partners programme and may receive a commission; Korean readers see Coupang product links."),
     ("Independence", "Commissions never change our price data or verdicts. We do not mark a partner's price as the normal price."),
     ("Ads", "We do not take ads from airport touts or unlicensed operators.")])},
}

def info_pages(cities):
    for key, langs in INFO.items():
        for lang in LANGS:
            title, desc, secs = langs[lang]
            rel = "../../"
            body = f'<main class="doc-main"><h1>{esc(title)}</h1><p class="d-quick">{esc(desc)}</p>' + "".join(
                f'<section class="d-sec"><h2>{esc(h)}</h2><p>{esc(p)}</p></section>' for h, p in secs) + "</main>"
            outdir = os.path.join(ROOT, lang, key)
            os.makedirs(outdir, exist_ok=True)
            open(os.path.join(outdir, "index.html"), "w", encoding="utf-8").write(
                page_shell(lang, f"{title} — LocalVible", desc, rel, f"{SITE}/{lang}/{key}/", body))

def sync_index(cities, total):
    """Keep the static shell's meta description in step with the real data count."""
    p = os.path.join(ROOT, "index.html")
    h = open(p, encoding="utf-8").read()
    h = re.sub(r"\d+개 도시 [\d,]+개 품목", f"{len(cities)}개 도시 {total:,}개 품목", h)
    open(p, "w", encoding="utf-8").write(h)


def prune_stale(cities):
    """Remove city folders from earlier slugs (danang, newyork, ...) so no stale page survives."""
    keep = {f"{lang}/{c['countrySlug']}/{c['slug']}" for c in cities for lang in LANGS}
    for lang in LANGS:
        base = os.path.join(ROOT, lang)
        if not os.path.isdir(base):
            continue
        for ctry in sorted(os.listdir(base)):
            p = os.path.join(base, ctry)
            if not os.path.isdir(p) or ctry in INFO:
                continue
            for city in sorted(os.listdir(p)):
                q = os.path.join(p, city)
                if os.path.isdir(q) and f"{lang}/{ctry}/{city}" not in keep:
                    shutil.rmtree(q)
                    print(f"pruned {lang}/{ctry}/{city}")


def main():
    meta, cities = load()
    if len(cities) < 1: die("no cities")
    # meta only for the app
    open(os.path.join(ROOT, "data.js"), "w", encoding="utf-8").write(
        "window.FP_META=" + json.dumps(meta, ensure_ascii=False) + ";\n")
    json.dump(citylist(meta, cities), open(os.path.join(DATA, "citylist.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    os.makedirs(os.path.join(ROOT, "packs"), exist_ok=True)
    for c in cities:
        json.dump(c, open(os.path.join(ROOT, "packs", c["slug"] + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    json.dump(search_index(cities), open(os.path.join(DATA, "search.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    paths = []
    for c in cities:
        for lang in LANGS:
            paths.append(city_page(c, lang, cities, meta))
    for lang in LANGS:
        lang_index(cities, lang)
    info_pages(cities)
    prune_stale(cities)
    # sitemap
    urls = [f"{SITE}/", f"{SITE}/en/", f"{SITE}/ko/"]
    for c in cities:
        urls.append(f"{SITE}/en/{c['countrySlug']}/{c['slug']}/")
        urls.append(f"{SITE}/ko/{c['countrySlug']}/{c['slug']}/")
    for key in INFO:
        urls += [f"{SITE}/en/{key}/", f"{SITE}/ko/{key}/"]
    # root trust pages (hand-written, not generated): keep them in every rebuild
    urls += [f"{SITE}/about.html", f"{SITE}/contact.html", f"{SITE}/privacy.html", f"{SITE}/terms.html"]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        sm.append(f"<url><loc>{u}</loc><lastmod>2026-12-01</lastmod></url>")
    sm.append("</urlset>")
    open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8").write("\n".join(sm))
    open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8").write(
        f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
    total = sum(len(c["items"]) for c in cities)
    sync_index(cities, total)
    print(f"OK cities={len(cities)} items={total} pages={len(paths)}")

if __name__ == "__main__":
    main()
