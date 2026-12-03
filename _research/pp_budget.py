import subprocess, json, time, urllib.parse
subs=["travel","solotravel","JapanTravel","koreatravel","ThailandTourism","VietNam","EuropeTravel","Europetravel","Bali","digitalnomad","backpacking","philippinestravel","Taipei","china_travel"]
out={}
after=1767225600  # 2026-01-01
for s in subs:
    url="https://api.pullpush.io/reddit/search/submission/?"+urllib.parse.urlencode({"subreddit":s,"q":"budget","size":40,"sort_type":"score","sort":"desc","after":after})
    r=subprocess.run(["curl","-s","-m","25",url],capture_output=True,text=True).stdout
    try:
        d=json.loads(r).get("data",[])
    except Exception:
        d=[]
    out[s]=[{"t":x.get("title"),"s":x.get("score"),"c":x.get("num_comments"),"d":x.get("created_utc")} for x in d]
    print(s, len(d), "|", " // ".join(f'{x.get("title")[:70]} ({x.get("score")}/{x.get("num_comments")})' for x in d[:6]))
    time.sleep(0.5)
json.dump(out,open("reddit-budget-2026-12-03.json","w"),ensure_ascii=False,indent=1)
