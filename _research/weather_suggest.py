import subprocess, urllib.parse, json, time
def g(q, hl="ko", gl="kr"):
    url="https://suggestqueries.google.com/complete/search?"+urllib.parse.urlencode({"q":q,"client":"firefox","hl":hl,"gl":gl})
    r=subprocess.run(["curl","-s","-m","20",url],capture_output=True,text=True).stdout
    try: return json.loads(r)[1]
    except Exception: return []
ko=["오사카 12월 날씨","도쿄 1월 날씨","방콕 12월 날씨","다낭 12월 날씨","후쿠오카 12월 날씨","발리 우기","태국 우기","여행 날씨","여행 시기","베트남 태풍","일본 태풍 시즌","유럽 여행 시기","여행 옷차림","12월 해외여행지","1월 해외여행지","여행 날짜 정하기","비행기 표 싼 날","항공권 싼 시기"]
en=["weather in december","best time to visit","rainy season in","typhoon season","what to pack for","weather in january"]
res={}
for s in ko:
    res["KO:"+s]=g(s); time.sleep(0.35)
for s in en:
    res["EN:"+s]=g(s,"en","us"); time.sleep(0.35)
json.dump(res,open("weather-suggest-2026-12-03.json","w"),ensure_ascii=False,indent=1)
for k,v in res.items(): print(k,"->"," | ".join(v[:9]))
