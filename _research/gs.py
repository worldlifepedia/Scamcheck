import subprocess, urllib.parse, json, time, sys
def g(q, hl="en", gl="us"):
    url="https://suggestqueries.google.com/complete/search?"+urllib.parse.urlencode({"q":q,"client":"firefox","hl":hl,"gl":gl})
    out=subprocess.run(["curl","-s","-m","20",url],capture_output=True,text=True).stdout
    try: return json.loads(out)[1]
    except Exception: return []
seeds_en=["is this a scam","is this price normal","how much should i pay","how much does a taxi cost in","how much is a taxi from",
"airport taxi price","taxi meter","tuk tuk price","tourist trap","ripped off in","overcharged at","is it normal to tip",
"should i pay in","atm fee abroad","dynamic currency conversion","card payment abroad","scam in","avoid scams in",
"how to avoid being overcharged","how much is a beer in","how much is a coffee in","sim card at airport","bolt or grab",
"cheapest way from airport to","tourist tax","airport transfer price","is grab safe","temple ticket price","museum ticket scam",
"money exchange scam"]
seeds_ko=["해외여행 바가지","택시 사기","공항 택시 요금","환전 사기","해외 카드 결제","해외 결제 수수료","그랩 요금","바가지 요금",
"여행 물가","터키 바가지","이집트 여행 사기","베트남 택시비","일본 택시비","태국 택시비","발리 여행 경비","여행 가서 바가지"]
res={}
for s in seeds_en:
    res["EN:"+s]=g(s); time.sleep(0.45)
for s in seeds_ko:
    res["KO:"+s]=g(s,"ko","kr"); time.sleep(0.45)
json.dump(res,open("suggest.json","w"),ensure_ascii=False,indent=1)
for k,v in res.items():
    print(k,"->", " | ".join(v[:10]))
