import subprocess, urllib.parse, json, time

def g(q, hl="en", gl="us"):
    url = "https://suggestqueries.google.com/complete/search?" + urllib.parse.urlencode({"q": q, "client": "firefox", "hl": hl, "gl": gl})
    out = subprocess.run(["curl", "-s", "-m", "20", url], capture_output=True, text=True).stdout
    try:
        return json.loads(out)[1]
    except Exception:
        return []

seeds_en = [
    "how much does it cost to travel to",
    "how much money do i need for",
    "is expensive to visit",
    "daily budget for",
    "trip cost for 4 days",
    "how much cash to bring",
    "cheapest countries to travel",
    "where to travel cheap",
    "big mac index",
    "cost of living in",
    "how expensive is food in",
    "average meal price in",
    "grocery prices in",
    "how much is a taxi from the airport",
    "airport to city center price",
    "best currency exchange",
    "use credit card or cash abroad",
    "best travel card no fees",
    "tax free shopping refund",
    "eSIM vs SIM card price",
    "cheapest way to get from airport",
    "travel budget calculator",
    "how much should a hotel cost in",
    "how much is a coffee in",
    "how much does a beer cost in",
]
seeds_ko = [
    "해외여행 경비",
    "3박4일 경비",
    "2박3일 경비",
    "여행 경비 계산",
    "물가 싼 나라",
    "지금 싼 여행지",
    "해외여행 준비물",
    "환전 얼마나",
    "트래블카드 추천",
    "해외 결제 수수료 없는 카드",
    "면세점 할인",
    "돈키호테 쿠폰",
    "공항에서 시내 가는 방법",
    "공항 택시비",
    "현지 물가",
    "물가 비싼 도시",
    "여행 가서 아끼는 법",
    "하루 여행 경비",
    "호텔 1박 가격",
    "식비 하루",
    "여행 예산 짜기",
    "해외여행 얼마 들까",
    "빅맥 지수",
    "이심 가격",
    "여행자 보험 가격",
]
res = {}
for s in seeds_en:
    res["EN:" + s] = g(s)
    time.sleep(0.4)
for s in seeds_ko:
    res["KO:" + s] = g(s, "ko", "kr")
    time.sleep(0.4)
json.dump(res, open("home-demand-suggest-2026-12-03.json", "w"), ensure_ascii=False, indent=1)
for k, v in res.items():
    print(k, "->", " | ".join(v[:10]))
