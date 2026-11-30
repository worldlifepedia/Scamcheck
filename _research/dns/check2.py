import json,urllib.request,urllib.error,concurrent.futures
svc=json.load(open('svc.json'))
UA={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36','Accept':'application/rdap+json, application/json'}
names="""scamcheck.guide scamcheck.world scamcheck.travel scamcheck.tips scamcheck.place scamcheck.tools scamcheck.today scamcheck.zone scamcheck.reviews fairprice.guide realprice.guide streetprice.guide travelcheck.guide pricecheck.guide travelprice.guide scamcheck.co""".split()
def q(n):
    tld=n.rsplit('.',1)[1]
    base=svc.get(tld) or ('https://rdap.nic.co/' if tld=='co' else None)
    if not base: return n,'?no-rdap',''
    url=base.rstrip('/')+'/domain/'+n
    req=urllib.request.Request(url,headers=UA)
    try:
        r=urllib.request.urlopen(req,timeout=25)
        d=json.loads(r.read())
        ev={e.get('eventAction'):e.get('eventDate','')[:10] for e in d.get('events',[])}
        return n,'REGISTERED',f"reg={ev.get('registration')} exp={ev.get('expiration')}"
    except urllib.error.HTTPError as e:
        body=e.read()[:100].decode('utf8','ignore').replace('\n',' ')
        if e.code==404: return n,'AVAILABLE','404'
        return n,f'HTTP{e.code}',body
    except Exception as e:
        return n,'ERR',str(e)[:80]
with concurrent.futures.ThreadPoolExecutor(8) as ex:
    for n,s,d in ex.map(q,names):
        print(f"{n:24s} {s:12s} {d}")
