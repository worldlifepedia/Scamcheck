#!/usr/bin/env python3
# ScamCheck v2.0 build: validate data, emit data.js / citylist / search index / static pages / sitemap
import json, os, re, glob, html, shutil, sys, difflib

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "_build"))
try:
    import wherebuy
except Exception as _e:  # pragma: no cover
    print("WARN wherebuy not loaded:", _e); wherebuy = None

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, "data")
CATS = ["taxi", "fruit", "dining", "gift", "ticket"]
CAT_LABEL = {
    "taxi": ["🚕 택시·교통", "🚕 Transport"],
    "fruit": ["🥭 과일·길거리", "🥭 Fruit & street"],
    "dining": ["🍜 식당·카페", "🍜 Dining & drinks"],
    "gift": ["🎁 특산품·기념품", "🎁 Souvenirs"],
    "ticket": ["🎟️ 마사지·티켓", "🎟️ Tickets & services"],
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
    "bangkok", "da-nang", "nha-trang", "tokyo", "osaka", "fukuoka", "taipei", "hanoi", "ho-chi-minh",
    "singapore", "bali", "delhi", "phuket", "seoul",
    "paris", "barcelona", "london", "rome", "amsterdam", "prague", "lisbon", "budapest", "istanbul",
    "dubai", "marrakech", "cairo", "new-york", "cancun",
]
POP_RANK = {s: i for i, s in enumerate(POP)}


FLAG = {
    "thailand": "🇹🇭", "vietnam": "🇻🇳", "japan": "🇯🇵", "taiwan": "🇹🇼", "singapore": "🇸🇬",
    "france": "🇫🇷", "spain": "🇪🇸", "united-kingdom": "🇬🇧", "italy": "🇮🇹", "netherlands": "🇳🇱",
    "czechia": "🇨🇿", "portugal": "🇵🇹", "hungary": "🇭🇺", "turkiye": "🇹🇷", "uae": "🇦🇪",
    "morocco": "🇲🇦", "egypt": "🇪🇬", "united-states": "🇺🇸", "mexico": "🇲🇽", "india": "🇮🇳",
    "indonesia": "🇮🇩", "south-korea": "🇰🇷",
}

# Photo key for the 1,700+ items.  Specific dishes first, then category fallbacks.
IMG_RULES = [
    (r"망고 스티키|mango sticky", "mangosticky"),
    (r"팟타이|pad thai", "padthai"), (r"팟카파오|pad kra", "padthai"),
    (r"쏨땀|솜땀|som tam|somtam", "sontam"), (r"똠얌|똠카|tom yum|tom kha", "thaicurry"),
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
    (r"카페|커피|coffee|라떼|latte|아메리카노", "coffee"),
    (r"에스프레소|에sua|쓰어다", "vncoffee"),
    (r"맥주|비어|beer|하이볼|사케|sake|소주|상그리아|sangria|카바|cava|와인|wine|베르무트", None),
    (r"아이스크림|ice cream|젤라토|gelato|빙수|셰이크|스무디|smoothie|아이스", "icecream"),
    (r"마카롱|macaron", "macaron"), (r"크루아상|croissant", "croissant"),
    (r"바게트|baguette", "baguette"), (r"치즈|cheese", "cheese"),
    (r"파에야|paella|해산물밥|해물밥", "paella"), (r"하몽|jamon|초리조|chorizo", "ham"),
    (r"올리브 오일|olive oil", "oliveoil"), (r"추로스|churros", "churros"),
    (r"타파스|tapas", "tapas"), (r"감바스|gambas|새우|해산물|seafood|오징어|가리비|게|랍스터|굴", "seafood"),
    (r"딸기|strawberry", "strawberry"), (r"샤인머스캣|포도|grape", "grape"),
    (r"망고|mango", "mango"), (r"두리안|durian", "durian"), (r"코코넛|coconut", "coconut"),
    (r"바나나|banana", "banana"), (r"수박|watermelon", "watermelon"),
    (r"파인애플|pineapple", "pineapple"), (r"망고스틴|mangosteen", "mangosteen"),
    (r"람부탄|rambutan|리치|lychee", "rambutan"), (r"구아바|guava", "guava"),
    (r"용과|dragon fruit|dragonfruit", "dragonfruit"), (r"파파야|papaya", "papaya"),
    (r"복숭아|peach", "peach"), (r"사과|apple", "apple"), (r"멜론|melon", "melon"),
    (r"귤|오렌지|orange|주스|juice", "orange"),
    (r"피시소스|fish sauce|누옥맘", "fishsauce"), (r"칠리|chili|고추장|머스터드|향신료|spice|사프란", "spice"),
    (r"실크|silk|스카프|손수건|후로시키|유카타|원단|넥타이", "silk"),
    (r"향|incense", "incense"), (r"자석|magnet", "magnet"), (r"엽서|postcard", "postcard"),
    (r"열쇠고리|키링|keychain", "keychain"), (r"티셔츠|t-shirt|유니폼|모자|hat", "tshirt"),
    (r"가방|bag|바구니|파우치|에코백|슬링", "bag"),
    (r"원두|coffee bean|커피콩", "coffeebeans"), (r"캐슈|cashew", "cashew"),
    (r"건망고|dried mango", "driedmango"), (r"꿀|honey|잼|jam", "honey"),
    (r"말차|matcha|녹차|차\b|tea|홍차", "tea"), (r"라면|noodle cup|컵라면", "instant"),
    (r"유심|sim", "sim"), (r"마사지|massage", "massage"),
    (r"과일|fruit", "fruitmarket"),
    (r"물|water", "water"),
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
    (r"밥\b|rice bowl|볶음밥|fried rice", "rice"),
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
        if re.search(r"커피|coffee|라떼|latte|에스프레소|espresso|아메리카노|americano|차\b|tea|말차|matcha", txt): return "coffee"
        if re.search(r"맥주|beer|사케|sake|소주|와인|wine|칵테일|cocktail|하이볼|위스키|whisky|럼|rum", txt): return "beer"
        if re.search(r"아이스크림|ice cream|젤라토|gelato|빙수|디저트|dessert|케이크|cake|푸딩|pudding|와플|waffle", txt): return "ice"
        return "food"
    # fruit / street-food category
    if re.search(r"망고|mango|두리안|durian|코코넛|coconut|파인애플|pineapple|바나나|banana|수박|watermelon|딸기|strawberry|포도|grape|용과|dragon|파파야|papaya|오렌지|orange|과일|fruit|리치|lychee|람부탄|rambutan|망고스틴|mangosteen", txt): return "fruit"
    if re.search(r"아이스크림|ice cream|젤라토|gelato|빙수|디저트|dessert|케이크|cake|와플|waffle|도넛|donut|쿠키|cookie|푸딩|pudding|타르트|tart", txt): return "ice"
    if re.search(r"맥주|beer|사케|sake|소주|와인|wine|칵테일|cocktail", txt): return "beer"
    if re.search(r"커피|coffee|라떼|latte|차\b|tea", txt): return "coffee"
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
    """Three labelled reference prices per city — never a naked number on a card."""
    want = [("air", "-airbus", ("공항 버스·철도", "Airport bus / rail"), (r"공항버스|공항철도|airport bus|airport rail|aerobus|에어로버스|havaist|하바이스트|airport express",)),
            ("meal", "-meal", ("한 끼 식사", "One meal"), (r"로컬 한 끼|local meal",)),
            ("coffee", "-coffee", ("커피 한 잔", "Coffee"), (r"아메리카노|americano",))]
    out = []
    for key, suffix, label, pats in want:
        it = next((i for i in c["items"] if i["id"] == c["slug"] + suffix), None)
        if not it:
            it = next((i for i in c["items"] if any(re.search(p, i["n"][0] + " " + i["n"][1], re.I) for p in pats)), None)
        if not it:
            continue
        out.append({"k": key, "n": list(label), "f": it["f"]})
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
    s = re.sub(r"\([^)]*\)", "", n).lower()
    s = re.sub(r"[0-9]+(?:\.[0-9]+)?\s*(?:kg|g|ml|l|개|장|접시|그릇|인|명|잔|병|팩|봉|미|입|pc|pcs|piece|pieces)?", "", s)
    s = re.sub(r"[^0-9a-z가-힣]", "", s)
    return s


QUAL = re.compile(r"(1인분|1인|1개|2인|60분|1시간|30분|500g|200g|100g|1kg|1병|1잔|1장|1세트|1팩|1통|1봉|관광지|현지가|정찰제|기념품|메뉴판|· 관광지)")
KEEP_APART = [("발마사지", "마사지"), ("앱", "택시"), ("쌀국수 보", "쌀국수 가"), ("미고렝", "바미"),
              ("칙킨", "사테"), ("슬링", "키트"), ("갈비", "닭갈비"), ("가든스", "온실"), ("택시", "버스")]


def _core(name):
    x = re.sub(r"[^0-9a-z가-힣]", "", QUAL.sub("", name.lower()))
    return x


def _keep_apart(a, b):
    for x, y in KEEP_APART:
        if (x in a) != (x in b):
            return True
    return False


def cleanup(c):
    drop = DEDUPE.get(c["slug"], set())
    out, seen, cores = [], set(), []
    for it in c["items"]:
        if it["n"][0] in drop:
            continue
        for k, v in RENAME.items():
            if it["n"][0] == k:
                it["n"][0] = v
        name = it["n"][0] + " " + it["n"][1]
        if BANNED_ITEM.search(name) or DROP_NAME.search(it["n"][0]) or DROP_NAME.search(it["n"][1]):
            continue
        key = canon_name(it["n"][0])
        if key and key in seen:
            continue
        seen.add(key)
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
    meta = json.load(open(os.path.join(DATA, "meta.json"), encoding="utf-8"))
    std = json.load(open(os.path.join(DATA, "std.json"), encoding="utf-8"))
    prices = json.load(open(os.path.join(DATA, "std-prices.json"), encoding="utf-8"))
    expand = json.load(open(os.path.join(DATA, "expand-v4.json"), encoding="utf-8"))
    guides = json.load(open(os.path.join(DATA, "guides.json"), encoding="utf-8"))
    tips = {}
    tips_dir = os.path.join(DATA, "tips")
    if os.path.isdir(tips_dir):
        for p in glob.glob(os.path.join(tips_dir, "*.json")):
            tips[os.path.basename(p)[:-5]] = json.load(open(p, encoding="utf-8"))
    scams = {}
    scam_dir = os.path.join(DATA, "scams")
    if os.path.isdir(scam_dir):
        for p in glob.glob(os.path.join(scam_dir, "*.json")):
            scams[os.path.basename(p)[:-5]] = json.load(open(p, encoding="utf-8"))
    catalog_dir = os.path.join(DATA, "catalog")
    catalog = {}
    if os.path.isdir(catalog_dir):
        for p in glob.glob(os.path.join(catalog_dir, "*.json")):
            slug_key = os.path.basename(p).split(".")[0]
            catalog[slug_key] = catalog.get(slug_key, []) + json.load(open(p, encoding="utf-8"))
    local2 = {}
    l2p = os.path.join(DATA, "local2.json")
    if os.path.exists(l2p):
        local2 = json.load(open(l2p, encoding="utf-8"))
    cities = []
    for p in sorted(glob.glob(os.path.join(DATA, "cities", "*.json"))):
        raw = json.load(open(p, encoding="utf-8"))
        raw["items"] = [i for i in raw["items"] if i["c"] != "mart"]
        rows = [r for r in expand.get(raw["slug"], []) if r[1] != "mart"]
        for r in local2.get(raw["slug"], []):
            rows.append(list(r) + [1.55, 2.3] if len(r) == 15 else list(r))
        raw = merge_expand(merge_std(raw, std, prices), rows)
        raw, ncat = merge_catalog(raw, catalog.get(raw["slug"], []))
        c = merge_derived(raw, prices)
        if c["slug"] in scams:
            c["safety"]["methods"] = scams[c["slug"]]
        c["safety"]["count"] = len(c["safety"].get("methods") or [])
        c["guide"] = guides.get(c["slug"], {})
        t = dict(tips.get(c["slug"], {}))
        ctry = tips.get("_" + c["countrySlug"], {})
        if ctry.get("entry") and not t.get("entry"):
            t["entry"] = ctry["entry"]
        c["tips"] = t
        for it in c["items"]:
            it["im"] = resolve_img(it)
            it["ic"] = icon_for(it)
        cleanup(c)
        classify(c)
        add_venue_variants(c)
        classify(c)
        if wherebuy:
            for it in c["items"]:
                wt = wherebuy.pick(it["n"][0] + " " + it["n"][1], c["slug"], it["c"])
                if wt: it["wt"] = wt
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
        })
    return out

def search_index(cities):
    rows = []
    for c in cities:
        for i in c["items"]:
            rows.append({"c": c["slug"], "i": i["id"], "n": i["n"], "k": i["c"], "f": i["f"], "s": i["s"]})
    return rows

def page_shell(lang, title, desc, rel, canonical, body, jsonld="", hreflang=None):
    hre = ""
    if hreflang:
        for l, href in hreflang.items():
            hre += f'<link rel="alternate" hreflang="{l}" href="{href}">\n'
    return f"""<!DOCTYPE html><html lang="{lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{esc(title)}</title><meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{canonical}">{hre}
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}">
<meta property="og:type" content="website"><meta property="og:locale" content="{LOCALE[lang]}">
<meta name="theme-color" content="#0c0f14">
<link rel="icon" href="{rel}favicon.svg">
<link rel="stylesheet" href="{rel}styles.css">
{jsonld}
</head><body class="doc-body">
<header class="doc-top"><a class="doc-brand" href="{rel}{lang}/">{esc('스캠체크' if lang=='ko' else 'ScamCheck')}</a>
<nav class="doc-nav"><a href="{rel}{lang}/">{"도시" if lang=='ko' else "Cities"}</a><a href="{rel}{lang}/methodology/">{"기준" if lang=='ko' else "Method"}</a><a href="{rel}{lang}/about/">{"소개" if lang=='ko' else "About"}</a><a class="doc-lang" href="{rel}{'en' if lang=='ko' else 'ko'}/">{"EN" if lang=='ko' else "한국어"}</a></nav></header>
{body}
<footer class="doc-foot"><p>ScamCheck · 2026-11-30 · As an Amazon Associate I earn from qualifying purchases.</p>
<p><a href="{rel}{lang}/about/">{"소개" if lang=='ko' else "About"}</a> · <a href="{rel}{lang}/privacy/">{"개인정보" if lang=='ko' else "Privacy"}</a> · <a href="{rel}{lang}/methodology/">{"데이터 기준" if lang=='ko' else "Methodology"}</a> · <a href="{rel}{lang}/affiliate/">{"제휴 고지" if lang=='ko' else "Affiliate disclosure"}</a></p></footer>
</body></html>"""

def faq_for(c, lang):
    """3 numeric Q&A per city, in one language only."""
    def pick(cat):
        return [i for i in c["items"] if i["c"] == cat][:1]
    t = pick("taxi"); f = pick("fruit") or pick("dining")
    q = []
    ko = lang == "ko"
    if t:
        i = t[0]
        q.append((f"{i['n'][0]} 정상 요금은 얼마인가요?" if ko else f"How much is {i['n'][1].lower()} in {c['name'][1]}?",
                  (f"{i['n'][0]}의 정상 범위는 {money(i,c,'ko')}입니다. {c['sym']}{fmt(i['rip'],c['cur'])}을 넘으면 바가지입니다. {i['tp'][0]}"
                   if ko else f"{i['n'][1]}: normal range {money(i,c,'en')}. Above {c['sym']}{fmt(i['rip'],c['cur'])} is overcharging. {i['tp'][1]}")))
    if f:
        i = f[0]
        q.append((f"{i['n'][0]} 얼마예요?" if ko else f"How much is {i['n'][1].lower()}?",
                  (f"{money(i,c,'ko')} 정도가 정상입니다. {c['sym']}{fmt(i['rip'],c['cur'])}을 넘으면 관광객 가격입니다."
                   if ko else f"{money(i,c,'en')}. Above {c['sym']}{fmt(i['rip'],c['cur'])} is tourist pricing.")))
    q.append((f"{c['name'][0]}에서 조심할 것은?" if ko else f"What scams should I avoid in {c['name'][1]}?", c["warn"][0 if ko else 1]))
    return q

def city_page(c, lang, cities, meta):
    other = "en" if lang == "ko" else "ko"
    path = f"{lang}/{c['countrySlug']}/{c['slug']}/"
    rel = "../../../"
    canonical = f"{SITE}/{path}"
    hre = {"ko": f"{SITE}/ko/{c['countrySlug']}/{c['slug']}/", "en": f"{SITE}/en/{c['countrySlug']}/{c['slug']}/", "x-default": f"{SITE}/en/{c['countrySlug']}/{c['slug']}/"}
    name = c["name"][lang == "en"]
    country = c["country"][lang == "en"]
    title = (f"{name} 물가·택시비 2026 — 정상 가격과 바가지 기준" if lang == "ko"
             else f"{name} prices & taxi fares 2026 — what is normal, what is a scam")
    top = sorted(c["items"], key=lambda i: (i.get("top", 9), -i["f"][1]))[:2]
    desc = (f"{name} {len(c['items'])}개 품목 2026 시세. " + (f"{top[0]['n'][0]} {money(top[0],c,lang)}. " if top else "") + c["warn"][lang == "en"]) if lang == "ko" else (
        f"{name} 2026 prices for {len(c['items'])} items. " + (f"{top[0]['n'][1]} {money(top[0],c,lang)}. " if top else "") + c["warn"][1])

    def rows(cat):
        out = []
        for i in c["items"]:
            if i["c"] != cat: continue
            badge = ' <span class="d-badge">⚠</span>' if i.get("scam") else ""
            out.append(f'<tr><td><b>{esc(i["n"][lang=="en"])}</b>{badge}<br><span class="d-sub">{esc(i["s"][lang=="en"])}</span></td>'
                       f'<td class="d-price">{esc(money(i,c,lang))}</td><td>{esc(i["tg"][lang=="en"])}</td></tr>')
        return "".join(out)

    tables = ""
    for cat in CATS:
        body = rows(cat)
        if not body: continue
        tables += f'<section class="d-sec"><h2>{CAT_LABEL[cat][lang=="en"]}</h2><table class="d-table"><thead><tr><th>{esc("품목" if lang=="ko" else "Item")}</th><th>{esc("정상 시세" if lang=="ko" else "Fair price")}</th><th>{esc("기준" if lang=="ko" else "Note")}</th></tr></thead><tbody>{body}</tbody></table></section>'

    methods = "".join(f'<li><b>{esc(m["t"][lang=="en"])}</b> — {esc(m["h"][lang=="en"])} → {esc(m["f"][lang=="en"])}</li>' for m in c["safety"]["methods"])
    phrases = "".join(f'<div class="d-phrase"><div class="d-loc">{esc(p["loc"])}</div><div class="d-rom">{esc(p["rom"])}</div><div class="d-mean">{esc(p["ko" if lang=="ko" else "en"])}</div></div>' for p in c["phr"][:6])
    srcs = "".join(f'<li>{esc(s["t"])} ({esc(s["d"])}) <a href="{esc(s["u"])}" rel="nofollow noopener">{esc(s["u"].split("/")[2])}</a></li>' for s in c["src"])
    faqs = faq_for(c, lang)
    faq_html = "".join(f'<details class="d-faq"><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in faqs)
    quick = top[0] if top else c["items"][0]
    quick_txt = (f"{quick['n'][0]} 정상 시세는 {money(quick,c,'ko')}. {c['sym']}{fmt(quick['rip'],c['cur'])} 넘으면 바가지입니다."
                 if lang == "ko" else
                 f"A normal {quick['n'][1].lower()} is {money(quick,c,'en')}. Anything above {c['sym']}{fmt(quick['rip'],c['cur'])} is overcharging.")

    others = [x for x in cities if x["slug"] != c["slug"] and x["region"] == c["region"]][:6]
    links = "".join(f'<a class="d-chip" href="{rel}{lang}/{x["countrySlug"]}/{x["slug"]}/">{esc(x["name"][lang=="en"])}</a>' for x in others)
    cta = (f"{name} 전체 {len(c['items'])}개 품목 판정기로 보기" if lang == "ko" else f"Open the {name} price checker")
    lang2 = "en" if lang == "ko" else "ko"
    lang_label = "Read in English" if lang == "ko" else "한국어로 보기"
    body = f"""<main class="doc-main">
<nav class="d-crumb"><a href="{rel}{lang}/">{"도시" if lang=='ko' else "Cities"}</a> / <a href="{rel}{lang}/">{esc(country)}</a> / <span>{esc(name)}</span></nav>
<h1>{esc(name)} {esc("물가·택시비" if lang=="ko" else "prices & taxi fares")} 2026</h1>
<p class="d-quick"><b>{esc(quick_txt)}</b></p>
<p class="d-warn">⚠️ {esc(c["warn"][lang=="en"])}</p>
<p><a class="d-cta" href="{rel}#/{lang}/{c['slug']}">{esc(cta)} →</a> <a class="d-alt" href="{rel}{lang2}/{c['countrySlug']}/{c['slug']}/">{lang_label}</a></p>
{tables}
<section class="d-sec"><h2>{"현지어로 말하기" if lang=="ko" else "Say it in the local language"}</h2><div class="d-phrases">{phrases}</div></section>
<section class="d-sec"><h2>{"조심할 수법" if lang=="ko" else "Scams to know"}</h2><p>{esc(c["safety"]["note"][lang=="en"])}</p><ul class="d-list">{methods}</ul></section>
<section class="d-sec"><h2>{"자주 묻는 질문" if lang=="ko" else "FAQ"}</h2>{faq_html}</section>
<section class="d-sec"><h2>{"출처·검증" if lang=="ko" else "Sources"}</h2><ul class="d-list">{srcs}</ul>
<p class="d-small">{"가격은 2026년 관측값과 공식 요금표에서 나온 범위입니다. 현장에서 달라질 수 있습니다." if lang=="ko" else "Ranges come from 2026 observations and official tariffs. Prices on the ground can differ."}</p></section>
<section class="d-sec"><h2>{"근처 도시" if lang=="ko" else "Nearby cities"}</h2><div class="d-chips">{links}</div></section>
</main>"""

    faq_json = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": lang,
                           "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]}, ensure_ascii=False)
    crumb_json = json.dumps({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Cities" if lang == "en" else "도시", "item": f"{SITE}/{lang}/"},
        {"@type": "ListItem", "position": 2, "name": country},
        {"@type": "ListItem", "position": 3, "name": name, "item": canonical}]}, ensure_ascii=False)
    jsonld = f'<script type="application/ld+json">{faq_json}</script><script type="application/ld+json">{crumb_json}</script>'
    outdir = os.path.join(ROOT, path)
    os.makedirs(outdir, exist_ok=True)
    open(os.path.join(outdir, "index.html"), "w", encoding="utf-8").write(
        page_shell(lang, title, desc, rel, canonical, body, jsonld, hre))
    return path

def lang_index(cities, lang):
    rel = "../../"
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
        page_shell(lang, ("ScamCheck — " + name) if lang == "ko" else "ScamCheck — " + name, name, rel, f"{SITE}/{lang}/", body))

INFO = {
 "about": {
   "ko": ("소개", "ScamCheck는 여행지에서 불린 값이 정상인지 3초 안에 판정하는 도구입니다.", [
     ("무엇을 하는가", "도시를 고르면 택시 구간, 과일·길거리 음식, 식당·카페, 마트 생필품, 기념품, 입장권·마사지까지 2026년 시세를 정상 범위와 바가지 기준으로 보여줍니다. 숫자를 넣으면 🟢 정가 / 🟡 흥정 / 🔴 바가지로 판정하고, 필요하면 현지어 문장을 크게 띄워 보여줄 수 있습니다."),
     ("왜 만들었나", "여행 정보는 넘치는데, 정작 공항 택시를 타기 직전이나 야시장에서 값을 부를 때 쓸 판단은 없습니다. ScamCheck는 그 순간에 필요한 숫자와 문장만 남깁니다."),
     ("어떻게 쓰나", "지도에서 도시를 누르고 품목을 누른 뒤, 상인이 부른 값을 입력하세요. 오프라인에서도 최근 본 도시는 열립니다."),
     ("연락", "worldlifepedia@gmail.com")]),
   "en": ("About", "ScamCheck tells you in three seconds whether the price you were quoted is normal.", [
     ("What it does", "Pick a city and see 2026 price ranges for airport and city transport, fruit and street food, restaurants and cafes, convenience-store basics, souvenirs, tickets and massage, each with a fair range and an overcharge threshold. Type a quoted price and it answers fair, negotiable or overcharged, with a local-language line you can show the driver or vendor."),
     ("Why", "Travel advice is everywhere; the number you need at the taxi rank is not. ScamCheck keeps only that number and the sentence."),
     ("How to use", "Open the map, tap a city, tap an item, type the quoted price. Cities you opened stay available offline."),
     ("Contact", "worldlifepedia@gmail.com")])},
 "privacy": {
   "ko": ("개인정보처리방침", "ScamCheck의 개인정보 처리 방침.", [
     ("수집하는 정보", "가격 제보와 설정(언어·통화·최근 도시)은 이용자 브라우저(localStorage)에만 저장됩니다. 서버로 전송하지 않습니다."),
     ("환율", "환율 표시를 위해 open.er-api.com에 익명 요청을 보냅니다. 이름·계정 정보는 전송하지 않습니다."),
     ("쿠키·광고", "현재 광고·추적 쿠키를 사용하지 않습니다. 제휴 링크 클릭 시 아마존 어소시에이트 쿠키가 설정될 수 있습니다."),
     ("삭제", "브라우저 사이트 데이터를 지우면 제보와 설정이 모두 삭제됩니다.")]),
   "en": ("Privacy", "How ScamCheck handles your data.", [
     ("What is stored", "Price reports and settings (language, currency, recent cities) stay in your browser's localStorage. They are not sent to a server."),
     ("Exchange rates", "We call open.er-api.com anonymously to show home-currency values. No name or account data is sent."),
     ("Cookies and ads", "No ad or tracking cookies. Clicking an affiliate link may set an Amazon Associates cookie."),
     ("Deletion", "Clearing site data removes your reports and settings.")])},
 "methodology": {
   "ko": ("데이터 기준", "시세·판정 기준과 검증 방법.", [
     ("범위", "모든 가격은 현지 통화 기준 정상 범위(하한–상한)입니다. 공식 요금표(공항·택시·입장권)와 2026년 현장 관측, 시장 물가 자료를 교차해 만들었습니다."),
     ("판정", "정상 범위 안 = 🟢 정가. 상한을 넘고 ‘흥정 시작선’ 아래 = 🟡 네고 가능. 그 위 = 🔴 바가지. 품목마다 기준이 다릅니다."),
     ("검증일", "도시 페이지와 앱 상세에 출처와 기준일을 표시합니다. 3개월 주기로 다시 확인합니다."),
     ("한계", "환율·물가·계절에 따라 달라집니다. 판정은 협상의 근거이지 법적 효력이 없습니다. 응급 상황에서는 현지 경찰·영사관에 연락하세요.")]),
   "en": ("Methodology", "How prices and verdicts are built.", [
     ("Ranges", "Every price is a normal range in local currency. We cross-check official tariffs (airports, taxis, tickets), 2026 field reports and market price guides."),
     ("Verdict", "Inside the range = fair. Above the top but below the bargaining line = negotiable. Above that = overcharged. Each item has its own thresholds."),
     ("Dates", "City pages and item details show the source and check date. We re-check every three months."),
     ("Limits", "Prices move with FX, inflation and season. A verdict is a bargaining reference, not a legal ruling. In an emergency contact local police or your embassy.")])},
 "affiliate": {
   "ko": ("제휴 고지", "제휴 링크와 수익에 관한 고지.", [
     ("아마존", "ScamCheck는 Amazon Associates 프로그램의 참여자이며, 자격을 갖춘 구매에서 수수료를 받습니다. 링크에는 rel=\"sponsored\"가 붙습니다."),
     ("독립성", "제휴 수수료는 가격 데이터와 판정에 영향을 주지 않습니다. 광고·제휴 업체의 가격을 정상가로 올리지 않습니다."),
     ("광고", "공항 호객·비공식 업체 광고는 받지 않습니다.")]),
   "en": ("Affiliate disclosure", "How affiliate links work here.", [
     ("Amazon", "As an Amazon Associate I earn from qualifying purchases. Affiliate links carry rel=\"sponsored\"."),
     ("Independence", "Commissions never change our price data or verdicts. We do not mark a partner's price as the normal price."),
     ("Ads", "We do not take ads from airport touts or unlicensed operators.")])},
}

def info_pages(cities):
    for key, langs in INFO.items():
        for lang in LANGS:
            title, desc, secs = langs[lang]
            rel = "../../../"
            body = f'<main class="doc-main"><h1>{esc(title)}</h1><p class="d-quick">{esc(desc)}</p>' + "".join(
                f'<section class="d-sec"><h2>{esc(h)}</h2><p>{esc(p)}</p></section>' for h, p in secs) + "</main>"
            outdir = os.path.join(ROOT, lang, key)
            os.makedirs(outdir, exist_ok=True)
            open(os.path.join(outdir, "index.html"), "w", encoding="utf-8").write(
                page_shell(lang, f"{title} — ScamCheck", desc, rel, f"{SITE}/{lang}/{key}/", body))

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
    # sitemap
    urls = [f"{SITE}/", f"{SITE}/en/", f"{SITE}/ko/"]
    for c in cities:
        urls.append(f"{SITE}/en/{c['countrySlug']}/{c['slug']}/")
        urls.append(f"{SITE}/ko/{c['countrySlug']}/{c['slug']}/")
    for key in INFO:
        urls += [f"{SITE}/en/{key}/", f"{SITE}/ko/{key}/"]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        sm.append(f"<url><loc>{u}</loc><lastmod>2026-11-30</lastmod></url>")
    sm.append("</urlset>")
    open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8").write("\n".join(sm))
    open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8").write(
        f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
    total = sum(len(c["items"]) for c in cities)
    print(f"OK cities={len(cities)} items={total} pages={len(paths)}")

if __name__ == "__main__":
    main()
