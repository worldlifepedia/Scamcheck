import subprocess, urllib.parse, json, time
def g(q, hl="ko", gl="kr"):
    url="https://suggestqueries.google.com/complete/search?"+urllib.parse.urlencode({"q":q,"client":"firefox","hl":hl,"gl":gl})
    out=subprocess.run(["curl","-s","-m","20",url],capture_output=True,text=True).stdout
    try: return json.loads(out)[1]
    except Exception: return []
ks=["다낭 바가지","나트랑 바가지","푸꾸옥 바가지","보홀 바가지","세부 바가지","방콕 바가지","치앙마이 바가지","발리 바가지","오사카 바가지",
"후쿠오카 바가지","도쿄 바가지","싱가포르 물가","홍콩 물가","대만 물가","코타키나발루 바가지","그랩 바가지","택시 바가지","공항 택시 바가지",
"해외여행 택시비","여행 경비 계산","현지 물가","해외 결제 원화","원화로 결제","해외 카드 원화","환전 수수료","공항 환전","트래블월렛","트래블로그",
"해외여행 준비물","소매치기 방지","여행 가방 소매치기","에어비앤비 사기","숙소 사기","투어 사기","가이드 사기","입장료 바가지","유심 가격","이심 가격"]
res={}
for s in ks:
    res[s]=g(s); time.sleep(0.3)
json.dump(res,open("suggest3.json","w"),ensure_ascii=False,indent=1)
for k,v in res.items(): print("KO:",k,"->"," | ".join(v[:8]))
