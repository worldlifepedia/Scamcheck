#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build data/seasonal_alerts.json for LocalVible.

Inputs
  data/citylist.json           28 cities (id, slug, country, lat/lng)
  _research/climate/*.json     Open-Meteo ERA5 monthly normals 2015-2024 (fetched 2026-12-03)
  _research/holidays/*.json    Nager.Date v4 national holidays 2026-2028 (fetched 2026-12-03)

Output
  data/seasonal_alerts.json    per-city climate + holidays/festivals + business patterns (ko/en)

This script only writes the JSON. It does not touch app.js / styles.css / build.py.
"""
import json, re, unicodedata, datetime, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CBASE = os.path.join(ROOT, "_research", "climate")
HBASE = os.path.join(ROOT, "_research", "holidays")
YEARS = (2026, 2027, 2028)

def load(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)

# ---------------------------------------------------------------- name maps
KO_NAME = {
    "New Year's Day": "새해 첫날",
    "Christmas Day": "크리스마스",
    "Christmas Eve": "크리스마스 이브",
    "Christmas Day (Orthodox)": "콥트 정교회 크리스마스",
    "Easter Sunday": "부활절",
    "Easter Monday": "부활절 월요일",
    "Good Friday": "성금요일",
    "Maundy Thursday": "성목요일",
    "Ascension Day": "예수승천일",
    "Whit Monday": "성령강림절 월요일",
    "Pentecost": "성령강림절",
    "Corpus Christi": "성체축일",
    "Epiphany": "주현절(동방박사)",
    "Assumption": "성모승천일",
    "Assumption Day": "성모승천일",
    "All Saints Day": "만성절",
    "All Saints' Day": "만성절",
    "Immaculate Conception": "성모 무염시태",
    "St. Stephen's Day": "성 스테파노의 날",
    "St. Francis of Assisi's Day": "아시시의 성 프란치스코 축일",
    "Labour Day": "노동절",
    "Labour day": "노동절",
    "International Workers Day": "노동절",
    "Independence Day": "독립기념일",
    "Liberation Day": "해방기념일",
    "Republic Day": "공화국 기념일",
    "National Day": "국가의 날",
    "Constitution Day": "헌법의 날",
    "Children's Day": "어린이날",
    "Buddha's Birthday": "부처님 오신 날",
    "Chuseok": "추석",
    "Lunar New Year": "음력설",
    "Chinese New Year": "춘절",
    "Hangul Day": "한글날",
    "National Foundation Day": "개천절",
    "Independence Movement Day": "삼일절",
    "Local Election Day": "지방선거일",
    "Coming of Age Day": "성인의 날",
    "Foundation Day": "건국기념일",
    "The Emperor's Birthday": "천황 탄생일",
    "Vernal Equinox Day": "춘분의 날",
    "Autumnal Equinox Day": "추분의 날",
    "Shōwa Day": "쇼와의 날",
    "Constitution Memorial Day": "헌법기념일",
    "Greenery Day": "미도리의 날",
    "Marine Day": "바다의 날",
    "Mountain Day": "산의 날",
    "Respect for the Aged Day": "경로의 날",
    "Sports Day": "스포츠의 날",
    "Culture Day": "문화의 날",
    "Labour Thanksgiving Day": "근로감사일",
    "Martin Luther King, Jr. Day": "마틴 루터 킹 데이",
    "Presidents Day": "대통령의 날",
    "Memorial Day": "메모리얼 데이",
    "Juneteenth National Independence Day": "준틴스",
    "Veterans Day": "재향군인의 날",
    "Columbus Day": "콜럼버스 데이",
    "Thanksgiving Day": "추수감사절",
    "Benito Juárez's birthday": "베니토 후아레스 탄생일",
    "Revolution Day": "혁명기념일",
    "Revolution Day 2011 / National Police Day": "1·25 혁명기념일",
    "June 30 Revolution": "6·30 혁명기념일",
    "Sinai Liberation Day": "시나이 해방기념일",
    "Armed Forces Day": "국군의 날",
    "Islamic New Year": "이슬람 신년",
    "Prophet Muhammad's Birthday (Tentative Date)": "예언자 탄생일(추정)",
    "Prophet Muhammad's Birthday": "예언자 탄생일",
    "Eid Al-Adha": "이드 알아드하(희생제)",
    "Eid al-Adha First Day (Tentative Date)": "이드 알아드하 1일차(추정)",
    "Eid al-Adha Second Day (Tentative Date)": "이드 알아드하 2일차(추정)",
    "Eid al-Adha Third Day (Tentative Date)": "이드 알아드하 3일차(추정)",
    "Eid al-Adha Fourth Day (Tentative Date)": "이드 알아드하 4일차(추정)",
    "Eid al-Fitr First Day (Tentative Date)": "이드 알피트르 1일차(추정)",
    "Eid al-Fitr Second Day (Tentative Date)": "이드 알피트르 2일차(추정)",
    "Eid al-Fitr Third Day (Tentative Date)": "이드 알피트르 3일차(추정)",
    "Hari Raya Puasa": "하리 라야 푸아사",
    "Hari Raya Haji": "하리 라야 하지",
    "Vesak Day": "베삭 축제",
    "Deepavali": "디파발리",
    "Pancasila Day": "판차실라의 날",
    "Amazigh New Year": "아마지그 신년",
    "Proclamation of Independence": "독립선언기념일",
    "Enthronement": "즉위기념일",
    "Green March": "녹색행진 기념일",
    "Zikra Oued Ed-Dahab": "우에드 에드다합 회복 기념일",
    "Revolution of the King and the People": "국왕·국민혁명기념일",
    "Youth Day": "청년의 날",
    "Unity Day": "통일기념일",
    "Jan Hus Day": "얀 후스의 날",
    "St. Wenceslas Day": "성 바츨라프의 날",
    "Independent Czechoslovak State Day": "체코슬로바키아 독립기념일",
    "State Foundation Day": "건국기념일",
    "Struggle for Freedom and Democracy Day": "자유민주주의 투쟁기념일",
    "Restoration of Independence": "독립회복기념일",
    "1848 Revolution Memorial Day": "1848년 혁명기념일",
    "1956 Revolution Memorial Day": "1956년 혁명기념일",
    "Saints Cyril and Methodius Day": "성 키릴로스·메토디오스의 날",
    "Victory Day": "승전기념일",
    "Atatürk Commemoration & Youth Day": "아타튀르크 추모·청년의 날",
    "National Independence & Children's Day": "국가독립·어린이날",
    "Democracy and National Unity Day": "민주주의·국가단결의 날",
    "Victory in Europe Day": "유럽전승기념일",
    "Armistice Day": "휴전기념일",
    "Bastille Day": "바스티유의 날",
    "National Day of Spain": "스페인 국경일",
    "King's Day": "국왕의 날",
    "Early May Bank Holiday": "5월 초 뱅크홀리데이",
    "Spring Bank Holiday": "5월 말 뱅크홀리데이",
    "Freedom Day": "자유의 날",
    "Carnival": "카니발",
    "Victory Day": "승전기념일",
}


KO_NAME.update({
    "National Holiday": "국경일", "Anzac Day": "안작의 날", "Australia Day": "호주 데이",
    "Canada Day": "캐나다 데이", "National Day for Truth and Reconciliation": "진실과 화해의 날",
    "Thanksgiving": "추수감사절", "Victoria Day": "빅토리아 데이", "Swiss National Day": "스위스 국경일",
    "Chinese New Year (Spring Festival)": "춘절", "Dragon Boat Festival": "단오절",
    "Mid-Autumn Festival": "중추절", "German Unity Day": "독일 통일의 날", "Annunciation": "수태고지",
    "Clean Monday": "정결 월요일", "Ochi Day": "오히의 날", "Boxing Day": "박싱 데이",
    "Ching Ming Festival": "청명절", "Chung Yeung Festival": "중양절",
    "Day following the Mid-Autumn Festival": "중추절 다음 날", "Holy Saturday": "성토요일",
    "Hong Kong Special Administrative Region Establishment Day": "홍콩 특별행정구 설립기념일",
    "Second day of Lunar New Year": "음력설 둘째 날", "Third day of Lunar New Year": "음력설 셋째 날",
    "All Saints' Day Eve": "만성절 전야", "Bonifacio Day": "보니파시오의 날", "Day of Valor": "용기의 날",
    "Feast of the Immaculate Conception of Mary": "성모 무염시태 축일",
    "Last Day of The Year": "연말", "National Heroes Day": "국가 영웅의 날",
    "Ninoy Aquino Day": "니노이 아키노의 날", "Rizal Day": "리잘의 날",
})

# names whose Korean differs by country
KO_OVERRIDE = {
    ("KR", "Memorial Day"): "현충일",
    ("KR", "Liberation Day"): "광복절",
    ("KR", "Constitution Day"): "제헌절",
    ("KR", "National Foundation Day"): "개천절",
    ("KR", "Lunar New Year"): "설날",
    ("US", "Memorial Day"): "메모리얼 데이",
    ("US", "Independence Day"): "독립기념일",
    ("US", "Labour Day"): "노동절",
    ("US", "Columbus Day"): "콜럼버스 데이",
    ("FR", "National Day"): "프랑스 국경일",
    ("FR", "Victory in Europe Day"): "2차대전 종전일",
    ("IT", "Republic Day"): "공화국 기념일",
    ("IT", "Liberation Day"): "해방기념일",
    ("IT", "Assumption Day"): "성모승천일",
    ("ES", "National Day of Spain"): "스페인 국경일",
    ("HU", "St. Stephen's Day"): "성 이슈트반의 날",
    ("HU", "National Day"): "국가 기념일",
    ("HU", "1848 Revolution Memorial Day"): "1848년 혁명기념일",
    ("HU", "1956 Revolution Memorial Day"): "1956년 혁명기념일",
    ("CZ", "State Foundation Day"): "체코 건국기념일",
    ("TR", "Republic Day"): "공화국 기념일",
    ("EG", "Christmas Day (Orthodox)"): "콥트 크리스마스",
    ("MX", "Independence Day"): "독립기념일",
    ("MX", "Revolution Day"): "멕시코 혁명기념일",
    ("MX", "Constitution Day"): "헌법기념일",
    ("VN", "National Day"): "국경일",
    ("VN", "Reunification Day"): "통일기념일",
    ("SG", "National Day"): "싱가포르 국경일",
    ("ID", "Independence Day"): "독립기념일",
    ("MA", "Independence Day"): "독립기념일",
    ("MA", "Youth Day"): "청년의 날",
    ("GB", "Early May Bank Holiday"): "5월 초 뱅크홀리데이",
    ("GB", "Spring Bank Holiday"): "5월 말 뱅크홀리데이",
    ("NL", "King's Day"): "국왕의 날",
    ("NL", "Liberation Day"): "해방기념일",
}

CODE = {"TH": "TH", "VN": "VN", "JP": "JP", "TW": "TW", "SG": "SG", "ID": "ID",
        "IN": "IN", "KR": "KR", "FR": "FR", "ES": "ES", "GB": "GB", "IT": "IT",
        "NL": "NL", "CZ": "CZ", "PT": "PT", "HU": "HU", "TR": "TR", "AE": "AE",
        "MA": "MA", "EG": "EG", "US": "US", "MX": "MX"}

COUNTRY_NAME = {
    "TH": ("태국", "Thailand"), "VN": ("베트남", "Vietnam"), "JP": ("일본", "Japan"),
    "TW": ("대만", "Taiwan"), "SG": ("싱가포르", "Singapore"), "ID": ("인도네시아", "Indonesia"),
    "IN": ("인도", "India"), "KR": ("대한민국", "South Korea"), "FR": ("프랑스", "France"),
    "ES": ("스페인", "Spain"), "GB": ("영국", "United Kingdom"), "IT": ("이탈리아", "Italy"),
    "NL": ("네덜란드", "Netherlands"), "CZ": ("체코", "Czechia"), "PT": ("포르투갈", "Portugal"),
    "HU": ("헝가리", "Hungary"), "TR": ("튀르키예", "Türkiye"), "AE": ("아랍에미리트", "UAE"),
    "MA": ("모로코", "Morocco"), "EG": ("이집트", "Egypt"), "US": ("미국", "United States"),
    "MX": ("멕시코", "Mexico"),
}


COUNTRY_NAME.update({
    "HK": ("홍콩", "Hong Kong"), "MO": ("마카오", "Macau"), "CN": ("중국", "China"),
    "PH": ("필리핀", "Philippines"), "MY": ("말레이시아", "Malaysia"), "AT": ("오스트리아", "Austria"),
    "CH": ("스위스", "Switzerland"), "DE": ("독일", "Germany"), "GR": ("그리스", "Greece"),
    "QA": ("카타르", "Qatar"), "AU": ("호주", "Australia"), "CA": ("캐나다", "Canada"),
})

# per-country default impact & one-line note for a public holiday
STYLE = {
    "TH": ("some_closed", "관공서·은행 휴무. 쇼핑몰·식당은 대부분 영업하고 관광지는 더 붐빕니다."),
    "VN": ("some_closed", "관공서·은행 휴무. 식당·상점 상당수가 문을 닫습니다."),
    "JP": ("some_closed", "관공서·은행 휴무. 백화점·식당은 대부분 영업하고 사람이 많아집니다."),
    "TW": ("some_closed", "관공서·은행 휴무. 야시장·편의점은 영업합니다."),
    "SG": ("some_closed", "관공서·은행 휴무. 몰·식당은 대부분 영업합니다."),
    "ID": ("some_closed", "관공서 휴무. 관광지와 도로가 붐빕니다."),
    "IN": ("shop_closed", "관공서·은행·시장 대부분이 문을 닫습니다."),
    "KR": ("some_closed", "관공서·은행·병원 휴무. 대형마트·편의점은 영업합니다."),
    "FR": ("shop_closed", "관공서·은행·대부분의 상점이 문을 닫습니다."),
    "ES": ("shop_closed", "관공서·은행·대부분의 상점이 문을 닫습니다."),
    "GB": ("shop_closed", "관공서·은행·대부분의 상점이 문을 닫습니다."),
    "IT": ("shop_closed", "관공서·은행·대부분의 상점이 문을 닫습니다."),
    "NL": ("shop_closed", "관공서·은행·대부분의 상점이 문을 닫습니다."),
    "CZ": ("shop_closed", "관공서·은행·대부분의 상점이 문을 닫습니다."),
    "PT": ("shop_closed", "관공서·은행·대부분의 상점이 문을 닫습니다."),
    "HU": ("shop_closed", "관공서·은행·대부분의 상점이 문을 닫습니다."),
    "TR": ("some_closed", "관공서·은행 휴무. 식당·카페는 대부분 영업합니다."),
    "AE": ("some_closed", "관공서 휴무. 몰·식당은 영업합니다."),
    "MA": ("some_closed", "관공서·은행 휴무. 수크와 상점 일부가 문을 닫습니다."),
    "EG": ("some_closed", "관공서·은행 휴무. 상점은 대부분 영업합니다."),
    "US": ("some_closed", "은행·관공서 휴무. 상점은 영업하고 세일로 붐빕니다."),
    "MX": ("some_closed", "은행·관공서 휴무. 상점은 대부분 영업합니다."),
}


STYLE.update({
    "HK": ("some_closed", "관공서·은행 휴무. 쇼핑몰·식당은 대부분 영업하고 관광지가 붐빕니다."),
    "MO": ("some_closed", "관공서·은행 휴무. 카지노·호텔 식당은 영업합니다."),
    "CN": ("some_closed", "관공서·은행 휴무. 연휴엔 관광지가 매우 붐비고 항공·숙소가 오릅니다."),
    "PH": ("shop_closed", "관공서·은행·일부 상점 휴무. 몰·식당은 대부분 영업합니다."),
    "MY": ("some_closed", "관공서·은행 휴무. 몰은 영업하고 연휴엔 도로가 막힙니다."),
    "AT": ("shop_closed", "관공서·은행·대부분의 상점이 문을 닫습니다."),
    "CH": ("some_closed", "관공서·은행 휴무. 주(州)별 공휴일이 달라 상점 상황이 다릅니다."),
    "DE": ("shop_closed", "관공서·은행·대부분의 상점이 문을 닫습니다."),
    "GR": ("some_closed", "관공서·은행 휴무. 관광지·타베르나는 대부분 영업합니다."),
    "QA": ("some_closed", "관공서 휴무. 몰·호텔 식당은 영업합니다."),
    "AU": ("some_closed", "관공서·은행 휴무. 대형마트·식당은 영업하고 일부는 할증료를 붙입니다."),
    "CA": ("some_closed", "관공서·은행 휴무. 몰·식당은 영업합니다."),
})

# curated overrides: id -> (severity, extra impacts, ko note, en note)
CURATED_PUBLIC = {
    "kr-seollal": ("high", ["shop_closed", "transport_busy", "price_up"],
                   "설날 연휴. 대형마트·병원·식당 상당수가 쉬고, KTX·버스·숙소가 만석입니다.",
                   "Lunar New Year. Many stores, clinics and restaurants close; trains and hotels sell out."),
    "kr-chuseok": ("high", ["shop_closed", "transport_busy", "price_up"],
                   "추석 연휴. 설날과 같고, 서울은 오히려 한산하지만 교통·숙소는 붐빕니다.",
                   "Chuseok. Like Seollal: central Seoul gets quieter, transport and hotels fill up."),
    "jp-new-year-s-day": ("high", ["shop_closed", "some_closed"],
                          "연말연시(12/29~1/3)는 골목 식당·개인 상점이 대거 휴업합니다. 백화점은 1/1 휴무, 1/2부터 영업.",
                          "Year-end: many small restaurants and shops close Dec 29–Jan 3; department stores shut Jan 1."),
    "sg-chinese-new-year": ("high", ["shop_closed", "crowded", "price_up"],
                            "춘절. 작은 상점·식당이 1~2일 쉬고, 차이나타운·말레이시아 국경이 매우 붐빕니다.",
                            "Chinese New Year. Small shops close 1–2 days; Chinatown and the Malaysia border are packed."),
    "tw-chinese-new-year": ("high", ["shop_closed", "crowded", "price_up"],
                            "춘절 연휴. 상점 상당수가 2~3일 쉬고, 야시장·관광지는 사람이 몰립니다.",
                            "Lunar New Year. Many shops close 2–3 days; night markets and sights are packed."),
    "vn-tet": ("high", ["shop_closed", "transport_busy", "price_up"],
               "뗏(베트남 설). 식당·상점 상당수가 3~5일 문을 닫고, 항공·기차·숙소가 만석입니다.",
               "Tet. Many shops and restaurants close 3–5 days; flights, trains and hotels sell out."),
    "tr-eid-al-fitr-first-day-tentative-date": ("high", ["shop_closed", "crowded", "price_up"],
                                                "이드 알피트르 3일 연휴. 관공서·은행·일부 상점 휴무, 이스탄불 교통 혼잡.",
                                                "Eid al-Fitr (3 days). Offices and some shops close; Istanbul traffic is heavy."),
    "ae-eid-al-fitr": ("high", ["shop_closed", "crowded"],
                       "이드 알피트르. 관공서 휴무, 몰은 늦게까지 영업하며 붐빕니다.",
                       "Eid al-Fitr. Public offices close; malls stay open late and get busy."),
    "us-thanksgiving-day": ("high", ["shop_closed", "transport_busy", "crowded"],
                            "추수감사절. 대부분의 상점이 휴무하고 다음 날 블랙프라이데이 세일로 붐빕니다.",
                            "Thanksgiving. Most shops close; Black Friday crowds follow."),
    "us-christmas-day": ("high", ["shop_closed"],
                         "크리스마스 당일은 대부분의 상점·식당이 문을 닫습니다. 전날부터 이브 세일.",
                         "Christmas Day: most shops and restaurants close; sales run Christmas Eve."),
    "fr-bastille-day": ("high", ["some_closed", "crowded", "transport_busy"],
                        "프랑스 국경일. 에펠탑 불꽃놀이·군사 퍼레이드로 사람이 몰리고 일부 교통이 통제됩니다.",
                        "Bastille Day. Fireworks and the military parade draw crowds; some transport is closed."),
}

# ---------------------------------------------------------------- helpers
def slugify(s):
    s = s.replace("'", "").replace("’", "")
    s = re.sub(r"[^a-zA-Z0-9]+", "-", s).strip("-").lower()
    return s

def iso_dates(y, m1, d1, m2=None, d2=None):
    y2 = y if m2 is None or m2 >= m1 else y + 1
    a = datetime.date(y, m1, d1)
    if m2 is None:
        return [a.isoformat()]
    b = datetime.date(y2, m2, d2)
    out, cur = [], a
    while cur <= b:
        out.append(cur.isoformat()); cur += datetime.timedelta(days=1)
    return out

def spans_from_dates(dates):
    ds = sorted(set(dates))
    out = []
    for d in ds:
        dt = datetime.date.fromisoformat(d)
        if out and dt == datetime.date.fromisoformat(out[-1]["end"]) + datetime.timedelta(days=1):
            out[-1]["end"] = d
        else:
            out.append({"start": d, "end": d})
    return out

def entry(id, typ, ko, en, month, dates, severity="medium", impact=None, note_ko="", note_en="",
          verify=False, recurring="fixed"):
    dates = sorted(set(dates))
    return {
        "id": id, "type": typ,
        "name": {"ko": ko, "en": en},
        "month": month,
        "dates": dates,
        "spans": spans_from_dates(dates),
        "recurring": recurring,
        "severity": severity,
        "impact": impact or [],
        "note": {"ko": note_ko, "en": note_en},
        **({"verify": True} if verify else {}),
    }

# ---------------------------------------------------------------- public holidays from Nager
def public_holidays(iso):
    """Merge Nager national holidays 2026-2028 by name into one entry per holiday."""
    years = {}
    for y in YEARS:
        p = os.path.join(HBASE, f"{iso}-{y}.json")
        if not os.path.exists(p):
            continue
        for h in load(p):
            if not h.get("nationalHoliday"):
                continue
            if "Public" not in (h.get("holidayTypes") or []):
                continue
            years.setdefault(h["name"], []).append(h["date"])
    out = []
    for name, dates in years.items():
        ko = KO_OVERRIDE.get((iso, name)) or KO_NAME.get(name)
        if not ko:
            continue
        hid = f"{iso.lower()}-{slugify(name)}"
        first = datetime.date.fromisoformat(sorted(dates)[0])
        sev, note = "medium", STYLE[iso][1]
        impact = [STYLE[iso][0]]
        if name in ("Chinese New Year", "Lunar New Year"):
            impact = ["shop_closed", "transport_busy", "price_up"]; sev = "high"
        elif name in ("Christmas Day", "New Year's Day"):
            impact = [STYLE[iso][0], "some_closed"]
        elif name in ("National Day", "Independence Day", "Liberation Day", "Republic Day"):
            impact = ["some_closed", "crowded", "transport_busy"]
        elif name in ("National Day", "Independence Day", "Liberation Day", "Republic Day"):
            impact = ["some_closed", "crowded", "transport_busy"]
        if name.startswith("Eid") or name.startswith("Hari Raya"):
            impact = ["shop_closed", "crowded", "price_up"] if iso in ("TR", "AE", "MA", "EG", "ID") else ["some_closed", "crowded"]
            sev = "high" if "First" in name or iso in ("TR", "AE", "MA", "EG") else "medium"
        if name in ("Deepavali", "Vesak Day", "Buddha's Birthday"):
            impact = ["some_closed", "crowded"]
        if name in ("Thanksgiving Day",):
            impact = ["shop_closed", "transport_busy", "crowded"]; sev = "high"
        out.append(entry(hid, "public", ko, name, first.month, dates,
                         severity=sev, impact=impact, note_ko=note, note_en="",
                         recurring="fixed" if len({(d[5:]) for d in dates}) == 1 else "lunar"))
    return out

# ---------------------------------------------------------------- curated holidays (countries Nager lacks)
def curated_country_holidays(iso):
    E = lambda *a, **k: entry(*a, **k)
    out = []
    if iso == "TH":
        out += [
            E("th-new-year", "public", "새해 첫날", "New Year's Day", 1,
              [d for y in YEARS for d in iso_dates(y, 1, 1)], "medium",
              ["some_closed", "crowded"], "관공서·은행 휴무, 쇼핑몰 영업."),
            E("th-makha-bucha", "public", "막하부차(불교 기념일)", "Makha Bucha Day", 2,
              ["2026-03-03", "2027-02-21", "2027-02-22", "2028-02-10"], "high",
              ["alcohol_ban", "some_closed"], "전국 주류 판매·제공 중단. 사원은 사람이 많습니다.", verify=True),
            E("th-chakri", "public", "짜끄리 왕조 기념일", "Chakri Memorial Day", 4,
              [d for y in YEARS for d in iso_dates(y, 4, 6)], "medium", ["some_closed"]),
            E("th-songkran", "festival", "송끄란(태국 설·물축제)", "Songkran", 4,
              [d for y in YEARS for d in iso_dates(y, 4, 13, 4, 15)], "high",
              ["crowded", "price_up", "transport_busy", "some_closed"],
              "3일간 온 나라가 물싸움. 방콕 카오산·실롬은 통행이 막히고, 항공·숙소는 몇 달 전에 마감됩니다."),
            E("th-labour", "public", "노동절", "Labour Day", 5,
              [d for y in YEARS for d in iso_dates(y, 5, 1)] + ["2027-05-03"], "low", ["some_closed"]),
            E("th-coronation", "public", "국왕 즉위 기념일", "Coronation Day", 5,
              [d for y in YEARS for d in iso_dates(y, 5, 4)], "medium", ["some_closed"]),
            E("th-visakha", "public", "위삭하부차(부처님 오신 날)", "Visakha Bucha Day", 5,
              ["2026-05-31", "2027-05-20", "2028-05-09"], "high",
              ["alcohol_ban", "some_closed", "crowded"], "전국 주류 판매 중단, 사원 행사로 붐빕니다.", verify=True),
            E("th-queen", "public", "왕비 탄생일", "Queen Suthida's Birthday", 6,
              [d for y in YEARS for d in iso_dates(y, 6, 3)], "low", ["some_closed"]),
            E("th-asarnha", "public", "아살하부차·입안거일", "Asarnha Bucha Day", 7,
              ["2026-07-29", "2027-07-18", "2027-07-19", "2028-07-06"], "high",
              ["alcohol_ban", "some_closed"], "주류 판매 중단. 다음 날은 카오판사(출가 기간 시작)로 사원이 붐빕니다.", verify=True),
            E("th-king", "public", "국왕 탄생일", "King's Birthday", 7,
              [d for y in YEARS for d in iso_dates(y, 7, 28)], "medium", ["some_closed", "crowded"]),
            E("th-mother", "public", "왕태후 탄생일·어머니날", "Queen Mother's Birthday", 8,
              [d for y in YEARS for d in iso_dates(y, 8, 12)], "medium", ["some_closed", "crowded"]),
            E("th-bhumibol", "public", "푸미폰 국왕 기일", "King Bhumibol Memorial Day", 10,
              [d for y in YEARS for d in iso_dates(y, 10, 13)], "low", ["some_closed"]),
            E("th-chulalongkorn", "public", "쭐라롱꼰 기념일", "Chulalongkorn Day", 10,
              [d for y in YEARS for d in iso_dates(y, 10, 23)] + ["2027-10-25"], "low", ["some_closed"]),
            E("th-father", "public", "국왕 탄생일·아버지날", "Father's Day", 12,
              [d for y in YEARS for d in iso_dates(y, 12, 5)] + ["2027-12-06"], "medium", ["some_closed", "crowded"]),
            E("th-constitution", "public", "제헌절", "Constitution Day", 12,
              [d for y in YEARS for d in iso_dates(y, 12, 10)], "low", ["some_closed"]),
            E("th-nye", "public", "연말", "New Year's Eve", 12,
              [d for y in YEARS for d in iso_dates(y, 12, 31)], "high",
              ["crowded", "price_up", "transport_busy"], "카운트다운 행사로 중심가가 붐비고 택시 잡기가 어렵습니다."),
            E("th-loy-krathong", "festival", "러이끄라통(등불 축제)", "Loy Krathong", 11,
              ["2026-11-24", "2027-11-14", "2028-11-02"], "medium", ["crowded"],
              "보름날 밤 강·호수에 등불을 띄웁니다. 방콕은 짜오프라야강 주변이 붐빕니다.", verify=True, recurring="lunar"),
        ]
    if iso == "TW":
        out += [
            E("tw-new-year", "public", "새해 첫날", "New Year's Day", 1,
              [d for y in YEARS for d in iso_dates(y, 1, 1)], "medium", ["some_closed"]),
            E("tw-cny", "public", "춘절(음력설)", "Lunar New Year", 2,
              [d for y in (2026,) for d in iso_dates(y, 2, 16, 2, 20)] +
              [d for y in (2027,) for d in iso_dates(y, 2, 4, 2, 10)] +
              [d for y in (2028,) for d in iso_dates(y, 1, 25, 1, 29)], "high",
              ["shop_closed", "crowded", "price_up", "transport_busy"],
              "대만의 가장 긴 연휴(2027년 2/4~10). 작은 상점·식당이 2~3일 쉬고, 야시장·사찰은 사람이 몰립니다. 2026·2028 날짜는 확정 전입니다.", verify=True, recurring="lunar"),
            E("tw-peace", "public", "평화기념일", "Peace Memorial Day", 2,
              [d for y in YEARS for d in iso_dates(y, 2, 28)], "medium", ["some_closed"]),
            E("tw-children-qingming", "public", "어린이날·청명절", "Children's Day & Qingming", 4,
              [d for y in YEARS for d in iso_dates(y, 4, 4, 4, 5)], "medium",
              ["some_closed", "crowded"], "묘지 성묘와 봄 나들이로 고속도로·관광지가 붐빕니다."),
            E("tw-labour", "public", "노동절", "Labour Day", 5,
              [d for y in YEARS for d in iso_dates(y, 5, 1)], "low", ["some_closed"]),
            E("tw-dragon-boat", "festival", "단오절", "Dragon Boat Festival", 6,
              ["2026-06-19", "2027-06-09", "2028-05-28"], "medium", ["crowded"],
              "용선 경기와 쭝쯔. 강변·항구가 붐빕니다.", recurring="lunar"),
            E("tw-mid-autumn", "festival", "중추절", "Mid-Autumn Festival", 9,
              ["2026-09-25", "2027-09-15", "2028-10-03"], "high", ["crowded", "transport_busy"],
              "온 가족이 바비큐를 하러 나옵니다. 강변·공원이 밤새 붐빕니다.", recurring="lunar"),
            E("tw-teachers", "public", "스승의 날", "Teachers' Day", 9,
              [d for y in YEARS for d in iso_dates(y, 9, 28)], "low", ["some_closed"]),
            E("tw-national", "public", "국경일(쌍십절)", "National Day", 10,
              [d for y in YEARS for d in iso_dates(y, 10, 10)], "medium", ["some_closed", "crowded"]),
            E("tw-retrocession", "public", "광복기념일", "Retrocession Day", 10,
              [d for y in YEARS for d in iso_dates(y, 10, 25)], "low", ["some_closed"]),
            E("tw-constitution", "public", "제헌절", "Constitution Day", 12,
              [d for y in YEARS for d in iso_dates(y, 12, 25)], "low", ["some_closed"]),
            E("tw-lantern", "festival", "원소절(등불 축제)", "Lantern Festival", 2,
              ["2026-03-03", "2027-02-20", "2028-02-09"], "medium", ["crowded"],
              "음력 1월 보름. 평시 랜턴 축제와 지룽 등불 행사가 열립니다.", recurring="lunar"),
            E("tw-typhoon", "period", "태풍 시즌", "Typhoon season", 7,
              [d for y in YEARS for d in iso_dates(y, 7, 1, 9, 30)], "high",
              ["closed", "transport_busy", "book_ahead"],
              "7~9월 태풍이 오면 항공·펑후·화롄 배편이 결항하고, 시내는 통째로 멈춥니다. 여행 전 3일은 예보 확인.",
              verify=False, recurring="annual"),
        ]
    if iso == "IN":
        out += [
            E("in-republic-day", "public", "공화국 기념일", "Republic Day", 1,
              [d for y in YEARS for d in iso_dates(y, 1, 26)], "high",
              ["some_closed", "crowded", "transport_busy"],
              "델리 군사 퍼레이드로 중심가 도로가 통제됩니다. 오전에는 이동을 피하세요."),
            E("in-holi", "festival", "홀리(색의 축제)", "Holi", 3,
              ["2026-03-04", "2027-03-22", "2028-03-11"], "high",
              ["shop_closed", "crowded", "transport_busy"],
              "거리에서 색가루·물을 뿌립니다. 오전에는 상점 대부분이 닫고, 옷·가방은 버릴 각오로.", recurring="lunar"),
            E("in-eid-fitr", "public", "이드 알피트르", "Eid al-Fitr", 3,
              ["2026-03-20", "2027-03-10", "2028-02-27"], "medium",
              ["some_closed", "crowded"], "잠마 마스지드 주변이 붐빕니다.", verify=True, recurring="lunar"),
            E("in-independence-day", "public", "독립기념일", "Independence Day", 8,
              [d for y in YEARS for d in iso_dates(y, 8, 15)], "medium",
              ["some_closed", "crowded"], "총리 연설·퍼레이드로 붉은 요새 주변이 통제됩니다."),
            E("in-gandhi-jayanti", "public", "간디 탄생일", "Gandhi Jayanti", 10,
              [d for y in YEARS for d in iso_dates(y, 10, 2)], "medium", ["shop_closed"]),
            E("in-diwali", "festival", "디왈리(빛의 축제)", "Diwali", 11,
              ["2026-11-08", "2027-10-29", "2028-10-17"], "high",
              ["shop_closed", "crowded", "price_up", "transport_busy"],
              "인도 최대 명절. 상점 상당수가 2~3일 쉬고, 폭죽·교통 혼잡·숙소 가격 상승. 델리의 대기질도 최악입니다.", recurring="lunar"),
            E("in-monsoon", "period", "몬순(장마)", "Monsoon", 7,
              [d for y in YEARS for d in iso_dates(y, 7, 1, 9, 15)], "high",
              ["rain", "crowded", "book_ahead"],
              "7~9월 집중호우로 도로 침수·항공 지연이 잦습니다. 우산과 여유 일정 필수.", recurring="annual"),
            E("in-pollution", "period", "대기질 최악 시기", "Severe air pollution", 11,
              [d for y in YEARS for d in iso_dates(y, 11, 1, 12, 31)], "high",
              ["heat"],
              "11~12월 델리 AQI가 '위험' 수준까지 올라갑니다. 마스크를 챙기고 야외 활동을 줄이세요.", recurring="annual"),
        ]
    if iso == "AE":
        out += [
            E("ae-new-year", "public", "새해 첫날", "New Year's Day", 1,
              [d for y in YEARS for d in iso_dates(y, 1, 1)], "high",
              ["crowded", "price_up", "transport_busy"], "버즈 칼리파 카운트다운으로 다운타운이 통제됩니다."),
            E("ae-ramadan", "period", "라마단", "Ramadan", 2,
              [d for y in (2026,) for d in iso_dates(y, 2, 18, 3, 19)] +
              [d for y in (2027,) for d in iso_dates(y, 2, 8, 3, 9)] +
              [d for y in (2028,) for d in iso_dates(y, 1, 28, 2, 26)], "high",
              ["alcohol_ban", "some_closed", "early_close"],
              "일출~일몰에는 공공장소에서 먹고 마시는 것이 금지됩니다. 식당은 가림막 뒤로만 열고, 일부는 저녁에만 영업. 날짜는 달 관측으로 하루 달라질 수 있습니다.", verify=True, recurring="lunar"),
            E("ae-eid-fitr", "public", "이드 알피트르", "Eid al-Fitr", 3,
              ["2026-03-20", "2027-03-10", "2028-02-27"], "high",
              ["shop_closed", "crowded", "price_up"], "3일 연휴. 관공서 휴무, 몰은 밤늦게까지 붐빕니다.", verify=True, recurring="lunar"),
            E("ae-eid-adha", "public", "이드 알아드하", "Eid al-Adha", 5,
              ["2026-05-27", "2027-05-17", "2028-05-06"], "high",
              ["shop_closed", "crowded"], "4일 연휴. 해외여행 수요로 공항이 매우 붐빕니다.", verify=True, recurring="lunar"),
            E("ae-national-day", "public", "UAE 국경일", "National Day", 12,
              [d for y in YEARS for d in iso_dates(y, 12, 2, 12, 3)], "high",
              ["crowded", "transport_busy", "price_up"], "연휴와 불꽃놀이로 도로·몰이 붐빕니다."),
            E("ae-summer", "period", "여름 폭염", "Summer heat", 6,
              [d for y in YEARS for d in iso_dates(y, 6, 1, 9, 15)], "high",
              ["heat"], "6~9월 낮 40~48°C. 야외 활동은 해가 진 뒤로 미루고, 물을 자주 드세요.", recurring="annual"),
        ]
    if iso == "VN":
        out += [
            E("vn-tet", "public", "뗏(베트남 설)", "Tet", 2,
              [d for y in (2026,) for d in iso_dates(y, 2, 16, 2, 20)] +
              [d for y in (2027,) for d in iso_dates(y, 2, 5, 2, 9)] +
              [d for y in (2028,) for d in iso_dates(y, 1, 25, 1, 29)], "high",
              ["shop_closed", "transport_busy", "price_up"],
              "베트남 최대 명절. 식당·상점 상당수가 3~5일 문을 닫고, 항공·기차·숙소가 만석입니다. 귀성 전날부터 도시가 비어 보입니다.", recurring="lunar"),
            E("vn-hung-kings", "public", "훙왕 기일", "Hung Kings' Commemoration Day", 4,
              ["2026-04-26", "2027-04-16", "2028-04-04"], "medium",
              ["some_closed", "crowded"], "북부 푸토 사원은 성지 순례객으로 붐빕니다.", verify=True, recurring="lunar"),
        ]
    return out


def curated_extra(iso):
    """Macau, Malaysia and Qatar are not in Nager; China's golden weeks are longer
    than the API's national list."""
    out = []
    if iso == "MO":
        out += [
            E("mo-new-year", "public", "새해 첫날", "New Year's Day", 1,
              [d for y in YEARS for d in iso_dates(y, 1, 1)], "medium", ["some_closed"]),
            E("mo-cny", "public", "춘절", "Lunar New Year", 2,
              [d for y in (2026,) for d in iso_dates(y, 2, 17, 2, 19)] +
              [d for y in (2027,) for d in iso_dates(y, 2, 6, 2, 8)] +
              [d for y in (2028,) for d in iso_dates(y, 1, 26, 1, 28)], "high",
              ["shop_closed", "crowded", "price_up"], "춘절 연휴. 작은 상점이 1~2일 쉬고 카지노·호텔은 붐빕니다.", recurring="lunar"),
            E("mo-ching-ming", "public", "청명절", "Ching Ming Festival", 4,
              ["2026-04-05", "2027-04-05", "2028-04-04"], "medium", ["some_closed"], "성묘 명절. 관공서 휴무.", verify=True, recurring="lunar"),
            E("mo-labour", "public", "노동절", "Labour Day", 5,
              [d for y in YEARS for d in iso_dates(y, 5, 1)], "medium", ["some_closed"]),
            E("mo-buddha", "public", "부처님 오신 날", "Buddha's Birthday", 5,
              ["2026-05-24", "2027-05-13", "2028-05-02"], "medium", ["some_closed", "crowded"], "사원 행사로 붐빕니다.", verify=True, recurring="lunar"),
            E("mo-tuen-ng", "public", "단오절", "Tuen Ng Festival", 6,
              ["2026-06-19", "2027-06-09", "2028-05-28"], "medium", ["crowded"], "용선 경기. 남완호 주변이 붐빕니다.", recurring="lunar"),
            E("mo-mid-autumn", "public", "중추절 다음 날", "Day after Mid-Autumn", 9,
              ["2026-09-26", "2027-09-16", "2028-10-04"], "medium", ["crowded"], "등불·월병. 세나도 광장이 붐빕니다.", recurring="lunar"),
            E("mo-national", "public", "중국 국경일", "National Day", 10,
              [d for y in YEARS for d in iso_dates(y, 10, 1, 10, 2)], "high", ["crowded", "price_up"], "10/1~2 연휴. 관광지와 국경이 붐빕니다."),
            E("mo-chung-yeung", "public", "중양절", "Chung Yeung Festival", 10,
              ["2026-10-18", "2027-10-08", "2028-10-26"], "medium", ["crowded"], "등산 명절. 사원·산이 붐빕니다.", recurring="lunar"),
            E("mo-sar", "public", "마카오 특별행정구 설립기념일", "Macau SAR Establishment Day", 12,
              [d for y in YEARS for d in iso_dates(y, 12, 20)], "medium", ["some_closed", "crowded"]),
            E("mo-christmas", "public", "크리스마스", "Christmas", 12,
              [d for y in YEARS for d in iso_dates(y, 12, 24, 12, 25)], "high", ["crowded", "price_up"], "카지노·호텔이 만실이고 페리·항공이 붐빕니다."),
        ]
    if iso == "MY":
        out += [
            E("my-new-year", "public", "새해 첫날", "New Year's Day", 1,
              [d for y in YEARS for d in iso_dates(y, 1, 1)], "medium", ["some_closed"]),
            E("my-cny", "public", "춘절", "Chinese New Year", 2,
              [d for y in (2026,) for d in iso_dates(y, 2, 17, 2, 18)] +
              [d for y in (2027,) for d in iso_dates(y, 2, 6, 2, 7)] +
              [d for y in (2028,) for d in iso_dates(y, 1, 26, 1, 27)], "high",
              ["shop_closed", "crowded", "price_up"], "춘절 연휴. 상점 상당수가 1~2일 쉬고 코타키나발루에 국내 관광객이 몰립니다.", recurring="lunar"),
            E("my-labour", "public", "노동절", "Labour Day", 5,
              [d for y in YEARS for d in iso_dates(y, 5, 1)], "medium", ["some_closed"]),
            E("my-wesak", "public", "베삭 축제", "Wesak Day", 5,
              ["2026-05-31", "2027-05-20", "2028-05-09"], "medium", ["some_closed", "crowded"], "사원 행사. 관공서 휴무.", verify=True, recurring="lunar"),
            E("my-agong", "public", "국왕 탄생일", "Agong's Birthday", 6,
              [d for y in YEARS for d in iso_dates(y, 6, 1)], "medium", ["some_closed"]),
            E("my-merdeka", "public", "독립기념일", "Merdeka Day", 8,
              [d for y in YEARS for d in iso_dates(y, 8, 31)], "medium", ["some_closed", "crowded"]),
            E("my-day", "public", "말레이시아의 날", "Malaysia Day", 9,
              [d for y in YEARS for d in iso_dates(y, 9, 16)], "medium", ["some_closed"]),
            E("my-deepavali", "public", "디파발리", "Deepavali", 11,
              ["2026-11-08", "2027-10-29", "2028-10-17"], "medium", ["some_closed", "crowded"], "인도계 명절. 상점 일부 휴무.", recurring="lunar"),
            E("my-christmas", "public", "크리스마스", "Christmas Day", 12,
              [d for y in YEARS for d in iso_dates(y, 12, 25)], "medium", ["some_closed", "crowded"]),
        ]
    if iso == "QA":
        out += [
            E("qa-sport", "public", "국가 스포츠의 날", "National Sports Day", 2,
              [d for y in YEARS for d in iso_dates(y, 2, 11)], "medium", ["some_closed"], "관공서 휴무, 야외 행사가 열립니다.", verify=True),
            E("qa-eid-fitr", "public", "이드 알피트르", "Eid al-Fitr", 3,
              ["2026-03-20", "2027-03-10", "2028-02-27"], "high", ["shop_closed", "crowded", "price_up"], "3일 연휴. 몰은 밤늦게까지 붐빕니다.", verify=True, recurring="lunar"),
            E("qa-eid-adha", "public", "이드 알아드하", "Eid al-Adha", 5,
              ["2026-05-27", "2027-05-17", "2028-05-06"], "high", ["shop_closed", "crowded"], "4일 연휴. 공항이 매우 붐빕니다.", verify=True, recurring="lunar"),
            E("qa-national", "public", "카타르 국경일", "National Day", 12,
              [d for y in YEARS for d in iso_dates(y, 12, 18)], "high", ["crowded", "transport_busy"], "퍼레이드와 불꽃. 코르니시 도로가 통제됩니다."),
        ]
    if iso == "CN":
        out += [
            E("cn-spring-festival", "period", "춘절 연휴", "Spring Festival travel rush", 2,
              [d for y in (2026,) for d in iso_dates(y, 2, 15, 2, 23)] +
              [d for y in (2027,) for d in iso_dates(y, 2, 4, 2, 12)] +
              [d for y in (2028,) for d in iso_dates(y, 1, 24, 2, 1)], "high",
              ["shop_closed", "crowded", "price_up", "transport_busy"],
              "춘절 연휴. 40일 이동 대란으로 기차·항공이 만석이고 소도시 식당이 쉽니다. 상하이·베이징은 오히려 한산합니다.", verify=True, recurring="lunar"),
            E("cn-golden-week", "period", "국경절 연휴", "National Day Golden Week", 10,
              [d for y in YEARS for d in iso_dates(y, 10, 1, 10, 7)], "high",
              ["crowded", "price_up", "book_ahead"], "10/1~7 연휴. 관광지가 인산인해이고 숙소가 2배가 됩니다.", recurring="annual"),
        ]
    return out

# ---------------------------------------------------------------- city festivals + patterns
def E(*a, **k):
    return entry(*a, **k)

CITY = {
"bangkok": {
  "festivals": [
    E("bkk-vegetarian", "festival", "채식 축제(나인 엠페러)", "Vegetarian Festival", 10,
      [], "medium", ["crowded"], "태국계 중국인 사원에서 9일간 채식과 행렬이 이어집니다. 푸켓만큼 강렬하진 않습니다.", verify=True, recurring="lunar"),
  ],
  "patterns": [
    {"id": "th-buddhist-alcohol", "kind": "cultural_law", "weekdays": [], "months": [],
     "severity": "high", "title": {"ko": "불교 기념일엔 술을 팔지 않아요", "en": "No alcohol on Buddhist holidays"},
     "detail": {"ko": "막하부차·위삭하부차·아살하부차 당일은 편의점·마트·식당·바에서 주류 판매가 전면 중단됩니다. 여행 날짜와 겹치면 미리 사 두세요.",
                "en": "On Makha, Visakha and Asarnha Bucha days, shops, restaurants and bars stop selling alcohol for the whole day."}},
    {"id": "th-rainy-afternoon", "kind": "seasonal", "weekdays": [], "months": [6, 7, 8, 9, 10],
     "severity": "medium", "title": {"ko": "우기엔 오후에 한 번씩 쏟아져요", "en": "Rainy season brings afternoon downpours"},
     "detail": {"ko": "6~10월은 보통 30분~1시간 스콜이 지나갑니다. 오전에 야외 일정, 오후엔 몰·카페를 잡으면 편합니다.",
                "en": "June–October brings short but heavy afternoon storms; plan outdoor sights for the morning."}},
    {"id": "th-chatuchak-weekend", "kind": "weekly", "weekdays": [6, 7], "months": [],
     "severity": "low", "title": {"ko": "주말 시장은 토·일만", "en": "Weekend markets run Sat–Sun only"},
     "detail": {"ko": "짜뚜짝 주말시장은 토·일요일에만 섭니다. 평일엔 도매상만 열어 기대한 분위기가 아닙니다.",
                "en": "Chatuchak Weekend Market runs Saturday and Sunday only; weekdays are wholesale."}},
    {"id": "th-late-night", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "low", "title": {"ko": "방콕은 늦게까지 열어요", "en": "Bangkok stays open late"},
     "detail": {"ko": "쇼핑몰은 22시, 편의점은 24시간, 야시장·식당은 자정 넘게 엽니다. 일요일에도 대부분 영업합니다.",
                "en": "Malls until 22:00, convenience stores 24h, night markets past midnight; most places open on Sundays."}},
  ]},

"danang": {
  "festivals": [
    E("dad-fireworks", "festival", "다낭 국제 불꽃축제", "Da Nang International Fireworks Festival", 6,
      [d for y in YEARS for d in iso_dates(y, 6, 1, 7, 31)], "medium",
      ["crowded", "price_up", "transport_busy"], "6~7월 토요일 밤 한강변 불꽃놀이. 해변 호텔 가격이 오르고 다리 통행이 통제됩니다.", verify=True, recurring="annual"),
    E("dad-lantern", "festival", "호이안 등불의 밤", "Hoi An Lantern Night", 1,
      [], "low", ["crowded"], "매월 음력 14일 저녁 호이안 구시가지는 전등을 끄고 등불만 씁니다. 30분 거리라 저녁 나들이로 좋습니다.", recurring="lunar"),
  ],
  "patterns": [
    {"id": "vn-tet-closures", "kind": "seasonal", "weekdays": [], "months": [1, 2],
     "severity": "high", "title": {"ko": "뗏 연휴엔 문 닫는 집이 많아요", "en": "Tet closes many businesses"},
     "detail": {"ko": "뗏 전후 3~5일은 로컬 식당·시장·세탁소가 쉬고, 바다를 보러 오는 베트남 관광객으로 해변이 붐빕니다.",
                "en": "Around Tet, local restaurants and markets close for 3–5 days while domestic beach crowds arrive."}},
    {"id": "vn-central-rain", "kind": "seasonal", "weekdays": [], "months": [9, 10, 11, 12],
     "severity": "high", "title": {"ko": "9~12월은 비·태풍 시즌", "en": "Sep–Dec is rain and typhoon season"},
     "detail": {"ko": "중부 해안은 9~12월에 비가 길게 오고 태풍이 지나갑니다. 해변 일정은 5~8월이 안전합니다.",
                "en": "Central Vietnam gets long rain and typhoons Sep–Dec; the beach season is May–Aug."}},
    {"id": "vn-midday-heat", "kind": "seasonal", "weekdays": [], "months": [5, 6, 7, 8],
     "severity": "medium", "title": {"ko": "한낮엔 35°C, 11~15시는 피하세요", "en": "Midday hits 35°C; avoid 11:00–15:00"},
     "detail": {"ko": "5~8월 낮 기온이 35°C를 넘습니다. 아침·해질녘에 움직이고 점심 뒤엔 실내에서 쉬는 게 현지식입니다.",
                "en": "May–August tops 35°C; locals move in the morning and evening and rest indoors after lunch."}},
  ]},

"nhatrang": {
  "festivals": [
    E("nha-sea-festival", "festival", "나트랑 바다 축제", "Nha Trang Sea Festival", 6,
      [d for y in YEARS for d in iso_dates(y, 6, 1, 6, 30)], "medium", ["crowded", "price_up"],
      "격년 6월에 열리는 해양 축제. 거리 공연과 불꽃놀이로 해변이 붐빕니다.", verify=True, recurring="annual"),
  ],
  "patterns": [
    {"id": "vn-tet-closures", "kind": "seasonal", "weekdays": [], "months": [1, 2],
     "severity": "high", "title": {"ko": "뗏 연휴엔 문 닫는 집이 많아요", "en": "Tet closes many businesses"},
     "detail": {"ko": "뗏 전후 3~5일은 식당·시장·세탁소가 쉽니다. 이 시기 나트랑은 베트남 국내 관광객로 붐빕니다.",
                "en": "Around Tet, restaurants and markets close 3–5 days while domestic tourists fill the beach."}},
    {"id": "vn-central-rain", "kind": "seasonal", "weekdays": [], "months": [9, 10, 11, 12],
     "severity": "high", "title": {"ko": "9~12월은 비·태풍 시즌", "en": "Sep–Dec is rain and typhoon season"},
     "detail": {"ko": "9~12월엔 비가 잦고 파도가 높아 배·섬 투어가 취소되기 쉽습니다. 해수욕은 1~8월이 좋습니다.",
                "en": "Sep–Dec brings rain and high waves; boat and island tours get cancelled. Swim Jan–Aug."}},
    {"id": "vn-early-close", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "low", "title": {"ko": "밤 10시면 대부분 닫아요", "en": "Most places close by 22:00"},
     "detail": {"ko": "관광지라도 자정 넘게 여는 곳은 드뭅니다. 저녁 식사는 19~20시에 시작하세요.",
                "en": "Even in tourist areas, few places stay open past midnight; start dinner 19:00–20:00."}},
  ]},

"hanoi": {
  "festivals": [
    E("han-tet", "festival", "뗏(베트남 설)", "Tet", 2,
      ["2026-02-16", "2027-02-05", "2028-01-25"], "high", ["shop_closed", "quiet"],
      "뗏에는 하노이 구시가지가 거의 비어 조용해집니다. 대신 문 연 식당이 드물어 끼니 대비가 필요합니다.", recurring="lunar"),
    E("han-pedestrian", "festival", "호안끼엠 호수 보행거리", "Hoan Kiem pedestrian streets", 1,
      [], "low", ["crowded"], "금·토·일 저녁부터 호수 주변이 차 없는 거리로 바뀝니다. 야시장과 함께 붐빕니다.", recurring="weekly"),
  ],
  "patterns": [
    {"id": "vn-tet-closures", "kind": "seasonal", "weekdays": [], "months": [1, 2],
     "severity": "high", "title": {"ko": "뗏 연휴엔 문 닫는 집이 많아요", "en": "Tet closes many businesses"},
     "detail": {"ko": "뗏 전후 3~5일은 식당·상점·세탁소가 쉽니다. 이 기간 하노이는 오히려 한산하지만 먹을 곳이 줄어듭니다.",
                "en": "Around Tet, shops and restaurants close 3–5 days; Hanoi gets quiet but food options shrink."}},
    {"id": "vn-summer-heat", "kind": "seasonal", "weekdays": [], "months": [5, 6, 7, 8],
     "severity": "medium", "title": {"ko": "여름은 습하고 35°C까지 올라요", "en": "Humid summers up to 35°C"},
     "detail": {"ko": "5~8월은 습도가 높고 소나기가 잦습니다. 오전 관광, 오후 카페·실내 일정이 편합니다.",
                "en": "May–August is hot, humid and showery; sightsee in the morning and stay indoors after lunch."}},
    {"id": "vn-winter-mist", "kind": "seasonal", "weekdays": [], "months": [12, 1, 2],
     "severity": "low", "title": {"ko": "겨울엔 안개·이슬비", "en": "Winter brings mist and drizzle"},
     "detail": {"ko": "12~2월은 15~20°C로 쌀쌀하고 안개가 잦습니다. 얇은 겉옷을 챙기세요.",
                "en": "Dec–Feb is cool (15–20°C) with mist and drizzle; bring a light jacket."}},
  ]},

"hochiminh": {
  "festivals": [
    E("sgn-tet", "festival", "뗏(베트남 설)", "Tet", 2,
      ["2026-02-17", "2027-02-06", "2028-01-26"], "high", ["shop_closed", "quiet", "price_up"],
      "뗏 당일 호치민은 한산해지고 응우옌후에 거리 꽃시장만 붐빕니다. 식당 상당수가 3~5일 쉽니다.", recurring="lunar"),
  ],
  "patterns": [
    {"id": "vn-tet-closures", "kind": "seasonal", "weekdays": [], "months": [1, 2],
     "severity": "high", "title": {"ko": "뗏 연휴엔 문 닫는 집이 많아요", "en": "Tet closes many businesses"},
     "detail": {"ko": "뗏 전후 3~5일은 식당·상점·세탁소가 쉽니다. 미리 식사할 곳을 정해 두세요.",
                "en": "Around Tet, restaurants and shops close 3–5 days; plan where you will eat."}},
    {"id": "vn-rainy-season", "kind": "seasonal", "weekdays": [], "months": [5, 6, 7, 8, 9, 10, 11],
     "severity": "medium", "title": {"ko": "5~11월은 오후 소나기", "en": "May–Nov brings afternoon showers"},
     "detail": {"ko": "보통 30분~1시간 굵게 쏟아지고 금방 그칩니다. 우비가 우산보다 편합니다.",
                "en": "Heavy but short afternoon showers; a raincoat beats an umbrella."}},
  ]},

"tokyo": {
  "festivals": [
    E("jp-golden-week", "period", "골든위크", "Golden Week", 4,
      [d for y in YEARS for d in iso_dates(y, 4, 29, 5, 5)], "high",
      ["crowded", "price_up", "transport_busy", "book_ahead"],
      "4/29~5/5 연휴. 신칸센·공항·숙소가 만석이고 관광지가 매우 붐빕니다. 이 기간엔 도쿄 안에서 움직이는 게 낫습니다."),
    E("jp-obon", "period", "오봉", "Obon", 8,
      [d for y in YEARS for d in iso_dates(y, 8, 13, 8, 16)], "high",
      ["crowded", "transport_busy", "some_closed"],
      "8/13~16 귀성 기간. 신칸센·고속버스가 만석이고, 개인 상점·식당 일부가 쉽니다."),
    E("jp-new-year-period", "period", "연말연시 휴업", "Year-end closures", 12,
      [d for y in (2026, 2027) for d in iso_dates(y, 12, 29, 12, 31)] +
      [d for y in (2027, 2028, 2029) for d in iso_dates(y, 1, 1, 1, 3)], "high",
      ["shop_closed", "some_closed", "quiet"],
      "12/29~1/3은 골목 식당·개인 상점이 대거 휴업합니다. 백화점은 1/1 휴무, 1/2부터 영업."),
    E("jp-sakura", "festival", "벚꽃", "Cherry blossom", 3,
      [d for y in YEARS for d in iso_dates(y, 3, 20, 4, 10)], "high",
      ["crowded", "price_up", "book_ahead"],
      "개화는 3월 하순~4월 초(해마다 1주 차이). 우에노·메구로·치도리가후치가 붐비고 숙소 가격이 오릅니다.", verify=True, recurring="annual"),
    E("jp-summer-festivals", "festival", "여름 축제·불꽃놀이", "Summer festivals & fireworks", 7,
      [d for y in YEARS for d in iso_dates(y, 7, 15, 8, 31)], "medium",
      ["crowded", "transport_busy"], "7~8월 주말마다 축제·불꽃놀이. 유카타 차림이 많고 역 주변이 통제됩니다.", recurring="annual"),
  ],
  "patterns": [
    {"id": "jp-year-end-close", "kind": "seasonal", "weekdays": [], "months": [12, 1],
     "severity": "high", "title": {"ko": "연말연시엔 골목 상점이 쉬어요", "en": "Small shops close over New Year"},
     "detail": {"ko": "12/29~1/3은 개인 상점·식당 휴업이 많습니다. 대형마트·편의점·체인은 영업합니다.",
                "en": "Many independent shops and restaurants close Dec 29–Jan 3; chains and convenience stores stay open."}},
    {"id": "jp-rainy-season", "kind": "seasonal", "weekdays": [], "months": [6, 7],
     "severity": "medium", "title": {"ko": "6월 중순~7월 중순 장마", "en": "Rainy season mid-June to mid-July"},
     "detail": {"ko": "장마철엔 하루 종일 오락가락 비가 옵니다. 우산은 편의점에서 500엔대에 살 수 있습니다.",
                "en": "The tsuyu front brings on-and-off rain; umbrellas cost about ¥500 at convenience stores."}},
    {"id": "jp-typhoon", "kind": "seasonal", "weekdays": [], "months": [8, 9, 10],
     "severity": "medium", "title": {"ko": "8~10월 태풍", "en": "Typhoons Aug–Oct"},
     "detail": {"ko": "태풍이 오면 신칸센·항공이 계획운휴합니다. 여행 전날 예보를 확인하세요.",
                "en": "Typhoons suspend trains and flights; check forecasts the day before."}},
    {"id": "jp-cash", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "low", "title": {"ko": "작은 가게는 현금만 받아요", "en": "Small shops take cash only"},
     "detail": {"ko": "라멘집·야타이·사원 매표소는 카드가 안 되는 곳이 있습니다. 1만 엔권은 잔돈이 안 될 수 있어 만엔 단위로 바꿔 두세요.",
                "en": "Some ramen shops and temples are cash only; break ¥10,000 notes when you can."}},
  ]},

"osaka": {
  "festivals": [
    E("osa-tenjin", "festival", "덴진 마츠리", "Tenjin Matsuri", 7,
      [d for y in YEARS for d in iso_dates(y, 7, 24, 7, 25)], "high",
      ["crowded", "transport_busy"], "일본 3대 축제 중 하나. 배 위 행렬과 불꽃놀이로 오카와 강변이 붐빕니다.", recurring="annual"),
    E("jp-golden-week", "period", "골든위크", "Golden Week", 4,
      [d for y in YEARS for d in iso_dates(y, 4, 29, 5, 5)], "high",
      ["crowded", "price_up", "transport_busy", "book_ahead"],
      "4/29~5/5 연휴. 신칸센·공항·숙소가 만석이고 관광지가 매우 붐빕니다."),
    E("jp-obon", "period", "오봉", "Obon", 8,
      [d for y in YEARS for d in iso_dates(y, 8, 13, 8, 16)], "high",
      ["crowded", "transport_busy", "some_closed"], "8/13~16 귀성 기간. 신칸센·고속버스가 만석이고 개인 상점 일부가 쉽니다."),
    E("jp-new-year-period", "period", "연말연시 휴업", "Year-end closures", 12,
      [d for y in (2026, 2027) for d in iso_dates(y, 12, 29, 12, 31)] +
      [d for y in (2027, 2028, 2029) for d in iso_dates(y, 1, 1, 1, 3)], "high",
      ["shop_closed", "some_closed", "quiet"], "12/29~1/3은 골목 식당·개인 상점이 대거 휴업합니다."),
    E("jp-sakura", "festival", "벚꽃", "Cherry blossom", 3,
      [d for y in YEARS for d in iso_dates(y, 3, 25, 4, 10)], "high",
      ["crowded", "price_up", "book_ahead"], "오사카성 공원·가와치후지가 붐빕니다. 개화는 3월 말~4월 초.", verify=True, recurring="annual"),
  ],
  "patterns": [
    {"id": "jp-year-end-close", "kind": "seasonal", "weekdays": [], "months": [12, 1],
     "severity": "high", "title": {"ko": "연말연시엔 골목 상점이 쉬어요", "en": "Small shops close over New Year"},
     "detail": {"ko": "12/29~1/3은 도톤보리 주변도 평소보다 한산합니다. 체인점·편의점은 영업합니다.",
                "en": "Even Dotonbori quiets down Dec 29–Jan 3; chains and convenience stores stay open."}},
    {"id": "osa-kuromon", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "low", "title": {"ko": "쿠로몬 시장은 오전에", "en": "Kuromon market: go in the morning"},
     "detail": {"ko": "오전 9~11시가 신선하고 덜 붐빕니다. 오후엔 관광객으로 가득 차고 값도 오릅니다.",
                "en": "Go 09:00–11:00 for fresher food and fewer crowds; prices rise later."}},
    {"id": "osa-rainy-season", "kind": "seasonal", "weekdays": [], "months": [6, 7],
     "severity": "medium", "title": {"ko": "6월 중순~7월 중순 장마", "en": "Rainy season mid-June to mid-July"},
     "detail": {"ko": "하루 종일 오락가락 비가 옵니다. 우산은 편의점에서 삽니다.", "en": "Intermittent rain all day; buy an umbrella at a convenience store."}},
  ]},

"fukuoka": {
  "festivals": [
    E("fuk-yamakasa", "festival", "하카타 기온 야마카사", "Hakata Gion Yamakasa", 7,
      [d for y in YEARS for d in iso_dates(y, 7, 1, 7, 15)], "high",
      ["crowded", "transport_busy"], "7/1~15 하카타 거리를 달리는 축제. 15일 새벽 '오이야마'는 새벽 4시부터 사람이 몰립니다.", recurring="annual"),
    E("fuk-yatai", "festival", "야타이(포장마차) 성수기", "Yatai season", 10,
      [d for y in YEARS for d in iso_dates(y, 10, 1, 11, 30)], "low", ["crowded"],
      "10~11월 밤이 선선해 야타이 성수기. 인기 집은 30분 이상 기다립니다.", recurring="annual"),
    E("jp-golden-week", "period", "골든위크", "Golden Week", 4,
      [d for y in YEARS for d in iso_dates(y, 4, 29, 5, 5)], "high",
      ["crowded", "price_up", "transport_busy", "book_ahead"], "4/29~5/5 연휴. 하카타역·공항이 만석입니다."),
    E("jp-obon", "period", "오봉", "Obon", 8,
      [d for y in YEARS for d in iso_dates(y, 8, 13, 8, 16)], "high",
      ["crowded", "transport_busy", "some_closed"], "8/13~16 귀성 기간. 하카타역과 고속버스가 만석입니다."),
    E("jp-new-year-period", "period", "연말연시 휴업", "Year-end closures", 12,
      [d for y in (2026, 2027) for d in iso_dates(y, 12, 29, 12, 31)] +
      [d for y in (2027, 2028, 2029) for d in iso_dates(y, 1, 1, 1, 3)], "high",
      ["shop_closed", "some_closed", "quiet"], "12/29~1/3은 개인 상점·야타이 일부가 휴업합니다."),
  ],
  "patterns": [
    {"id": "jp-year-end-close", "kind": "seasonal", "weekdays": [], "months": [12, 1],
     "severity": "high", "title": {"ko": "연말연시엔 골목 상점이 쉬어요", "en": "Small shops close over New Year"},
     "detail": {"ko": "12/29~1/3은 야타이·개인 식당 휴업이 많습니다. 체인점은 영업합니다.",
                "en": "Many yatai and independent restaurants close Dec 29–Jan 3; chains stay open."}},
    {"id": "fuk-yatai-price", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "low", "title": {"ko": "야타이는 값이 붙어 있지 않아요", "en": "Yatai often show no prices"},
     "detail": {"ko": "주문 전에 라멘·꼬치·술 값을 하나씩 물어보세요. 계산서가 예상보다 큰 경우가 흔합니다.",
                "en": "Ask the price of each item before ordering; bills often come out higher than expected."}},
  ]},

"taipei": {
  "festivals": [
    E("tpe-lantern", "festival", "타이베이 등불 축제", "Taipei Lantern Festival", 2,
      ["2026-03-03", "2027-02-20", "2028-02-09"], "high", ["crowded", "transport_busy"],
      "음력 1월 보름. 시청 앞·시먼딩 일대가 등불로 가득하고 지하철이 통제됩니다.", recurring="lunar"),
    E("tpe-cny", "period", "춘절 연휴", "Lunar New Year holiday", 2,
      ["2026-02-16", "2027-02-04", "2028-01-25"], "high", ["shop_closed", "crowded", "price_up"],
      "연휴 첫 2~3일은 상점이 쉬고, 이후 야시장·사찰·온천이 붐빕니다. 2027년은 2/4~10.", recurring="lunar"),
    E("tpe-typhoon", "period", "태풍 시즌", "Typhoon season", 7,
      [d for y in YEARS for d in iso_dates(y, 7, 1, 9, 30)], "high", ["closed", "transport_busy"],
      "태풍이 오면 시내가 통째로 멈추고 항공·열차가 결항합니다. 여행 전 3일 예보 확인.", recurring="annual"),
  ],
  "patterns": [
    {"id": "tw-cny-closures", "kind": "seasonal", "weekdays": [], "months": [1, 2],
     "severity": "high", "title": {"ko": "춘절 첫 2~3일은 상점이 쉬어요", "en": "Shops close for the first days of Lunar New Year"},
     "detail": {"ko": "춘절 당일과 다음 날은 작은 상점·식당이 문을 닫습니다. 편의점·야시장·백화점은 영업합니다.",
                "en": "Small shops and restaurants close on New Year's Day and the day after; convenience stores, night markets and department stores stay open."}},
    {"id": "tw-plum-rain", "kind": "seasonal", "weekdays": [], "months": [5, 6],
     "severity": "medium", "title": {"ko": "5~6월 매실장마", "en": "Plum rain in May–June"},
     "detail": {"ko": "5월 중순~6월 중순은 비가 길게 이어집니다. 우산과 여분 신발을 챙기세요.",
                "en": "Mid-May to mid-June brings long wet spells; bring an umbrella and spare shoes."}},
    {"id": "tw-summer-heat", "kind": "seasonal", "weekdays": [], "months": [7, 8, 9],
     "severity": "medium", "title": {"ko": "7~9월은 35°C 습한 더위", "en": "Jul–Sep is 35°C and humid"},
     "detail": {"ko": "한낮 야외 활동은 무리입니다. 오전·저녁에 움직이고 실내 박물관·카페를 끼워 넣으세요.",
                "en": "Avoid midday outdoors; move in the morning and evening and add indoor stops."}},
    {"id": "tw-night-market", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "low", "title": {"ko": "야시장은 매일 저녁", "en": "Night markets every evening"},
     "detail": {"ko": "스린·스다·라오허는 대부분 매일 17~24시. 일요일도 영업합니다.",
                "en": "Shilin, Shida and Raohe mostly run daily 17:00–24:00, Sundays included."}},
  ]},

"singapore": {
  "festivals": [
    E("sg-chingay", "festival", "칭가이 퍼레이드", "Chingay Parade", 2,
      [d for y in YEARS for d in iso_dates(y, 2, 20, 2, 28)], "medium", ["crowded", "transport_busy"],
      "춘절 직후 대형 퍼레이드. 시내 도로가 통제됩니다.", verify=True, recurring="annual"),
    E("sg-f1", "festival", "F1 싱가포르 그랑프리", "Singapore Grand Prix", 9,
      [d for y in YEARS for d in iso_dates(y, 9, 20, 10, 10)], "high", ["crowded", "price_up", "transport_busy"],
      "마리나베이 일대가 서킷이 됩니다. 호텔 가격이 2~3배 오르고 도로가 통제됩니다.", verify=True, recurring="annual"),
    E("sg-cny", "period", "춘절", "Chinese New Year", 2,
      ["2026-02-17", "2027-02-06", "2028-01-26"], "high", ["shop_closed", "crowded", "price_up"],
      "차이나타운·리버밸리가 붐비고, 작은 상점이 1~2일 쉽니다.", recurring="lunar"),
  ],
  "patterns": [
    {"id": "sg-sunday-little-india", "kind": "weekly", "weekdays": [7], "months": [],
     "severity": "medium", "title": {"ko": "일요일 리틀인디아는 매우 붐벼요", "en": "Little India is packed on Sundays"},
     "detail": {"ko": "일요일은 인도·방글라데시 노동자들의 휴일이라 리틀인디아·무스타파센터가 인산인해입니다.",
                "en": "Sunday is the migrant workers' day off, so Little India and Mustafa are extremely crowded."}},
    {"id": "sg-monsoon", "kind": "seasonal", "weekdays": [], "months": [11, 12, 1],
     "severity": "medium", "title": {"ko": "11~1월은 비가 많아요", "en": "Nov–Jan is the wet season"},
     "detail": {"ko": "북동 몬순으로 오후 소나기가 잦습니다. 실내 일정을 섞어 두세요.",
                "en": "The northeast monsoon brings frequent afternoon showers; mix in indoor plans."}},
    {"id": "sg-alcohol-hours", "kind": "cultural_law", "weekdays": [], "months": [],
     "severity": "low", "title": {"ko": "밤 10시 반 이후 술 판매 제한", "en": "Alcohol sales stop at 22:30"},
     "detail": {"ko": "편의점·마트 주류 판매는 22:30~07:00 금지. 식당·바에서 마시는 것은 가능합니다.",
                "en": "Retail alcohol sales are banned 22:30–07:00; drinking in restaurants and bars is allowed."}},
    {"id": "sg-haze", "kind": "seasonal", "weekdays": [], "months": [8, 9, 10],
     "severity": "low", "title": {"ko": "8~10월 연무 가능성", "en": "Haze possible Aug–Oct"},
     "detail": {"ko": "인도네시아 화재 연무가 오면 공기가 나빠집니다. 민감하면 마스크를 챙기세요.",
                "en": "Indonesian fire haze can worsen air quality; bring a mask if sensitive."}},
  ]},

"bali": {
  "festivals": [
    E("bali-nyepi", "festival", "뇨피(침묵의 날)", "Nyepi (Day of Silence)", 3,
      ["2026-03-19", "2027-03-08", "2028-03-26"], "high",
      ["closed", "attractions_closed", "transport_busy"],
      "섬 전체가 24시간 멈춥니다. 공항 폐쇄, 도로 통행 금지, 숙소 밖 출입 금지 — 도착·출발 항공편이 취소되니 날짜를 피하세요.", verify=True, recurring="lunar"),
    E("bali-galungan", "festival", "갈룽안", "Galungan", 1,
      ["2026-06-17", "2027-01-13", "2027-08-11", "2028-03-08", "2028-10-04"], "medium",
      ["crowded", "some_closed"], "210일 주기로 돌아오는 발리 힌두 최대 명절. 거리에 펜조르가 걸리고, 기사·식당 인력이 줄어듭니다.", recurring="lunar"),
    E("bali-eid", "public", "이드 알피트르", "Eid al-Fitr", 3,
      ["2026-03-20", "2027-03-10", "2028-02-27"], "medium", ["some_closed", "crowded"],
      "이슬람 명절. 발리에서는 조용하지만 자카르타·발리 공항 경유편이 붐빕니다.", verify=True, recurring="lunar"),
  ],
  "patterns": [
    {"id": "bali-wet-season", "kind": "seasonal", "weekdays": [], "months": [11, 12, 1, 2, 3],
     "severity": "high", "title": {"ko": "11~3월 우기엔 오후 폭우", "en": "Nov–Mar wet season: heavy afternoon rain"},
     "detail": {"ko": "1~2시간 굵게 쏟아지고 길이 막힙니다. 우기엔 우붓·남부 내륙 일정이 해변보다 낫습니다.",
                "en": "Downpours last 1–2 hours and flood roads; inland Ubud works better than the beach."}},
    {"id": "bali-traffic", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "medium", "title": {"ko": "차가 막혀 10km에 1시간", "en": "Traffic: 10 km can take an hour"},
     "detail": {"ko": "스미냑·창구·우붓 사이는 저녁에 정체가 심합니다. 하루에 두 권역 이상 묶지 마세요.",
                "en": "Evening traffic between Seminyak, Canggu and Ubud is heavy; keep to one area a day."}},
    {"id": "bali-temple-dress", "kind": "cultural_law", "weekdays": [], "months": [],
     "severity": "medium", "title": {"ko": "사원은 사롱·어깨 가리기 필수", "en": "Temples require a sarong and covered shoulders"},
     "detail": {"ko": "사원 입구에서 사롱을 빌려주지만, 생리 중인 여성은 입장 금지 관습이 있습니다. 현지 안내를 따르세요.",
                "en": "Sarongs are lent at temple gates; menstruating women are traditionally not allowed in. Follow local guidance."}},
  ]},

"delhi": {
  "festivals": [
    E("del-republic", "festival", "공화국 기념일 퍼레이드", "Republic Day Parade", 1,
      [d for y in YEARS for d in iso_dates(y, 1, 26)], "high", ["crowded", "traffic_control"],
      "카르타비야 파스에서 퍼레이드. 새벽부터 통행이 통제되고 델리 중심 이동이 어렵습니다."),
    E("del-holi", "festival", "홀리", "Holi", 3,
      ["2026-03-04", "2027-03-22", "2028-03-11"], "high", ["shop_closed", "crowded", "transport_busy"],
      "오전엔 거리에서 색가루·물을 뿌리고 상점 대부분이 닫습니다. 이날은 이동을 최소화하세요.", recurring="lunar"),
    E("del-diwali", "festival", "디왈리", "Diwali", 11,
      ["2026-11-08", "2027-10-29", "2028-10-17"], "high", ["shop_closed", "crowded", "price_up"],
      "인도 최대 명절. 상점 2~3일 휴무, 폭죽과 교통 혼잡, 대기질 급악화.", recurring="lunar"),
    E("del-monsoon", "period", "몬순", "Monsoon", 7,
      [d for y in YEARS for d in iso_dates(y, 7, 1, 9, 15)], "high", ["rain", "crowded"],
      "집중호우로 도로가 침수되고 항공이 지연됩니다. 7~9월은 일정에 여유를 두세요.", recurring="annual"),
  ],
  "patterns": [
    {"id": "in-sunday-closed", "kind": "weekly", "weekdays": [7], "months": [],
     "severity": "medium", "title": {"ko": "일요일엔 시장·상점 다수가 휴무", "en": "Many markets and shops close on Sunday"},
     "detail": {"ko": "델리 로컬 상점은 일요일에 쉬는 곳이 많습니다. 대신 관광지·몰은 정상 영업합니다.",
                "en": "Many local shops close Sunday; sights and malls stay open."}},
    {"id": "in-pollution-season", "kind": "seasonal", "weekdays": [], "months": [10, 11, 12],
     "severity": "high", "title": {"ko": "10~12월 대기질 최악", "en": "Worst air quality Oct–Dec"},
     "detail": {"ko": "11월 초 디왈리 폭죽과 농작물 소각으로 AQI 400을 넘습니다. 마스크·공기청정 실내 위주로.",
                "en": "Diwali fireworks and crop burning push AQI past 400 in early November; wear a mask and stay indoors."}},
    {"id": "in-dry-day", "kind": "cultural_law", "weekdays": [], "months": [],
     "severity": "low", "title": {"ko": "선거일 등 '드라이 데이'엔 주류 판매 금지", "en": "Alcohol is banned on dry days"},
     "detail": {"ko": "선거일·국경일 일부는 주류 판매가 전면 금지됩니다. 호텔 바도 문을 닫습니다.",
                "en": "Some election and national days ban all alcohol sales, hotel bars included."}},
  ]},

"phuket": {
  "festivals": [
    E("hkt-vegetarian", "festival", "푸켓 채식 축제(나인 엠페러)", "Phuket Vegetarian Festival", 10,
      [d for y in YEARS for d in iso_dates(y, 10, 1, 10, 31)], "high", ["crowded", "transport_busy"],
      "음력 9월 초하루부터 9일간. 행렬·불꽃·자해 의식으로 시내가 통제되고 숙소가 붐빕니다. 날짜는 해마다 다릅니다.", verify=True, recurring="lunar"),
    E("th-songkran", "festival", "송끄란(태국 설·물축제)", "Songkran", 4,
      [d for y in YEARS for d in iso_dates(y, 4, 13, 4, 15)], "high",
      ["crowded", "price_up", "transport_busy"], "파통·카타 거리에서 물싸움. 방콕보다 규모는 작지만 해변 쪽은 붐빕니다."),
    E("hkt-loy-krathong", "festival", "러이끄라통", "Loy Krathong", 11,
      ["2026-11-24", "2027-11-14", "2028-11-02"], "medium", ["crowded"],
      "해변·호수에 등불을 띄웁니다. 빠통 해변이 붐빕니다.", verify=True, recurring="lunar"),
  ],
  "patterns": [
    {"id": "th-monsoon-phuket", "kind": "seasonal", "weekdays": [], "months": [5, 6, 7, 8, 9, 10],
     "severity": "high", "title": {"ko": "5~10월은 몬순, 파도가 높아요", "en": "May–Oct monsoon brings big waves"},
     "detail": {"ko": "해변에 적색 깃발이 서면 수영 금지입니다. 섬 투어·보트가 취소되고 비가 자주 옵니다.",
                "en": "Red flags mean no swimming; island tours get cancelled and rain is frequent."}},
    {"id": "th-high-season-price", "kind": "seasonal", "weekdays": [], "months": [11, 12, 1, 2, 3, 4],
     "severity": "medium", "title": {"ko": "11~4월 성수기엔 값이 올라요", "en": "High season Nov–Apr raises prices"},
     "detail": {"ko": "유럽 겨울 시즌과 겹쳐 호텔·투어 가격이 오르고 빠통이 붐빕니다. 12월 말~1월 초가 최고점입니다.",
                "en": "European winter pushes hotel and tour prices up, peaking late Dec–early Jan."}},
  ]},

"seoul": {
  "festivals": [
    E("sel-seollal", "period", "설날 연휴", "Seollal", 2,
      ["2026-02-16", "2027-02-06", "2028-01-26"], "high",
      ["shop_closed", "transport_busy", "price_up"],
      "설날 당일과 다음 날은 대형마트·병원·식당 상당수가 쉽니다. 서울은 한산해지고 고속도로는 막힙니다.", recurring="lunar"),
    E("sel-chuseok", "period", "추석 연휴", "Chuseok", 9,
      ["2026-09-24", "2027-09-14", "2028-10-02"], "high",
      ["shop_closed", "transport_busy", "price_up"],
      "추석 연휴. 관광지·궁궐은 붐비지만 동네 식당·병원은 쉽니다. KTX·항공은 한 달 전 마감.", recurring="lunar"),
    E("sel-sakura", "festival", "벚꽃", "Cherry blossom", 4,
      [d for y in YEARS for d in iso_dates(y, 4, 1, 4, 12)], "medium", ["crowded"],
      "여의도·석촌호수·경복궁이 붐빕니다. 개화는 4월 초, 절정은 4월 5~10일경.", verify=True, recurring="annual"),
    E("sel-lantern", "festival", "연등회", "Lotus Lantern Festival", 5,
      ["2026-05-24", "2027-05-13", "2028-05-02"], "medium", ["crowded", "transport_busy"],
      "부처님 오신 날 전후 조계사·청계천 일대 연등 행렬. 저녁 도심 교통이 통제됩니다.", recurring="lunar"),
  ],
  "patterns": [
    {"id": "kr-holiday-closures", "kind": "seasonal", "weekdays": [], "months": [1, 2, 9, 10],
     "severity": "high", "title": {"ko": "설·추석엔 문 닫는 집이 많아요", "en": "Seollal and Chuseok close many businesses"},
     "detail": {"ko": "연휴 당일은 병원·약국·식당·대형마트가 쉬고, 택시 잡기가 어렵습니다. 편의점·프랜차이즈는 영업합니다.",
                "en": "On the holiday itself clinics, pharmacies, restaurants and big-box stores close and taxis are scarce; convenience stores and chains stay open."}},
    {"id": "kr-jangma", "kind": "seasonal", "weekdays": [], "months": [6, 7],
     "severity": "medium", "title": {"ko": "6월 말~7월 장마", "en": "Jangma rains late June–July"},
     "detail": {"ko": "하루 이틀씩 비가 길게 이어집니다. 실내 일정과 우산을 준비하세요.",
                "en": "Rain can last days at a time; plan indoor stops and carry an umbrella."}},
    {"id": "kr-fine-dust", "kind": "seasonal", "weekdays": [], "months": [3, 4, 5],
     "severity": "medium", "title": {"ko": "봄철 미세먼지", "en": "Spring fine dust"},
     "detail": {"ko": "3~5월 미세먼지가 나쁨까지 올라갑니다. 마스크와 실내 일정을 준비하세요.",
                "en": "Fine dust peaks Mar–May; bring a mask and indoor alternatives."}},
    {"id": "kr-taxi", "kind": "weekly", "weekdays": [5, 6], "months": [],
     "severity": "low", "title": {"ko": "금·토 밤엔 택시 잡기 어려워요", "en": "Taxis are scarce Friday and Saturday nights"},
     "detail": {"ko": "22시 이후 강남·홍대는 기본요금이 붙거나 잡히지 않습니다. 지하철 막차(24시 전후)를 확인하세요.",
                "en": "After 22:00 in Gangnam and Hongdae, taxis are hard to get; check the last subway (around midnight)."}},
  ]},

"paris": {
  "festivals": [
    E("par-bastille", "festival", "프랑스 국경일", "Bastille Day", 7,
      [d for y in YEARS for d in iso_dates(y, 7, 14)], "high",
      ["some_closed", "crowded", "transport_busy"],
      "에펠탑 불꽃놀이·군사 퍼레이드. 샹젤리제·에펠탑 일대가 통제되고 지하철이 붐빕니다."),
    E("par-christmas-markets", "festival", "크리스마스 마켓", "Christmas markets", 11,
      [d for y in YEARS for d in iso_dates(y, 11, 20, 12, 31)], "medium",
      ["crowded", "price_up"], "튈르리·라데팡스 마켓. 12월 주말은 매우 붐빕니다.", recurring="annual"),
    E("par-fashion-week", "festival", "패션위크", "Fashion Week", 9,
      [d for y in YEARS for d in iso_dates(y, 9, 25, 10, 5)], "medium", ["price_up", "crowded"],
      "9~10월 패션위크. 호텔 가격이 오르고 레스토랑 예약이 어려워집니다.", verify=True, recurring="annual"),
  ],
  "patterns": [
    {"id": "fr-sunday-closed", "kind": "weekly", "weekdays": [7], "months": [],
     "severity": "high", "title": {"ko": "일요일엔 대부분의 상점이 닫아요", "en": "Most shops close on Sunday"},
     "detail": {"ko": "백화점·부티크·약국이 휴무입니다. 마레·몽마르트르의 일부 상점과 식당, 편의점만 영업합니다.",
                "en": "Department stores, boutiques and pharmacies close; only some Marais and Montmartre shops, restaurants and convenience stores open."}},
    {"id": "fr-august", "kind": "seasonal", "weekdays": [], "months": [8],
     "severity": "high", "title": {"ko": "8월엔 동네 빵집·식당이 휴가", "en": "Neighborhood bakeries and restaurants close in August"},
     "detail": {"ko": "8월 초~중순은 파리지앵이 떠나 로컬 빵집·식당·상점이 2~4주 문을 닫습니다. 관광지·체인은 영업합니다.",
                "en": "Early-to-mid August: local bakeries, restaurants and shops close 2–4 weeks; sights and chains stay open."}},
    {"id": "fr-lunch-break", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "low", "title": {"ko": "점심 12~14시엔 상점이 쉬어요", "en": "Shops pause for lunch 12:00–14:00"},
     "detail": {"ko": "동네 상점·관공서는 점심에 문을 닫습니다. 관광지 상점은 예외입니다.",
                "en": "Local shops and offices close for lunch; tourist-area shops are the exception."}},
    {"id": "fr-pickpocket", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "medium", "title": {"ko": "지하철·관광지 소매치기", "en": "Pickpockets on the metro and at sights"},
     "detail": {"ko": "1호선·사크레쾨르·에펠탑에서 가방을 앞으로 메세요. 서명 받으려는 사람은 대부분 소매치기입니다.",
                "en": "Keep bags in front on line 1, at Sacré-Cœur and the Eiffel Tower; petition signers are usually pickpockets."}},
  ]},

"barcelona": {
  "festivals": [
    E("bcn-sant-jordi", "festival", "산 조르디의 날", "Sant Jordi", 4,
      [d for y in YEARS for d in iso_dates(y, 4, 23)], "medium", ["crowded"],
      "람블라스가 책·장미 시장으로 가득합니다. 상점은 영업하고 사람이 매우 많습니다."),
    E("bcn-la-merce", "festival", "라 메르세 축제", "La Mercè", 9,
      [d for y in YEARS for d in iso_dates(y, 9, 20, 9, 24)], "high", ["crowded", "transport_busy"],
      "카스텔(인간탑)·불꽃 행렬. 시내 광장이 붐비고 일부 도로가 통제됩니다."),
    E("bcn-semana-santa", "period", "세마나 산타(성주간)", "Semana Santa", 3,
      ["2026-03-29", "2027-03-21", "2028-04-09"], "high", ["crowded", "price_up", "some_closed"],
      "부활절 주간 행렬. 관광지가 붐비고 숙소 가격이 오르며 일부 상점이 쉽니다.", recurring="lunar"),
    E("bcn-sant-joan", "festival", "산 조안의 밤", "Sant Joan", 6,
      [d for y in YEARS for d in iso_dates(y, 6, 23)], "medium", ["crowded"],
      "6/23 밤 해변 불꽃놀이. 바르셀로네타 해변이 인산인해입니다."),
  ],
  "patterns": [
    {"id": "es-sunday-closed", "kind": "weekly", "weekdays": [7], "months": [],
     "severity": "high", "title": {"ko": "일요일엔 대부분의 상점이 닫아요", "en": "Most shops close on Sunday"},
     "detail": {"ko": "식료품점·약국·부티크가 휴무입니다. 보케리아 시장과 관광지 상점, 식당은 영업합니다.",
                "en": "Grocery stores, pharmacies and boutiques close; La Boqueria, tourist shops and restaurants open."}},
    {"id": "es-siesta", "kind": "weekly", "weekdays": [1, 2, 3, 4, 5], "months": [],
     "severity": "medium", "title": {"ko": "점심 14~17시 동네 상점 휴무", "en": "Local shops close 14:00–17:00"},
     "detail": {"ko": "관광지 대형 매장은 계속 열지만, 동네 상점·약국·관공서는 문을 닫습니다. 저녁 식사는 21시 이후.",
                "en": "Big tourist stores stay open; local shops, pharmacies and offices close. Dinner starts after 21:00."}},
    {"id": "es-august", "kind": "seasonal", "weekdays": [], "months": [8],
     "severity": "medium", "title": {"ko": "8월엔 동네 가게가 휴가", "en": "Local shops take August off"},
     "detail": {"ko": "8월 중순은 로컬 상점·식당이 1~2주 쉽니다. 관광지·체인은 영업합니다.",
                "en": "Mid-August closes local shops and restaurants for 1–2 weeks; sights and chains stay open."}},
    {"id": "es-pickpocket", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "high", "title": {"ko": "람블라스·지하철 소매치기 주의", "en": "Pickpockets on La Rambla and the metro"},
     "detail": {"ko": "람블라스·고딕지구·L3 지하철이 최다 발생 지역입니다. 가방은 몸 앞으로, 휴대폰은 테이블 위에 두지 마세요.",
                "en": "La Rambla, the Gothic Quarter and metro line L3 are hotspots; keep bags in front and phones off tables."}},
  ]},

"london": {
  "festivals": [
    E("lon-notting-hill", "festival", "노팅힐 카니발", "Notting Hill Carnival", 8,
      [d for y in YEARS for d in iso_dates(y, 8, 24, 8, 31)], "high", ["crowded", "transport_busy"],
      "8월 뱅크홀리데이 주말. 서런던 도로가 통제되고 지하철이 매우 붐빕니다.", verify=True, recurring="annual"),
    E("lon-bonfire", "festival", "본파이어 나이트", "Bonfire Night", 11,
      [d for y in YEARS for d in iso_dates(y, 11, 5)], "medium", ["crowded"],
      "11/5 불꽃놀이. 공원 주변이 붐비고 밤 10시 이후 교통이 혼잡합니다."),
    E("lon-christmas", "period", "크리스마스 휴무", "Christmas shutdown", 12,
      [d for y in YEARS for d in iso_dates(y, 12, 25, 12, 26)], "high",
      ["shop_closed", "transport_busy"],
      "12/25은 지하철·버스가 거의 멈추고 모든 상점이 닫습니다. 12/26 복싱데이는 세일로 붐빕니다."),
  ],
  "patterns": [
    {"id": "gb-sunday-hours", "kind": "weekly", "weekdays": [7], "months": [],
     "severity": "medium", "title": {"ko": "일요일은 영업시간이 짧아요", "en": "Shorter hours on Sunday"},
     "detail": {"ko": "대형마트·상점은 11~17시, 일부는 6시간만 엽니다. 식당·펍은 정상 영업합니다.",
                "en": "Many stores open 11:00–17:00 or just six hours; restaurants and pubs run normally."}},
    {"id": "gb-christmas-close", "kind": "seasonal", "weekdays": [], "months": [12],
     "severity": "high", "title": {"ko": "크리스마스 당일은 도시가 멈춰요", "en": "The city stops on Christmas Day"},
     "detail": {"ko": "12/25은 대중교통이 거의 없고 상점·식당이 닫습니다. 12/24 저녁부터 준비하세요.",
                "en": "On 25 Dec public transport barely runs and shops and restaurants close; stock up by Christmas Eve."}},
    {"id": "gb-tipping", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "low", "title": {"ko": "팁은 10~15%, 계산서 확인", "en": "Tip 10–15%; check the service charge"},
     "detail": {"ko": "식당 계산서에 서비스 차지가 이미 붙어 있으면 추가 팁은 필요 없습니다. 펍은 보통 팁 없음.",
                "en": "If a service charge is already on the bill, no extra tip is needed; pubs usually need none."}},
  ]},

"rome": {
  "festivals": [
    E("rom-easter", "period", "부활절", "Easter", 4,
      ["2026-04-03", "2026-04-05", "2026-04-06", "2027-03-26", "2027-03-28", "2027-03-29",
       "2028-04-14", "2028-04-16", "2028-04-17"], "high",
      ["crowded", "some_closed", "transport_busy"],
      "성주간·부활절. 바티칸·콜로세움 주변이 매우 붐비고 일부 상점이 쉽니다."),
    E("rom-ferragosto", "festival", "페라구스토", "Ferragosto", 8,
      [d for y in YEARS for d in iso_dates(y, 8, 15)], "high",
      ["shop_closed", "quiet"],
      "8/15 성모승천일. 로마 시민이 떠나고 동네 식당·상점이 2~3주 휴가를 갑니다."),
  ],
  "patterns": [
    {"id": "it-august", "kind": "seasonal", "weekdays": [], "months": [8],
     "severity": "high", "title": {"ko": "8월엔 로컬 식당이 휴가", "en": "Local restaurants close in August"},
     "detail": {"ko": "8월 중순은 로컬 트라토리아·상점이 2~3주 쉽니다. 관광지 주변은 영업하지만 값이 오릅니다.",
                "en": "Mid-August closes local trattorias and shops for 2–3 weeks; tourist-area places stay open at higher prices."}},
    {"id": "it-lunch-break", "kind": "weekly", "weekdays": [1, 2, 3, 4, 5, 6], "months": [],
     "severity": "medium", "title": {"ko": "점심 13~16시 상점 휴무", "en": "Shops close 13:00–16:00"},
     "detail": {"ko": "동네 상점·약국은 점심에 닫습니다. 관광지 상점은 계속 엽니다.",
                "en": "Local shops and pharmacies close for lunch; tourist shops stay open."}},
    {"id": "it-museum-monday", "kind": "weekly", "weekdays": [1], "months": [],
     "severity": "medium", "title": {"ko": "월요일 국립박물관 휴관", "en": "State museums close on Monday"},
     "detail": {"ko": "콜로세움·보르게세 등 국립 박물관은 월요일 휴관입니다. 바티칸은 일요일 휴관.",
                "en": "State museums such as the Colosseum and Borghese close Monday; the Vatican closes Sunday."}},
    {"id": "it-sunday", "kind": "weekly", "weekdays": [7], "months": [],
     "severity": "medium", "title": {"ko": "일요일 상점 휴무", "en": "Many shops close Sunday"},
     "detail": {"ko": "동네 상점·약국이 닫습니다. 관광지·식당은 영업합니다.",
                "en": "Local shops and pharmacies close; tourist shops and restaurants open."}},
  ]},

"amsterdam": {
  "festivals": [
    E("ams-kings-day", "festival", "국왕의 날", "King's Day", 4,
      [d for y in YEARS for d in iso_dates(y, 4, 27)], "high",
      ["crowded", "price_up", "transport_busy"],
      "4/27 전국이 주황색 파티. 운하·광장이 인산인해이고 트램이 우회합니다. 4/26 밤부터 시작됩니다."),
    E("ams-pride", "festival", "암스테르담 프라이드", "Amsterdam Pride", 8,
      [d for y in YEARS for d in iso_dates(y, 8, 1, 8, 7)], "high", ["crowded", "transport_busy"],
      "운하 퍼레이드. 중심가 운하·다리가 통제됩니다.", verify=True, recurring="annual"),
  ],
  "patterns": [
    {"id": "nl-sunday-monday", "kind": "weekly", "weekdays": [7, 1], "months": [],
     "severity": "medium", "title": {"ko": "일·월요일엔 문 닫는 가게가 많아요", "en": "Many shops close Sunday and Monday"},
     "detail": {"ko": "작은 부티크·빈티지숍은 일요일 늦게 열거나 월요일 휴무입니다. 박물관은 예약제라 미리 잡으세요.",
                "en": "Small boutiques open late Sunday or close Monday; museums are timed-entry, so book ahead."}},
    {"id": "nl-bike", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "medium", "title": {"ko": "자전거 도로에 서 있으면 안 돼요", "en": "Never stand in the bike lane"},
     "detail": {"ko": "자전거 도로는 차도입니다. 사진 찍으려다 부딪히는 사고가 가장 흔합니다.",
                "en": "Bike lanes are roads; stepping into them for a photo is the most common tourist accident."}},
    {"id": "nl-rain", "kind": "seasonal", "weekdays": [], "months": [10, 11, 12, 1, 2],
     "severity": "medium", "title": {"ko": "10~2월은 비바람", "en": "Wind and rain Oct–Feb"},
     "detail": {"ko": "우산은 금방 뒤집힙니다. 방수 재킷이 낫고, 낮이 8시~17시로 짧습니다.",
                "en": "Umbrellas turn inside out; a waterproof jacket works better and daylight is short."}},
  ]},

"prague": {
  "festivals": [
    E("prg-christmas-markets", "festival", "크리스마스 마켓", "Christmas markets", 11,
      [d for y in YEARS for d in iso_dates(y, 11, 25, 1, 6)], "high",
      ["crowded", "price_up"], "구시가지 광장 마켓. 12월 저녁은 매우 붐빕니다."),
    E("prg-easter-markets", "festival", "부활절 마켓", "Easter markets", 4,
      [d for y in YEARS for d in iso_dates(y, 4, 1, 4, 15)], "medium", ["crowded"],
      "구시가지 광장 부활절 마켓. 부활절 주간에 붐빕니다."),
  ],
  "patterns": [
    {"id": "cz-sunday", "kind": "weekly", "weekdays": [7], "months": [],
     "severity": "medium", "title": {"ko": "일요일엔 상점 다수가 휴무", "en": "Many shops close Sunday"},
     "detail": {"ko": "구시가지 관광 상점은 열지만, 동네 상점·약국은 닫습니다.",
                "en": "Old Town tourist shops open; local shops and pharmacies close."}},
    {"id": "cz-exchange", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "high", "title": {"ko": "길거리 환전소 수수료 함정", "en": "Street exchange offices hide fees"},
     "detail": {"ko": "0% 수수료를 내걸고 실제 환율을 나쁘게 주는 곳이 많습니다. 은행·ATM을 쓰고, 환전 전 받을 금액을 물어보세요.",
                "en": "Many advertise 0% commission but give a bad rate; use banks or ATMs and ask the exact amount you will receive."}},
    {"id": "cz-winter", "kind": "seasonal", "weekdays": [], "months": [12, 1, 2],
     "severity": "medium", "title": {"ko": "겨울은 영하, 해는 16시에 져요", "en": "Freezing winters, dark by 16:00"},
     "detail": {"ko": "12~2월 낮 -1~4°C. 두꺼운 코트와 방수 신발이 필요합니다.",
                "en": "Dec–Feb runs -1 to 4°C; bring a heavy coat and waterproof shoes."}},
  ]},

"lisbon": {
  "festivals": [
    E("lis-santos", "festival", "산투스 포풀라레스", "Santos Populares", 6,
      [d for y in YEARS for d in iso_dates(y, 6, 12, 6, 13)], "high", ["crowded", "transport_busy"],
      "6/12~13 알파마·그라사 거리 축제. 밤새 붐비고 택시가 잡히지 않습니다."),
    E("lis-christmas", "period", "크리스마스", "Christmas", 12,
      [d for y in YEARS for d in iso_dates(y, 12, 24, 12, 25)], "medium", ["some_closed"],
      "12/24 저녁부터 25일은 상점·식당 상당수가 쉽니다."),
  ],
  "patterns": [
    {"id": "pt-sunday", "kind": "weekly", "weekdays": [7], "months": [],
     "severity": "medium", "title": {"ko": "일요일 상점 휴무", "en": "Many shops close Sunday"},
     "detail": {"ko": "바이샤·알파마의 작은 상점이 닫습니다. 식당·카페는 영업합니다.",
                "en": "Small shops in Baixa and Alfama close; restaurants and cafés open."}},
    {"id": "pt-lunch", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "low", "title": {"ko": "점심 13~15시 상점 휴무", "en": "Shops close 13:00–15:00"},
     "detail": {"ko": "동네 상점·관공서가 점심에 닫습니다. 관광지 상점은 예외입니다.",
                "en": "Local shops and offices close for lunch; tourist shops are the exception."}},
    {"id": "pt-august", "kind": "seasonal", "weekdays": [], "months": [8],
     "severity": "medium", "title": {"ko": "8월엔 동네 가게가 휴가", "en": "Local shops take August off"},
     "detail": {"ko": "8월 중순은 로컬 상점·식당이 1~2주 쉽니다.",
                "en": "Mid-August closes local shops and restaurants for 1–2 weeks."}},
  ]},

"budapest": {
  "festivals": [
    E("bud-sziget", "festival", "시게트 페스티벌", "Sziget Festival", 8,
      [d for y in YEARS for d in iso_dates(y, 8, 5, 8, 15)], "high", ["crowded", "price_up"],
      "8월 초·중순 오부다 섬 대형 음악 축제. 숙소 가격이 오르고 야간 교통이 붐빕니다.", verify=True, recurring="annual"),
    E("bud-st-stephen", "public", "성 이슈트반의 날", "St. Stephen's Day", 8,
      [d for y in YEARS for d in iso_dates(y, 8, 20)], "high", ["crowded", "some_closed"],
      "8/20 국경일. 불꽃놀이와 행진으로 다뉴브강변이 붐비고 관공서가 쉽니다."),
    E("bud-christmas-markets", "festival", "크리스마스 마켓", "Christmas markets", 11,
      [d for y in YEARS for d in iso_dates(y, 11, 20, 12, 31)], "medium", ["crowded"],
      "보로시매리 광장·성 이슈트반 대성당 앞 마켓. 저녁에 붐빕니다."),
  ],
  "patterns": [
    {"id": "hu-sunday", "kind": "weekly", "weekdays": [7], "months": [],
     "severity": "high", "title": {"ko": "일요일엔 대부분의 상점이 닫아요", "en": "Most shops close Sunday"},
     "detail": {"ko": "쇼핑몰·식료품점이 문을 닫습니다. 식당·카페·관광지 상점만 영업합니다.",
                "en": "Malls and grocery stores close; only restaurants, cafés and tourist shops open."}},
    {"id": "hu-winter", "kind": "seasonal", "weekdays": [], "months": [12, 1, 2],
     "severity": "medium", "title": {"ko": "겨울은 영하", "en": "Sub-zero winters"},
     "detail": {"ko": "12~2월 -3~4°C. 온천 수영장은 겨울에도 영업하니 수영복을 챙기세요.",
                "en": "Dec–Feb runs -3 to 4°C; thermal baths stay open, so pack swimwear."}},
  ]},

"istanbul": {
  "festivals": [
    E("ist-ramadan", "period", "라마단", "Ramadan", 2,
      ["2026-02-18", "2027-02-08", "2028-01-28"], "high",
      ["crowded", "early_close", "some_closed"],
      "일몰 후 이프타르 시간에 식당이 만석입니다. 낮에는 일부 식당이 가림막을 치고 영업하며, 밤에는 술탄아흐메트가 붐빕니다.", verify=True, recurring="lunar"),
    E("ist-eid-fitr", "public", "이드 알피트르", "Eid al-Fitr", 3,
      ["2026-03-20", "2027-03-10", "2028-02-27"], "high",
      ["shop_closed", "crowded", "transport_busy"], "3일 연휴. 그랜드바자르·이스티클랄이 매우 붐비고 일부 상점이 쉽니다.", verify=True, recurring="lunar"),
    E("ist-eid-adha", "public", "이드 알아드하", "Eid al-Adha", 5,
      ["2026-05-27", "2027-05-17", "2028-05-06"], "high",
      ["shop_closed", "crowded", "transport_busy"], "4일 연휴. 이스탄불 시민이 떠나고 공항·버스터미널이 만석입니다.", verify=True, recurring="lunar"),
    E("ist-tulip", "festival", "튤립 축제", "Tulip Festival", 4,
      [d for y in YEARS for d in iso_dates(y, 4, 1, 4, 30)], "medium", ["crowded"],
      "4월 에미르간 공원·술탄아흐메트 광장에 튤립이 만개합니다.", recurring="annual"),
  ],
  "patterns": [
    {"id": "tr-ramadan-daytime", "kind": "cultural_law", "weekdays": [], "months": [],
     "severity": "high", "title": {"ko": "라마단 낮엔 식당 분위기가 달라요", "en": "Ramadan daytime changes restaurants"},
     "detail": {"ko": "낮에는 일부 식당이 가림막 뒤에서만 영업합니다. 금식 중인 사람 앞에서 대놓고 먹는 것은 실례입니다.",
                "en": "Some restaurants serve only behind screens; eating openly in front of fasting people is rude."}},
    {"id": "tr-friday-prayer", "kind": "weekly", "weekdays": [5], "months": [],
     "severity": "medium", "title": {"ko": "금요일 낮 기도 시간엔 상점 휴무", "en": "Shops pause for Friday prayer"},
     "detail": {"ko": "금요일 12:30~14:00 그랜드바자르·상점 일부가 문을 닫습니다. 모스크 주변은 붐빕니다.",
                "en": "Some shops, including the Grand Bazaar, close 12:30–14:00 on Friday; mosques get crowded."}},
    {"id": "tr-bazaar-sunday", "kind": "weekly", "weekdays": [7], "months": [],
     "severity": "medium", "title": {"ko": "일요일 그랜드바자르 휴무", "en": "Grand Bazaar closed Sunday"},
     "detail": {"ko": "그랜드바자르는 일요일 휴무입니다. 이집션 바자르는 영업합니다.",
                "en": "The Grand Bazaar is closed Sunday; the Spice Bazaar stays open."}},
  ]},

"dubai": {
  "festivals": [
    E("dxb-dsf", "festival", "두바이 쇼핑 페스티벌", "Dubai Shopping Festival", 1,
      [d for y in YEARS for d in iso_dates(y, 1, 1, 1, 31)], "medium", ["crowded", "price_up"],
      "1월 쇼핑 페스티벌. 몰 세일과 공연으로 붐비고 호텔 가격이 오릅니다.", recurring="annual"),
    E("dxb-national", "public", "UAE 국경일", "UAE National Day", 12,
      [d for y in YEARS for d in iso_dates(y, 12, 2, 12, 3)], "high", ["crowded", "transport_busy"],
      "12/2~3 연휴. 불꽃놀이와 퍼레이드로 도로가 막히고 숙소가 비쌉니다."),
  ],
  "patterns": [
    {"id": "ae-ramadan-rules", "kind": "cultural_law", "weekdays": [], "months": [],
     "severity": "high", "title": {"ko": "라마단엔 낮에 먹고 마시지 마세요", "en": "No eating or drinking in public during Ramadan daylight"},
     "detail": {"ko": "일출~일몰 공공장소 식사·음주·흡연이 금지됩니다. 쇼핑몰 푸드코트는 가림막을 치고, 일부는 저녁에만 엽니다.",
                "en": "Eating, drinking and smoking in public are banned from sunrise to sunset; food courts screen off areas and some open only at night."}},
    {"id": "ae-friday", "kind": "weekly", "weekdays": [5], "months": [],
     "severity": "medium", "title": {"ko": "금요일 낮 예배 시간엔 붐벼요", "en": "Friday prayer crowds"},
     "detail": {"ko": "금요일 12~14시 모스크 주변 도로가 막히고 상점 일부가 문을 닫습니다. 주말은 토·일입니다.",
                "en": "Friday 12:00–14:00 jams roads around mosques and closes some shops; the weekend is Sat–Sun."}},
    {"id": "ae-summer", "kind": "seasonal", "weekdays": [], "months": [6, 7, 8, 9],
     "severity": "high", "title": {"ko": "6~9월 야외는 위험한 더위", "en": "Jun–Sep outdoor heat is dangerous"},
     "detail": {"ko": "낮 45°C를 넘습니다. 야외 활동은 해 진 뒤로, 물을 항상 들고 다니세요. 실내는 냉방이 강해 겉옷이 필요합니다.",
                "en": "Daytime tops 45°C; do outdoor things after sunset, carry water, and bring a layer for strong A/C."}},
  ]},

"marrakech": {
  "festivals": [
    E("rak-ramadan", "period", "라마단", "Ramadan", 2,
      ["2026-02-18", "2027-02-08", "2028-01-28"], "high", ["early_close", "some_closed", "crowded"],
      "낮에는 수크·상점 일부가 쉬고, 해진 뒤 광장이 가장 붐빕니다. 식당 일부는 저녁에만 영업합니다.", verify=True, recurring="lunar"),
    E("rak-eid-adha", "public", "이드 알아드하", "Eid al-Adha", 5,
      ["2026-05-27", "2027-05-17", "2028-05-06"], "high", ["shop_closed", "crowded"],
      "2일 연휴. 수크·상점 상당수가 휴무하고 교통이 붐빕니다.", verify=True, recurring="lunar"),
    E("rak-film", "festival", "마라케시 국제영화제", "Marrakech International Film Festival", 11,
      [d for y in YEARS for d in iso_dates(y, 11, 20, 12, 5)], "medium", ["price_up", "crowded"],
      "11월 말~12월 초 영화제. 리아드·호텔 가격이 오릅니다.", verify=True, recurring="annual"),
  ],
  "patterns": [
    {"id": "ma-friday", "kind": "weekly", "weekdays": [5], "months": [],
     "severity": "medium", "title": {"ko": "금요일 오후 수크가 한산해요", "en": "Souks quiet on Friday afternoon"},
     "detail": {"ko": "금요일 13~15시 상점 상당수가 문을 닫습니다. 오전에 쇼핑을 끝내세요.",
                "en": "Many shops close 13:00–15:00 on Friday; shop in the morning."}},
    {"id": "ma-summer", "kind": "seasonal", "weekdays": [], "months": [6, 7, 8],
     "severity": "high", "title": {"ko": "여름 낮 40°C, 메디나가 뜨거워요", "en": "Summer hits 40°C in the medina"},
     "detail": {"ko": "7~8월 낮 40~45°C. 오전·저녁에 이동하고 한낮엔 리아드에서 쉬세요.",
                "en": "Jul–Aug reaches 40–45°C; move morning and evening and rest at the riad midday."}},
    {"id": "ma-bargain", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "low", "title": {"ko": "수크는 흥정이 기본", "en": "Bargaining is expected in the souk"},
     "detail": {"ko": "첫 가격에서 40~60% 깎는 것이 보통입니다. 안내를 자청하는 사람은 팁을 기대합니다.",
                "en": "Expect to negotiate 40–60% off the first price; unsolicited guides expect a tip."}},
  ]},

"cairo": {
  "festivals": [
    E("cai-ramadan", "period", "라마단", "Ramadan", 2,
      ["2026-02-18", "2027-02-08", "2028-01-28"], "high", ["early_close", "crowded", "some_closed"],
      "낮에는 식당 일부가 문을 닫고, 해진 뒤 카이로가 가장 활발해집니다.", verify=True, recurring="lunar"),
    E("cai-coptic-xmas", "public", "콥트 크리스마스", "Coptic Christmas", 1,
      [d for y in YEARS for d in iso_dates(y, 1, 7)], "medium", ["some_closed"],
      "1/7 콥트 정교회 크리스마스. 콥트 구역 행사가 열립니다."),
    E("cai-sham", "festival", "샴 엘네심", "Sham El-Nessim", 4,
      ["2026-04-13", "2027-04-05", "2028-04-24"], "medium", ["crowded"],
      "봄맞이 공휴일. 가족들이 공원·나일강변으로 나와 붐빕니다.", verify=True, recurring="lunar"),
  ],
  "patterns": [
    {"id": "eg-ramadan", "kind": "cultural_law", "weekdays": [], "months": [],
     "severity": "high", "title": {"ko": "라마단 낮엔 식당 영업이 제한돼요", "en": "Ramadan daytime limits restaurants"},
     "detail": {"ko": "낮 시간 공개 식사는 삼가는 분위기이고 일부 식당이 문을 닫습니다. 이프타르(해질녘) 직후는 어디든 만석입니다.",
                "en": "Public daytime eating is frowned upon and some restaurants close; right after iftar everywhere is full."}},
    {"id": "eg-friday", "kind": "weekly", "weekdays": [5], "months": [],
     "severity": "medium", "title": {"ko": "금요일 오후 상점 휴무", "en": "Shops close Friday afternoon"},
     "detail": {"ko": "금요일 12~14시 상점·관공서가 닫습니다. 칸 엘칼릴리는 저녁에 붐빕니다.",
                "en": "Shops and offices close 12:00–14:00 Friday; Khan el-Khalili gets busy at night."}},
    {"id": "eg-summer", "kind": "seasonal", "weekdays": [], "months": [6, 7, 8],
     "severity": "high", "title": {"ko": "여름은 40°C, 한낮 이동을 피하세요", "en": "Summer hits 40°C; avoid midday"},
     "detail": {"ko": "6~8월 낮 38~42°C. 피라미드·박물관은 아침 일찍 가고, 오후엔 실내에서 쉬세요.",
                "en": "Jun–Aug runs 38–42°C; see the pyramids and museums early and rest indoors in the afternoon."}},
  ]},

"newyork": {
  "festivals": [
    E("nyc-thanksgiving", "festival", "추수감사절·메이시 퍼레이드", "Thanksgiving & Macy's Parade", 11,
      [d for y in YEARS for d in iso_dates(y, 11, 26, 11, 28)], "high",
      ["crowded", "transport_busy", "some_closed"],
      "11월 넷째 목요일. 퍼레이드로 6번가 일대가 통제되고, 다음 날 블랙프라이데이 세일이 시작됩니다.", verify=True, recurring="annual"),
    E("nyc-newyear", "festival", "타임스퀘어 새해", "Times Square New Year's Eve", 12,
      [d for y in YEARS for d in iso_dates(y, 12, 31)], "high",
      ["crowded", "transport_busy", "closed"],
      "12/31 타임스퀘어 볼드롭. 오후부터 구역 통제되고 입장에 몇 시간 걸립니다."),
    E("nyc-marathon", "festival", "뉴욕 마라톤", "New York City Marathon", 11,
      [d for y in YEARS for d in iso_dates(y, 11, 1, 11, 5)], "medium", ["crowded", "transport_busy"],
      "11월 첫 일요일. 5개 자치구 도로가 통제되고 지하철이 붐빕니다.", verify=True, recurring="annual"),
  ],
  "patterns": [
    {"id": "us-tipping", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "medium", "title": {"ko": "팁은 18~20%가 기본", "en": "Tip 18–20%"},
     "detail": {"ko": "식당·택시·호텔 팁이 사실상 의무입니다. 계산서에 팁이 포함됐는지 확인하세요.",
                "en": "Tipping 18–20% is expected at restaurants, taxis and hotels; check whether it is already on the bill."}},
    {"id": "us-snow", "kind": "seasonal", "weekdays": [], "months": [12, 1, 2],
     "severity": "medium", "title": {"ko": "12~2월 눈·한파", "en": "Snow and cold snaps Dec–Feb"},
     "detail": {"ko": "폭설이 오면 항공이 취소되고 거리가 미끄럽습니다. 방수 부츠를 챙기세요.",
                "en": "Snowstorms cancel flights and make streets icy; bring waterproof boots."}},
    {"id": "us-sunday-brunch", "kind": "weekly", "weekdays": [7], "months": [],
     "severity": "low", "title": {"ko": "일요일 브런치는 예약 필수", "en": "Book Sunday brunch"},
     "detail": {"ko": "11~15시 인기 브런치 집은 1시간 대기가 기본입니다. 예약하거나 10시 전에 가세요.",
                "en": "Popular brunch spots have hour-long waits 11:00–15:00; reserve or go before 10:00."}},
  ]},

"cancun": {
  "festivals": [
    E("cun-semana-santa", "period", "세마나 산타", "Semana Santa", 3,
      ["2026-03-29", "2027-03-21", "2028-04-09"], "high",
      ["crowded", "price_up", "transport_busy"],
      "부활절 주간은 멕시코 국내 최대 휴가철. 해변·호텔이 만실이고 가격이 2배 가까이 오릅니다.", recurring="lunar"),
    E("cun-day-of-dead", "festival", "망자의 날", "Day of the Dead", 11,
      [d for y in YEARS for d in iso_dates(y, 11, 1, 11, 2)], "medium", ["crowded"],
      "11/1~2. 칸쿤보다 내륙 도시가 성대하지만, 호텔·투어에 행사가 열립니다."),
    E("cun-guadalupe", "festival", "과달루페 성모 축일", "Virgin of Guadalupe", 12,
      [d for y in YEARS for d in iso_dates(y, 12, 12)], "medium", ["crowded"],
      "12/12. 멕시코 전역 성지 순례. 칸쿤은 조용하지만 시내 교회가 붐빕니다."),
  ],
  "patterns": [
    {"id": "mx-hurricane", "kind": "seasonal", "weekdays": [], "months": [6, 7, 8, 9, 10, 11],
     "severity": "high", "title": {"ko": "6~11월 허리케인 시즌", "en": "Hurricane season Jun–Nov"},
     "detail": {"ko": "9~10월이 가장 위험합니다. 항공 취소·호텔 대피가 실제로 일어나니 여행자 보험을 확인하세요.",
                "en": "Sep–Oct is peak risk; flights get cancelled and hotels evacuated, so check insurance."}},
    {"id": "mx-sargazo", "kind": "seasonal", "weekdays": [], "months": [5, 6, 7, 8],
     "severity": "medium", "title": {"ko": "5~8월 해초 냄새·해변 상태", "en": "Seaweed season May–Aug"},
     "detail": {"ko": "사르가소 해초가 밀려와 해변이 지저분해지고 냄새가 납니다. 호텔 청소 상태를 미리 확인하세요.",
                "en": "Sargassum seaweed piles up on beaches and smells; check how well the hotel clears it."}},
    {"id": "mx-taxi-zone", "kind": "weekly", "weekdays": [], "months": [],
     "severity": "medium", "title": {"ko": "택시는 존별 정액, 흥정 금지", "en": "Taxis are zone-priced; no haggling"},
     "detail": {"ko": "공항·호텔존 택시는 카운터 선불 정액입니다. 밖에서 부르는 택시는 값을 2~3배 부릅니다.",
                "en": "Airport and Hotel Zone taxis are prepaid at the counter; curbside taxis charge 2–3×."}},
  ]},
}

CITY.update({
"kyoto": {"festivals": [
    E("kyo-gion", "festival", "기온 마쓰리", "Gion Matsuri", 7,
      [d for y in YEARS for d in iso_dates(y, 7, 1, 7, 31)], "high", ["crowded", "price_up", "traffic_control"],
      "7월 한 달 행렬과 야경, 17일·24일이 본행렬입니다. 시조·가와라마치가 통제되고 숙소가 2배가 됩니다.", verify=True, recurring="annual")],
  "patterns": [
    {"id": "jp-temple-hours", "kind": "weekly", "weekdays": [], "months": [], "severity": "medium",
     "title": {"ko": "사찰은 16~17시에 닫아요", "en": "Temples close 16:00–17:00"},
     "detail": {"ko": "마지막 입장은 30분 전. 아침 8~9시에 여는 곳이 많아 오전에 사찰, 오후에 시장이 효율적입니다.",
                "en": "Last entry is 30 minutes before closing; many open 8–9am, so temples in the morning and markets after lunch."}},
    {"id": "jp-autumn-leaf", "kind": "seasonal", "weekdays": [], "months": [11], "severity": "high",
     "title": {"ko": "11월 단풍철엔 두 배로 붐벼요", "en": "November foliage doubles the crowds"},
     "detail": {"ko": "도후쿠지·기요미즈데라 대기가 40분을 넘습니다. 평일 오전 8시 전이 유일한 한적한 시간입니다.",
                "en": "Queues at Tofuku-ji and Kiyomizu-dera pass 40 minutes; before 08:00 on a weekday is the only quiet slot."}},
  ]},
"sapporo": {"festivals": [
    E("sap-snow", "festival", "삿포로 눈 축제", "Sapporo Snow Festival", 2,
      [d for y in YEARS for d in iso_dates(y, 2, 4, 2, 11)], "high", ["crowded", "price_up", "book_ahead"],
      "2월 첫 주 오도리·스스키노에 눈 조각이 늘어섭니다. 숙소는 3개월 전에 마감되고 가격이 2배가 됩니다.", verify=True, recurring="annual")],
  "patterns": [
    {"id": "jp-ski-season", "kind": "seasonal", "weekdays": [], "months": [12, 1, 2, 3], "severity": "medium",
     "title": {"ko": "12~3월은 스키 시즌", "en": "Ski season runs Dec–Mar"},
     "detail": {"ko": "데이네·곤도 스키장 셔틀이 8시에 출발합니다. 장비는 시내 렌탈이 공항보다 20% 쌉니다.",
                "en": "Teine and Kondo shuttles leave at 08:00; gear in town costs 20% less than at the airport."}},
    {"id": "jp-snow-ice", "kind": "seasonal", "weekdays": [], "months": [12, 1, 2], "severity": "high",
     "title": {"ko": "보도가 얼어요", "en": "Pavements freeze"},
     "detail": {"ko": "12~2월 보도가 얼어 낙상이 잦습니다. 방수 미끄럼 방지 부츠를 신으세요.",
                "en": "Pavements freeze Dec–Feb and falls are common; wear waterproof grippy boots."}},
  ]},
"hongkong": {"festivals": [
    E("hkg-cny", "festival", "춘절", "Chinese New Year", 2,
      ["2026-02-17", "2026-02-18", "2026-02-19", "2027-02-06", "2027-02-07", "2027-02-08", "2028-01-26", "2028-01-27", "2028-01-28"],
      "high", ["shop_closed", "crowded", "price_up"], "작은 상점이 1~2일 쉬고, 침사추이·몽콕이 매우 붐빕니다.", verify=True, recurring="lunar")],
  "patterns": [
    {"id": "hk-typhoon", "kind": "seasonal", "weekdays": [], "months": [6, 7, 8, 9], "severity": "high",
     "title": {"ko": "태풍 신호 8호면 도시가 멈춰요", "en": "Typhoon signal 8 shuts the city"},
     "detail": {"ko": "신호 8호가 오면 MTR·버스가 줄고 상점이 닫습니다. 항공 결항도 잦으니 3일 전 예보를 확인하세요.",
                "en": "Signal 8 cuts MTR and bus service and closes shops; flights get cancelled, so check forecasts three days out."}},
    {"id": "hk-sunday-central", "kind": "weekly", "weekdays": [7], "months": [], "severity": "low",
     "title": {"ko": "일요일 센트럴은 인파", "en": "Central fills on Sundays"},
     "detail": {"ko": "일요일엔 센트럴·코즈웨이베이 공공 공간이 매우 붐빕니다. 관광지는 평일이 낫습니다.",
                "en": "Central and Causeway Bay get very busy on Sundays; visit sights on weekdays."}},
  ]},
"macau": {"festivals": [
    E("mac-gp", "festival", "마카오 그랑프리", "Macau Grand Prix", 11,
      [d for y in YEARS for d in iso_dates(y, 11, 14, 11, 17)], "high", ["crowded", "price_up", "traffic_control"],
      "11월 셋째 주 시내 도로가 경주로로 바뀝니다. 호텔 가격이 2배, 택시 잡기가 어렵습니다.", verify=True, recurring="annual")],
  "patterns": [
    {"id": "mo-typhoon", "kind": "seasonal", "weekdays": [], "months": [6, 7, 8, 9], "severity": "high",
     "title": {"ko": "태풍이 오면 페리·항공이 끊겨요", "en": "Typhoons stop ferries and flights"},
     "detail": {"ko": "태풍 신호 8호에 페리가 결항하고 카지노 셔틀도 멈춥니다. 홍콩 이동 일정은 하루 여유를 두세요.",
                "en": "Signal 8 cancels ferries and casino shuttles; keep a spare day for the Hong Kong crossing."}},
    {"id": "mo-casino-age", "kind": "cultural_law", "weekdays": [], "months": [], "severity": "medium",
     "title": {"ko": "카지노는 만 21세 이상", "en": "Casinos admit 21 and over"},
     "detail": {"ko": "입구에서 여권을 검사합니다. 복장 규정은 없지만 슬리퍼는 거절될 수 있습니다.",
                "en": "Passports are checked at the door; there is no dress code, but flip-flops may be refused."}},
  ]},
"shanghai": {"festivals": [
    E("sha-golden", "period", "국경절 골든위크", "National Day Golden Week", 10,
      [d for y in YEARS for d in iso_dates(y, 10, 1, 10, 7)], "high", ["crowded", "price_up", "book_ahead"],
      "10/1~7 연휴엔 와이탄·난징루가 인산인해이고 항공·숙소가 2배가 됩니다. 가능하면 피하세요.", recurring="annual")],
  "patterns": [
    {"id": "cn-plum-rain", "kind": "seasonal", "weekdays": [], "months": [6, 7], "severity": "medium",
     "title": {"ko": "6~7월 매실장마", "en": "Plum rain in June–July"},
     "detail": {"ko": "2~3주간 비가 길게 옵니다. 우산과 방수 신발을 챙기고 실내 일정을 섞으세요.",
                "en": "Weeks of steady rain; bring an umbrella and waterproof shoes and mix in indoor plans."}},
    {"id": "cn-museum-monday", "kind": "weekly", "weekdays": [1], "months": [], "severity": "medium",
     "title": {"ko": "월요일 박물관 휴관", "en": "Museums close Mondays"},
     "detail": {"ko": "상하이 박물관·과학기술관이 월요일 휴관입니다. 위챗으로 사전 예약이 필요합니다.",
                "en": "The Shanghai Museum and Science Museum close Mondays; book ahead on WeChat."}},
  ]},
"beijing": {"festivals": [
    E("bei-golden", "period", "국경절 골든위크", "National Day Golden Week", 10,
      [d for y in YEARS for d in iso_dates(y, 10, 1, 10, 7)], "high", ["crowded", "price_up", "book_ahead", "traffic_control"],
      "10/1~7 자금성·만리장성 예약이 조기 마감되고 도로가 막힙니다. 이 기간은 피하는 게 좋습니다.", recurring="annual")],
  "patterns": [
    {"id": "cn-forbidden-monday", "kind": "weekly", "weekdays": [1], "months": [], "severity": "high",
     "title": {"ko": "자금성 월요일 휴관·예약제", "en": "Forbidden City closed Mondays, timed tickets"},
     "detail": {"ko": "하루 3만 장 예약제로 7일 전 오전 8시에 풀립니다. 여권 번호로 위챗 예약하세요.",
                "en": "Capped at 30,000 tickets released 8am seven days ahead; book on WeChat with your passport number."}},
    {"id": "cn-winter-smog", "kind": "seasonal", "weekdays": [], "months": [11, 12, 1, 2], "severity": "high",
     "title": {"ko": "겨울 미세먼지 경보", "en": "Winter smog alerts"},
     "detail": {"ko": "AQI 300을 넘으면 학교·야외 활동이 중단됩니다. 마스크와 실내 일정을 준비하세요.",
                "en": "Above AQI 300 outdoor activity is curtailed; bring a mask and plan indoor days."}},
  ]},
"cebu": {"festivals": [
    E("ceb-sinulog", "festival", "시눌로그 축제", "Sinulog Festival", 1,
      [d for y in YEARS for d in iso_dates(y, 1, 15, 1, 19)], "high", ["crowded", "price_up", "traffic_control"],
      "1월 셋째 일요일 성대행렬. 시내 도로가 통제되고 호텔이 2배가 됩니다.", verify=True, recurring="annual")],
  "patterns": [
    {"id": "ph-typhoon", "kind": "seasonal", "weekdays": [], "months": [7, 8, 9, 10, 11, 12], "severity": "high",
     "title": {"ko": "7~12월 태풍 시즌", "en": "Typhoon season Jul–Dec"},
     "detail": {"ko": "섬투어·페리가 결항하고 항공이 지연됩니다. 여행자보험에 결항 특약을 확인하세요.",
                "en": "Island tours and ferries are cancelled and flights delayed; check your insurance covers cancellations."}},
    {"id": "ph-fiesta", "kind": "weekly", "weekdays": [7], "months": [], "severity": "low",
     "title": {"ko": "일요일엔 몰이 붐벼요", "en": "Malls get busy Sundays"},
     "detail": {"ko": "가족 나들이로 IT파크·아얄라가 붐빕니다. 쇼핑은 평일 오전이 편합니다.",
                "en": "Families fill IT Park and Ayala on Sundays; shop on a weekday morning."}},
  ]},
"kotakinabalu": {"festivals": [
    E("bki-kaamatan", "festival", "카아마탄 수확제", "Kaamatan Harvest Festival", 5,
      [d for y in YEARS for d in iso_dates(y, 5, 30, 5, 31)], "medium", ["some_closed", "crowded"],
      "5/30~31 사바 원주민 수확제. 시내 행사와 전통주 행사가 열립니다.", verify=True, recurring="annual")],
  "patterns": [
    {"id": "my-rainy", "kind": "seasonal", "weekdays": [], "months": [10, 11, 12, 1], "severity": "medium",
     "title": {"ko": "10~1월 오후 소나기", "en": "Afternoon storms Oct–Jan"},
     "detail": {"ko": "섬 투어는 오전 출발이 안전합니다. 오후엔 파도가 높아 보트가 취소되기도 합니다.",
                "en": "Book island boats for the morning; afternoon seas often cancel them."}},
    {"id": "my-sunday-market", "kind": "weekly", "weekdays": [7], "months": [], "severity": "low",
     "title": {"ko": "일요일 가야 스트리트 시장", "en": "Gaya Street market Sundays"},
     "detail": {"ko": "일요일 6~13시에만 섭니다. 오전 8시 전이 사진 찍기 좋고, 10시 이후 붐빕니다.",
                "en": "It runs Sundays 06:00–13:00; before 08:00 is best for photos, after 10:00 it is packed."}},
  ]},
"phuquoc": {"festivals": [
    E("pqc-tet", "festival", "뗏(베트남 설)", "Tet", 2,
      ["2026-02-16", "2026-02-17", "2026-02-18", "2027-02-05", "2027-02-06", "2027-02-07", "2028-01-25", "2028-01-26", "2028-01-27"],
      "high", ["shop_closed", "price_up", "transport_busy"], "식당·상점 상당수가 3~5일 쉬고 항공·숙소가 만석입니다.", recurring="lunar")],
  "patterns": [
    {"id": "vn-island-rain", "kind": "seasonal", "weekdays": [], "months": [5, 6, 7, 8, 9, 10, 11], "severity": "high",
     "title": {"ko": "5~11월 우기엔 배가 결항", "en": "Boat trips cancel in the May–Nov rains"},
     "detail": {"ko": "스노클·케이블카 일정은 오전으로 잡고, 결항 시 대체 일정을 준비하세요.",
                "en": "Schedule snorkelling and the cable car for mornings and keep a wet-day backup."}},
    {"id": "vn-tet-closures", "kind": "seasonal", "weekdays": [], "months": [1, 2], "severity": "high",
     "title": {"ko": "뗏 연휴엔 문 닫는 집이 많아요", "en": "Tet closes many businesses"},
     "detail": {"ko": "뗏 전후 3~5일은 로컬 식당·시장이 쉽니다. 호텔 식당은 영업합니다.",
                "en": "Local restaurants and markets close for 3–5 days around Tet; hotel restaurants stay open."}},
  ]},
"chiangmai": {"festivals": [
    E("cnx-songkran", "festival", "송끄란(태국 설)", "Songkran", 4,
      [d for y in YEARS for d in iso_dates(y, 4, 13, 4, 15)], "high", ["crowded", "price_up", "transport_busy"],
      "4/13~15 온 도시가 물싸움. 해자 주변이 통제되고 숙소가 2배가 됩니다.", recurring="annual"),
    E("cnx-yipeng", "festival", "이펭(등불 축제)", "Yi Peng Lantern Festival", 11,
      ["2026-11-24", "2027-11-13", "2028-11-02"], "high", ["crowded", "price_up", "book_ahead"],
      "11월 보름 이펭 등불. 정식 행사 티켓은 몇 달 전에 마감됩니다.", verify=True, recurring="lunar")],
  "patterns": [
    {"id": "th-burning", "kind": "seasonal", "weekdays": [], "months": [2, 3, 4], "severity": "high",
     "title": {"ko": "2~4월은 소각 연무", "en": "Burning season Feb–Apr"},
     "detail": {"ko": "AQI가 200을 넘고 목이 아픕니다. 마스크를 챙기고 민감하면 이 시기를 피하세요.",
                "en": "AQI passes 200 and throats sting; bring a mask or avoid these months if sensitive."}},
    {"id": "th-sunday-walk", "kind": "weekly", "weekdays": [7], "months": [], "severity": "medium",
     "title": {"ko": "일요일 워킹스트리트", "en": "Sunday Walking Street"},
     "detail": {"ko": "일요일 17~23시 라차담넌로가 보행거리로 바뀝니다. 차량 통행이 막히니 도보로.",
                "en": "Ratchadamnoen Road becomes pedestrian 17:00–23:00; cars cannot pass, so walk."}},
  ]},
"guam": {"festivals": [
    E("gum-discovery", "festival", "디스커버리 데이", "Discovery Day", 3,
      [d for y in YEARS for d in iso_dates(y, 3, 1)], "medium", ["some_closed", "crowded"],
      "3월 첫 월요일. 퍼레이드와 축제로 투몬이 붐빕니다.", recurring="annual")],
  "patterns": [
    {"id": "gu-typhoon", "kind": "seasonal", "weekdays": [], "months": [7, 8, 9, 10, 11], "severity": "high",
     "title": {"ko": "7~11월 태풍 시즌", "en": "Typhoon season Jul–Nov"},
     "detail": {"ko": "태풍이 오면 항공이 취소되고 리조트가 대피합니다. 3일 전 예보와 보험을 확인하세요.",
                "en": "Typhoons cancel flights and evacuate resorts; check forecasts three days out and carry insurance."}},
    {"id": "gu-wednesday-market", "kind": "weekly", "weekdays": [3], "months": [], "severity": "low",
     "title": {"ko": "차모로 빌리지는 수요일만", "en": "Chamorro Village Wednesdays only"},
     "detail": {"ko": "수요일 17~21시 야시장. 접시 8~15달러, 공연 19시.",
                "en": "The Wednesday night market runs 17:00–21:00 with $8–15 plates and a 19:00 show."}},
  ]},
"milan": {"festivals": [
    E("mil-fashion", "festival", "밀라노 패션위크", "Milan Fashion Week", 2,
      [d for y in YEARS for d in iso_dates(y, 2, 20, 2, 26)], "medium", ["price_up", "crowded"],
      "2월·9월 패션위크엔 호텔 가격이 2배가 됩니다.", verify=True, recurring="annual")],
  "patterns": [
    {"id": "it-august", "kind": "seasonal", "weekdays": [], "months": [8], "severity": "high",
     "title": {"ko": "8월엔 많은 가게가 휴업", "en": "Many shops close in August"},
     "detail": {"ko": "8월 중순 베이커리·식당·세탁소가 2주 쉬고 관광지도 단축 운영합니다.",
                "en": "Mid-August closes bakeries, diners and laundries for two weeks, and sights run shorter hours."}},
    {"id": "it-sunday", "kind": "weekly", "weekdays": [7], "months": [], "severity": "low",
     "title": {"ko": "일요일 나빌리 붐빔", "en": "Navigli crowds on Sundays"},
     "detail": {"ko": "일요일 저녁 나빌리 아페리티보는 1시간 대기. 평일이 여유롭습니다.",
                "en": "Sunday aperitivo on the Navigli means an hour's wait; weekdays are calmer."}},
  ]},
"venice": {"festivals": [
    E("ven-carnival", "festival", "베네치아 카니발", "Venice Carnival", 2,
      [d for y in YEARS for d in iso_dates(y, 2, 1, 2, 17)], "high", ["crowded", "price_up", "book_ahead"],
      "2월 카니발 기간엔 산 마르코가 인산인해이고 숙소가 2배가 됩니다.", verify=True, recurring="annual")],
  "patterns": [
    {"id": "it-acqua-alta", "kind": "seasonal", "weekdays": [], "months": [10, 11, 12], "severity": "high",
     "title": {"ko": "10~12월 아쿠아 알타", "en": "Acqua alta Oct–Dec"},
     "detail": {"ko": "만조에 산 마르코 광장이 30cm 잠깁니다. 부츠 10유로 대여, 산책로를 이용하세요.",
                "en": "High tides flood St Mark's Square by 30 cm; rent boots for €10 and use the raised walkways."}},
    {"id": "it-august", "kind": "seasonal", "weekdays": [], "months": [8], "severity": "medium",
     "title": {"ko": "8월엔 현지 가게가 쉬어요", "en": "Local shops close in August"},
     "detail": {"ko": "8월 중순엔 현지인이 떠나 관광객만 남습니다. 물·식사 가격은 그대로입니다.",
                "en": "Mid-August leaves mostly tourists; prices do not drop."}},
  ]},
"florence": {"patterns": [
    {"id": "it-uffizi-monday", "kind": "weekly", "weekdays": [1], "months": [], "severity": "high",
     "title": {"ko": "우피치 월요일 휴관", "en": "Uffizi closed Mondays"},
     "detail": {"ko": "우피치·아카데미아는 시간 지정 예약이 필수. 월요일 휴관이라 화요일 오전이 가장 여유롭습니다.",
                "en": "The Uffizi and Accademia need timed tickets and close Mondays; Tuesday morning is quietest."}},
    {"id": "it-august", "kind": "seasonal", "weekdays": [], "months": [8], "severity": "medium",
     "title": {"ko": "8월 중순 휴업", "en": "Mid-August closures"},
     "detail": {"ko": "8월 10~20일 가죽 공방·식당이 쉽니다. 쇼핑은 7월이나 9월이 낫습니다.",
                "en": "Leather workshops and diners close 10–20 August; shop in July or September."}},
  ]},
"vienna": {"festivals": [
    E("vie-christmas", "festival", "크리스마스 시장", "Christmas Markets", 11,
      [d for y in YEARS for d in iso_dates(y, 11, 15, 12, 26)], "medium", ["crowded"],
      "11월 중순~12/26 시청 광장·쇤브룬에 시장이 섭니다. 평일 저녁이 덜 붐빕니다.", recurring="annual")],
  "patterns": [
    {"id": "at-sunday", "kind": "weekly", "weekdays": [7], "months": [], "severity": "high",
     "title": {"ko": "일요일 상점 휴무", "en": "Shops close Sundays"},
     "detail": {"ko": "슈퍼마켓·쇼핑몰이 문을 닫습니다. 역 안 상점과 식당만 영업합니다.",
                "en": "Supermarkets and malls close; only station shops and restaurants open."}},
    {"id": "at-ball", "kind": "seasonal", "weekdays": [], "months": [1, 2], "severity": "medium",
     "title": {"ko": "1~2월 무도회 시즌", "en": "Ball season Jan–Feb"},
     "detail": {"ko": "무도회 시즌엔 호텔 가격이 오르고 드레스코드 행사가 많습니다. 정장을 준비하세요.",
                "en": "Ball season lifts hotel prices and brings dress-code events; pack formal wear."}},
  ]},
"zurich": {"patterns": [
    {"id": "ch-sunday", "kind": "weekly", "weekdays": [7], "months": [], "severity": "high",
     "title": {"ko": "일요일 상점 휴무", "en": "Shops close Sundays"},
     "detail": {"ko": "미그로·코프도 일요일에 닫습니다. 토요일 저녁 18시 전에 장을 보세요.",
                "en": "Even Migros and Coop close Sundays; shop before 18:00 Saturday."}},
    {"id": "ch-sechselauten", "kind": "seasonal", "weekdays": [], "months": [4], "severity": "medium",
     "title": {"ko": "4월 세셀로이텐", "en": "Sechseläuten in April"},
     "detail": {"ko": "4월 셋째 월요일 광장 행사와 불꽃으로 중심가가 붐빕니다.",
                "en": "The third Monday of April brings parades and fireworks to the centre."}},
  ]},
"munich": {"festivals": [
    E("muc-oktoberfest", "festival", "옥토버페스트", "Oktoberfest", 9,
      [d for y in YEARS for d in iso_dates(y, 9, 19, 10, 4)], "high", ["crowded", "price_up", "book_ahead", "transport_busy"],
      "9월 하순~10월 초 테레지엔비제. 숙소는 6개월 전 마감되고 가격이 3배가 됩니다.", verify=True, recurring="annual")],
  "patterns": [
    {"id": "de-sunday", "kind": "weekly", "weekdays": [7], "months": [], "severity": "high",
     "title": {"ko": "일요일 상점 휴무", "en": "Shops close Sundays"},
     "detail": {"ko": "슈퍼마켓이 닫습니다. 역 안 에데카·뮐러는 영업합니다.",
                "en": "Supermarkets close; station Edeka and Müller stay open."}},
    {"id": "de-bike-lane", "kind": "weekly", "weekdays": [], "months": [], "severity": "medium",
     "title": {"ko": "붉은 포장은 자전거 도로", "en": "Red paving is a bike lane"},
     "detail": {"ko": "보도처럼 보이는 붉은 길에 서 있으면 자전거와 부딪힙니다. 비켜서세요.",
                "en": "The red surface is a bike lane; standing on it invites a collision."}},
  ]},
"madrid": {"patterns": [
    {"id": "es-august", "kind": "seasonal", "weekdays": [], "months": [8], "severity": "high",
     "title": {"ko": "8월엔 현지인이 떠나요", "en": "Locals leave in August"},
     "detail": {"ko": "동네 식당·가게가 2주 쉬고 40℃가 이어집니다. 관광지 위주로 다니세요.",
                "en": "Neighbourhood diners close for two weeks and 40°C persists; stick to the sights."}},
    {"id": "es-late-dinner", "kind": "weekly", "weekdays": [], "months": [], "severity": "low",
     "title": {"ko": "저녁은 21시 이후", "en": "Dinner starts after 21:00"},
     "detail": {"ko": "19시에 문 연 식당은 관광지뿐입니다. 현지 타파스 바는 20시 30분부터 붐빕니다.",
                "en": "Only tourist restaurants serve at 19:00; local tapas bars fill from 20:30."}},
  ]},
"athens": {"patterns": [
    {"id": "gr-heat", "kind": "seasonal", "weekdays": [], "months": [7, 8], "severity": "high",
     "title": {"ko": "7~8월 아크로폴리스 폭염", "en": "Acropolis heat in July–August"},
     "detail": {"ko": "낮 38℃에 아크로폴리스가 일시 폐쇄되기도 합니다. 8시 개장 직후가 유일한 답입니다.",
                "en": "At 38°C the Acropolis sometimes closes midday; right at the 08:00 opening is the only answer."}},
    {"id": "gr-protests", "kind": "weekly", "weekdays": [], "months": [], "severity": "medium",
     "title": {"ko": "신타그마 시위", "en": "Syntagma protests"},
     "detail": {"ko": "시위가 있으면 신타그마 광장과 주변 도로·지하철역이 막힙니다. 우회하세요.",
                "en": "Protests close Syntagma Square, nearby roads and metro stations; plan around them."}},
  ]},
"doha": {"patterns": [
    {"id": "qa-ramadan", "kind": "cultural_law", "weekdays": [], "months": [], "severity": "high",
     "title": {"ko": "라마단 낮엔 먹고 마시지 마세요", "en": "No public eating in Ramadan daylight"},
     "detail": {"ko": "일출~일몰 공공장소 식사·음주가 금지됩니다. 호텔 식당과 실내 카페는 가림막 뒤에서 영업합니다.",
                "en": "Eating and drinking in public are banned from sunrise to sunset; hotel restaurants serve behind screens."}},
    {"id": "qa-friday", "kind": "weekly", "weekdays": [5], "months": [], "severity": "medium",
     "title": {"ko": "금요일 낮 상점 휴무", "en": "Shops close Friday midday"},
     "detail": {"ko": "12~14시 수크·몰 일부가 문을 닫습니다. 오전에 쇼핑을 끝내세요.",
                "en": "Some souq and mall shops close 12:00–14:00; shop in the morning."}},
    {"id": "qa-summer", "kind": "seasonal", "weekdays": [], "months": [6, 7, 8, 9], "severity": "high",
     "title": {"ko": "6~9월 45℃", "en": "45°C from June to September"},
     "detail": {"ko": "야외 활동은 해 진 뒤로. 실내 냉방이 강해 겉옷이 필요합니다.",
                "en": "Do outdoor things after sunset; A/C is fierce indoors, so bring a layer."}},
  ]},
"sydney": {"festivals": [
    E("syd-nye", "festival", "새해 불꽃놀이", "Sydney New Year's Eve", 12,
      [d for y in YEARS for d in iso_dates(y, 12, 31)], "high", ["crowded", "transport_busy", "traffic_control"],
      "12/31 항구 불꽃놀이. 15시부터 자리 잡고, 서큘러키 통제와 열차 혼잡을 감안하세요.", recurring="annual")],
  "patterns": [
    {"id": "au-uv", "kind": "seasonal", "weekdays": [], "months": [11, 12, 1, 2, 3], "severity": "high",
     "title": {"ko": "자외선 지수 12", "en": "UV index hits 12"},
     "detail": {"ko": "11~3월 15분이면 화상입니다. 선크림 50+와 모자를 11~15시에 꼭.",
                "en": "November–March burns in 15 minutes; SPF 50+ and a hat are essential from 11:00 to 15:00."}},
    {"id": "au-toll", "kind": "weekly", "weekdays": [], "months": [], "severity": "medium",
     "title": {"ko": "렌터카 통행료 주의", "en": "Watch rental tolls"},
     "detail": {"ko": "통행료가 나중에 관리 수수료와 함께 청구됩니다. 패스를 사거나 무료 도로를 쓰세요.",
                "en": "Tolls arrive later with an admin fee; buy a pass or use toll-free roads."}},
  ]},
"melbourne": {"festivals": [
    E("mel-cup", "festival", "멜버른 컵 데이", "Melbourne Cup Day", 11,
      [d for y in YEARS for d in iso_dates(y, 11, 3)], "medium", ["some_closed", "crowded", "price_up"],
      "11월 첫 화요일 공휴일. 경마 행사로 호텔·식당이 붐빕니다.", verify=True, recurring="annual")],
  "patterns": [
    {"id": "au-myki", "kind": "weekly", "weekdays": [], "months": [], "severity": "high",
     "title": {"ko": "마이키 태그를 안 하면 벌금", "en": "Untagged Myki means a fine"},
     "detail": {"ko": "CBD 무료 트램 구역을 벗어나면 태그해야 합니다. 벌금 296달러.",
                "en": "Tag when you leave the free CBD tram zone; fines are A$296."}},
    {"id": "au-weather", "kind": "seasonal", "weekdays": [], "months": [], "severity": "low",
     "title": {"ko": "하루에 사계절", "en": "Four seasons a day"},
     "detail": {"ko": "아침 12℃, 낮 28℃, 오후 소나기. 얇은 겉옷을 항상 챙기세요.",
                "en": "12°C mornings, 28°C afternoons and showers; always carry a layer."}},
  ]},
"honolulu": {"festivals": [
    E("hnl-hula", "festival", "메리 모나크 훌라 페스티벌", "Merrie Monarch Hula Festival", 4,
      [d for y in YEARS for d in iso_dates(y, 4, 1, 4, 30)], "medium", ["crowded", "price_up"],
      "4월 힐로에서 열리는 훌라 대회. 오아후 숙소도 오르고 항공이 붐빕니다.", verify=True, recurring="annual")],
  "patterns": [
    {"id": "us-aloha-friday", "kind": "weekly", "weekdays": [5], "months": [], "severity": "low",
     "title": {"ko": "금요일 불꽃놀이", "en": "Friday fireworks"},
     "detail": {"ko": "금요일 19시 45분 힐튼 하와이안 빌리지 불꽃놀이. 와이키키 해변에서 무료로 보입니다.",
                "en": "Fireworks at 19:45 Friday from Hilton Hawaiian Village, free from Waikiki beach."}},
    {"id": "us-whale", "kind": "seasonal", "weekdays": [], "months": [12, 1, 2, 3, 4], "severity": "low",
     "title": {"ko": "12~4월 고래 시즌", "en": "Whale season Dec–Apr"},
     "detail": {"ko": "혹등고래 관찰 투어 70~110달러. 오전 출항이 파도가 잔잔합니다.",
                "en": "Humpback tours run $70–110; morning departures have calmer seas."}},
  ]},
"vancouver": {"patterns": [
    {"id": "ca-rain", "kind": "seasonal", "weekdays": [], "months": [10, 11, 12, 1, 2, 3], "severity": "high",
     "title": {"ko": "10~3월은 비 시즌", "en": "Rain season Oct–Mar"},
     "detail": {"ko": "한 달에 15일 비가 옵니다. 방수 재킷과 우산, 실내 일정을 섞으세요.",
                "en": "It rains about 15 days a month; bring a waterproof jacket and mix in indoor plans."}},
    {"id": "ca-rental-parking", "kind": "weekly", "weekdays": [], "months": [], "severity": "medium",
     "title": {"ko": "주차 위반은 나중에 2배", "en": "Parking fines arrive doubled"},
     "detail": {"ko": "렌터카 주차 위반 고지가 관리 수수료와 함께 옵니다. 표지판을 사진으로 남기세요.",
                "en": "Rental parking tickets arrive with an admin fee; photograph the signs."}},
  ]},
"losangeles": {"patterns": [
    {"id": "us-la-traffic", "kind": "weekly", "weekdays": [], "months": [], "severity": "high",
     "title": {"ko": "7~10시·16~19시 정체", "en": "Rush hours 07–10 and 16–19"},
     "detail": {"ko": "프리웨이가 하루 3시간씩 막힙니다. 관광지 이동은 10~15시 사이에 하세요.",
                "en": "Freeways jam three hours a day; move between sights from 10:00 to 15:00."}},
    {"id": "us-la-fire", "kind": "seasonal", "weekdays": [], "months": [9, 10, 11, 12], "severity": "high",
     "title": {"ko": "9~12월 산불 시즌", "en": "Fire season Sep–Dec"},
     "detail": {"ko": "산불 연기로 공기가 나빠지고 일부 도로가 통제됩니다. 마스크와 일정 여유를 두세요.",
                "en": "Wildfire smoke worsens air quality and closes roads; carry a mask and leave slack in plans."}},
  ]},
})

# ---------------------------------------------------------------- climate season bands
S = lambda f, t, ko, en, pk, pe: {"from": f, "to": t, "label": {"ko": ko, "en": en},
                                  "pack": {"ko": pk, "en": pe}}
SEASONS = {
"bangkok": [S(11,2,"건기·선선","cool dry","반팔+얇은 겉옷, 낮 32°C·밤 22°C","T-shirt plus a light layer; 32°C days, 22°C nights"),
            S(3,5,"건기·무더위","hot dry","반팔·선크림, 한낮 35°C 넘음","T-shirt and sunscreen; midday tops 35°C"),
            S(6,10,"우기","rainy","우비·슬리퍼, 오후 소나기","Raincoat and sandals; afternoon downpours")],
"danang": [S(1,4,"건기·선선","dry, mild","반팔+얇은 겉옷, 20~28°C","T-shirt plus a light layer, 20–28°C"),
           S(5,8,"건기·더움","hot dry","반팔·선크림, 해수욕 적기","T-shirt and sunscreen; best beach months"),
           S(9,12,"우기·태풍","rainy, typhoons","우비·방수 가방, 해변 일정 비추천","Raincoat and dry bag; skip beach plans")],
"nhatrang": [S(1,8,"건기·맑음","dry, sunny","반팔·선크림, 해수욕 적기","T-shirt and sunscreen; beach season"),
             S(9,12,"우기","rainy","우비, 배·섬 투어 취소 대비","Raincoat; expect boat tours to be cancelled")],
"hanoi": [S(12,2,"겨울·안개","cool, misty","얇은 코트, 15~20°C","Light coat, 15–20°C"),
          S(3,4,"습한 봄","humid spring","반팔+얇은 겉옷, 이슬비","T-shirt plus a layer; drizzle"),
          S(5,9,"더위·비","hot, wet","반팔·우산, 35°C까지","T-shirt and umbrella; up to 35°C"),
          S(10,11,"가을·맑음","dry autumn","반팔+얇은 겉옷, 여행 적기","T-shirt plus a layer; best months")],
"hochiminh": [S(12,4,"건기","dry","반팔·선크림, 32~35°C","T-shirt and sunscreen, 32–35°C"),
              S(5,11,"우기","rainy","반팔·우비, 오후 소나기","T-shirt and raincoat; afternoon showers")],
"tokyo": [S(12,2,"겨울·건조","cold, dry","코트·경량패딩, 밤 0~3°C","Coat or light down; nights near 0–3°C"),
          S(3,5,"봄","spring","트렌치코트, 벚꽃 3월 말~4월 초","Trench coat; cherry blossom late Mar–early Apr"),
          S(6,7,"장마","rainy season","얇은 겉옷·우산, 습함","Light layer and umbrella; humid"),
          S(8,9,"더위·습함","hot, humid","반팔, 33°C·체감 더 높음","T-shirt; 33°C and muggy"),
          S(10,11,"가을","autumn","가디건, 단풍 11월","Cardigan; foliage in November")],
"osaka": [S(12,2,"겨울·건조","cold, dry","코트·경량패딩, 밤 1~3°C","Coat or light down; nights 1–3°C"),
          S(3,5,"봄","spring","트렌치코트, 벚꽃 3월 말~4월 초","Trench coat; cherry blossom late Mar–early Apr"),
          S(6,7,"장마","rainy season","얇은 겉옷·우산, 습함","Light layer and umbrella; humid"),
          S(8,9,"더위·습함","hot, humid","반팔, 34°C·체감 더 높음","T-shirt; 34°C and muggy"),
          S(10,11,"가을","autumn","가디건, 단풍 11월","Cardigan; foliage in November")],
"fukuoka": [S(12,2,"겨울·비","cold, wet","코트+우산, 5~11°C","Coat and umbrella, 5–11°C"),
            S(3,5,"봄","spring","트렌치코트, 벚꽃 3월 말","Trench coat; blossom late March"),
            S(6,7,"장마","rainy season","우산 필수, 비 잦음","Umbrella essential; frequent rain"),
            S(8,9,"더위·습함","hot, humid","반팔, 33°C","T-shirt; 33°C"),
            S(10,11,"가을","autumn","가디건, 선선","Cardigan; mild")],
"taipei": [S(12,2,"겨울·습함","cool, damp","코트+우산, 14~19°C","Coat and umbrella, 14–19°C"),
           S(3,5,"봄","spring","얇은 겉옷, 20~27°C","Light layer, 20–27°C"),
           S(5,6,"매실장마","plum rain","우산 필수, 긴 비","Umbrella essential; long wet spells"),
           S(7,9,"더위·태풍","hot, typhoons","반팔·선크림, 35°C","T-shirt and sunscreen; 35°C"),
           S(10,11,"가을","autumn","반팔+얇은 겉옷, 여행 적기","T-shirt plus a layer; best months")],
"singapore": [S(11,1,"우기","wet","반팔·우산, 31°C","T-shirt and umbrella, 31°C"),
              S(2,4,"건조·맑음","drier","반팔·선크림, 32°C","T-shirt and sunscreen, 32°C"),
              S(5,10,"소나기","showers","반팔·우산, 습도 높음","T-shirt and umbrella; humid")],
"bali": [S(11,3,"우기","wet","반팔·우비, 오후 폭우","T-shirt and raincoat; afternoon downpours"),
         S(4,10,"건기","dry","반팔·선크림, 서핑 적기","T-shirt and sunscreen; surf season")],
"delhi": [S(12,2,"겨울·안개","cool, foggy","코트, 아침 7°C·안개","Coat; mornings 7°C and foggy"),
          S(3,6,"더위","hot","반팔·모자, 5~6월 45°C","T-shirt and hat; 45°C in May–Jun"),
          S(7,9,"몬순","monsoon","우비·방수 신발, 도로 침수","Raincoat and waterproof shoes; flooded roads"),
          S(10,11,"선선·대기질","mild, hazy","얇은 겉옷, 마스크","Light layer and mask")],
"phuket": [S(11,4,"건기·성수기","dry high season","반팔·선크림, 32°C","T-shirt and sunscreen, 32°C"),
           S(5,10,"몬순","monsoon","우비, 해변 적색 깃발 주의","Raincoat; watch red-flag warnings")],
"seoul": [S(12,2,"겨울·건조","cold, dry","패딩·목도리, 밤 -7°C","Down coat and scarf; nights -7°C"),
          S(3,5,"봄","spring","재킷, 벚꽃 4월 초","Jacket; blossom early April"),
          S(6,7,"장마","rainy season","우산, 습함","Umbrella; humid"),
          S(8,8,"더위","hot","반팔, 33°C·습함","T-shirt; 33°C and humid"),
          S(9,11,"가을","autumn","가디건, 맑고 선선","Cardigan; clear and mild")],
"paris": [S(12,2,"겨울·흐림","cold, grey","코트·우산, 2~8°C","Coat and umbrella, 2–8°C"),
          S(3,5,"봄","spring","트렌치코트, 8~18°C","Trench coat, 8–18°C"),
          S(6,8,"여름","summer","반팔+얇은 겉옷, 25°C·8월 휴가철","T-shirt plus a layer; 25°C, August holidays"),
          S(9,11,"가을","autumn","재킷, 10~20°C","Jacket, 10–20°C")],
"barcelona": [S(12,2,"겨울·온화","mild winter","코트+니트, 6~15°C","Coat and knitwear, 6–15°C"),
              S(3,6,"봄","spring","가벼운 재킷, 15~24°C","Light jacket, 15–24°C"),
              S(7,8,"더위·성수기","hot, peak","반팔·선크림, 30°C·해변 붐빔","T-shirt and sunscreen; 30°C and packed beaches"),
              S(9,11,"가을","autumn","반팔+얇은 겉옷, 18~26°C","T-shirt plus a layer, 18–26°C")],
"london": [S(12,2,"겨울·비","cold, wet","코트+우산, 3~9°C","Coat and umbrella, 3–9°C"),
           S(3,5,"봄","spring","재킷, 8~17°C","Jacket, 8–17°C"),
           S(6,8,"여름","summer","반팔+얇은 겉옷, 22°C·비 잦음","T-shirt plus a layer; 22°C, still showery"),
           S(9,11,"가을","autumn","재킷, 10~18°C","Jacket, 10–18°C")],
"rome": [S(12,2,"겨울·비","cool, wet","코트, 4~13°C","Coat, 4–13°C"),
         S(3,5,"봄","spring","가벼운 재킷, 12~22°C","Light jacket, 12–22°C"),
         S(6,8,"더위·건조","hot, dry","반팔·모자, 32°C·8월 휴가철","T-shirt and hat; 32°C, August holidays"),
         S(9,11,"가을","autumn","반팔+얇은 겉옷, 16~26°C","T-shirt plus a layer, 16–26°C")],
"amsterdam": [S(12,2,"겨울·비바람","cold, windy","코트·방수 재킷, 2~8°C","Coat and waterproof, 2–8°C"),
              S(3,5,"봄","spring","재킷, 8~17°C·4월 튤립","Jacket, 8–17°C; tulips in April"),
              S(6,8,"여름","summer","반팔+얇은 겉옷, 20°C","T-shirt plus a layer, 20°C"),
              S(9,11,"가을","autumn","재킷, 9~18°C","Jacket, 9–18°C")],
"prague": [S(12,2,"겨울·영하","freezing","두꺼운 코트·방수 부츠, -4~4°C","Heavy coat and waterproof boots, -4 to 4°C"),
           S(3,5,"봄","spring","재킷, 8~18°C","Jacket, 8–18°C"),
           S(6,8,"여름","summer","반팔, 24°C·소나기","T-shirt, 24°C; showers"),
           S(9,11,"가을","autumn","재킷, 8~18°C","Jacket, 8–18°C")],
"lisbon": [S(12,2,"겨울·비","mild, wet","코트, 9~15°C","Coat, 9–15°C"),
           S(3,5,"봄","spring","재킷, 13~22°C","Jacket, 13–22°C"),
           S(6,9,"건조·더움","dry, hot","반팔·선크림, 28°C","T-shirt and sunscreen, 28°C"),
           S(10,11,"가을","autumn","가디건, 15~23°C","Cardigan, 15–23°C")],
"budapest": [S(12,2,"겨울·영하","freezing","두꺼운 코트, -3~5°C","Heavy coat, -3 to 5°C"),
             S(3,5,"봄","spring","재킷, 10~20°C","Jacket, 10–20°C"),
             S(6,8,"여름","summer","반팔, 28°C·온천","T-shirt, 28°C; thermal baths"),
             S(9,11,"가을","autumn","재킷, 10~20°C","Jacket, 10–20°C")],
"istanbul": [S(12,2,"겨울·비·눈","cold, wet, snow","코트+우산, 3~10°C","Coat and umbrella, 3–10°C"),
             S(3,5,"봄","spring","가벼운 재킷, 12~20°C·4월 튤립","Light jacket, 12–20°C; tulips in April"),
             S(6,8,"더위·습함","hot, humid","반팔, 29°C","T-shirt, 29°C"),
             S(9,11,"가을","autumn","재킷, 15~23°C","Jacket, 15–23°C")],
"dubai": [S(12,2,"선선·최적","cool, best","반팔+얇은 겉옷, 24~26°C","T-shirt plus a layer, 24–26°C"),
          S(3,4,"따뜻함","warm","반팔, 30~35°C","T-shirt, 30–35°C"),
          S(5,9,"폭염","extreme heat","반팔, 45°C·야외 활동 금지","T-shirt; 45°C, avoid outdoors"),
          S(10,11,"선선","mild","반팔, 32~36°C","T-shirt, 32–36°C")],
"marrakech": [S(12,2,"겨울·낮온화","cool days, cold nights","코트, 낮 20°C·밤 5°C","Coat; 20°C days, 5°C nights"),
              S(3,5,"봄","spring","반팔+얇은 겉옷, 26°C","T-shirt plus a layer, 26°C"),
              S(6,8,"폭염","extreme heat","반팔·모자, 42°C","T-shirt and hat; 42°C"),
              S(9,11,"가을","autumn","반팔+얇은 겉옷, 28°C","T-shirt plus a layer, 28°C")],
"cairo": [S(12,2,"겨울·선선","mild winter","재킷, 9~20°C","Jacket, 9–20°C"),
          S(3,5,"봄·황사","spring, khamsin","얇은 겉옷, 25~32°C·모래바람","Light layer, 25–32°C; dust storms"),
          S(6,9,"더위","hot","반팔·모자, 36°C","T-shirt and hat, 36°C"),
          S(10,11,"선선","mild","반팔+얇은 겉옷, 28°C","T-shirt plus a layer, 28°C")],
"newyork": [S(12,2,"겨울·눈","cold, snow","패딩·방수 부츠, -3~5°C","Down coat and waterproof boots, -3 to 5°C"),
            S(3,5,"봄","spring","재킷, 10~20°C","Jacket, 10–20°C"),
            S(6,8,"더위·습함","hot, humid","반팔, 30°C","T-shirt, 30°C"),
            S(9,11,"가을","autumn","재킷, 12~22°C·단풍","Jacket, 12–22°C; foliage")],
"cancun": [S(12,4,"건기·성수기","dry high season","반팔·선크림, 29°C","T-shirt and sunscreen, 29°C"),
           S(5,10,"우기·허리케인","rainy, hurricanes","반팔·우비, 오후 소나기","T-shirt and raincoat; afternoon storms"),
           S(11,11,"우기 끝","end of wet season","반팔·우산, 29°C","T-shirt and umbrella, 29°C")],
}

SEASONS.update({
"kyoto": [S(12,2,"겨울·건조","cold, dry","코트·목도리, 밤 0~3℃","Coat and scarf; nights 0–3°C"),
          S(3,5,"봄","spring","트렌치코트, 벚꽃 3월 말~4월 초","Trench coat; blossom late Mar–early Apr"),
          S(6,7,"장마","rainy season","우산 필수, 습함","Umbrella essential; humid"),
          S(8,9,"더위·습함","hot, humid","반팔, 35℃·체감 더 높음","T-shirt; 35°C and muggy"),
          S(10,11,"가을·단풍","autumn","가디건, 단풍 11월 중순","Cardigan; foliage mid-November")],
"sapporo": [S(12,2,"겨울·눈","snow","패딩·방수 부츠, -7~1℃","Down coat and waterproof boots, -7 to 1°C"),
            S(3,5,"봄","spring","재킷, 벚꽃 5월 초","Jacket; blossom early May"),
            S(6,8,"여름·선선","mild summer","반팔+얇은 겉옷, 26℃","T-shirt plus a layer, 26°C"),
            S(9,11,"가을·단풍","autumn","재킷, 단풍 10월","Jacket; foliage in October")],
"hongkong": [S(12,2,"겨울·선선","cool, dry","반팔+얇은 겉옷, 18℃","T-shirt plus a layer, 18°C"),
              S(3,5,"봄·습함","humid spring","반팔·우산, 안개","T-shirt and umbrella; fog"),
              S(6,9,"더위·태풍","hot, typhoons","반팔·우비, 33℃·태풍 주의","T-shirt and raincoat; 33°C and typhoons"),
              S(10,11,"가을·맑음","dry autumn","반팔+얇은 겉옷, 여행 적기","T-shirt plus a layer; best months")],
"macau": [S(12,2,"겨울·선선","cool, dry","반팔+얇은 겉옷, 17℃","T-shirt plus a layer, 17°C"),
          S(3,5,"봄·습함","humid spring","반팔·우산, 안개","T-shirt and umbrella; fog"),
          S(6,9,"더위·태풍","hot, typhoons","반팔·우비, 32℃·태풍 주의","T-shirt and raincoat; 32°C and typhoons"),
          S(10,11,"가을·맑음","dry autumn","반팔+얇은 겉옷, 여행 적기","T-shirt plus a layer; best months")],
"shanghai": [S(12,2,"겨울·건조","cold, dry","코트, 3~9℃","Coat, 3–9°C"),
             S(3,5,"봄","spring","재킷, 12~22℃","Jacket, 12–22°C"),
             S(6,9,"더위·장마","hot, wet","반팔·우산, 35℃","T-shirt and umbrella, 35°C"),
             S(10,11,"가을·맑음","dry autumn","반팔+얇은 겉옷, 여행 적기","T-shirt plus a layer; best months")],
"beijing": [S(12,2,"겨울·건조","cold, dry","패딩, -5~4℃·미세먼지","Down coat, -5 to 4°C; smog days"),
            S(3,5,"봄·황사","spring, dust","재킷·마스크, 10~22℃","Jacket and mask, 10–22°C"),
            S(6,8,"더위","hot","반팔, 33℃","T-shirt, 33°C"),
            S(9,11,"가을·맑음","clear autumn","재킷, 여행 적기","Jacket; best months")],
"cebu": [S(12,5,"건기·맑음","dry, sunny","반팔·선크림, 30℃","T-shirt and sunscreen, 30°C"),
         S(6,11,"우기","rainy","반팔·우비, 오후 소나기","T-shirt and raincoat; afternoon storms")],
"kotakinabalu": [S(1,3,"건기·덜 더움","drier","반팔·선크림, 30℃","T-shirt and sunscreen, 30°C"),
                  S(4,9,"덥고 습함","hot, humid","반팔·우비, 32℃","T-shirt and raincoat, 32°C"),
                  S(10,12,"우기","rainy","반팔·우비, 오후 소나기","T-shirt and raincoat; afternoon storms")],
"phuquoc": [S(12,4,"건기·맑음","dry, sunny","반팔·선크림, 30℃","T-shirt and sunscreen, 30°C"),
             S(5,11,"우기","rainy","반팔·우비, 섬투어 취소 대비","T-shirt and raincoat; island tours get cancelled")],
"chiangmai": [S(11,2,"선선·건기","cool, dry","반팔+얇은 겉옷, 22~28℃","T-shirt plus a layer, 22–28°C"),
               S(3,5,"더위·연무","hot, smoky","반팔·마스크, 38℃·미세먼지","T-shirt and mask; 38°C and smoke"),
               S(6,10,"우기","rainy","반팔·우비, 오후 소나기","T-shirt and raincoat; afternoon showers")],
"guam": [S(12,6,"건기·맑음","dry, sunny","반팔·선크림, 30℃","T-shirt and sunscreen, 30°C"),
         S(7,11,"우기·태풍","rainy, typhoons","반팔·우비, 태풍 주의","T-shirt and raincoat; watch typhoons")],
"milan": [S(12,2,"겨울·안개","cold, foggy","코트, 2~8℃","Coat, 2–8°C"),
          S(3,5,"봄","spring","트렌치코트, 10~20℃","Trench coat, 10–20°C"),
          S(6,8,"여름·습함","hot, humid","반팔, 30℃·8월 휴업","T-shirt; 30°C, many shops close in August"),
          S(9,11,"가을","autumn","재킷, 10~20℃","Jacket, 10–20°C")],
"venice": [S(12,2,"겨울·안개","cold, foggy","코트·방수 부츠, 2~8℃","Coat and waterproof boots, 2–8°C"),
           S(3,5,"봄","spring","트렌치코트, 10~20℃","Trench coat, 10–20°C"),
           S(6,8,"여름·습함","hot, humid","반팔, 28℃·모기","T-shirt; 28°C and mosquitoes"),
           S(9,11,"가을·만조","autumn, high tides","재킷·부츠, 10~20℃·침수","Jacket and boots, 10–20°C; acqua alta")],
"florence": [S(12,2,"겨울·비","cool, wet","코트, 5~12℃","Coat, 5–12°C"),
             S(3,5,"봄","spring","재킷, 12~22℃","Jacket, 12–22°C"),
             S(6,8,"더위·건조","hot, dry","반팔·모자, 32℃·8월 휴업","T-shirt and hat; 32°C, August closures"),
             S(9,11,"가을","autumn","재킷, 14~24℃","Jacket, 14–24°C")],
"vienna": [S(12,2,"겨울·영하","freezing","두꺼운 코트, -3~4℃","Heavy coat, -3 to 4°C"),
           S(3,5,"봄","spring","재킷, 10~20℃","Jacket, 10–20°C"),
           S(6,8,"여름","summer","반팔, 28℃","T-shirt, 28°C"),
           S(9,11,"가을","autumn","재킷, 10~20℃","Jacket, 10–20°C")],
"zurich": [S(12,2,"겨울·눈","snow","두꺼운 코트, -2~3℃","Heavy coat, -2 to 3°C"),
           S(3,5,"봄","spring","재킷, 8~18℃","Jacket, 8–18°C"),
           S(6,8,"여름","summer","반팔, 24℃·호수 수영","T-shirt, 24°C; lake swimming"),
           S(9,11,"가을","autumn","재킷, 8~18℃","Jacket, 8–18°C")],
"munich": [S(12,2,"겨울·눈","snow","패딩, -3~4℃","Down coat, -3 to 4°C"),
           S(3,5,"봄","spring","재킷, 8~19℃","Jacket, 8–19°C"),
           S(6,8,"여름","summer","반팔, 24℃·비어가든","T-shirt, 24°C; beer gardens"),
           S(9,11,"가을","autumn","재킷, 9~19℃·옥토버페스트","Jacket, 9–19°C; Oktoberfest")],
"madrid": [S(12,2,"겨울·선선","cool","코트, 4~11℃","Coat, 4–11°C"),
           S(3,5,"봄","spring","재킷, 13~22℃","Jacket, 13–22°C"),
           S(6,8,"더위·건조","hot, dry","반팔·모자, 35℃","T-shirt and hat, 35°C"),
           S(9,11,"가을","autumn","재킷, 15~24℃","Jacket, 15–24°C")],
"athens": [S(12,2,"겨울·비","cool, wet","코트, 8~15℃","Coat, 8–15°C"),
           S(3,5,"봄","spring","가벼운 재킷, 15~24℃","Light jacket, 15–24°C"),
           S(6,9,"더위·건조","hot, dry","반팔·모자, 35℃","T-shirt and hat, 35°C"),
           S(10,11,"가을","autumn","반팔+얇은 겉옷, 18~25℃","T-shirt plus a layer, 18–25°C")],
"doha": [S(12,2,"선선·최적","cool, best","반팔+얇은 겉옷, 24℃","T-shirt plus a layer, 24°C"),
         S(3,4,"따뜻함","warm","반팔, 30℃","T-shirt, 30°C"),
         S(5,9,"폭염","extreme heat","반팔, 45℃·야외 활동 금지","T-shirt; 45°C, avoid outdoors"),
         S(10,11,"선선","mild","반팔, 33℃","T-shirt, 33°C")],
"sydney": [S(12,2,"여름·성수기","summer, peak","반팔·선크림, 28℃","T-shirt and sunscreen, 28°C"),
           S(3,5,"가을","autumn","반팔+얇은 겉옷, 22℃","T-shirt plus a layer, 22°C"),
           S(6,8,"겨울·비","winter, wet","재킷, 16℃","Jacket, 16°C"),
           S(9,11,"봄","spring","얇은 재킷, 22℃","Light jacket, 22°C")],
"melbourne": [S(12,2,"여름","summer","반팔·겉옷, 27℃·날씨 변덕","T-shirt plus a layer, 27°C; four seasons a day"),
              S(3,5,"가을","autumn","재킷, 14~21℃","Jacket, 14–21°C"),
              S(6,8,"겨울·비","winter, wet","코트, 8~15℃","Coat, 8–15°C"),
              S(9,11,"봄","spring","재킷, 15~22℃","Jacket, 15–22°C")],
"honolulu": [S(12,3,"우기·선선","wet season","반팔, 25℃·소나기","T-shirt, 25°C; showers"),
              S(4,11,"건기·더움","dry season","반팔·선크림, 30℃","T-shirt and sunscreen, 30°C")],
"vancouver": [S(12,2,"겨울·비","cold, wet","방수 재킷, 3~8℃","Waterproof jacket, 3–8°C"),
              S(3,5,"봄","spring","재킷, 9~17℃","Jacket, 9–17°C"),
              S(6,8,"여름·맑음","dry summer","반팔, 22℃","T-shirt, 22°C"),
              S(9,11,"가을·비","wet autumn","재킷, 10~18℃","Jacket, 10–18°C")],
"losangeles": [S(12,2,"선선·비","mild, wet","재킷, 14~20℃","Jacket, 14–20°C"),
                S(3,5,"맑음","clear","반팔+얇은 겉옷, 22℃","T-shirt plus a layer, 22°C"),
                S(6,9,"더위·건조","hot, dry","반팔·선크림, 30℃","T-shirt and sunscreen, 30°C"),
                S(10,11,"맑음","clear","반팔+얇은 겉옷, 24℃","T-shirt plus a layer, 24°C")],
})

BEST = {
"bangkok": ("11~2월", "Nov–Feb"), "danang": ("2~4월, 6~8월", "Feb–Apr, Jun–Aug"),
"nhatrang": ("1~8월", "Jan–Aug"), "hanoi": ("10~11월, 3~4월", "Oct–Nov, Mar–Apr"),
"hochiminh": ("12~4월", "Dec–Apr"), "tokyo": ("3~5월, 10~11월", "Mar–May, Oct–Nov"),
"osaka": ("3~5월, 10~11월", "Mar–May, Oct–Nov"), "fukuoka": ("3~5월, 10~11월", "Mar–May, Oct–Nov"),
"taipei": ("10~12월, 3~4월", "Oct–Dec, Mar–Apr"), "singapore": ("2~4월", "Feb–Apr"),
"bali": ("4~10월", "Apr–Oct"), "delhi": ("10~3월", "Oct–Mar"),
"phuket": ("11~4월", "Nov–Apr"), "seoul": ("4~5월, 9~11월", "Apr–May, Sep–Nov"),
"paris": ("4~6월, 9~10월", "Apr–Jun, Sep–Oct"), "barcelona": ("5~6월, 9~10월", "May–Jun, Sep–Oct"),
"london": ("5~9월", "May–Sep"), "rome": ("4~6월, 9~10월", "Apr–Jun, Sep–Oct"),
"amsterdam": ("4~5월, 6~9월", "Apr–May, Jun–Sep"), "prague": ("4~6월, 9~10월", "Apr–Jun, Sep–Oct"),
"lisbon": ("3~6월, 9~10월", "Mar–Jun, Sep–Oct"), "budapest": ("4~6월, 9~10월", "Apr–Jun, Sep–Oct"),
"istanbul": ("4~5월, 9~10월", "Apr–May, Sep–Oct"), "dubai": ("11~3월", "Nov–Mar"),
"marrakech": ("3~5월, 10~11월", "Mar–May, Oct–Nov"), "cairo": ("10~4월", "Oct–Apr"),
"newyork": ("4~6월, 9~11월", "Apr–Jun, Sep–Nov"), "cancun": ("12~4월", "Dec–Apr"),
}

BEST.update({
    "kyoto": ("3~5월, 10~11월", "Mar–May, Oct–Nov"), "sapporo": ("6~9월, 1~2월", "Jun–Sep, Jan–Feb"),
    "hongkong": ("10~12월, 3~4월", "Oct–Dec, Mar–Apr"), "macau": ("10~12월", "Oct–Dec"),
    "shanghai": ("3~5월, 9~11월", "Mar–May, Sep–Nov"), "beijing": ("4~5월, 9~10월", "Apr–May, Sep–Oct"),
    "cebu": ("12~5월", "Dec–May"), "kotakinabalu": ("3~9월", "Mar–Sep"), "phuquoc": ("12~4월", "Dec–Apr"),
    "chiangmai": ("11~2월", "Nov–Feb"), "guam": ("12~6월", "Dec–Jun"),
    "milan": ("4~6월, 9~10월", "Apr–Jun, Sep–Oct"), "venice": ("4~6월, 9~10월", "Apr–Jun, Sep–Oct"),
    "florence": ("4~6월, 9~10월", "Apr–Jun, Sep–Oct"), "vienna": ("4~6월, 9~10월", "Apr–Jun, Sep–Oct"),
    "zurich": ("6~9월", "Jun–Sep"), "munich": ("5~9월", "May–Sep"),
    "madrid": ("4~6월, 9~10월", "Apr–Jun, Sep–Oct"), "athens": ("4~6월, 9~10월", "Apr–Jun, Sep–Oct"),
    "doha": ("11~3월", "Nov–Mar"), "sydney": ("10~11월, 3~4월", "Oct–Nov, Mar–Apr"),
    "melbourne": ("3~4월, 10~11월", "Mar–Apr, Oct–Nov"), "honolulu": ("4~10월", "Apr–Oct"),
    "vancouver": ("6~9월", "Jun–Sep"), "losangeles": ("4~6월, 9~11월", "Apr–Jun, Sep–Nov"),
})

STYLE_EN = {
 "TH": "Offices and banks close; malls and restaurants mostly stay open.",
 "VN": "Offices and banks close; many restaurants and shops shut.",
 "JP": "Offices and banks close; department stores and restaurants mostly stay open and get busy.",
 "TW": "Offices and banks close; night markets and convenience stores stay open.",
 "SG": "Offices and banks close; malls and restaurants mostly stay open.",
 "ID": "Offices close; sights and roads get busy.",
 "IN": "Offices, banks and most markets close.",
 "KR": "Offices, banks and clinics close; big-box stores and convenience stores stay open.",
 "FR": "Offices, banks and most shops close.",
 "ES": "Offices, banks and most shops close.",
 "GB": "Offices, banks and most shops close.",
 "IT": "Offices, banks and most shops close.",
 "NL": "Offices, banks and most shops close.",
 "CZ": "Offices, banks and most shops close.",
 "PT": "Offices, banks and most shops close.",
 "HU": "Offices, banks and most shops close.",
 "TR": "Offices and banks close; restaurants and cafés mostly stay open.",
 "AE": "Offices close; malls and restaurants stay open.",
 "MA": "Offices and banks close; some souks and shops shut.",
 "EG": "Offices and banks close; shops mostly stay open.",
 "MX": "Banks and offices close; shops mostly stay open.",
 "US": "Banks and offices close; shops stay open and get busy with sales.",
}

ALIAS = {"kr-seollal": "kr-lunar-new-year", "jp-new-years-day": "jp-new-years-day",
         "fr-bastille-day": "fr-bastille-day", "us-christmas-day": "us-christmas-day",
         "us-thanksgiving-day": "us-thanksgiving-day"}

def impact_note(impact, lang):
    """Deterministic fallback note built only from the impact codes (no invented detail)."""
    I = set(impact)
    if lang == "ko":
        if "alcohol_ban" in I:
            a = "주류 판매·제공이 중단됩니다."
            b = " 사원·거리는 붐빕니다." if "crowded" in I else ""
            return a + b
        if I & {"closed", "shop_closed"}:
            a = "상점·식당·관광지 상당수가 문을 닫습니다."
        elif "attractions_closed" in I:
            a = "관광지가 휴관합니다."
        elif "some_closed" in I:
            a = "관공서·일부 상점이 휴무입니다."
        elif "crowded" in I:
            a = "사람이 많이 몰립니다."
        elif "rain" in I:
            a = "비가 잦습니다."
        elif "heat" in I:
            a = "무더위가 이어집니다."
        else:
            a = "현지 사정에 따라 영업시간이 달라질 수 있습니다."
        if "price_up" in I:
            a += " 숙소·항공 가격이 오릅니다."
        if "transport_busy" in I:
            a += " 교통이 붐빕니다."
        return a
    if "alcohol_ban" in I:
        a = "Alcohol sales stop for the day."
        b = " Temples and streets get crowded." if "crowded" in I else ""
        return a + b
    if I & {"closed", "shop_closed"}:
        a = "Many shops, restaurants and sights close."
    elif "attractions_closed" in I:
        a = "Sights close."
    elif "some_closed" in I:
        a = "Offices and some shops close."
    elif "crowded" in I:
        a = "Expect crowds."
    elif "rain" in I:
        a = "Expect frequent rain."
    elif "heat" in I:
        a = "Expect intense heat."
    else:
        a = "Hours can vary locally."
    if "price_up" in I:
        a += " Hotels and flights cost more."
    if "transport_busy" in I:
        a += " Transport is busy."
    return a

def apply_curated(entries, iso):
    out = []
    for e in entries:
        hid = e["id"]
        key = hid
        ov = CURATED_PUBLIC.get(key)
        if not ov:
            # try alias by generated id -> curated key
            for k in CURATED_PUBLIC:
                if ALIAS.get(k, k) == hid:
                    ov = CURATED_PUBLIC[k]; break
        if hid.startswith("kr-lunar-new-year") and "kr-seollal" in CURATED_PUBLIC:
            ov = CURATED_PUBLIC["kr-seollal"]
        elif hid.startswith("kr-chuseok") and "kr-chuseok" in CURATED_PUBLIC:
            ov = CURATED_PUBLIC["kr-chuseok"]
        elif hid.startswith("jp-new-years-day") and "jp-new-year-s-day" in CURATED_PUBLIC:
            ov = CURATED_PUBLIC["jp-new-year-s-day"]
        elif hid.startswith("fr-bastille-day") and "fr-bastille-day" in CURATED_PUBLIC:
            ov = CURATED_PUBLIC["fr-bastille-day"]
        elif hid.startswith("us-thanksgiving-day") and "us-thanksgiving-day" in CURATED_PUBLIC:
            ov = CURATED_PUBLIC["us-thanksgiving-day"]
        elif hid.startswith("us-christmas-day") and "us-christmas-day" in CURATED_PUBLIC:
            ov = CURATED_PUBLIC["us-christmas-day"]
        if ov:
            sev, extra, ko, en = ov
            e["severity"] = sev
            e["impact"] = sorted(set(e["impact"]) | set(extra))
            e["note"] = {"ko": ko, "en": en}
        if not e["note"]["en"]:
            e["note"]["en"] = STYLE_EN.get(iso, "Public holiday: expect closures and crowds.")
        if not e["note"]["ko"]:
            e["note"]["ko"] = STYLE[iso][1]
        out.append(e)
    return out

def climate_for(slug, sid):
    d = load(os.path.join(CBASE, slug + ".json"))
    bands = SEASONS[sid]
    months = []
    for m in d["months"]:
        mi = m["m"]
        idx = 0
        for i, b in enumerate(bands):
            f, t = b["from"], b["to"]
            if (f <= t and f <= mi <= t) or (f > t and (mi >= f or mi <= t)):
                idx = i; break
        hi, lo, rd = round(m["hi"]), round(m["lo"]), round(m["rain_days"])
        months.append({
            "m": mi, "hi": hi, "lo": lo,
            "rain_days": rd, "rain_mm": round(m["rain_mm"]),
            "season": idx,
            "line": {"ko": f"{lo}~{hi}°C · 비 {rd}일", "en": f"{lo}–{hi}°C · {rd} wet days"},
        })
    return {
        "source": "Open-Meteo ERA5 archive, daily 2015-2024, 10-year monthly mean",
        "verified": "2026-12-03",
        "best": {"ko": BEST[sid][0], "en": BEST[sid][1]},
        "seasons": bands,
        "months": months,
    }

TRANSLATIONS = {}
TODO_KO = {}
_tp = os.path.join(ROOT, "_research", "en_notes_ko2en.json")
_tk = os.path.join(ROOT, "_research", "en_notes_todo.json")
if os.path.exists(_tp):
    TRANSLATIONS = load(_tp)
if os.path.exists(_tk):
    TODO_KO = load(_tk)

def build():
    cities_meta = load(os.path.join(ROOT, "data", "citylist.json"))
    out = {
        "updated": "2026-12-03",
        "version": 1,
        "for": "LocalVible v10+ / 출입국 날짜 · 날씨 · 공휴일 · 축제 · 영업 주의",
        "schema": {
            "cities": "slug → {country, tz, climate, holidays[], patterns[]}",
            "holidays[].type": "public | festival | period",
            "holidays[].dates": "ISO dates 2026-2028; may be empty when only the month is known",
            "holidays[].spans": "consecutive ranges derived from dates",
            "holidays[].impact": ["closed", "shop_closed", "some_closed", "attractions_closed", "crowded",
                                  "price_up", "book_ahead", "transport_busy", "traffic_control", "alcohol_ban",
                                  "early_close", "quiet", "rain", "heat"],
            "patterns[].kind": "weekly | seasonal | cultural_law",
            "verify": "true = date/period should be confirmed against official sources before relying on it",
            "climate.months[].line": "ready-made fallback line for a city card",
        },
        "sources": {
            "climate": "Open-Meteo archive API (ERA5), 2015-01-01..2024-12-31, monthly means",
            "holidays": "Nager.Date v4 national holidays 2026-2028; lunar/festival dates curated and checked 2026-12-03",
            "notes": "임시공휴일·파업·개별 매장 휴무는 반영되지 않습니다. 공식 발표를 확인하세요.",
        },
        "cities": {},
    }
    for c in cities_meta:
        sid, slug = c["id"], c["slug"]
        iso = {"bangkok": "TH", "phuket": "TH", "danang": "VN", "nhatrang": "VN", "hanoi": "VN",
               "hochiminh": "VN", "tokyo": "JP", "osaka": "JP", "fukuoka": "JP", "taipei": "TW",
               "singapore": "SG", "bali": "ID", "delhi": "IN", "seoul": "KR", "paris": "FR",
               "barcelona": "ES", "london": "GB", "rome": "IT", "amsterdam": "NL", "prague": "CZ",
               "lisbon": "PT", "budapest": "HU", "istanbul": "TR", "dubai": "AE", "marrakech": "MA",
               "cairo": "EG", "newyork": "US", "cancun": "MX",
               "kyoto": "JP", "sapporo": "JP", "hongkong": "HK", "macau": "MO", "shanghai": "CN",
               "beijing": "CN", "cebu": "PH", "kotakinabalu": "MY", "phuquoc": "VN", "chiangmai": "TH",
               "guam": "US", "milan": "IT", "venice": "IT", "florence": "IT", "vienna": "AT",
               "zurich": "CH", "munich": "DE", "madrid": "ES", "athens": "GR", "doha": "QA",
               "sydney": "AU", "melbourne": "AU", "honolulu": "US", "vancouver": "CA",
               "losangeles": "US"}[sid]
        if iso in ("TH", "TW", "IN", "AE", "MO", "MY", "QA"):
            hol = curated_country_holidays(iso)
        else:
            hol = apply_curated(public_holidays(iso), iso) + curated_country_holidays(iso)
        fest = CITY.get(sid, {}).get("festivals", []) + curated_extra(iso)
        pats = CITY.get(sid, {}).get("patterns", [])
        # drop entries that duplicate a country-level holiday already shown
        DROP = {
            "seoul": {"sel-seollal", "sel-chuseok"},
            "singapore": {"sg-cny"},
            "dubai": {"dxb-national"},
            "cairo": {"cai-coptic-xmas"},
            "delhi": {"del-republic", "del-holi", "del-diwali", "del-monsoon"},
        }
        fest = [e for e in fest if e["id"] not in DROP.get(sid, set())]
        hol = [e for e in hol if e["id"] not in DROP.get(sid, set())]
        if iso == "KR":
            hol = [e for e in hol if e["id"] != "kr-constitution-day"]
            for e in hol:
                if e["id"] == "kr-labour-day":
                    e["severity"] = "low"
                    e["impact"] = ["some_closed"]
                    e["note"] = {"ko": "근로자 유급휴일. 관공서·은행·대부분의 상점은 정상 영업합니다.",
                                 "en": "Paid holiday for employees; offices, banks and most shops stay open."}
        if iso == "TR":
            # Nager lists each Eid day as its own holiday; the curated spans cover them
            hol = [e for e in hol if not e["id"].startswith("tr-eid-")]
        # de-duplicate by id, city festivals win over country entries with same id
        seen, merged = set(), []
        for e in fest + hol:
            if e["id"] in seen:
                continue
            seen.add(e["id"]); merged.append(e)
        for e in merged:
            if e["id"] in TRANSLATIONS and e["note"]["ko"] == TODO_KO.get(e["id"]):
                e["note"]["en"] = TRANSLATIONS[e["id"]]
        for e in merged:
            if not e["note"]["ko"]:
                e["note"]["ko"] = impact_note(e["impact"], "ko")
            if not e["note"]["en"]:
                e["note"]["en"] = impact_note(e["impact"], "en")
        merged.sort(key=lambda e: (e["dates"][0] if e["dates"] else f"9999-{e['month']:02d}-01"))
        out["cities"][slug] = {
            "slug": slug,
            "name": {"ko": c["name"][0], "en": c["name"][1]},
            "country": {"code": iso, "name": {"ko": COUNTRY_NAME[iso][0], "en": COUNTRY_NAME[iso][1]}},
            "tz": TZ_MAP[sid],
            "lat": c["lat"], "lng": c["lng"],
            "climate": climate_for(slug, sid),
            "holidays": merged,
            "patterns": pats,
        }
    return out

TZ_MAP = {"bangkok": "Asia/Bangkok", "danang": "Asia/Ho_Chi_Minh", "nhatrang": "Asia/Ho_Chi_Minh",
 "tokyo": "Asia/Tokyo", "osaka": "Asia/Tokyo", "fukuoka": "Asia/Tokyo", "taipei": "Asia/Taipei",
 "hanoi": "Asia/Ho_Chi_Minh", "hochiminh": "Asia/Ho_Chi_Minh", "singapore": "Asia/Singapore",
 "bali": "Asia/Makassar", "delhi": "Asia/Kolkata", "phuket": "Asia/Bangkok", "seoul": "Asia/Seoul",
 "paris": "Europe/Paris", "barcelona": "Europe/Madrid", "london": "Europe/London", "rome": "Europe/Rome",
 "amsterdam": "Europe/Amsterdam", "prague": "Europe/Prague", "lisbon": "Europe/Lisbon",
 "budapest": "Europe/Budapest", "istanbul": "Europe/Istanbul", "dubai": "Asia/Dubai",
 "marrakech": "Africa/Casablanca", "cairo": "Africa/Cairo", "newyork": "America/New_York",
 "cancun": "America/Cancun",
 "kyoto": "Asia/Tokyo", "sapporo": "Asia/Tokyo", "hongkong": "Asia/Hong_Kong",
 "macau": "Asia/Macau", "shanghai": "Asia/Shanghai", "beijing": "Asia/Shanghai", "cebu": "Asia/Manila",
 "kotakinabalu": "Asia/Kuala_Lumpur", "phuquoc": "Asia/Ho_Chi_Minh", "chiangmai": "Asia/Bangkok",
 "guam": "Pacific/Guam", "milan": "Europe/Rome", "venice": "Europe/Rome", "florence": "Europe/Rome",
 "vienna": "Europe/Vienna", "zurich": "Europe/Zurich", "munich": "Europe/Berlin", "madrid": "Europe/Madrid",
 "athens": "Europe/Athens", "doha": "Asia/Qatar", "sydney": "Australia/Sydney",
 "melbourne": "Australia/Melbourne", "honolulu": "Pacific/Honolulu", "vancouver": "America/Vancouver",
 "losangeles": "America/Los_Angeles"}

if __name__ == "__main__":
    data = build()
    path = os.path.join(ROOT, "data", "seasonal_alerts.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print("wrote", path, os.path.getsize(path), "bytes")
    print("cities:", len(data["cities"]),
          "holidays:", sum(len(c["holidays"]) for c in data["cities"].values()),
          "patterns:", sum(len(c["patterns"]) for c in data["cities"].values()))
