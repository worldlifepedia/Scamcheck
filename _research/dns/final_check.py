import json,urllib.request,urllib.error,concurrent.futures,socket,datetime
svc=json.load(open('svc.json'))
UA={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36'}
names="""scamcheck.com scamcheck.net scamcheck.org scamcheck.info scamcheck.co scamcheck.app scamcheck.world scamcheck.dev scamcheck.site scamcheck.xyz scamcheck.store scamcheck.online scamcheck.travel
scamcheck.guide scamcheck.place scamcheck.wiki scamcheck.tips scamcheck.today scamcheck.blog scamcheck.contact scamcheck.reviews scamcheck.zone scamcheck.tools
scamcheckguide.com scamcheckhq.com getscamcheck.com payfairprice.com pricetravelcheck.com
fairprice.guide realprice.guide streetprice.guide travelprice.guide
scamcheck.co.kr scamcheck.kr""".split()
def q(n):
    tld=n.rsplit('.',1)[1]
    if n.endswith('.co.kr'): tld='kr'
    base=svc.get(tld)
    dns=None
    try: dns=socket.gethostbyname(n)
    except Exception: dns=None
    if not base: return {"domain":n,"rdap":"no-service","dns":dns}
    try:
        d=json.load(urllib.request.urlopen(urllib.request.Request(base.rstrip('/')+'/domain/'+n,headers=UA),timeout=25))
        ev={e.get('eventAction'):e.get('eventDate','')[:10] for e in d.get('events',[])}
        return {"domain":n,"rdap":"registered","registered":ev.get('registration'),"expires":ev.get('expiration'),"dns":dns}
    except urllib.error.HTTPError as e:
        return {"domain":n,"rdap":"available" if e.code==404 else f"http{e.code}","dns":dns}
    except Exception as e:
        return {"domain":n,"rdap":"error","detail":str(e)[:60],"dns":dns}
out=[]
with concurrent.futures.ThreadPoolExecutor(8) as ex:
    for r in ex.map(q,names): out.append(r)
json.dump({"checked_at":datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).isoformat(timespec='seconds'),"source":"registry RDAP via IANA bootstrap + DNS A lookup","results":out},open('availability-2026-12-01.json','w'),ensure_ascii=False,indent=1)
for r in out: print(f"{r['domain']:24s} {r['rdap']:10s} {r.get('registered') or '':10s} {r.get('expires') or '':10s} dns={r['dns']}")
