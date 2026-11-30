import json,urllib.request,urllib.error,concurrent.futures
svc=json.load(open('svc.json'))
UA={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'}
names="""scamchecker.com scamchecks.com scamchecknow.com thescamcheck.com scamcheck24.com scamchecking.com scamcheckapp.com fairpricecheck.com realpricecheck.com pricechecknow.com pricetravelcheck.com tripfair.com payfairprice.com worldlifepedia.com scamcheck.guide""".split()
def q(n):
    tld=n.rsplit('.',1)[1]; base=svc.get(tld)
    if not base: return n,'?no-rdap',''
    try:
        r=urllib.request.urlopen(urllib.request.Request(base.rstrip('/')+'/domain/'+n,headers=UA),timeout=25)
        d=json.loads(r.read()); ev={e.get('eventAction'):e.get('eventDate','')[:10] for e in d.get('events',[])}
        return n,'REGISTERED',f"reg={ev.get('registration')} exp={ev.get('expiration')}"
    except urllib.error.HTTPError as e:
        body=e.read()[:80].decode('utf8','ignore').replace('\n',' ')
        return n,('AVAILABLE' if e.code==404 else f'HTTP{e.code}'),body
    except Exception as e: return n,'ERR',str(e)[:60]
with concurrent.futures.ThreadPoolExecutor(8) as ex:
    for n,s,d in ex.map(q,names): print(f"{n:24s} {s:11s} {d}")
