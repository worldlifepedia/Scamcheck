import json,urllib.request,urllib.error,concurrent.futures
svc=json.load(open('svc.json'))
names="""scamcheck.guide scamcheck.app scamcheck.world scamcheck.travel scamcheck.tips scamcheck.site scamcheck.xyz scamcheck.wiki scamcheck.place scamcheck.tools scamcheck.today scamcheck.zone scamcheck.reviews scamcheck.online scamcheck.store getscamcheck.com scamcheckguide.com scamcheckhq.com fairprice.guide realprice.guide streetprice.guide travelcheck.guide pricecheck.guide scamcheck.co.kr scamcheck.kr""".split()
def q(n):
    tld=n.rsplit('.',1)[1]
    if n.endswith('.co.kr'): tld='kr'
    base=svc.get(tld)
    if not base: return n,'?no-rdap',''
    url=base.rstrip('/')+'/domain/'+n
    try:
        r=urllib.request.urlopen(url,timeout=25)
        d=json.loads(r.read())
        ev={e.get('eventAction'):e.get('eventDate','')[:10] for e in d.get('events',[])}
        return n,'REGISTERED',f"reg={ev.get('registration')} exp={ev.get('expiration')}"
    except urllib.error.HTTPError as e:
        if e.code==404: return n,'AVAILABLE','404'
        return n,f'HTTP{e.code}',e.read()[:100].decode('utf8','ignore')
    except Exception as e:
        return n,'ERR',str(e)[:80]
with concurrent.futures.ThreadPoolExecutor(12) as ex:
    for n,s,d in ex.map(q,names):
        print(f"{n:26s} {s:12s} {d}")
