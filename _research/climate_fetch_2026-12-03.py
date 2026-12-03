import json, subprocess, urllib.parse, statistics, os, time

cities = json.load(open("data/citylist.json"))
TZ = {"bangkok":"Asia/Bangkok","danang":"Asia/Ho_Chi_Minh","nhatrang":"Asia/Ho_Chi_Minh",
"tokyo":"Asia/Tokyo","osaka":"Asia/Tokyo","fukuoka":"Asia/Tokyo","taipei":"Asia/Taipei",
"hanoi":"Asia/Ho_Chi_Minh","hochiminh":"Asia/Ho_Chi_Minh","singapore":"Asia/Singapore",
"bali":"Asia/Makassar","delhi":"Asia/Kolkata","phuket":"Asia/Bangkok","seoul":"Asia/Seoul",
"paris":"Europe/Paris","barcelona":"Europe/Madrid","london":"Europe/London","rome":"Europe/Rome",
"amsterdam":"Europe/Amsterdam","prague":"Europe/Prague","lisbon":"Europe/Lisbon",
"budapest":"Europe/Budapest","istanbul":"Europe/Istanbul","dubai":"Asia/Dubai",
"marrakech":"Africa/Casablanca","cairo":"Africa/Cairo","newyork":"America/New_York","cancun":"America/Cancun"}

os.makedirs("_research/climate", exist_ok=True)
summary = {}
for c in cities:
    sid = c["id"]; slug = c["slug"]; tz = TZ[sid]
    if os.path.exists(f"_research/climate/{slug}.json"):
        print(sid, "cached"); continue
    q = urllib.parse.urlencode({
        "latitude": c["lat"], "longitude": c["lng"],
        "start_date": "2015-01-01", "end_date": "2024-12-31",
        "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum",
        "timezone": tz})
    url = "https://archive-api.open-meteo.com/v1/archive?" + q
    p = subprocess.run(["curl","-sS","--max-time","60","-A","Mozilla/5.0", url], capture_output=True, text=True)
    d = json.loads(p.stdout)
    tries = 0
    while "daily" not in d and tries < 8:
        tries += 1; time.sleep(20)
        p = subprocess.run(["curl","-sS","--max-time","60","-A","Mozilla/5.0", url], capture_output=True, text=True)
        try: d = json.loads(p.stdout)
        except Exception: d = {}
    if "daily" not in d:
        print(sid, "FAILED", p.stdout[:200]); continue
    daily = d["daily"]
    agg = {m: {"hi": [], "lo": [], "rain_days": set(), "mm": []} for m in range(1,13)}
    import datetime
    for i, ds in enumerate(daily["time"]):
        y, m, day = map(int, ds.split("-"))
        a = agg[m]
        hi = daily["temperature_2m_max"][i]; lo = daily["temperature_2m_min"][i]; pr = daily["precipitation_sum"][i]
        if hi is not None: a["hi"].append(hi)
        if lo is not None: a["lo"].append(lo)
        if pr is not None:
            a["mm"].append(pr)
            if pr >= 1.0: a["rain_days"].add((y, ds))
    months = []
    for m in range(1,13):
        a = agg[m]
        months.append({
            "m": m,
            "hi": round(statistics.mean(a["hi"]),1),
            "lo": round(statistics.mean(a["lo"]),1),
            "rain_mm": round(statistics.mean(a["mm"])*30.4),
            "rain_days": round(len(a["rain_days"])/10.0,1)
        })
    out = {"slug": slug, "name": c["name"], "tz": tz, "lat": c["lat"], "lng": c["lng"],
           "source": "Open-Meteo ERA5 archive, daily 2015-01-01..2024-12-31, 10-year monthly mean",
           "months": months}
    json.dump(out, open(f"_research/climate/{slug}.json","w"), ensure_ascii=False, indent=1)
    summary[sid] = months
    print(sid, "ok")
    time.sleep(12)
json.dump(summary, open("_research/climate/_summary.json","w"), ensure_ascii=False)
