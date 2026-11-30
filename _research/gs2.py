import subprocess, urllib.parse, json, time
def g(q, hl="en", gl="us"):
    url="https://suggestqueries.google.com/complete/search?"+urllib.parse.urlencode({"q":q,"client":"firefox","hl":hl,"gl":gl})
    out=subprocess.run(["curl","-s","-m","20",url],capture_output=True,text=True).stdout
    try: return json.loads(out)[1]
    except Exception: return []
cities=["bangkok","bali","hanoi","ho chi minh","phuket","chiang mai","tokyo","kyoto","osaka","seoul","singapore",
"kuala lumpur","manila","cebu","delhi","agra","jaipur","mumbai","dubai","istanbul","cairo","marrakech","casablanca",
"mexico city","cancun","tulum","medellin","bogota","lima","cusco","rio de janeiro","buenos aires","paris","rome",
"florence","venice","barcelona","madrid","lisbon","porto","prague","budapest","vienna","amsterdam","berlin","london",
"athens","santorini","dubrovnik","reykjavik","new york","los angeles","miami","havana","cape town","nairobi",
"colombo","kathmandu","taipei","hong kong","shanghai","siem reap","zanzibar","sri lanka","egypt","morocco","vietnam","thailand","japan","turkey"]
res={}
for c in cities:
    res[c]={"scam":g(c+" scam"),"expensive":g("is "+c+" expensive"),"taxi":g("how much is a taxi in "+c)}
    time.sleep(0.35)
json.dump(res,open("suggest2.json","w"),ensure_ascii=False,indent=1)
for c,v in res.items():
    print(f"[{c}] scam:", " | ".join(v["scam"][:8]))
    print(f"    exp:", " | ".join(v["expensive"][:5]))
    print(f"    taxi:", " | ".join(v["taxi"][:5]))
